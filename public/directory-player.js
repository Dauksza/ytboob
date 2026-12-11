(() => {
  const notice = document.getElementById("age-notice");
  function loadPreviews() {
    if (notice && !notice.hidden) return;
    for (const image of document.querySelectorAll("img[data-preview-src]")) {
      image.src = image.dataset.previewSrc;
      image.removeAttribute("data-preview-src");
    }
  }
  document.addEventListener("ytboob:acknowledged",loadPreviews);
  loadPreviews();
  let active = null;
  document.addEventListener("click",event => {
    const trigger = event.target.closest("[data-play-video],[data-play-trigger]");
    if (!trigger || (notice && !notice.hidden)) return;
    const card = trigger.closest(".feed-card");
    const button = card?.querySelector("[data-play-video]");
    const player = card?.querySelector("iframe[data-click-src]");
    if (!button || !player) return;
    if (active?.player === player) return;
    if (active) {
      active.player.removeAttribute("src");
      active.player.hidden = true;
      active.button.hidden = false;
    }
    player.src = player.dataset.clickSrc;
    player.hidden = false;
    button.hidden = true;
    active = {button,player};
  });
})();

(() => {
  const timer = document.getElementById("contest-countdown");
  if (!timer) return;
  const deadline = Number(timer.dataset.close);
  if (!Number.isFinite(deadline)) return;
  let interval;
  const tick = () => {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (!seconds) {
      timer.textContent = "Contest ended";
      const cta = document.querySelector(".contest-cta");
      if (cta) cta.textContent = "Share a link · Contest ended";
      if (interval) clearInterval(interval);
      return;
    }
    const pad = n => String(n).padStart(2, "0");
    timer.textContent = Math.floor(seconds / 86400) + "d " + pad(Math.floor(seconds / 3600) % 24) + "h " + pad(Math.floor(seconds / 60) % 60) + "m " + pad(seconds % 60) + "s";
  };
  tick();
  if (Date.now() < deadline) interval = setInterval(tick, 1000);
})();
