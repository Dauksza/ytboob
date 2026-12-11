(() => {
  const shell = document.querySelector('.feed-shell[data-ads-approved="true"]');
  const notice = document.getElementById("age-notice");
  const feed = shell?.querySelector(".video-feed");
  if (!notice || !feed) return;
  const enabled = new Set((shell.dataset.adFormats ?? "native,rectangle").split(","));
  const sdk = "https://cdn.tybacogytygogi.com/sdk/v1/dd.ms.js";
  // "rectangle" remains the deployment flag for the feed position, not its format.
  const spots = {native:"eb6a84516c254c2297d622c8050dfa9c",rectangle:"80145ad65c77449f840df93bf96c05cf"};
  let mounted = false;
  function record(kind) {
    fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,minimal:true}),keepalive:true}).catch(()=>{});
  }

  function insert(format, afterCard) {
    if (!enabled.has(format)) return;
    const unit = document.createElement("li");
    unit.className = "feed-ad-unit feed-ad-wide";
    unit.setAttribute("style", "width:100%;justify-items:stretch");
    unit.dataset.format = format;
    unit.setAttribute("aria-label", "Advertisement");
    const label = document.createElement("small");
    label.textContent = "Advertisement";
    unit.append(label);

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.dataset.tsSpot = spots[format];
    script.dataset.tsDomain = "tybacogytygogi.com";
    script.dataset.tsNativeResponsive = "true";
    script.src = sdk;
    // Native widgets provide their own disclosure. No wrapper or timeout hides
    // the widget while TrafficStars is still selecting or downloading a creative.
    script.addEventListener("error", () => {
      unit.remove();
    }, {once:true});

    afterCard.after(unit);
    let filled = false;
    const checkFill = () => {
      if (filled || !unit.isConnected) return;
      const img = unit.querySelector(".mn-thumb__img");
      if (!img || !img.complete || !img.naturalWidth || !img.getClientRects().length) return;
      filled = true;
      observer.disconnect();
      unit.removeEventListener("load",checkFill,true);
      record("adFilled");
    };
    const observer = new MutationObserver(checkFill);
    observer.observe(unit,{subtree:true,childList:true,attributes:true});
    unit.addEventListener("load",checkFill,true);
    unit.append(script);
    record("adRequest");
    setTimeout(()=>{observer.disconnect();unit.removeEventListener("load",checkFill,true);},60000);
  }

  function mount() {
    if (mounted || !notice.hidden) return;
    const cards = [...feed.querySelectorAll(".feed-card")];
    if (cards.length < 3) return;
    mounted = true;
    const columns = Number.parseInt(window.getComputedStyle(feed).getPropertyValue("--feed-columns"), 10) || 2;
    // Finish a row before the first ad, and leave two more video rows before the second.
    // Short results never end with an ad or show two adjacent ads.
    if (cards.length > columns) insert("native", cards[columns - 1]);
    if (cards.length > 3 * columns && enabled.has("rectangle")) {
      const anchor = cards[3 * columns - 1];
      if (typeof IntersectionObserver === "function") {
        const near = new IntersectionObserver(entries=>{
          if (!entries.some(entry=>entry.isIntersecting)) return;
          near.disconnect();
          insert("rectangle",anchor);
        },{rootMargin:"600px 0px"});
        near.observe(anchor);
      } else insert("rectangle",anchor);
    }
  }

  document.addEventListener("ytboob:acknowledged",event=>{if(event.detail.mode==="ads")requestAnimationFrame(mount);});
  if (notice.hidden) mount();
})();
