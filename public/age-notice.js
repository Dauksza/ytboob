(() => {
  const notice = document.getElementById("age-notice");
  if (!notice) return;
  const button = document.getElementById("age-accept");
  const noAds = document.getElementById("age-accept-no-ads");
  const key = "ytboob-age-notice-v3";
  const ttl = 30 * 86400000;
  const directory = location.pathname === "/directory";
  const home = location.pathname === "/";
  const supportsMode = directory || home;
  const gated = [...document.body.children].filter(el => el !== notice && !["SCRIPT","STYLE","LINK"].includes(el.tagName));
  for (const el of gated) el.inert = true;
  let acknowledged = false;
  function stored() {
    for (const storageName of ["localStorage","sessionStorage"]) {
      try {
        const value = JSON.parse(window[storageName].getItem(key));
        if (value && value.expires > Date.now() && ["ads","ad-free"].includes(value.mode)) return value;
      } catch {}
    }
    return null;
  }
  function save(mode) {
    const value = JSON.stringify({mode, expires:Date.now()+ttl});
    try { window.localStorage.setItem(key,value); } catch { try { window.sessionStorage.setItem(key,value); } catch {} }
  }
  function record(kind) {
    try { fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,minimal:true}),keepalive:true}).catch(()=>{}); } catch {}
  }
  function enter(moveFocus, mode) {
    if (acknowledged) return;
    acknowledged = true;
    for (const el of gated) el.inert = false;
    document.querySelector("[data-age-gated]")?.removeAttribute("inert");
    notice.hidden = true;
    if (directory) {
      if (mode === "ad-free") record("adFree");
      else if (document.querySelector('.feed-shell[data-ads-approved="true"]')) record("eligible");
    }
    for (const frame of document.querySelectorAll("iframe[data-player-src]")) {
      frame.src = frame.dataset.playerSrc;
      frame.removeAttribute("data-player-src");
    }
    document.dispatchEvent(new CustomEvent("ytboob:acknowledged",{detail:{mode}}));
    if (moveFocus) {
      const heading = document.querySelector("main h1");
      if (heading) { heading.tabIndex = -1; heading.focus(); }
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
  function applyMode(mode, moveFocus) {
    if (supportsMode) {
      const url = new URL(location.href);
      const currentlyAdFree = url.searchParams.get("view") === "ad-free";
      if (currentlyAdFree !== (mode === "ad-free")) {
        if (mode === "ad-free") url.searchParams.set("view","ad-free");
        else url.searchParams.delete("view");
        if (directory) { location.replace(url.href); return; }
        history.replaceState(null,"",url.href);
      }
    }
    enter(moveFocus,mode);
  }
  const previous = stored();
  if (previous) {
    const explicit = new URLSearchParams(location.search).get("view");
    const mode = supportsMode && ["ads","ad-free"].includes(explicit) ? explicit : previous.mode;
    if (mode !== previous.mode) save(mode);
    applyMode(mode,false);
    return;
  }
  function choose(mode) { save(mode); applyMode(mode,true); }
  button?.addEventListener("click",()=>choose("ads"));
  noAds?.addEventListener("click",()=>choose("ad-free"));
  button?.focus();
})();
