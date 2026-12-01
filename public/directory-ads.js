(() => {
  const notice = document.getElementById("age-notice");
  function loadPopunder() {
    for (const image of document.querySelectorAll("img[data-preview-src]")) {
      image.src = image.dataset.previewSrc;
    }
    if (document.getElementById("directory-popunder")) return;
    const script = document.createElement("script");
    script.id = "directory-popunder";
    script.src = "https://bauval.org/21/ea3f2f90ab93f0d77ca0dfd056cff51c";
    script.async = true;
    document.head.append(script);
  }

  if (notice.hidden) loadPopunder();
  else document.getElementById("age-accept").addEventListener("click", loadPopunder, {once:true});

  for (const button of document.querySelectorAll("[data-play-video]")) {
    button.addEventListener("click", () => {
      const player = button.nextElementSibling;
      player.src = player.dataset.clickSrc;
      player.hidden = false;
      button.hidden = true;
    }, {once:true});
  }
})();