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
    script.dataset.tsNativeResponsive = "true";
    script.defer = true;
    script.src = sdk;
    // Allow the provider time to render, then collapse slots that remain empty.
    const debug = new URLSearchParams(location.search).has("addebug");
    const log = (state) => { if (debug) console.info("[ads]", format, state); };
    script.addEventListener("load", () => log("sdk-loaded"), {once:true});
    script.addEventListener("error", () => {
      unit.dataset.adStatus = "error";
      log("sdk-error");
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
      log("observed-creative");
      record("adFilled");
    };
    const observer = new MutationObserver(checkFill);
    observer.observe(unit,{subtree:true,childList:true,attributes:true});
    unit.addEventListener("load",checkFill,true);
    unit.append(script);
    record("adRequest");
    setTimeout(() => {
      if (!unit.isConnected || filled) return;
      checkFill();
      if (filled) return;
      // Cross-origin frame contents cannot be inspected; retain rendered frames
      // and other visible creatives rather than treating them as confirmed fill.
      const rendered = [...unit.querySelectorAll("iframe,video,canvas,svg,object,embed,a,img")].some(el => {
        const rect = el.getBoundingClientRect();
        return rect.width >= 40 && rect.height >= 30 && getComputedStyle(el).visibility !== "hidden" &&
          (el.tagName !== "IMG" || (el.complete && el.naturalWidth > 0));
      });
      if (!rendered) {
        observer.disconnect();
        unit.removeEventListener("load",checkFill,true);
        unit.dataset.adStatus = "empty-timeout";
        log("empty-timeout");
        unit.remove();
      } else {
        unit.dataset.adStatus = "unconfirmed";
        log("rendered-unconfirmed");
      }
    }, 20000);
    setTimeout(() => { observer.disconnect(); unit.removeEventListener("load",checkFill,true); }, 60000);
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
    // Custom Native 2x2, parent 5222262, approved for desktop and mobile.
    // Load once near a separate content row.
    const extraRow = secondRow + 1;
    if (enabled.has("additional") && cards.length > extraRow * columns) {
      const anchor = cards[extraRow * columns - 1];
      if (typeof IntersectionObserver === "function") {
        const near = new IntersectionObserver(entries=>{
          if (!entries.some(entry=>entry.isIntersecting)) return;
          near.disconnect();
          insert("additional",anchor);
        },{rootMargin:"450px 0px"});
        near.observe(anchor);
      } else insert("additional",anchor);
    }
  }

  document.addEventListener("ytboob:acknowledged",event=>{if(event.detail.mode==="ads")requestAnimationFrame(mount);});
  if (notice.hidden) mount();
})();
