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
  function mountNativeBanner() {
    const anchor = location.pathname === "/directory"
      ? document.querySelector(".directory-first-video, main li")
      : ["/", "/index", "/index.html"].includes(location.pathname)
        ? document.querySelector(".catalog-hero") : null;
    if (!anchor || document.getElementById("native-placement")) return;
    const placement = document.createElement("aside");
    placement.id = "native-placement";
    placement.setAttribute("aria-label","Advertisement");
    placement.style.cssText = "text-align:center;max-width:720px;margin:1rem auto";
    const label = document.createElement("small");
    label.textContent = "Advertisement";
    const frame = document.createElement("iframe");
    frame.title = "Native advertisement";
    frame.loading = "lazy";
    frame.setAttribute("sandbox","allow-scripts allow-same-origin");
    frame.style.cssText = "display:block;width:100%;height:250px;border:0";
    frame.src = "https://ytboob.chrisdauksza.workers.dev/ad-frame/native";
    placement.append(label,frame);
    anchor.after(placement);
  }
  function enter(moveFocus) {
    notice.hidden = true;
    mountNativeBanner();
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