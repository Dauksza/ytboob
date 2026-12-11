(() => {
  const notice = document.getElementById("age-notice");
  if (!notice) return;
  const eligible = location.pathname === "/" || location.pathname === "/directory";
  if (!eligible) return;
  let started = false;
  function mount() {
    if (started || !notice.hidden || document.getElementById("trafficstars-onetag")) return;
    // Respect an explicit denial from a consent manager, when one is integrated.
    if (document.documentElement.dataset.adConsent === "denied") return;
    started = true;
    const script = document.createElement("script");
    script.id = "trafficstars-onetag";
    script.src = "https://cdn.fozekikikiminu.com/sdk/v1/dd.onetag.js";
    script.dataset.tsSpot = "40e34f9af1f84ab1a890e3dee4aaff41";
    script.dataset.tsDomain = "fozekikikiminu.com";
    script.async = true;
    script.defer = true;
    script.setAttribute("data-cfasync", "false");
    script.addEventListener("error", () => { script.dataset.loadStatus = "error"; }, {once:true});
    script.addEventListener("load", () => { script.dataset.loadStatus = "loaded"; }, {once:true});
    document.head.append(script);
  }
  document.addEventListener("ytboob:acknowledged",mount);
  document.addEventListener("ytboob:ad-consent",mount);
  if (notice.hidden) mount();
})();
