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
  const spot = {native:"eb6a84516c254c2297d622c8050dfa9c",rectangle:"17df411bb2294ede9328598b19649662"};
  let mounted = false;
  function hasCreative(root,depth=0) {
    if(depth>3)return false;
    return [...root.querySelectorAll("img,video,canvas,svg,iframe,a,[class*='__img']")].some(child=>{
      const rect=child.getBoundingClientRect();
      if(rect.width<24||rect.height<12)return false;
      if(child.tagName==="IMG")return child.complete&&child.naturalWidth>2;
      if(child.tagName==="IFRAME"){
        // TrafficStars can write the banner document into an about:blank iframe.
        try {
          if(child.contentDocument)return hasCreative(child.contentDocument,depth+1);
        } catch {}
        const srcdoc=child.getAttribute("srcdoc");
        return /^https?:/.test(child.getAttribute("src")||"")||
          Boolean(srcdoc&&/<(?:img|video|canvas|svg|iframe|a)(?:\s|>)/i.test(srcdoc));
      }
      if(child.tagName==="A")return Boolean(child.textContent.trim());
      if(child.matches("[class*='__img']")){
        return child.ownerDocument.defaultView.getComputedStyle(child).backgroundImage!=="none";
      }
      return true;
    });
  }
  function unit(format, tag) {
    if(!enabled.has(format)||used.has(format))return null;
    used.add(format);
    const el=document.createElement(tag);
    el.className="feed-ad-unit";
    if(format==="native")el.setAttribute("style","width:100%;justify-items:stretch");
    el.dataset.format=format;
    el.dataset.adStatus="requested";
    const label=document.createElement("small");
    label.textContent="Advertisement";
    if(format==="native")label.setAttribute("style","justify-self:center");
    label.hidden=true;
    el.append(label);
    const script=document.createElement("script");
    script.async=true;
    script.defer=true;
    script.setAttribute("data-cfasync","false");
    script.dataset.tsSpot=spot[format];
    script.dataset.tsDomain="tybacogytygogi.com";
    if(format==="native")script.dataset.tsNativeResponsive="true";
    script.src=sdk;
    let failed = false;
    let observer;
    let timer;
    const checks=[];
    function remove() {
      clearTimeout(timer);
      checks.forEach(clearTimeout);
      observer?.disconnect();
      if(el.parentElement===top)top.hidden=true;
      el.remove();
    }
    function check() {
      if(!hasCreative(el))return;
      el.dataset.adStatus="creative-detected";
      label.hidden=false;
      clearTimeout(timer);
      checks.forEach(clearTimeout);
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
    // Mutations inside an SDK-owned document do not bubble to the directory.
    [1000,4000,9000].forEach(delay=>checks.push(setTimeout(check,delay)));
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
