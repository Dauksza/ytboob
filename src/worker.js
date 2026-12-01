import { DurableObject } from "cloudflare:workers";

function videoId(input) {
  let url;
  try { url = new URL(input); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname;
  let id = null;
  if (host === "youtu.be") id = url.pathname.slice(1);
  if (["www.youtube.com", "youtube.com", "m.youtube.com"].includes(host)) {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else id = /^\/(?:shorts|live)\/([\w-]{11})\/?$/.exec(url.pathname)?.[1];
  }
  return /^[\w-]{11}$/.test(id || "") ? id : null;
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

async function directory(request, env) {
  const listing = env.COUNTER.get(env.COUNTER.idFromName("community-links"));
  const url = new URL(request.url);
  if (request.method === "POST") {
    if (request.headers.get("Origin") !== url.origin) return new Response("Forbidden", {status:403});
    if (!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded")) return new Response("Use the submission form.", {status:415});
    if (Number(request.headers.get("Content-Length")) > 4096) return new Response("Link too long.", {status:413});
    const body = await request.text();
    if (body.length > 4096) return new Response("Link too long.", {status:413});
    const id = videoId(new URLSearchParams(body).get("video"));
    if (!id) return new Response("Enter a direct HTTPS YouTube video link. Use Back to try again.", {status:400});
    const watch = "https://www.youtube.com/watch?v=" + id;
    let info;
    try {
      const lookup = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(watch), {signal:AbortSignal.timeout(5000)});
      if (lookup.ok) info = await lookup.json();
    } catch {}
    if (!info?.title) return new Response("YouTube could not confirm a public title for this video. Use Back to try another link.", {status:422});
    const saved = await listing.fetch("https://directory.internal/", {method:"POST",body:JSON.stringify({kind:"addLink",id,title:String(info.title).slice(0,200)})});
    if (!saved.ok) return new Response("The directory could not save this link.", {status:503});
    return Response.redirect(url.origin + "/directory#video-" + id,303);
  }
  if (!["GET","HEAD"].includes(request.method)) return new Response("Method not allowed",{status:405});
  const result = await listing.fetch("https://directory.internal/", {method:"POST",body:JSON.stringify({kind:"listLinks"})});
  const rows = await result.json();
  const items = rows.map(row => {
    const title = escapeHtml(row.title);
    return `<li id="video-${row.id}" style="list-style:none;margin-bottom:2rem"><h3>${title}</h3>
      <iframe title="${title}" data-player-src="https://www.youtube-nocookie.com/embed/${row.id}" loading="lazy"
        style="display:block;width:100%;aspect-ratio:16/9;border:0" referrerpolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <a rel="ugc nofollow noopener" href="https://www.youtube.com/watch?v=${row.id}">Watch on YouTube</a></li>`;
  }).join("");
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>YouTube Video Directory | YTBOOB</title><meta name="rating" content="adult"><link rel="canonical" href="https://ytboob.net/directory"><link rel="stylesheet" href="/style.css"></head><body><style>#age-notice:not([hidden])~*{display:none!important}#age-notice{max-width:38rem;margin:12vh auto;padding:2rem}#age-notice[hidden]{display:none}</style><section id="age-notice" aria-labelledby="age-title"><h1 id="age-title">Before you enter YTBOOB</h1><p>The videos featured here were created by others and were already publicly available elsewhere. YTBOOB shares links and embeds from the original platforms.</p><p>You must be 18 or older to continue.</p><button id="age-accept" type="button">I am 18 or older and acknowledge this notice</button> <a href="about:blank">Leave site</a><noscript><p>Enable JavaScript to acknowledge this notice and continue.</p></noscript></section><script defer src="/age-notice.js"></script><aside class="ticker"><strong>18+ only.</strong> You must be 18 or older to use this site.</aside><main><section><a href="/">YTBOOB home</a><h1>YouTube video directory</h1><p>Share original YouTube links to adult nudity in art, film and documentary. Play videos here or open the original on YouTube.</p><form method="post" action="/directory"><label for="video">YouTube video URL</label> <input required id="video" name="video" type="url" maxlength="2048" placeholder="https://www.youtube.com/watch?v=…"> <button type="submit">Share link</button></form><h2>Latest links</h2>' + (items ? '<ul>' + items + '</ul>' : '<p>No links shared yet.</p>') + '</section></main></body></html>';
  return new Response(request.method === "HEAD" ? null : html,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
}

export class Counter extends DurableObject {
  async fetch(request) {
    const event = await request.json();
    const sql = this.ctx.storage.sql;
    if (event.kind === "addLink" || event.kind === "listLinks") {
      sql.exec("CREATE TABLE IF NOT EXISTS links (id TEXT NOT NULL UNIQUE, title TEXT NOT NULL)");
      if (event.kind === "addLink") {
        sql.exec("INSERT OR IGNORE INTO links(id,title) VALUES (?,?)", event.id, event.title);
        return Response.json({saved:true});
      }
      return Response.json(sql.exec("SELECT id,title FROM links ORDER BY rowid DESC LIMIT 100").toArray());
    }
    sql.exec("CREATE TABLE IF NOT EXISTS totals (key TEXT PRIMARY KEY, n INTEGER NOT NULL)");
    sql.exec("CREATE TABLE IF NOT EXISTS seen (day TEXT, id TEXT, PRIMARY KEY(day,id))");
    const day = new Date().toISOString().slice(0,10);
    const inc = key => sql.exec("INSERT INTO totals VALUES (?,1) ON CONFLICT(key) DO UPDATE SET n=n+1",key);
    const read = key => sql.exec("SELECT n FROM totals WHERE key=?",key).toArray()[0]?.n || 0;
    if(event.kind==="view"){
      inc("views");inc("views:"+day);
      if(event.id){
        sql.exec("INSERT OR IGNORE INTO seen VALUES (?,?)",day,event.id);
        sql.exec("DELETE FROM seen WHERE day < ?",day);
      }
    } else if(event.kind==="video"||event.kind==="store"||event.kind==="sponsor") inc(event.kind);
    return Response.json({total:read("views"),today:read("views:"+day),uniqueToday:sql.exec("SELECT COUNT(*) AS n FROM seen WHERE day=?",day).one().n,videoClicks:read("video"),storeClicks:read("store"),sponsorClicks:read("sponsor")});
  }
}
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(u.pathname==="/directory") return directory(request,env);
 if(u.pathname!=="/api/stats") return env.ASSETS.fetch(request);
 if(!["GET","POST"].includes(request.method)) return new Response("Method not allowed",{status:405});
 let event={kind:"read"};
 if(request.method==="POST"){
   if(request.headers.get("Origin")!==u.origin) return new Response("Forbidden",{status:403});
   if(!request.headers.get("Content-Type")?.startsWith("application/json")) return new Response("Unsupported",{status:415});
   try{const body=await request.text();if(body.length>512)return new Response("Too large",{status:413});const data=JSON.parse(body);if(!["view","video","store","sponsor"].includes(data.kind))throw Error();event={kind:data.kind,id:typeof data.id==="string"&&/^[a-f0-9-]{36}$/.test(data.id)?data.id:null};}catch{return new Response("Invalid event",{status:400});}
 }
 const result=await env.COUNTER.get(env.COUNTER.idFromName("site")).fetch("https://counter.internal/",{method:"POST",body:JSON.stringify(event)});
 return new Response(result.body,{status:result.status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
}};
