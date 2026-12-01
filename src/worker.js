import { DurableObject } from "cloudflare:workers";
export class Counter extends DurableObject {
  async fetch(request) {
    const event = await request.json();
    const sql = this.ctx.storage.sql;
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
