(() => {
  const notice = document.getElementById("age-notice");
  if (!notice) return;
  const button = document.getElementById("age-accept");
  const key = "ytboob-age-notice-v2";
  // Acknowledgment is not independent age verification.
  function enter(moveFocus) {
    const gatedDirectory = document.querySelector("[data-age-gated]");
    if (gatedDirectory) gatedDirectory.removeAttribute("inert");
    notice.hidden = true;
    if (location.pathname === "/directory" || (["/","/index","/index.html"].includes(location.pathname) && location.search.includes("archive=1"))) {
      try { fetch("/api/stats", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"eligible",minimal:true}),keepalive:true}).catch(()=>{}); } catch {}
    }
    for (const frame of document.querySelectorAll("iframe[data-player-src]")) {
      frame.src = frame.dataset.playerSrc;
      frame.removeAttribute("data-player-src");
    }
    if (["/","/index","/index.html"].includes(location.pathname) && !location.search.includes("archive=1")) {
      location.replace("/directory");
      return;
    }
    if (moveFocus) {
      const heading = document.querySelector("main h1");
      if (heading) { heading.tabIndex = -1; heading.focus(); }
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
  try { if (sessionStorage.getItem(key) === "yes") { enter(false); return; } } catch {}
  if (document.querySelector("[data-age-gated]")) button.focus();
  button.addEventListener("click", () => {
    try { sessionStorage.setItem(key, "yes"); } catch {}
    enter(true);
  });
})();
