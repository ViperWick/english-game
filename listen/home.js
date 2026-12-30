(() => {
  function update() {
    const sub = document.getElementById("listenSub");
    if (!sub) return;
    fetch("listen/manifest.json", {cache: "no-cache"})
      .then(r => r.ok ? r.json() : Promise.reject(new Error("manifest")))
      .then(m => {
        const list = Array.isArray(m.articles) ? m.articles : [];
        let done = [];
        try {
          const s = JSON.parse(localStorage.getItem("eg_listen_articles_v1") || "{}");
          if (Array.isArray(s.finished)) done = s.finished;
        } catch (e) {}
        const n = list.filter(a => !done.includes(a.id)).length;
        sub.textContent = `原創英文文章連續朗讀 · 共 ${list.length} 篇 · 未聽完 ${n} 篇`;
      }).catch(() => {});
  }
  update();
  window.addEventListener("pageshow", e => { if (e.persisted) update(); });
})();
