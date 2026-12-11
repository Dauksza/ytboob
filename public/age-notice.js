(() => {
  const notice = document.getElementById("age-notice");
  if (!notice) return;
  const button = document.getElementById("age-accept");
  const key = "ytboob-age-notice-v3";
  const ttl = 30 * 86400000;
  const directory = location.pathname === "/directory";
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
  function save() {
    const value = JSON.stringify({mode:"ads", expires:Date.now()+ttl});
    try { window.localStorage.setItem(key,value); } catch { try { window.sessionStorage.setItem(key,value); } catch {} }
  }
  function record(kind) {
    try { fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,minimal:true}),keepalive:true}).catch(()=>{}); } catch {}
  }
  function enter(moveFocus) {
    if (acknowledged) return;
    acknowledged = true;
    for (const el of gated) el.inert = false;
    document.querySelector("[data-age-gated]")?.removeAttribute("inert");
    notice.hidden = true;
    if (directory) {
      if (document.querySelector('.feed-shell[data-ads-approved="true"]')) record("eligible");
    }
    for (const frame of document.querySelectorAll("iframe[data-player-src]")) {
      frame.src = frame.dataset.playerSrc;
      frame.removeAttribute("data-player-src");
    }
    document.dispatchEvent(new CustomEvent("ytboob:acknowledged",{detail:{mode:"ads"}}));
    if (moveFocus) {
      const heading = document.querySelector("main h1");
      if (heading) { heading.tabIndex = -1; heading.focus(); }
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
  const previous = stored();
  if (previous) {
    if (previous.mode !== "ads") save();
    enter(false);
    return;
  }
  button?.addEventListener("click",()=>{save();enter(true);});
  button?.focus();
})();
