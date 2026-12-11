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
    script.addEventListener("error",()=>{slot.hidden=true;},{once:true});
    creative.append(script);
    fetch("/api/stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"adRequest",minimal:true}),keepalive:true}).catch(()=>{});
  }
  document.addEventListener("ytboob:acknowledged",mount);
  document.addEventListener("ytboob:ad-consent",mount);
  window.addEventListener("resize",mount);
  mount();
})();
