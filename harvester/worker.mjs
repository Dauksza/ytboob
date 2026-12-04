// Independent candidate harvester. Never publishes, touches COUNTER, or serves ads.
const ID=/^[A-Za-z0-9_-]{11}$/;
const CHANNEL=/^UC[A-Za-z0-9_-]{22}$/;
const EXCLUDE=/\b(?:kids?|child(?:ren)?|minor|teens?|schoolgirl|porn(?:ography)?|explicit|uncensored|nsfw|nude|nudity|naked|sexual|fetish)\b/i;
const TOPIC=/\b(?:yoga|pilates|stretch(?:ing)?|workout|fashion|runway|lookbook|resort wear|art technique)\b/i;
const MAX_REQUESTS=40, MAX_FEEDS=8, MAX_CANDIDATES=32;
const decoder=new TextDecoder();
function decodeXml(s){
 return s.replace(/&(?:amp|lt|gt|quot|apos|#\d{1,7}|#x[0-9a-f]{1,6});/gi,x=>{
  const names={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&apos;":"'"};
  if(Object.hasOwn(names,x))return names[x];
  const n=x.startsWith("&#x")?parseInt(x.slice(3,-1),16):Number(x.slice(2,-1));
  return Number.isInteger(n)&&n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):"";
 });
}
function field(block,tag){
 const m=new RegExp("<"+tag+"(?:\\s[^>]*)?>([^<]*)</"+tag+">","i").exec(block);
 return m?decodeXml(m[1].trim()):"";
}
export function parseAtom(xml,channel){
 if(!CHANNEL.test(channel)||typeof xml!=="string"||xml.length>524288)return [];
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))return [];
 const entries=[];
 for(const m of xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/g)){
  const block=m[1],id=field(block,"yt:videoId"),source=field(block,"yt:channelId");
  const title=field(block,"title"),published=field(block,"published");
  if(source!==channel||!ID.test(id)||!title||title.length>300||!TOPIC.test(title)||EXCLUDE.test(title))continue;
  if(!Number.isFinite(Date.parse(published)))continue;
  entries.push({id,channel,title,published:new Date(published).toISOString()});
  if(entries.length>=15)break;
 }
 return entries;
}
async function boundedBody(res,max){
 if(!res.body)return "";
 const reader=res.body.getReader();let total=0,text="";
 try{
  while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;
   if(total>max)throw Error("Response too large");text+=decoder.decode(value,{stream:true});}
  return text+decoder.decode();
 }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}
export function seedList(raw){
 const list=JSON.parse(raw||"[]");
 if(!Array.isArray(list)||list.length>128||list.some(x=>typeof x!=="string"||!CHANNEL.test(x)))throw Error("Invalid approved channel IDs");
 return [...new Set(list)];
}
export async function harvest(env,{fetcher=fetch,now=Date.now(),knownIds=[]}={}){
 if(env.AUTHORIZED_FEED_POLLING!=="true")return {status:"disabled",requests:0,queued:0};
 if(!env.REVIEW_DB)throw Error("Missing REVIEW_DB binding");
 const channels=seedList(env.APPROVED_CHANNEL_IDS);
 if(!channels.length)return {status:"no_seeds",requests:0,queued:0};
 let requests=0,failed=0;
 async function get(url,max){
  if(requests>=MAX_REQUESTS)return null;
  requests++;
  try{
   const res=await fetcher(url,{redirect:"error",signal:AbortSignal.timeout(8000),headers:{Accept:"application/atom+xml, application/json"}});
   if(!res.ok){failed++;if(res.body)await res.body.cancel().catch(()=>{});return null;}
   return await boundedBody(res,max);
  }catch{failed++;return null;}
 }
 const slot=Math.floor(now/21600000);
 const count=Math.min(MAX_FEEDS,channels.length);
 const known=new Set(knownIds),pending=new Map();
 for(let i=0;i<count;i++){
  const channel=channels[(slot*count+i)%channels.length];
  const xml=await get("https://www.youtube.com/feeds/videos.xml?channel_id="+channel,524288);
  if(xml)for(const v of parseAtom(xml,channel))if(!known.has(v.id))pending.set(v.id,v);
 }
 const candidates=[...pending.values()];
 if(!candidates.length)return {status:"ok",requests,queued:0,failed};
 // At most 120 feed candidates; split below D1's 100 bind parameter limit.
 const existing=new Set();
 for(let i=0;i<candidates.length;i+=80){
  const batch=candidates.slice(i,i+80).map(v=>v.id);
  const rows=await env.REVIEW_DB.prepare("SELECT id FROM review_queue WHERE id IN ("+batch.map(()=>"?").join(",")+")").bind(...batch).all();
  for(const row of rows.results||[])existing.add(row.id);
 }
 const records=[];
 for(const item of candidates){
  if(existing.has(item.id))continue;
  if(requests>=MAX_REQUESTS||records.length>=MAX_CANDIDATES)break;
  const raw=await get("https://www.youtube.com/oembed?format=json&url="+encodeURIComponent("https://www.youtube.com/watch?v="+item.id),65536);
  if(!raw)continue;
  let info;try{info=JSON.parse(raw)}catch{continue}
  if(info.type!=="video"||typeof info.title!=="string"||!TOPIC.test(info.title)||EXCLUDE.test(info.title))continue;
  records.push({...item,title:info.title.slice(0,300)});
 }
 if(!records.length)return {status:"ok",requests,queued:0,failed};
 const statements=records.map(v=>env.REVIEW_DB.prepare("INSERT OR IGNORE INTO review_queue(id,channel_id,title,published_at,checked_at,review_status) VALUES(?,?,?,?,?,'pending')").bind(v.id,v.channel,v.title,v.published,new Date(now).toISOString()));
 const result=await env.REVIEW_DB.batch(statements);
 return {status:"ok",requests,queued:result.reduce((n,r)=>n+(r.meta?.changes||0),0),failed};
}
export default {
 async scheduled(_event,env,ctx){
  ctx.waitUntil(harvest(env).then(r=>console.log("harvest",JSON.stringify(r))));
 },
 async fetch(){return new Response("Not found",{status:404,headers:{"Cache-Control":"no-store"}});}
};
