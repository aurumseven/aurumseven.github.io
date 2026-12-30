// いいね！（ハート）ボタン。書き方: <button class="like" type="button" data-like="ページごとの名前" aria-pressed="false" hidden>…</button>
// 押したことは、その人のブラウザーだけが覚えます（1人1回）。
// <meta name="site-goatcounter" content="コード"> にコードを入れると、押された数を GoatCounter に送り、合計を表示します。空の間は、押しても数えられないので、ボタンを出しません。
(function () {
  const btns = [...document.querySelectorAll("button[data-like]")]; if (!btns.length) return;
  const m = document.querySelector('meta[name="site-goatcounter"]'), gc = m ? m.content.trim() : "";
  const on = /^[a-z0-9-]+$/.test(gc);
  const ja = document.documentElement.lang === "ja", thanks = ja ? "ありがとうございます！" : "Thank you!";
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  if (!on) return;
  {
    if (!document.querySelector("script[data-goatcounter]")) {
      const s = document.createElement("script");
      s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = "https://" + gc + ".goatcounter.com/count";
      document.body.append(s);
    }
    const note = document.getElementById("gcnote"); if (note) note.hidden = false;
  }
  // 数える側の読み込みが終わるまで、10秒だけ待つ
  const send = (name, left) => {
    if (window.goatcounter && window.goatcounter.count) { window.goatcounter.count({ path: name, title: "いいね！", event: true }); return; }
    if (left > 0) setTimeout(() => send(name, left - 1), 250);
  };

  for (const b of btns) {
    const name = "like-" + b.dataset.like, key = "au7-" + name;
    const label = b.querySelector(".like-t"), num = b.querySelector(".like-n");
    let total = null; b.hidden = false;
    const show = () => { if (num && total !== null && total > 0) { num.textContent = total.toLocaleString(ja ? "ja-JP" : "en-US"); num.hidden = false; } };
    const mark = () => { b.setAttribute("aria-pressed", "true"); if (label) label.textContent = thanks; };
    if (get(key)) mark();
    b.addEventListener("click", () => {
      if (b.getAttribute("aria-pressed") === "true") return;
      mark(); b.classList.add("pop");
      send(name, 40); if (total !== null) { total++; show(); }
      set(key, String(total || 1));   // 自分が押したあとの数。合計は最大4時間おくれて変わるので、読み直しても減って見えないようにする
    });
    fetch("https://" + gc + ".goatcounter.com/counter/" + encodeURIComponent(name) + ".json")
      .then(r => r.ok ? r.json() : (r.status === 404 ? { count: "0" } : Promise.reject(r.status)))
      .then(j => { const v = parseInt(String(j.count).replace(/[^0-9]/g, ""), 10); if (!isNaN(v)) { total = Math.max(v, parseInt(get(key), 10) || 0); show(); } })
      .catch(() => {});
  }
})();
