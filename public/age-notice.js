(() => {
  const notice = document.getElementById("age-notice");
  const button = document.getElementById("age-accept");
  const contest = document.createElement("p");
  contest.textContent = "Link contest: Add the most unique YouTube videos to win a category named after you and a weekly showcase of five videos you choose.";
  button.before(contest);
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