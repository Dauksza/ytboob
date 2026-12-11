(() => {
  const shell = document.querySelector('.feed-shell[data-ads-approved="true"]');
  const notice = document.getElementById("age-notice");
  const feed = shell?.querySelector(".video-feed");
  if (!notice || !feed) return;
  const enabled = new Set((shell.dataset.adFormats ?? "native,rectangle").split(","));
  const sdk = "https://cdn.tybacogytygogi.com/sdk/v1/dd.ms.js";
  // "rectangle" remains the deployment flag for the feed position, not its format.
  const spots = {native:"eb6a84516c254c2297d622c8050dfa9c",rectangle:"80145ad65c77449f840df93bf96c05cf",additional:"4bcd722c0cbf403f946d0a0a7afd2e94"};
  let mounted = false;
  const placed = new Set();
  function record(kind) {
    fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,minimal:true}),keepalive:true}).catch(()=>{});
  }

  function insert(format, afterCard) {
    if (!enabled.has(format) || placed.has(format)) return;
    placed.add(format);
    const unit = document.createElement("li");
    unit.className = "feed-ad-unit feed-ad-wide";
    unit.setAttribute("style", "width:100%;justify-items:stretch");
    unit.dataset.format = format;
    unit.dataset.adStatus = "requested";
    unit.setAttribute("aria-label", "Advertisement");
    const label = document.createElement("small");
    label.textContent = "Advertisement";
    unit.append(label);

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.dataset.tsSpot = spots[format];
    script.dataset.tsDomain = "tybacogytygogi.com";
    if (format !== "additional") script.dataset.tsNativeResponsive = "true";
    script.defer = true;
    script.src = sdk;
    // Native widgets provide their own disclosure. No wrapper or timeout hides
    // the widget while TrafficStars is still selecting or downloading a creative.
    script.addEventListener("error", () => {
      unit.dataset.adStatus = "error";
      unit.remove();
    }, {once:true});

    afterCard.after(unit);
    let filled = false;
    const checkFill = () => {
      if (filled || !unit.isConnected) return;
      // Only a visible, substantial image is observable evidence of a creative; iframe loads alone are not fill.
      const img = unit.querySelector(".mn-thumb__img, img");
      if (!img || !img.complete || img.naturalWidth < 80 || !img.getClientRects().length) return;
      filled = true;
      unit.dataset.adStatus = "observed-creative";
      observer.disconnect();
      unit.removeEventListener("load",checkFill,true);
      record("adFilled");
    };
    const observer = new MutationObserver(checkFill);
    observer.observe(unit,{subtree:true,childList:true,attributes:true});
    unit.addEventListener("load",checkFill,true);
    unit.append(script);
    record("adRequest");
    setTimeout(()=>{observer.disconnect();unit.removeEventListener("load",checkFill,true);if(!filled)unit.dataset.adStatus="unconfirmed";},60000);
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
    const secondRow = columns <= 2 ? 2 : 3;
    if (cards.length > secondRow * columns && enabled.has("rectangle")) {
      const anchor = cards[secondRow * columns - 1];
      if (typeof IntersectionObserver === "function") {
        const near = new IntersectionObserver(entries=>{
          if (!entries.some(entry=>entry.isIntersecting)) return;
          near.disconnect();
          insert("rectangle",anchor);
        },{rootMargin:"450px 0px"});
        near.observe(anchor);
      } else insert("rectangle",anchor);
    }
    // Unidentified MasterSpot: a full-width placement on sufficiently wide feeds only.
    // Do not presume mobile support or apply native-specific attributes to the supplied tag.
    const extraRow = secondRow + 1;
    if (enabled.has("additional") && feed.clientWidth >= 728 && cards.length > extraRow * columns) {
      const anchor = cards[extraRow * columns - 1];
      if (typeof IntersectionObserver === "function") {
        const near = new IntersectionObserver(entries=>{
          if (!entries.some(entry=>entry.isIntersecting)) return;
          near.disconnect();
          if (feed.clientWidth >= 728) insert("additional",anchor);
        },{rootMargin:"450px 0px"});
        near.observe(anchor);
      } else insert("additional",anchor);
    }
  }

  document.addEventListener("ytboob:acknowledged",event=>{if(event.detail.mode==="ads")requestAnimationFrame(mount);});
  if (notice.hidden) mount();
})();
