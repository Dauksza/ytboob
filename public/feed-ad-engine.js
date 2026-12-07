(() => {
  const shell = document.querySelector('.feed-shell[data-ads-approved="true"]');
  const notice = document.getElementById("age-notice");
  const feed = shell?.querySelector(".video-feed");
  const top = shell?.querySelector(".feed-ad-top");
  if (!notice || !feed || !top) return;
  const enabled = new Set((shell.dataset.adFormats ?? "native,rectangle").split(","));
  const sdk = "https://cdn.tybacogytygogi.com/sdk/v1/dd.ms.js";
  // "rectangle" remains the deployment flag for the feed position, not its format.
  const spots = {native:"eb6a84516c254c2297d622c8050dfa9c",rectangle:"80145ad65c77449f840df93bf96c05cf"};
  let mounted = false;

  function insert(format, tag, place) {
    if (!enabled.has(format)) return;
    const unit = document.createElement(tag);
    unit.className = "feed-ad-unit feed-ad-wide";
    unit.setAttribute("style", "width:100%;justify-items:stretch");
    unit.dataset.format = format;
    unit.setAttribute("aria-label", "Advertisement");

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.dataset.tsSpot = spots[format];
    script.dataset.tsDomain = "tybacogytygogi.com";
    script.dataset.tsNativeResponsive = "true";
    script.src = sdk;
    // Native widgets provide their own disclosure. No wrapper or timeout hides
    // the widget while TrafficStars is still selecting or downloading a creative.
    script.addEventListener("error", () => {
      if (unit.parentElement === top) top.hidden = true;
      unit.remove();
    }, {once:true});

    place(unit);
    unit.append(script);
  }

  function mount() {
    if (mounted || !notice.hidden) return;
    const cards = [...feed.querySelectorAll(".feed-card")];
    if (!cards.length) return;
    mounted = true;
    insert("native", "div", unit => {
      top.hidden = false;
      top.append(unit);
    });
    const phone = window.matchMedia("(max-width: 520px)").matches;
    insert("rectangle", "li", unit => cards[Math.min(phone ? 2 : 4, cards.length) - 1].after(unit));
  }

  if (notice.hidden) mount();
  else document.getElementById("age-accept")?.addEventListener("click", () => requestAnimationFrame(mount), {once:true});
})();
