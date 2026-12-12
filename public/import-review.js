(() => {
const byId=id=>document.getElementById(id), files=byId("files"), status=byId("status"), result=byId("result");
const auditRows=byId("audit-rows"), allRecords=byId("all-records"), showAll=byId("show-all");
let payload=[];
function unwrap(value){
 if(Array.isArray(value)) return value;
 if(value&&typeof value==="object"){
  for(const key of ["videos","items","records","results","data"]) if(Array.isArray(value[key])) return value[key];
  return [value];
 }
 return [];
}
function displayValue(row,names){
 if(typeof row==="string") return names.includes("url")?row:"";
 if(!row||typeof row!=="object") return "";
 for(const name of names){const v=row[name];if(typeof v==="string"&&v.trim())return v.trim()}
 return "";
}
function setAuditOpen(open){
 allRecords.hidden=!open;showAll.setAttribute("aria-expanded",String(open));showAll.textContent=open?"Hide full list":"Show all records";
 if(!open)return;
 const table=document.createElement("table"),head=document.createElement("thead"),headings=document.createElement("tr"),body=document.createElement("tbody");
 for(const heading of ["#","File","Video ID / URL","Title","Creator"]){const th=document.createElement("th");th.scope="col";th.textContent=heading;headings.append(th)}head.append(headings);
 let n=0;
 for(const group of payload)for(const row of group.rows){
  const tr=document.createElement("tr"),id=displayValue(row,["video_id","videoId","youtube_id","youtubeId","id","youtube_url","youtubeUrl","video_url","videoUrl","watch_url","watchUrl","url","link","href"]);
  const title=displayValue(row,["youtube_title","youtubeTitle","video_title","videoTitle","title","name"]);
  const creator=displayValue(row,["author_name","authorName","creator","channel","channel_name","channelName"]);
  for(const value of [++n,group.file,id,title,creator]){const td=document.createElement("td");td.textContent=String(value||"");tr.append(td)}body.append(tr)
 }
 table.append(head,body);auditRows.replaceChildren(table)
}
showAll.addEventListener("click",()=>setAuditOpen(allRecords.hidden));
files.addEventListener("change",async()=>{
 payload=[];auditRows.replaceChildren();setAuditOpen(false);result.textContent="";let count=0;
 try{
  for(const file of files.files){
   if(file.size>1048576)throw Error("Each file must be under 1 MiB.");
   const parsed=JSON.parse(await file.text()),rows=unwrap(parsed);
   if(!rows.length)throw Error(file.name+": no import records found.");
   count+=rows.length;if(count>1000)throw Error("Maximum 1000 records per selection.");
   payload.push({file:file.name,rows});
  }
  status.textContent=count+" records loaded. Final validation and deduplication happen when you publish.";
 }catch(e){payload=[];status.textContent=e.message}finally{showAll.disabled=!payload.length}
});
async function call(method,body){
 const r=await fetch("/api/import-review",{method,headers:{"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
 const data=await r.json();if(!r.ok)throw Error(data.error||"Request failed.");return data
}
byId("stage").addEventListener("click",async()=>{
 try{
  const rows=payload.flatMap(group=>group.rows);if(!rows.length)throw Error("No records loaded.");
  result.textContent="Publishing…";
  const data=await call("POST",rows);
  result.textContent="Published "+data.published+" live record"+(data.published===1?"":"s")+"; "+data.duplicates+" duplicate"+(data.duplicates===1?"":"s")+"; "+data.rejected+" rejected.";
 }catch(e){result.textContent=e.message}
});
byId("queue").addEventListener("click",async()=>{
 try{const data=await call("GET");result.textContent=data.published+" imported records are currently live."}catch(e){result.textContent=e.message}
});
})();