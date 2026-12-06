(() => {
  const shell = document.querySelector('.feed-shell[data-ads-approved="true"]');
  const notice = document.getElementById("age-notice");
  if (!shell || !notice) return;
  const feed = shell.querySelector(".video-feed");
  const rail = shell.querySelector(".feed-ad-rail");
  const top = shell.querySelector(".feed-ad-top");
  const enabled = new Set((shell.dataset.adFormats ?? "native,rectangle").split(","));
  const used = new Set(), pending = new Map();
  const debug = new URLSearchParams(location.search).has("addebug");
  let mounted = false;
  function status(unit, value) {
    unit.dataset.adStatus = value;
    if (debug) console.info("[YTBOOB ads]", unit.dataset.format, value);
  }
  function remove(unit) {
    const parent=unit.parentElement;
    unit.remove();
    if (parent && !parent.children.length && parent.matches(".feed-ad-top,.feed-ad-rail")) parent.hidden=true;
  }
  window.addEventListener("message", event => {
    if (event.origin !== "https://ads.ytboob.net") return;
    const unit=pending.get(event.source);
    if(!unit) return;
    const type=event.data?.type;
    if(type==="ytboob-ad-content") status(unit,"creative-detected");
    else if(type==="ytboob-ad-frame") {
      if(unit.dataset.adStatus!=="creative-detected") status(unit,"creative-frame-unverified");
    } else if(type==="ytboob-ad-script-loaded") {
      if(unit.dataset.adStatus==="requested") {
        status(unit,"script-loaded");
        setTimeout(()=>{
          if(unit.dataset.adStatus!=="script-loaded")return;
          pending.delete(event.source);
          status(unit,"no-creative-detected");remove(unit);
        },6500);
      }
    } else if(type==="ytboob-ad-script-error") {
      status(unit,"script-error");pending.delete(event.source);remove(unit);
    }
  });
  function request(unit) {
    if(unit.dataset.adStatus!=="waiting") return;
    const frame=unit.querySelector("iframe");
    if(!unit.getClientRects().length)return;
    status(unit,"requested");
    pending.set(frame.contentWindow,unit);
    frame.src="https://ads.ytboob.net/ad-frame/"+unit.dataset.format;
    const source=frame.contentWindow;
    setTimeout(()=>{
      pending.delete(source);
      const value=unit.dataset.adStatus;
      if(value==="creative-detected"||value==="creative-frame-unverified") return;
      status(unit,"no-creative-detected");remove(unit);
    },18000);
  }
  const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){if(!isIntersecting)continue;observer.unobserve(target);request(target);}
  },{rootMargin:"250px"}):null;
  function unit(format,width,height,wide=false,tag="li") {
    if(!enabled.has(format)||used.has(format))return null; // One placement key per page.
    used.add(format);
    const el=document.createElement(tag);
    el.className="feed-ad-unit"+(wide?" feed-ad-wide":"");
    el.dataset.format=format;el.dataset.adStatus="waiting";
    const label=document.createElement("small");label.textContent="Advertisement";
    const frame=document.createElement("iframe");
    frame.title=format+" advertisement";frame.width=width;frame.height=height;
    frame.referrerPolicy="origin";
    frame.setAttribute("sandbox","allow-scripts allow-same-origin");
    el.append(label,frame);return el;
  }
  function observe(el){if(observer)observer.observe(el);else request(el);}
  function append(parent,format,width,height,eager=false){
    const el=unit(format,width,height,false,"div");if(!el)return;
    parent.hidden=false;parent.append(el);
    if(eager)request(el);else observe(el);
  }
  function insert(cards,after,format,width,height,wide=false){
    if(!cards.length)return;
    const el=unit(format,width,height,wide);if(!el)return;
    cards[Math.min(after,cards.length)-1].after(el);observe(el);
  }
  function mount(){
    if(mounted||!notice.hidden)return;
    mounted=true;
    const cards=[...feed.querySelectorAll(".feed-card")];if(!cards.length)return;
    const width=feed.clientWidth;
    const desktop=window.innerWidth>1100&&width>=820;
    // Native is the historically productive placement; give it early visibility.
    if(width>=300)append(top,"native",Math.min(width,720),250,true);
    if(desktop){append(rail,"tallRail",160,600,true);append(rail,"shortRail",160,300);}
    const available=feed.clientWidth;
    if(available>=300)insert(cards,3,"rectangle",300,250);
    if(available>=728)insert(cards,8,"leaderboard",728,90,true);
    if(available>=468)insert(cards,16,"banner",468,60,true);
    if(!desktop&&available>=320)insert(cards,available>=468?21:8,"mobile",320,50,true);
  }
  function schedule(){requestAnimationFrame(mount);}
  if(notice.hidden)schedule();else document.getElementById("age-accept").addEventListener("click",schedule,{once:true});
})();
