import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";

const moduleUrl = path => "data:text/javascript;base64," + readFileSync(new URL(path,import.meta.url)).toString("base64");
const authUrl = moduleUrl("../src/submission-auth.js");
const {siteSession,submissionAuth} = await import(authUrl);
const source = readFileSync(new URL("../src/worker.js",import.meta.url),"utf8")
  .replace('"./submission-auth.js"',JSON.stringify(authUrl))
  .replace('import { DurableObject } from "cloudflare:workers";','class DurableObject { constructor(ctx,env){ this.ctx=ctx; this.env=env; } }');
const {default:worker,Counter} = await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));
const origin="https://ytboob.net";
const client="123456-client.apps.googleusercontent.com";
const request=(path,init)=>new Request(origin+path,init);

test("unconfigured submission pages fail closed without restricting public browsing",async()=>{
 const env={COUNTER:{idFromName:k=>k,get:()=>({fetch:async()=>Response.json({rows:[{id:"abcdefghijk",title:"Example Video",category:"Other"}],total:1,page:1})})}};
 const browse=await worker.fetch(request("/directory"),env);
 const html=await browse.text();
 assert.equal(browse.status,200);
 assert.match(html,/Example Video/);
 assert.match(html,/href="\/submit"/);
 assert.doesNotMatch(html,/accounts\.google\.com|action="\/directory"[^>]*method="post"/i);
 assert.doesNotMatch(browse.headers.get("content-security-policy"),/accounts\.google\.com/);
 const submit=await worker.fetch(request("/submit"),env);
 assert.equal(submit.headers.get("X-Robots-Tag"),"noindex");
 assert.match(await submit.text(),/temporarily unavailable/);
 assert.equal(submit.headers.get("set-cookie"),null);
 assert.equal((await worker.fetch(request("/auth/google",{method:"POST",headers:{Origin:origin}}),env)).status,503);
 assert.equal((await worker.fetch(request("/directory",{method:"POST",headers:{Origin:origin}}),env)).status,410);
});

test("signed Google identity creates a private short-lived session with no replay and explicit logout",async t=>{
 const db = new DatabaseSync(":memory:");
 const sql = {exec(query,...args){const cmd=db.prepare(query);const rows=cmd.columns().length ? cmd.all(...args) : (cmd.run(...args),[]);return {toArray:()=>rows};}};
 const storage = {sql,transactionSync(fn){db.exec("BEGIN");try{const r=fn();db.exec("COMMIT");return r;}catch(e){db.exec("ROLLBACK");throw e;}}};
 const counter=new Counter({storage},{});
 const env={GOOGLE_CLIENT_ID:client,VIDEO_REVIEWER_EMAIL:"redacted@gmail.com",COUNTER:{idFromName:k=>k,get:()=>({fetch:(url,init)=>counter.fetch(new Request(url,init))})}};
 const pair=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
 const jwk=await crypto.subtle.exportKey("jwk",pair.publicKey);
 Object.assign(jwk,{kid:"test-key",alg:"RS256",use:"sig"});
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async url=>{
   assert.equal(url,"https://www.googleapis.com/oauth2/v3/certs");
   return Response.json({keys:[jwk]},{headers:{"Cache-Control":"public,max-age=300"}});
 };
 t.after(()=>{globalThis.fetch=originalFetch;db.close();});
 const first=await worker.fetch(request("/submit"),env);
 const nonce=(await first.text()).match(/data-nonce="([a-f0-9]{64})"/)?.[1];
 const proof=first.headers.get("set-cookie").split(";")[0];
 assert.match(proof,/^__Host-ytboob_submit_nonce=/);
 assert.doesNotMatch(proof,new RegExp(nonce));
 assert.match(first.headers.get("set-cookie"),/Path=\/; Secure; HttpOnly; SameSite=Strict/);
 const issued=Math.floor(Date.now()/1000);
 const b64=x=>Buffer.from(JSON.stringify(x)).toString("base64url");
 const jwt=async extra=>{
   const message=b64({alg:"RS256",kid:"test-key"})+"."+b64({iss:"https://accounts.google.com",aud:client,
    nonce,sub:"123456789",iat:issued,exp:issued+600,email:"redacted@gmail.com",email_verified:true,name:"Never Stored",...extra});
   const signed=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",pair.privateKey,new TextEncoder().encode(message));
   return message+"."+Buffer.from(signed).toString("base64url");
 };
 const login=async (cred,cookie=proof,site=origin)=>worker.fetch(request("/auth/google",{
   method:"POST",headers:{Origin:site,"Content-Type":"application/json",Cookie:cookie},body:JSON.stringify({credential:cred})
 }),env);
 assert.equal((await login(await jwt({aud:"another-client"}))).status,401);
 assert.equal((await login(await jwt({nonce:"mismatch"}))).status,401);
 assert.equal((await login(await jwt({exp:issued-1}))).status,401);
 const token=await jwt({});
 const signature=token.lastIndexOf(".")+1;
 assert.equal((await login(token.slice(0,signature)+(token[signature]==="A"?"B":"A")+token.slice(signature+1))).status,401);
 assert.equal((await login(token,"")).status,401);
 assert.equal((await login(token,proof,"https://other.example")).status,403);
 const logged=await login(token);
 assert.equal(logged.status,200);
 const set=logged.headers.getSetCookie();
 assert.equal(set.length,2);
 assert.match(set[0],/^__Host-ytboob_submit=[\w-]{43}; Max-Age=28800; Path=\/; Secure; HttpOnly; SameSite=Strict$/);
 const session=set[0].split(";")[0];
 assert.equal((await login(token)).status,401);
 const submit=request("/submit",{headers:{Cookie:session}});
 const page=await submissionAuth(submit,env,new URL(submit.url),()=>'<form action="/upload">Uploader</form>');
 const html=await page.text();
 assert.match(html,/Uploader/);
 assert.doesNotMatch(html,/redacted@gmail|Never Stored|123456789|data-nonce/);
 const ls=db.prepare("SELECT * FROM submit_sessions").all();
 assert.equal(ls.length,1);
 assert.match(ls[0].account,/^[a-f0-9]{64}$/);
 assert.notEqual(ls[0].id,session.split("=")[1]);
 for(let i=0;i<8;i++) assert.deepEqual((await siteSession(submit,env,"authCharge")).limited,false);
 assert.equal((await siteSession(submit,env,"authCharge")).limited,true);
 assert.equal((await siteSession(submit,env)).reviewer,true);
 assert.equal((await siteSession(submit,{...env,VIDEO_REVIEWER_EMAIL:""})).reviewer,false);
 assert.equal(ls[0].reviewer,1);
 const logout=await worker.fetch(request("/auth/logout",{method:"POST",headers:{Origin:origin,Cookie:session}}),env);
 assert.equal(logout.status,303);
 assert.equal(logout.headers.get("location"),"/directory");
 assert.match(logout.headers.getSetCookie()[0],/Max-Age=0/);
 assert.equal((await siteSession(submit,env)).valid,false);
 const second=await worker.fetch(request("/submit"),env);
 const nonce2=(await second.text()).match(/data-nonce="([a-f0-9]{64})"/)?.[1];
 const proof2=second.headers.get("set-cookie").split(";")[0];
 const ordinaryLogin=await login(await jwt({nonce:nonce2,email_verified:false}),proof2);
 assert.equal(ordinaryLogin.status,200);
 const ordinaryCookie=ordinaryLogin.headers.getSetCookie()[0].split(";")[0];
 assert.equal((await siteSession(request("/submit",{headers:{Cookie:ordinaryCookie}}),env)).reviewer,false);
});
