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
  let adsLoaded = false;
  // Pilot: initialize the provider tag at most once per browser per rolling 24 hours.
  // The provider must separately enforce its impression frequency cap.
  function activatePopunder() {
    if (!["/","/index","/index.html","/directory"].includes(location.pathname)) return;
    const key = "ytboob-popunder-loaded-at-v1";
    try {
      const now = Date.now();
      const previous = Number(localStorage.getItem(key) || 0);
      if (previous > 0 && now - previous < 86400000) return;
      localStorage.setItem(key, String(now));
    } catch { return; } // Do not load if the local cap cannot be recorded.
    const pop = document.createElement("script");
    pop.dataset.cfasync = "false";
    pop.src = "https://abscloud.org/1/bafeb97d0c3d31fd0943dfe4fa994bcd";
    document.head.append(pop);
  }
  function activateAds() {
    if (adsLoaded) return;
    adsLoaded = true;
    if (!["/","/index","/index.html","/directory"].includes(location.pathname)) return;
    activatePopunder();
    const social = document.createElement("script");
    social.dataset.cfasync = "false";
    social.async = true;
    social.src = "https://bauval.org/14/afc1eb06f607a14937bb02f1e4d3e050";
    document.body.append(social); // Provider-controlled placement; initialize once after age acknowledgment.

    for (const frame of document.querySelectorAll("iframe[data-ad-src]")) {
      frame.src = frame.dataset.adSrc;
      frame.removeAttribute("data-ad-src");
    }
    const nativeSlot = document.getElementById("container-ea3f2f90ab93f0d77ca0dfd056cff51c");
    if (nativeSlot && !nativeSlot.dataset.adsterraLoaded) {
      nativeSlot.dataset.adsterraLoaded = "true";
      const native = document.createElement("script");
      native.async = true;
      native.fetchPriority = "high";
      native.dataset.cfasync = "false";
      native.src = "https://bauval.org/21/ea3f2f90ab93f0d77ca0dfd056cff51c";
      nativeSlot.before(native);
    }
  }
  function enter(moveFocus) {
    notice.hidden = true;
    if (["/","/index","/index.html","/directory"].includes(location.pathname)) {
      try { fetch("/api/stats", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"eligible",minimal:true}),keepalive:true}).catch(()=>{}); } catch {}
    }
    activateAds();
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