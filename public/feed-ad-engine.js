(() => {
  const shell = document.querySelector('.feed-shell[data-ads-approved="true"]');
  const notice = document.getElementById("age-notice");
  if (!shell || !notice) return;
  const feed = shell.querySelector(".video-feed");
  const top = shell.querySelector(".feed-ad-top");
  if (!feed || !top) return;
  const enabled = new Set((shell.dataset.adFormats ?? "native,rectangle").split(","));
  const used = new Set();
  const sdk = "https://cdn.tybacogytygogi.com/sdk/v1/dd.ms.js";
  const spot = {native:"5e6540a35aa546aa8bdef0fb52cfb0c8",rectangle:"17df411bb2294ede9328598b19649662"};
  let mounted = false;
  function unit(format, tag) {
    if(!enabled.has(format)||used.has(format))return null;
    used.add(format);
    const el=document.createElement(tag);
    el.className="feed-ad-unit";
    el.dataset.format=format;
    el.dataset.adStatus="requested";
    const label=document.createElement("small");
    label.textContent="Advertisement";
    label.hidden=true;
    el.append(label);
    const script=document.createElement("script");
    script.async=true;
    script.defer=true;
    script.setAttribute("data-cfasync","false");
    script.dataset.tsSpot=spot[format];
    script.dataset.tsDomain="tybacogytygogi.com";
    script.src=sdk;
    let failed = false;
    let observer;
    let timer;
    function remove() {
      clearTimeout(timer);
      observer?.disconnect();
      if(el.parentElement===top)top.hidden=true;
      el.remove();
    }
    function check() {
      const rendered = [...el.querySelectorAll("img,video,canvas,iframe,a")].some(child=>{
        const rect = child.getBoundingClientRect();
        if(rect.width<24||rect.height<12)return false;
        if(child.tagName==="IMG")return child.complete&&child.naturalWidth>2;
        if(child.tagName==="IFRAME")return /^https?:/.test(child.src)||child.hasAttribute("srcdoc");
        if(child.tagName==="A")return Boolean(child.textContent.trim());
        return true;
      });
      if(!rendered)return;
      el.dataset.adStatus="creative-detected";
      label.hidden=false;
      clearTimeout(timer);
      observer?.disconnect();
    }
    script.addEventListener("load",()=>{
      if(el.dataset.adStatus==="requested")el.dataset.adStatus="script-loaded";
      check();
    },{once:true});
    script.addEventListener("error",()=>{failed=true;remove();},{once:true});
    if(typeof MutationObserver==="function"){
      observer=new MutationObserver(check);
      observer.observe(el,{childList:true,subtree:true,attributes:true});
    }
    el.addEventListener("load",check,true);
    timer=setTimeout(()=>{
      if(!failed)check();
      if(el.dataset.adStatus!=="creative-detected")remove();
    },18000);
    el.append(script);
    return el;
  }
  function mount(){
    if(mounted||!notice.hidden)return;
    mounted=true;
    const cards=[...feed.querySelectorAll(".feed-card")];
    if(!cards.length||feed.clientWidth<300)return;
    const first=unit("native","div");
    const second=unit("rectangle","li");
    if(first){top.hidden=false;top.append(first);}
    if(second)cards[Math.min(3,cards.length)-1].after(second);
  }
  function schedule(){requestAnimationFrame(mount);}
  if(notice.hidden)schedule();else document.getElementById("age-accept")?.addEventListener("click",schedule,{once:true});
})();
