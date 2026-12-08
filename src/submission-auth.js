async function boundedText(request, maxBytes) {
  if (Number(request.headers.get("Content-Length")) > maxBytes) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0, text = "";
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, {stream:true});
    }
  } finally {
    reader.releaseLock();
  }
}
const submitOrigin = "https://ytboob.net";
const googleJwks = "https://www.googleapis.com/oauth2/v3/certs";
const sessionCookie = "__Host-ytboob_submit";
const nonceCookie = "__Host-ytboob_submit_nonce";
const opaqueToken = /^[A-Za-z0-9_-]{43}$/;
const storedHash = /^[a-f0-9]{64}$/;
const sessionSeconds = 8 * 60 * 60;
const nonceSeconds = 600;
let googleKeys = {expires:0, keys:[]};
let googleKeyRequest;
let googleKeyRetryAfter = 0;
export function googleSubmitClient(env) {
  const id = env.GOOGLE_CLIENT_ID;
  return typeof id === "string" && /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(id) ? id : "";
}
export function authResponse(body, init = {}) {
  const headers = new Headers(init.headers);
  headers.set("Cache-Control","no-store");
  headers.set("X-Robots-Tag","noindex");
  headers.set("X-Content-Type-Options","nosniff");
  return new Response(body, {...init,headers});
}
function newOpaqueToken() {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function authCookie(name, value, seconds) {
  return name + "=" + value + "; Max-Age=" + seconds + "; Path=/; Secure; HttpOnly; SameSite=Strict";
}
function getAuthCookie(request, name) {
  for (const raw of (request.headers.get("Cookie") || "").split(";")) {
    const pair = raw.trim();
    if (pair.startsWith(name+"=")) {
      const value = pair.slice(name.length+1);
      return opaqueToken.test(value) ? value : "";
    }
  }
  return "";
}
async function authHash(value) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))), b=>b.toString(16).padStart(2,"0")).join("");
}
function fromBase64Url(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid encoding");
  return Uint8Array.from(atob(value.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
}
function decodeJwtPart(value) {
  return JSON.parse(new TextDecoder().decode(fromBase64Url(value)));
}
async function googleSigningKey(kid) {
  const now = Date.now();
  const current = googleKeys.expires > now && googleKeys.keys.find(k=>k.kid===kid);
  if (current) return current;
  if (!googleKeyRequest) {
    if (now < googleKeyRetryAfter) return null;
    googleKeyRetryAfter = now + 15_000;
    googleKeyRequest = (async()=>{
      const response = await fetch(googleJwks,{redirect:"error",signal:AbortSignal.timeout(5000)});
      if (!response.ok) throw new Error("Identity keys unavailable");
      const data = await response.json();
      if (!Array.isArray(data.keys) || !data.keys.length || data.keys.length > 20) throw new Error("Invalid identity keys");
      const maxAge = Number(response.headers.get("Cache-Control")?.match(/(?:^|,)\s*max-age=(\d+)/)?.[1] || 300);
      googleKeys = {expires:Date.now()+1000*Math.min(maxAge,86400), keys:data.keys};
      return data.keys;
    })().finally(()=>{googleKeyRequest=undefined;});
  }
  return (await googleKeyRequest).find(k=>k.kid===kid) || null;
}
async function verifiedGoogleIdentity(jwt, client, nonce) {
  const parts = typeof jwt === "string" ? jwt.split(".") : [];
  if (parts.length !== 3) return "";
  let header, data, signature;
  try {
    header = decodeJwtPart(parts[0]); data = decodeJwtPart(parts[1]); signature = fromBase64Url(parts[2]);
  } catch { return ""; }
  const now = Math.floor(Date.now()/1000);
  if (header?.alg !== "RS256" || typeof header.kid !== "string" || !/^[\w-]{1,160}$/.test(header.kid)
      || !["accounts.google.com","https://accounts.google.com"].includes(data?.iss)
      || data.aud !== client || (data.azp && data.azp !== client)
      || data.nonce !== nonce || !Number.isInteger(data.exp) || data.exp <= now
      || !Number.isInteger(data.iat) || data.iat > now+60 || data.iat < now-nonceSeconds
      || typeof data.sub !== "string" || !/^[\w-]{1,128}$/.test(data.sub)) return "";
  const jwk = await googleSigningKey(header.kid);
  if (!jwk || jwk.kty !== "RSA" || (jwk.alg && jwk.alg !== "RS256") || (jwk.use && jwk.use !== "sig")) return "";
  const key = await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,signature,new TextEncoder().encode(parts[0]+"."+parts[1]));
  return valid ? {subject:data.sub, email:data.email, emailVerified:data.email_verified===true} : null;
}
async function authStorage(env,event) {
  const stub = env.COUNTER.get(env.COUNTER.idFromName("submission-auth-v1"));
  const response = await stub.fetch("https://submission-auth.internal/",{method:"POST",body:JSON.stringify(event)});
  if (!response.ok) throw new Error("Submission session storage unavailable");
  return response.json();
}
export async function siteSession(request, env, kind = "authRead") {
  const token = getAuthCookie(request,sessionCookie);
  if (!token || !googleSubmitClient(env)) return {valid:false};
  const session = await authStorage(env,{kind,session:await authHash("session:"+token)});
  if (session.reviewer && !String(env.VIDEO_REVIEWER_EMAIL||"").trim().toLowerCase().endsWith("@gmail.com")) session.reviewer = false;
  return session;
}
export async function submissionAuth(request, env, url, renderSubmitForm = () => "<p>Video uploads are not available yet.</p>") {
  if (url.origin !== submitOrigin) return authResponse("This form is available on ytboob.net only.",{status:404});
  const client = googleSubmitClient(env);
  if (url.pathname === "/submit") {
    if (!["GET","HEAD"].includes(request.method)) return authResponse("Method not allowed",{status:405,headers:{Allow:"GET, HEAD"}});
    const headers = new Headers({
      "Content-Type":"text/html; charset=utf-8",
      "Cross-Origin-Opener-Policy":"same-origin-allow-popups",
      "Referrer-Policy":"strict-origin-when-cross-origin",
      "Content-Security-Policy":"script-src 'self' https://accounts.google.com/gsi/client; connect-src 'self' https://accounts.google.com/gsi/; frame-src https://accounts.google.com/gsi/; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'"
    });
    const session = client && await siteSession(request,env);
    let contents, scripts="";
    if (session?.valid) {
      contents = '<p>Signed in. Only your optional contest handle is public.</p>'+renderSubmitForm(session)+'<form method="post" action="/auth/logout"><button class="secondary" type="submit">Sign out</button></form>';
    } else if (client) {
      const browserProof = newOpaqueToken();
      const nonce = await authHash("challenge:"+browserProof);
      headers.append("Set-Cookie",authCookie(nonceCookie,browserProof,nonceSeconds));
      contents = '<p>Sign in to share a public YouTube link. Browsing never requires an account.</p><div id="submit-login" data-client="'+client+'" data-nonce="'+nonce+'"></div><p id="submit-status" role="status"></p><noscript><p>JavaScript is required for Google sign-in.</p></noscript>';
      scripts = '<script defer src="https://accounts.google.com/gsi/client"></script><script defer src="/submission-login.js"></script>';
    } else {
      contents = '<p>Submission sign-in is temporarily unavailable. You can still browse and watch without an account.</p>';
    }
    const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Submit a video | YTBOOB.net</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/style.css">'+scripts+'</head><body><main class="feed-shell" style="max-width:640px;padding:24px"><p><a href="/directory">‹ Back to videos</a></p><section class="feed-submission" aria-labelledby="submit-title"><h1 class="feed-heading" id="submit-title">Submit a video</h1>'+contents+'<p><a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p></section></main></body></html>';
    return authResponse(request.method==="HEAD"?null:html,{headers});
  }
  if (request.method !== "POST") return authResponse("Method not allowed",{status:405,headers:{Allow:"POST"}});
  if (request.headers.get("Origin") !== submitOrigin) return authResponse("Forbidden",{status:403});
  if (url.pathname === "/auth/logout") {
    const token = getAuthCookie(request,sessionCookie);
    if (token) await authStorage(env,{kind:"authDelete",session:await authHash("session:"+token)});
    const headers = new Headers({Location:"/directory"});
    headers.append("Set-Cookie",authCookie(sessionCookie,"",0));
    headers.append("Set-Cookie",authCookie(nonceCookie,"",0));
    return authResponse(null,{status:303,headers});
  }
  if (!client) return authResponse("Submission sign-in is unavailable.",{status:503});
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type")||"")) return authResponse("Expected JSON",{status:415});
  const browserProof = getAuthCookie(request,nonceCookie);
  if (!browserProof) return authResponse("Sign-in attempt expired. Reload and try again.",{status:401});
  const text = await boundedText(request,8192);
  if (text === null) return authResponse("Request too large",{status:413});
  let credential;
  try { credential = JSON.parse(text)?.credential; } catch { return authResponse("Invalid request",{status:400}); }
  const nonce = await authHash("challenge:"+browserProof);
  const identity = await verifiedGoogleIdentity(credential,client,nonce);
  if (!identity) return authResponse("Google sign-in could not be verified. Reload and try again.",{status:401});
  const token = newOpaqueToken();
  const expectedReviewer = typeof env.VIDEO_REVIEWER_EMAIL === "string" ? env.VIDEO_REVIEWER_EMAIL.trim().toLowerCase() : "";
  // Google is authoritative for Gmail addresses. Never grant a moderation role
  // from other email domains, where an old Google verification may be stale.
  const reviewer = expectedReviewer.endsWith("@gmail.com") && identity.emailVerified
    && typeof identity.email === "string" && identity.email.toLowerCase() === expectedReviewer;
  const saved = await authStorage(env,{
    kind:"authCreate", session:await authHash("session:"+token),
    nonce:await authHash("nonce:"+nonce), account:await authHash("google:"+identity.subject),reviewer
  });
  if (!saved.valid) return authResponse("Sign-in attempt expired. Reload and try again.",{status:401});
  const headers = new Headers({"Content-Type":"application/json"});
  headers.append("Set-Cookie",authCookie(sessionCookie,token,sessionSeconds));
  headers.append("Set-Cookie",authCookie(nonceCookie,"",0));
  return authResponse('{"ok":true}',{headers});
}
export function submissionSessionEvent(sql,storage,event) {
  const now = Math.floor(Date.now()/1000);
  if (!storedHash.test(event.session||"")) return Response.json({valid:false});
  if (event.kind === "authCreate") {
    if (!storedHash.test(event.nonce||"") || !storedHash.test(event.account||"")) return Response.json({valid:false});
    const valid = storage.transactionSync(()=>{
      sql.exec("DELETE FROM submit_sessions WHERE expires <= ?",now);
      sql.exec("DELETE FROM submit_nonces WHERE expires <= ?",now);
      sql.exec("DELETE FROM submit_budget WHERE time <= ?",now-86400);
      const used = sql.exec("INSERT OR IGNORE INTO submit_nonces (id,expires) VALUES (?,?) RETURNING id",event.nonce,now+nonceSeconds).toArray();
      if (!used.length) return false;
      sql.exec("INSERT INTO submit_sessions (id,account,expires,reviewer) VALUES (?,?,?,?)",event.session,event.account,now+sessionSeconds,event.reviewer===true?1:0);
      return true;
    });
    return Response.json({valid});
  }
  if (event.kind === "authDelete") {
    sql.exec("DELETE FROM submit_sessions WHERE id=?",event.session);
    return Response.json({valid:false});
  }
  const session = sql.exec("SELECT account,reviewer FROM submit_sessions WHERE id=? AND expires>?",event.session,now).toArray()[0];
  if (!session) return Response.json({valid:false});
  const {account} = session;
  const reviewer = session.reviewer === 1;
  if (event.kind === "authCharge") {
    const limited = storage.transactionSync(()=>{
      const count = sql.exec("SELECT COUNT(*) AS n FROM submit_budget WHERE account=? AND time>?",account,now-86400).toArray()[0].n;
      if (count >= 8) return true;
      sql.exec("INSERT INTO submit_budget (account,time) VALUES (?,?)",account,now);
      return false;
    });
    return Response.json({valid:true,account,reviewer,limited});
  }
  return Response.json({valid:true,account,reviewer});
}
