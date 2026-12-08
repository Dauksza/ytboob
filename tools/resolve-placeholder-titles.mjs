// Offline only: resolve placeholder metadata without touching production or a database.
import {readFile,writeFile} from "node:fs/promises";
const file=new URL("../src/worker.js",import.meta.url);
const reportFile=new URL("../placeholder-audit.json",import.meta.url);
const apply=process.argv.includes("--apply");
const source=await readFile(file,"utf8");
const names=["submittedVideoIds","ownerSubmittedIds","additionalOwnerIds"];
const ids=[...new Set(names.flatMap(name=>{
  const block=source.match(new RegExp("const "+name+" = \\[([\\s\\S]*?)\\];"));
  if(!block)throw Error("Missing catalog array: "+name);
  return [...block[1].matchAll(/"([\\w-]{11})"/g)].map(match=>match[1]);
}))];
const report=[];
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let cursor=0;
async function run(){
  while(cursor<ids.length){
    const id=ids[cursor++];
    let row={id,status:"retry"};
    try {
      const url="https://www.youtube.com/oembed?format=json&url="+encodeURIComponent("https://www.youtube.com/watch?v="+id);
      const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
      if(response.ok){
        const info=await response.json();
        if(typeof info.title==="string"&&info.title.trim()&&typeof info.html==="string"&&info.html.includes("/embed/")){
          row={id,status:"verified-metadata",title:info.title.trim().slice(0,200)};
        }else row={id,status:"review",reason:"Missing title or embed metadata"};
      }else row={id,status:[401,403,404,410].includes(response.status)?"review":"retry",http:response.status};
    }catch(error){row={id,status:"retry",reason:String(error.message)}}
    report.push(row);
    if(report.length%25===0)console.log(report.length+"/"+ids.length+" checked");
    await wait(300);
  }
}
await Promise.all(Array.from({length:3},run));
report.sort((a,b)=>a.id.localeCompare(b.id));
await writeFile(reportFile,JSON.stringify(report,null,2)+"\n");
const verified=report.filter(x=>x.status==="verified-metadata").map(x=>[x.id,x.title]);
console.log({checked:ids.length,verified:verified.length,review:report.filter(x=>x.status==="review").length,retry:report.filter(x=>x.status==="retry").length});
if(apply&&verified.length){
  const start="// BEGIN OFFLINE VERIFIED TITLES";
  const end="// END OFFLINE VERIFIED TITLES";
  let updated=source;
  const existing=updated.match(/\/\/ BEGIN OFFLINE VERIFIED TITLES\nconst resolvedPlaceholderTitles = new Map\(([\s\S]*?)\);\n\/\/ END OFFLINE VERIFIED TITLES/);
  const combined=new Map(existing?JSON.parse(existing[1]):[]);
  for(const [id,title] of verified)combined.set(id,title);
  const block=start+"\nconst resolvedPlaceholderTitles = new Map("+JSON.stringify([...combined],null,2)+");\n"+end;
  if(existing)updated=updated.replace(existing[0],block);
  else {
    const anchor="for (const id of submittedVideoIds) curatedVideos.push(";
    if(!updated.includes(anchor))throw Error("Cannot locate insertion point");
    updated=updated.replace(anchor,block+"\n"+anchor);
    updated=updated.replace(/curatedVideos\.push\(\[id, "((?:Unverified )?[Cc]ommunity video · )" \+ id\]\);/g,(_m,prefix)=>'curatedVideos.push([id, resolvedPlaceholderTitles.get(id) ?? '+JSON.stringify(prefix)+' + id]);');
  }
  if(!updated.includes("resolvedPlaceholderTitles.get(id)"))throw Error("No matching placeholder loops");
  await writeFile(file,updated);
  console.log("Baked verified titles into worker.js. Review the diff before deployment.");
}
console.log("Unavailable and transient errors were retained for manual review. oEmbed alone cannot establish permanent deletion or actual playback.");
