/* DTube-derived layout adapter, modified 2026-12-11; GPL-3.0. No blockchain services. */
const validId=id=>typeof id==="string"&&/^[A-Za-z0-9_-]{11}$/.test(id);
export function normalizeRows(value){return Array.isArray(value)?value.filter(v=>v&&validId(v.id)&&typeof v.title==="string"&&typeof v.category==="string").map(({id,title,category})=>({id,title,category})):[]}
export function catalogUrl({sort="mixed",q="",category="",page=1}={}){const p=new URLSearchParams({format:"json"});if(sort==="recent"||sort==="title")p.set("sort",sort);if(q)p.set("q",q.slice(0,160));if(category)p.set("category",category);if(Number.isInteger(page)&&page>1)p.set("page",String(page));return "/directory?"+p.toString()}
if(typeof document!=="undefined")start();
function start(){
 const content=document.querySelector("#content"),gate=document.querySelector("#age-notice"),sidebar=document.querySelector("#sidebar"),article=document.querySelector(".article"),menu=document.querySelector(".sidebartoggleicon"),form=document.querySelector(".searchForm"),media=window.matchMedia("(max-width:760px)");
 const p=new URLSearchParams(location.search),view=p.get("view")||(location.pathname==="/directory"?"search":"home"),query=p.get("q")||"",category=p.get("category")||"",sort=p.get("sort")||"mixed",page=Math.max(1,parseInt(p.get("page"),10)||1);
 let mounted=false;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const link=(text,href,cls)=>{const n=el("a",cls,text);n.href=href;return n};
 const url=(view,params={})=>"/?"+new URLSearchParams({view,...params});
 const storage={read(key){try{return JSON.parse(localStorage.getItem("dtube-port-"+key))||null}catch{return null}},write(key,value){try{localStorage.setItem("dtube-port-"+key,JSON.stringify(value));return true}catch{return false}}};
 const saved=()=>normalizeRows(storage.read("saved")),history=()=>normalizeRows(storage.read("history"));
 const save=(rows)=>storage.write("saved",rows.slice(0,200));
 const historyEnabled=()=>storage.read("history-enabled")===true;
 const remember=row=>{if(historyEnabled())storage.write("history",[row,...history().filter(x=>x.id!==row.id)].slice(0,100))};
 const toggleSidebar=open=>{sidebar.hidden=!open;article.classList.toggle("mainsided",open&&!media.matches);menu.setAttribute("aria-expanded",String(open))};
 toggleSidebar(!media.matches);media.addEventListener("change",()=>toggleSidebar(!media.matches));menu.addEventListener("click",()=>toggleSidebar(sidebar.hidden));
 sidebar.addEventListener("keydown",e=>{if(e.key==="Escape"&&media.matches){toggleSidebar(false);menu.focus()}});
 const theme=document.querySelector("#theme");document.body.classList.toggle("nightmode",storage.read("dark")===true);theme.addEventListener("click",()=>storage.write("dark",document.body.classList.toggle("nightmode")));
 for(const a of sidebar.querySelectorAll("[data-view]"))if(a.dataset.view===view)a.setAttribute("aria-current","page");
 form.elements.q.value=query;form.addEventListener("submit",e=>{e.preventDefault();location.href=url("search",{q:form.elements.q.value.trim().slice(0,160)})});
 const categories=["Documentary","Film","Figure drawing","Photography","Body painting","Yoga","Music","Fashion","Dance"];
 const cats=document.querySelector("#categories");for(const c of categories)cats.append(link(c,url("search",{category:c})));
 async function list(options){const response=await fetch(catalogUrl(options),{headers:{Accept:"application/json"}});if(!response.ok)throw Error("Catalog returned "+response.status);const data=await response.json();return {rows:normalizeRows(data.videos),pages:Number(data.pages)||1,total:Number(data.total)||0,degraded:data.degraded===true}}
 function card(row){const node=el("article","videosnap wid-ful"),thumb=el("div","videosnapsnap wid-ful"),play=link("",url("video",{id:row.id,title:row.title,category:row.category})),img=el("img","sprite");img.src="https://i.ytimg.com/vi/"+row.id+"/hqdefault.jpg";img.alt="";img.loading="lazy";play.setAttribute("aria-label","Open "+row.title);play.append(img);thumb.append(play);
 const b=el("button","snapbutton",saved().some(v=>v.id===row.id)?"✓":"＋");b.type="button";b.setAttribute("aria-label","Toggle watch later for "+row.title);b.setAttribute("aria-pressed",String(saved().some(v=>v.id===row.id)));b.addEventListener("click",()=>{const old=saved(),has=old.some(v=>v.id===row.id);if(!save(has?old.filter(v=>v.id!==row.id):[row,...old])){b.textContent="!";return}b.textContent=has?"＋":"✓";b.setAttribute("aria-pressed",String(!has));if(view==="saved"&&has)node.remove()});thumb.append(b);
 const box=el("div","boxdisplayer"),title=el("div","videosnaptitle");title.append(link(row.title,play.href,"customtitlelink"));box.append(title);const author=el("div","videosnapauthor");author.append(link(row.category,url("search",{category:row.category})));node.append(thumb,box,author);return node}
 function shelf(title,rows,href){const section=el("section"),header=el("div","ui left aligned grid shelf-header"),heading=el("h2","block-header");heading.append(link(title,href));header.append(heading,link("Show all",href,"show-all"));const track=el("div","shelf-track owl-theme wid-ful");for(const row of rows)track.append(card(row));section.append(header,rows.length?track:el("p","port-status","No videos available."),el("div","ui divider"));content.append(section)}
 function grid(title,rows){content.append(el("h2","mb-2",title));const g=el("div","port-grid");for(const row of rows)g.append(card(row));content.append(rows.length?g:el("p","port-status","No videos available."))}
 function submit(){
  content.append(el("h2","","Submit a video"));
  content.append(el("p","","Share a public YouTube link. The existing server-side validation and duplicate checks are unchanged."));
  const form=el("form","port-submit"),video=el("input"),handle=el("input"),button=el("button","port-action","Share link"),status=el("p","port-status");
  form.method="post";form.action="/directory";
  video.type="url";video.name="video";video.required=true;video.maxLength=2048;video.placeholder="https://www.youtube.com/watch?v=…";video.setAttribute("aria-label","YouTube video URL");
  handle.name="handle";handle.minLength=3;handle.maxLength=24;handle.placeholder="contest handle (optional)";handle.setAttribute("aria-label","Contest handle");
  button.type="submit";form.append(video,handle,button);content.append(form);
  const result=p.get("submission");const messages={duplicate:"This video is already listed.",credited:"Video added and credited to your contest handle.",added:"Video added.","contest-closed":"Video added. The contest has ended."};
  if(messages[result]){status.textContent=messages[result];content.append(status)}
}
function settings(){content.append(el("h2","","Settings"));const label=el("label"),check=el("input");check.type="checkbox";check.checked=historyEnabled();label.append(check,document.createTextNode(" Keep watch history on this device"));check.addEventListener("change",()=>{storage.write("history-enabled",check.checked);if(!check.checked)storage.write("history",[])});content.append(label,el("p","","Watch later and optional history are stored locally, not in an account."));const clear=el("button","port-action","Clear local history");clear.addEventListener("click",()=>{storage.write("history",[]);clear.textContent="History cleared"});content.append(clear)}
 async function render(){content.replaceChildren();try{
 if(view==="settings"){settings();return}
 if(view==="submit"){submit();return}
 if(view==="saved"){grid("Watch later",saved());return}
 if(view==="history"){grid("Watch again",history());if(!historyEnabled())content.append(link("Enable local history in Settings",url("settings")));return}
 if(view==="video"){const id=p.get("id");if(!validId(id))throw Error("Invalid video ID");const row={id,title:p.get("title")||"Video",category:p.get("category")||""};const wrapper=el("div","port-player"),left=el("section"),right=el("aside"),iframe=el("iframe");iframe.title=row.title;iframe.allowFullscreen=true;iframe.allow="encrypted-media; picture-in-picture; fullscreen";iframe.referrerPolicy="strict-origin-when-cross-origin";const play=el("button","port-action","Play video");play.addEventListener("click",()=>{iframe.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1";iframe.hidden=false;play.hidden=true;remember(row)});iframe.hidden=true;left.append(play,iframe,el("h1","",row.title),link("Open original on YouTube","https://www.youtube.com/watch?v="+id));right.append(el("h3","","Recently added"));wrapper.append(left,right);content.append(wrapper);const recent=await list({sort:"recent"});for(const v of recent.rows.filter(v=>v.id!==id).slice(0,6))right.append(card(v));return}
 if(view==="home"){const [mixed,recent]=await Promise.all([list(),list({sort:"recent"})]);shelf("Browse videos",mixed.rows,url("search"));shelf("Recently added",recent.rows,url("recent"));if(saved().length)shelf("Watch later",saved(),url("saved"));if(historyEnabled()&&history().length)shelf("Watch again",history(),url("history"));return}
 const activeSort=view==="recent"?"recent":(sort==="recent"||sort==="title"?sort:"mixed");const data=await list({sort:activeSort,q:query,category,page});grid(view==="recent"?"Recently added":query?"Search results: "+query:category||"All videos",data.rows);const nav=el("nav","port-pagination");if(page>1)nav.append(link("Previous",url(view,{q:query,category,sort:activeSort,page:page-1})));nav.append(el("span","",page+" / "+data.pages));if(page<data.pages)nav.append(link("Next",url(view,{q:query,category,sort:activeSort,page:page+1})));content.append(nav);
 }catch(err){content.append(el("p","port-status","Unable to load: "+err.message));const retry=el("button","port-action","Retry");retry.addEventListener("click",render);content.append(retry)}}
 const mount=()=>{if(mounted||!gate.hidden)return;mounted=true;render().finally(()=>document.dispatchEvent(new CustomEvent("ytboob:dtube-rendered")))};document.addEventListener("ytboob:acknowledged",mount);mount();
}
