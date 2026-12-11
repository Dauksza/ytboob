(() => {
const byId=id=>document.getElementById(id), files=byId("files"), status=byId("status"), rows=byId("rows"), result=byId("result");
const candidates=new Map(), selectAll=byId("select-all");
function syncSelection(){const boxes=[...rows.querySelectorAll("input[type=checkbox]")];const n=boxes.filter(x=>x.checked).length;selectAll.disabled=!boxes.length;selectAll.checked=boxes.length>0&&n===boxes.length;selectAll.indeterminate=n>0&&n<boxes.length;}
selectAll.addEventListener("change",()=>{for(const box of rows.querySelectorAll("input[type=checkbox]"))box.checked=selectAll.checked;syncSelection();});
rows.addEventListener("change",syncSelection);
const excluded=/\b(?:nudes?|nudity|naked|nsfw|uncensored|explicit|porn\w*|sex\w*|fetish\w*|nip\s*slip|slips?|see[\s-]*through|upskirt|voyeur\w*|leak\w*|cameltoe|breasts?|boobs?|titties|tits|panties|underage|minors?|teens?|children|child|kids?|junior|age[\s-]*restricted)\b/i;
const topic=/\b(?:yoga|pilates|fitness|stretch\w*|swimwear|swimsuit|bikini|fashion|runway|lookbook|documentary|film|dance|art|photography|drawing|music)\b/i;
files.addEventListener("change",async()=>{
 candidates.clear();rows.replaceChildren();syncSelection();result.textContent="";let count=0,invalid=0,duplicate=0,held=0;
 const seen=new Set(), blocked=new Set();
 try{
 for(const file of files.files){
  if(file.size>1048576)throw Error("Each file must be under 1 MiB.");
  const batch=JSON.parse(await file.text());if(!Array.isArray(batch))throw Error("Expected a JSON array.");
  for(const r of batch){
   if(++count>1000)throw Error("Maximum 1000 records per selection.");
   if(!r||typeof r.video_id!=="string"||! /^[\w-]{11}$/.test(r.video_id)||r.youtube_url!=="https://www.youtube.com/watch?v="+r.video_id||typeof r.youtube_title!=="string"||!r.youtube_title.trim()||r.youtube_title.length>200){invalid++;continue;}
   if(seen.has(r.video_id))duplicate++;seen.add(r.video_id);
   const context=[r.youtube_title,r.reddit_title,r.sub_collection,r.category,r.author_name].filter(v=>typeof v==="string").join(" ");
   if(excluded.test(context)||!topic.test(r.youtube_title)){blocked.add(r.video_id);candidates.delete(r.video_id);held++;continue;}
   if(!blocked.has(r.video_id))candidates.set(r.video_id,r);
  }
 }
 status.textContent=count+" records · "+duplicate+" duplicates · "+invalid+" invalid · "+held+" held by screening · "+candidates.size+" candidates for review.";
 for(const [id,r] of candidates){
  const label=document.createElement("label");label.style.display="block";
  const input=document.createElement("input");input.type="checkbox";input.value=id;
  label.append(input,document.createTextNode(" Submit for review: "+r.youtube_title+" ("+(r.author_name||"unknown creator")+")"));rows.append(label);
 }
 }catch(e){candidates.clear();rows.replaceChildren();status.textContent=e.message;}finally{syncSelection();}
});
async function call(method,body){
 const r=await fetch("/api/import-review",{method,headers:{"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
 const data=await r.json();if(!r.ok)throw Error(data.error||"Request failed.");return data;
}
byId("stage").addEventListener("click",async()=>{
 try{const selected=[...rows.querySelectorAll("input:checked")].map(x=>candidates.get(x.value));if(!selected.length)throw Error("Select records first.");const data=await call("POST",selected);result.textContent="Staged "+data.staged+" pending records; "+data.duplicates+" duplicate; "+data.rejected+" rejected; "+data.capacity+" over capacity; "+(data.rateLimited||0)+" over daily limit. Nothing published.";}catch(e){result.textContent=e.message;}
});
byId("queue").addEventListener("click",async()=>{try{const data=await call("GET");result.textContent=data.count+" records pending review. Nothing published.";}catch(e){result.textContent=e.message;}});
})();