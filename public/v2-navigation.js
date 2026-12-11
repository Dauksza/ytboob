(() => {
 const menu=document.querySelector(".v2-menu");
 const sidebar=document.getElementById("v2-sidebar");
 if(!menu||!sidebar)return;
 const media=window.matchMedia("(max-width:800px)");
 const key="ytboob-sidebar-collapsed";
 let desktopClosed=false;
 try{desktopClosed=localStorage.getItem(key)==="1";}catch{}
 let mobileOpen=false;
 const apply=()=>{
   const open=media.matches?mobileOpen:!desktopClosed;
   sidebar.hidden=!open;
   menu.setAttribute("aria-expanded",String(open));
 };
 menu.hidden=false;
 menu.addEventListener("click",()=>{
   if(media.matches)mobileOpen=!mobileOpen;
   else{desktopClosed=!desktopClosed;try{localStorage.setItem(key,desktopClosed?"1":"0");}catch{}}
   apply();
 });
 media.addEventListener("change",()=>{mobileOpen=false;apply();});
 sidebar.addEventListener("keydown",event=>{
   if(event.key==="Escape"&&media.matches&&mobileOpen){mobileOpen=false;apply();menu.focus();}
 });
 for(const link of sidebar.querySelectorAll("a")){
   const target=new URL(link.href,location.origin);
   if(target.pathname===location.pathname&&target.search===location.search&&!target.hash)link.setAttribute("aria-current","page");
 }
 apply();
})();
