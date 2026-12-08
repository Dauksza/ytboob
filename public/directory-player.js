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
