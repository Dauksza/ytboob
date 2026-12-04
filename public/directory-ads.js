(() => {
  const notice = document.getElementById("age-notice");
  function loadPreviews() {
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