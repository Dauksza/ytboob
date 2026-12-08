(() => {
  function browserId() {
    try {
      const day = new Date().toISOString().slice(0, 10);
      const key = "ytboob-visitor-" + day;
      for (let i=localStorage.length-1;i>=0;i--) {
        const old=localStorage.key(i);
        if (old && /^ytboob-visitor-\d{4}-\d{2}-\d{2}$/.test(old) && old!==key) localStorage.removeItem(old);
      }
      const existing = localStorage.getItem(key);
      if (existing) return existing;
      const id = crypto.randomUUID();
      localStorage.setItem(key, id);
      return id;
    } catch {
      return null;
    }
  }

  function trafficSource() {
    if (!document.referrer) return "direct";
    try {
      const host = new URL(document.referrer).hostname.toLowerCase();
      if (host === location.hostname || host === "ytboob.net" || host === "www.ytboob.net") return "internal";
      if (/^(?:www\.)?google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host)) return "google";
      if (["bing.com","www.bing.com"].includes(host)) return "bing";
      if (host === "search.yahoo.com" || host === "duckduckgo.com" || host === "www.duckduckgo.com") return "other-search";
      if (["reddit.com","www.reddit.com","old.reddit.com","t.co","x.com","twitter.com","www.facebook.com","m.facebook.com","l.facebook.com","instagram.com","l.instagram.com","www.instagram.com","www.linkedin.com","linkedin.com","www.youtube.com","youtube.com"].includes(host)) return "social";
      return "referral";
    } catch { return "unknown"; }
  }
  async function record(kind) {
    try {
      const response = await fetch("/api/stats", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({kind, id: kind === "view" ? browserId() : null, source: kind === "view" ? trafficSource() : undefined, minimal: kind !== "view"}),
        keepalive: true
      });
      if (!response.ok || response.status === 204) return;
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
    if (event.target.closest("[data-play-video],[data-play-trigger]")) {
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