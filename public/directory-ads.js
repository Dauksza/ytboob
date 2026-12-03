(() => {
  const notice = document.getElementById("age-notice");
  const desktop = window.matchMedia("(min-width: 900px)");
  function mountDesktopAds() {
    if (!desktop.matches || !notice?.hidden) return;
    for (const template of document.querySelectorAll("template[data-desktop-ads]")) {
      template.replaceWith(template.content.cloneNode(true));
    }
  }
  desktop.addEventListener("change", mountDesktopAds);
  function loadPreviews() {
    mountDesktopAds();
    for (const image of document.querySelectorAll("img[data-preview-src]")) {
      image.src = image.dataset.previewSrc;
    }
  }

  if (notice.hidden) loadPreviews();
  else document.getElementById("age-accept").addEventListener("click", loadPreviews, {once:true});

  for (const button of document.querySelectorAll("[data-play-video]")) {
    button.addEventListener("click", () => {
      const player = button.nextElementSibling;
      player.src = player.dataset.clickSrc;
      player.hidden = false;
      button.hidden = true;
    }, {once:true});
  }
})();