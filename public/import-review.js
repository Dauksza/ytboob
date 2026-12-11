(() => {
const byId=id=>document.getElementById(id), files=byId("files"), status=byId("status"), result=byId("result");
const auditRows=byId("audit-rows"), allRecords=byId("all-records"), showAll=byId("show-all");
let audit=[];
function setAuditOpen(open){
 allRecords.hidden=!open;showAll.setAttribute("aria-expanded",String(open));showAll.textContent=open?"Hide full list":"Show all records";
 if(!open)return;
 const table=document.createElement("table"), head=document.createElement("thead"), headings=document.createElement("tr"), body=document.createElement("tbody");
 for(const heading of ["#","File","Video ID","Original title","Creator","Status"]){const th=document.createElement("th");th.scope="col";th.textContent=heading;headings.append(th);}
 head.append(headings);
 for(const entry of audit){
  const tr=document.createElement("tr");
  for(const value of [entry.number,entry.file,entry.row?.video_id,entry.row?.youtube_title,entry.row?.author_name,entry.reason||"Accepted"]){
   const td=document.createElement("td");td.textContent=typeof value==="string"||typeof value==="number"?String(value):"";tr.append(td);
  }
  body.append(tr);
 }
 table.append(head,body);auditRows.replaceChildren(table);
}
showAll.addEventListener("click",()=>setAuditOpen(allRecords.hidden));
let valid=[];
files.addEventListener("change",async()=>{
 valid=[];audit=[];auditRows.replaceChildren();setAuditOpen(false);result.textContent="";let count=0,invalid=0,duplicate=0;
 const seen=new Set();
 try{
  for(const file of files.files){
   if(file.size>1048576)throw Error("Each file must be under 1 MiB.");
   const batch=JSON.parse(await file.text());if(!Array.isArray(batch))throw Error("Expected a JSON array.");
   for(const r of batch){
    if(++count>1000)throw Error("Maximum 1000 records per selection.");
    const entry={number:count,file:file.name,row:r,reason:""};
    if(!r||typeof r.video_id!=="string"||! /^[\w-]{11}$/.test(r.video_id)||r.youtube_url!=="https://www.youtube.com/watch?v="+r.video_id||typeof r.youtube_title!=="string"||!r.youtube_title.trim()||r.youtube_title.length>200){entry.reason="Invalid ID, URL or title";invalid++;audit.push(entry);continue;}
    if(seen.has(r.video_id)){duplicate++;entry.reason="Duplicate ID";audit.push(entry);continue;}
    seen.add(r.video_id);
    valid.push(r);audit.push(entry);
   }
  }
  status.textContent=count+" records · "+duplicate+" duplicates · "+invalid+" invalid · "+valid.length+" ready to stage.";
 }catch(e){valid=[];status.textContent=e.message;}finally{showAll.disabled=!audit.length;}
});
async function call(method,body){
 const r=await fetch("/api/import-review",{method,headers:{"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
 const data=await r.json();if(!r.ok)throw Error(data.error||"Request failed.");return data;
}
byId("stage").addEventListener("click",async()=>{
 try{if(!valid.length)throw Error("No valid records to stage.");const data=await call("POST",valid);result.textContent="Staged "+data.staged+" pending records; "+data.duplicates+" duplicate; "+data.rejected+" rejected; "+data.capacity+" over capacity; "+(data.rateLimited||0)+" over daily limit. Nothing published.";}catch(e){result.textContent=e.message;}
});
byId("queue").addEventListener("click",async()=>{try{const data=await call("GET");result.textContent=data.count+" records pending review. Nothing published.";}catch(e){result.textContent=e.message;}});
})();
