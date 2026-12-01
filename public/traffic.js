(() => {
  function browserId() {
    try {
      const day = new Date().toISOString().slice(0, 10);
      const key = "ytboob-visitor-" + day;
      const existing = localStorage.getItem(key);
      if (existing) return existing;
      const id = crypto.randomUUID();
      localStorage.setItem(key, id);
      return id;
    } catch {
      return null;
    }
  }

  async function record(kind) {
    try {
      const response = await fetch("/api/stats", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({kind, id: kind === "view" ? browserId() : null}),
        keepalive: true
      });
      if (!response.ok) return;
      const stats = await response.json();
      const display = document.getElementById("traffic");
      if (display) {
        display.textContent = stats.total.toLocaleString() + " tracked pageviews · " +
          stats.today.toLocaleString() + " today (UTC) · " +
          stats.uniqueToday.toLocaleString() + " estimated unique browsers today";
      }
    } catch {}
  }

  record("view");
  document.addEventListener("click", event => {
    if (event.target.closest("[data-play-video]")) {
      record("play");
      return;
    }
    const link = event.target.closest("a[href]");
    if (!link) return;
    const url = new URL(link.href);
    if (url.hostname === "www.youtube.com") record("video");
    else if (url.hostname === "www.amazon.com") record("store");
    else if (link.closest("#offers")) record("sponsor");
  });
})();