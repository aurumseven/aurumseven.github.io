// 共通: 体験版の保存ボタン・保存の回数・購入ボタンの準備（どの製品のページでも使う）
// ボタンの書き方: 保存 = <a data-asset="ファイル名" data-key="同じページで一意の名前">、購入 = <a data-stripe="決済のリンク">
// 決済のリンクが空のボタンは「準備中」になります。保存のボタンは、いちばん新しいリリースに同じ名前のファイルがあるときだけ押せます。
(function () {
  const meta = n => { const m = document.querySelector('meta[name="' + n + '"]'); const v = m ? m.content.trim() : ""; return v.indexOf("%" + "%") === 0 ? "" : v; };
  let repo = meta("site-repo");
  if (!repo && location.hostname.endsWith(".github.io")) {
    const owner = location.hostname.split(".")[0], seg = location.pathname.split("/").filter(Boolean)[0];
    repo = owner + "/" + (seg && !seg.includes(".") ? seg : location.hostname);
  }
  const showFrom = parseInt(meta("site-show-from") || "100", 10), always = location.hash === "#stats";
  const num = n => n.toLocaleString("ja-JP");
  const dls = [...document.querySelectorAll("a[data-asset][data-key]")];
  const keys = dls.map(b => b.dataset.key);
  const stats = { dl: null, visits: null };

  // 購入ボタン: 決済のリンクがあるものだけ押せる
  for (const b of document.querySelectorAll("a[data-stripe]")) {
    if (b.dataset.stripe) { b.href = b.dataset.stripe; b.removeAttribute("aria-disabled"); }
    else { b.setAttribute("aria-disabled", "true"); b.textContent = "準備中"; }
    b.addEventListener("click", e => { if (b.getAttribute("aria-disabled") === "true") e.preventDefault(); });
  }

  const setDl = (b, ok) => {
    if (ok) { b.href = "https://github.com/" + repo + "/releases/latest/download/" + b.dataset.asset; b.removeAttribute("aria-disabled"); b.textContent = "ZIPで保存"; }
    else { b.href = "#download"; b.setAttribute("aria-disabled", "true"); b.textContent = "準備中"; }
  };
  for (const b of dls) {
    b.addEventListener("click", e => {
      const m = document.getElementById("m-" + b.dataset.key);
      if (b.getAttribute("aria-disabled") === "true") { e.preventDefault(); if (m) m.textContent = "もうすぐ置きます。少しお待ちください。"; }
      else if (m) m.textContent = "保存が始まります。ZIPを開いて、中の .ex5 を取り出してください。";
    });
  }

  const showStats = () => {
    const el = document.getElementById("stats"); if (!el) return;
    const parts = [];
    const total = stats.dl ? keys.reduce((a, k) => a + (stats.dl[k] || 0), 0) : 0;
    if (stats.dl && (always || total >= showFrom)) {
      for (const k of keys) {
        const c = document.getElementById("c-" + k); if (!c) continue;
        c.textContent = ""; const b = document.createElement("b"); b.textContent = num(stats.dl[k] || 0);
        c.append("これまでに ", b, " 回保存されました"); c.hidden = false;
      }
      parts.push(["保存 ", total, " 回"]);
    }
    if (stats.visits !== null && (always || stats.visits >= showFrom)) parts.push(["ページの訪問 ", stats.visits, " 回"]);
    el.textContent = "";
    parts.forEach((p, i) => { if (i) el.append("　・　"); const b = document.createElement("b"); b.textContent = num(p[1]); el.append(p[0], b, p[2]); });
    el.hidden = !parts.length;
  };

  if (repo && /^[\w.-]+\/[\w.-]+$/.test(repo) && dls.length) {
    dls.forEach(b => setDl(b, true));
    fetch("https://api.github.com/repos/" + repo + "/releases?per_page=100", { headers: { Accept: "application/vnd.github+json" } })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(list => {
        const dl = {}; for (const k of keys) dl[k] = 0;
        for (const rel of list) {
          if (rel.draft) continue;
          for (const as of rel.assets || []) for (const b of dls) if (as.name === b.dataset.asset) dl[b.dataset.key] += as.download_count || 0;
        }
        const latest = list.find(r => !r.draft && !r.prerelease);
        for (const b of dls) setDl(b, !!latest && (latest.assets || []).some(as => as.name === b.dataset.asset));
        stats.dl = dl; showStats();
      })
      .catch(() => {});
  }

  const gc = meta("site-goatcounter");
  if (/^[a-z0-9-]+$/.test(gc)) {
    const sc = document.createElement("script");
    sc.async = true; sc.src = "https://gc.zgo.at/count.js"; sc.dataset.goatcounter = "https://" + gc + ".goatcounter.com/count";
    document.body.append(sc);
    const note = document.getElementById("gcnote"); if (note) note.hidden = false;
    fetch("https://" + gc + ".goatcounter.com/counter/TOTAL.json")
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(j => { const v = parseInt(String(j.count).replace(/[^0-9]/g, ""), 10); if (!isNaN(v)) { stats.visits = v; showStats(); } })
      .catch(() => {});
  }
})();
