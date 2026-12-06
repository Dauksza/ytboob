(() => {
  const notice = document.getElementById("age-notice");
  function loadPreviews() {
    for (const image of document.querySelectorAll("img[data-preview-src]")) {
      image.src = image.dataset.previewSrc;
      image.removeAttribute("data-preview-src");
    }
  }
  if (!notice || notice.hidden) loadPreviews();
  else document.getElementById("age-accept").addEventListener("click", loadPreviews, {once:true});
  let active = null;
  for (const button of document.querySelectorAll("[data-play-video]")) {
    button.addEventListener("click", () => {
      if (notice && !notice.hidden) return;
      const player = button.nextElementSibling;
      if (active && active.player !== player) {
        active.player.removeAttribute("src");
        active.player.hidden = true;
        active.button.hidden = false;
      }
      player.src = player.dataset.clickSrc;
      player.hidden = false;
      button.hidden = true;
      active = {button,player};
    });
  }
})();
