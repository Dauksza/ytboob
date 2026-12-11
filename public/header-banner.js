(() => {
  const slot = document.querySelector("[data-ts-header-banner]");
  const gate = document.getElementById("age-notice");
  const creative = slot?.querySelector(".ts-header-creative");
  if (!slot || !gate || !creative) return;
  const parent = slot.parentElement;
  let mounted = false;
  function mount() {
    if (mounted || !gate.hidden || document.documentElement.dataset.adConsent === "denied") return;
    if (!window.matchMedia("(min-width: 800px) and (pointer: fine)").matches || parent.clientWidth < 728) return;
    mounted = true;
    window.removeEventListener("resize", mount);
    slot.hidden = false;
    const script = document.createElement("script");
    script.src = "https://cdn.tybacogytygogi.com/sdk/v1/dd.ms.js";
    script.dataset.tsSpot = "68b90fef7ac5493c84c140ff63db2156";
    script.dataset.tsDomain = "tybacogytygogi.com";
    script.async = true;
    script.defer = true;
    script.setAttribute("data-cfasync","false");
    const debug = new URLSearchParams(location.search).has("addebug");
    const log = state => { if (debug) console.info("[ads]", "header", state); };
    script.addEventListener("load",()=>log("sdk-loaded"),{once:true});
    script.addEventListener("error",()=>{slot.hidden=true;log("sdk-error");},{once:true});
    creative.append(script);
    setTimeout(() => {
      if (slot.hidden) return;
      const rendered = [...creative.querySelectorAll("iframe,video,canvas,svg,object,embed,a,img")].some(el => {
        const rect = el.getBoundingClientRect();
        return rect.width >= 40 && rect.height >= 30 && getComputedStyle(el).visibility !== "hidden" &&
          (el.tagName !== "IMG" || (el.complete && el.naturalWidth > 0));
      });
      if (!rendered) { slot.hidden = true; log("empty-timeout"); }
      else log("rendered-unconfirmed");
    }, 20000);
    fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"adRequest",minimal:true}),keepalive:true}).catch(()=>{});
  }
  document.addEventListener("ytboob:acknowledged",mount);
  document.addEventListener("ytboob:ad-consent",mount);
  window.addEventListener("resize",mount);
  mount();
})();
