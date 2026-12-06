(() => {
  // DIRECTORY_ADS_ENABLED controls mounting; the switch does not certify platform eligibility.
  const shell = document.querySelector('.feed-shell[data-ads-approved="true"]');
  const notice = document.getElementById("age-notice");
  if (!shell || !notice) return;
  const feed = shell.querySelector(".video-feed");
  const rail = shell.querySelector(".feed-ad-rail");
  const top = shell.querySelector(".feed-ad-top");
  const MAX_SLOTS = 12;
  let slots = 0, mounted = false;
  const pending = new Map();
  window.addEventListener("message", event => {
    if (event.origin !== "https://ads.ytboob.net" || event.data?.type !== "ytboob-ad-content") return;
    const unit = pending.get(event.source);
    if (unit) { pending.delete(event.source); unit.dataset.loaded = "true"; }
  });
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.hidden || !target.getClientRects().length) continue;
      const frame = target.querySelector("iframe");
      frame.src = "https://ads.ytboob.net/ad-frame/" + target.dataset.format;
      const source = frame.contentWindow;
      pending.set(source,target);
      setTimeout(() => {
        if (pending.has(source)) { pending.delete(source); const parent=target.parentElement; if(parent?.matches("li.feed-ad-unit")) parent.remove(); else { target.remove(); if(parent && !parent.children.length) parent.hidden=true; } }
      }, 8000);
    }
  }, {rootMargin:"150px"});
  function unit(format,width,height,wide=false) {
    if(slots>=MAX_SLOTS) return null;
    slots++;
    const el=document.createElement("div");
    el.className="feed-ad-unit"+(wide?" feed-ad-wide":"");
    el.dataset.format=format;
    const label=document.createElement("small");label.textContent="Advertisement";
    const frame=document.createElement("iframe");frame.title=format+" advertisement";
    frame.width=width;frame.height=height;frame.referrerPolicy="origin";
    frame.setAttribute("sandbox","allow-scripts allow-same-origin");
    el.append(label,frame);return el;
  }
  function append(parent,format,width,height) {
    const el=unit(format,width,height);if(!el)return;
    parent.hidden=false;parent.append(el);observer.observe(el);
  }
  function mount(){
    if(mounted||!notice.hidden)return;
    mounted=true;
    const width=feed.clientWidth;
    const cards=[...feed.querySelectorAll(".feed-card")];
    const banner=width>=728?["leaderboard",728,90]:width>=468?["banner",468,60]:width>=320?["mobile",320,50]:null;
    if(banner)append(top,...banner);
    if(window.innerWidth>1100&&width>=640){append(rail,"tallRail",160,600);append(rail,"shortRail",160,300);}
    for(let i=0;i<cards.length;i++){
      if((i+1)%4===0&&width>=300){
        const el=unit("rectangle",300,250);if(el){const li=document.createElement("li");li.className="feed-ad-unit";li.append(el);cards[i].after(li);observer.observe(el);}
      }
      if((i+1)===8||(i+1)===20){
        const el=unit("native",Math.min(720,width),250,true);if(el){const li=document.createElement("li");li.className="feed-ad-wide feed-ad-unit";li.append(el);cards[i].after(li);observer.observe(el);}
      }
    }
    if(banner&&cards.length>=24){const el=unit(...banner,true);if(el){const li=document.createElement("li");li.className="feed-ad-wide feed-ad-unit";li.append(el);feed.append(li);observer.observe(el);}}
  }
  if(notice.hidden)mount();else document.getElementById("age-accept").addEventListener("click",mount,{once:true});
})();
