(() => {
  const banner = document.createElement("aside");
  banner.className = "contest-banner";
  banner.setAttribute("aria-label", "Video link contest");
  banner.innerHTML = '<strong>Video Link Contest</strong><span>Add the most new YouTube links to win your own category and a weekly showcase of five videos you choose.</span><a href="/directory#submit-video">Submit a video link →</a>';
  document.body.prepend(banner);

  const notice = document.getElementById("age-notice");
  if (!notice) return;
  const button = document.getElementById("age-accept");
  const key = "ytboob-age-notice-v1";
  function mountAdvertising() {
    const anchor = document.querySelector(".directory-first-video, .catalog-hero") ||
      (location.pathname === "/directory" && document.querySelector("main li"));
    if (!anchor || document.getElementById("directory-advertising")) return;
    const placement = document.createElement("aside");
    placement.id = "directory-advertising";
    placement.setAttribute("aria-label", "Advertisements");
    placement.style.cssText = "display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center;gap:12px;margin:1rem auto;max-width:100%";
    anchor.after(placement);
    const pending = new Map();
    window.addEventListener("message", event => {
      if (event.origin !== "https://ads.ytboob.net" || event.data?.type !== "ytboob-ad-content") return;
      const unit = pending.get(event.source);
      if (unit) { unit.hidden = false; pending.delete(event.source); }
    });
    function addFrame(format, width, height) {
      const unit = document.createElement("div");
      unit.style.cssText = "max-width:100%;text-align:center";
      const label = document.createElement("small");
      label.textContent = "Advertisement";
      const frame = document.createElement("iframe");
      frame.title = format + " advertisement";
      frame.referrerPolicy = "origin";
      frame.width = width;
      frame.height = height;
      frame.style.cssText = "display:block;max-width:100%;border:0";
      frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
      frame.src = "https://ads.ytboob.net/ad-frame/" + format;
      unit.append(label, frame);
      placement.append(unit);
      const source = frame.contentWindow;
      pending.set(source, unit);
      setTimeout(() => { if (pending.has(source)) unit.hidden = true; }, 6500);
    }
    const width = placement.clientWidth;
    addFrame("native", Math.min(width,720), 250);
    if (width >= 728) addFrame("leaderboard",728,90);
    else if (width >= 468) addFrame("banner",468,60);
    else if (width >= 320) addFrame("mobile",320,50);
    if (width >= 300) addFrame("rectangle",300,250);
    if (width >= 960) {
      addFrame("shortRail",160,300);
      addFrame("tallRail",160,600);
    }
    addFrame("social", Math.min(width,360), 120);
  }
  function enter(moveFocus) {
    notice.hidden = true;
    mountAdvertising();
    if (["/","/index","/index.html","/directory"].includes(location.pathname)) {
      try { fetch("/api/stats", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"eligible",minimal:true}),keepalive:true}).catch(()=>{}); } catch {}
    }
    for (const frame of document.querySelectorAll("iframe[data-player-src]")) {
      frame.src = frame.dataset.playerSrc;
      frame.removeAttribute("data-player-src");
    }
    if (moveFocus) {
      const heading = document.querySelector("main h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
  try {
    if (sessionStorage.getItem(key) === "yes") {
      enter(false);
      return;
    }
  } catch {}
  button.addEventListener("click", () => {
    try { sessionStorage.setItem(key, "yes"); } catch {}
    enter(true);
  });
})();
