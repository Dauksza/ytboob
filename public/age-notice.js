(() => {
  const banner = document.createElement("aside");
  banner.className = "contest-banner";
  banner.setAttribute("aria-label", "Video link contest");
  banner.innerHTML = '<strong>Video Link Contest</strong><span>Add the most new YouTube links to win your own category and a weekly showcase of five videos you choose.</span><a href="/directory#submit-video">Submit a video link →</a>';
  document.body.prepend(banner);

  const notice = document.getElementById("age-notice");
  if (!notice) return;
  const button = document.getElementById("age-accept");
  const key = "ytboob-age-notice-v1";
  function enter(moveFocus) {
    notice.hidden = true;
    for (const frame of document.querySelectorAll("iframe[data-player-src]")) {
      frame.src = frame.dataset.playerSrc;
      frame.removeAttribute("data-player-src");
    }
    if (moveFocus) {
      const heading = document.querySelector("main h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
  try {
    if (sessionStorage.getItem(key) === "yes") {
      enter(false);
      return;
    }
  } catch {}
  button.addEventListener("click", () => {
    try { sessionStorage.setItem(key, "yes"); } catch {}
    enter(true);
  });
})();