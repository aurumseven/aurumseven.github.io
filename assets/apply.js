// 申請フォーム（紹介ページ）。送り先は Web3Forms → 当サイトのメール。
// <form id="apply-form" data-key="…"> の data-key に Web3Forms のアクセスキーを入れると、ボタンが使えます。フォームはふだん隠れていて、ボタンを押すか、アドレスの最後が #apply のときに開きます。空の間は、フォームは出ません。
// アクセスキーは公開してよい番号です（このフォームからメールを送れるだけ）。ライセンスキーや合言葉は、ここには入れないでください。
(function () {
  const f = document.getElementById("apply-form"), sec = document.getElementById("apply"), btn = document.getElementById("b-apply");
  if (!f || !sec || !btn) return;
  const key = (f.dataset.key || "").trim(); if (!/^[0-9a-f-]{36}$/i.test(key)) return;
  const ja = document.documentElement.lang === "ja", MAIL = "aurum7support@gmail.com";
  const T = ja ? {
    acc: "口座番号は、5〜12けたの数字で入れてください。", mail: "メールアドレスを確認してください。", ea: "使いたいEAを選んでください。", ok: "チェックを入れてください。",
    send: "この内容で送る", sending: "送っています…", subject: "無償EAの申請", from: "AURUM SEVEN 申請フォーム",
    fail: "送れませんでした。時間をおいてもう一度押すか、", failLink: "メールで送ってください", failEnd: "（同じ内容が入ったメールが開きます）。",
    L: ["MT5の口座番号", "使いたいEA", "返信先のメールアドレス", "お名前", "伝えたいこと"], none: "（なし）", page: "申請したページ"
  } : {
    acc: "Please enter the account number as 5 to 12 digits.", mail: "Please check your email address.", ea: "Please choose an EA.", ok: "Please tick this box.",
    send: "Send this", sending: "Sending…", subject: "Free EA application", from: "AURUM SEVEN application form",
    fail: "It could not be sent. Please try again later, or ", failLink: "send it by email", failEnd: " (an email opens with the same details).",
    L: ["MT5 account number", "EA", "Email for our reply", "Name", "Anything to add"], none: "(none)", page: "Page"
  };
  const $ = id => document.getElementById(id), input = $("af-input"), check = $("af-check"), done = $("af-done"), err = $("af-err"), list = $("af-list"), go = $("af-go");
  btn.href = "#apply"; btn.removeAttribute("aria-disabled"); btn.textContent = btn.dataset.open;
  btn.setAttribute("aria-controls", "apply"); btn.setAttribute("aria-expanded", "false");
  const h = sec.querySelector("h2"); h.tabIndex = -1;
  const open = () => { sec.hidden = false; btn.setAttribute("aria-expanded", "true"); sec.scrollIntoView(); h.focus({ preventScroll: true }); };
  btn.addEventListener("click", e => { e.preventDefault(); open(); });
  const byHash = () => { if (location.hash === "#apply") open(); }; addEventListener("hashchange", byHash); byHash();

  // 全角の数字を半角にして、空白とハイフンを取る
  const num = s => s.normalize("NFKC").replace(/[\s\-‐ー−]/g, "");
  const val = () => {
    const ea = f.querySelector('input[name="ea"]:checked');
    return [num(f.account.value), ea ? ea.value : "", f.email.value.trim(), f.uname.value.trim(), f.memo.value.trim()];
  };
  const bad = (el, id, msg) => { const p = $(id); p.textContent = msg; p.hidden = !msg; if (el) el.setAttribute("aria-invalid", msg ? "true" : "false"); return msg ? el : null; };
  const step = s => { input.hidden = s !== 1; check.hidden = s !== 2; done.hidden = s !== 3; const h = s === 1 ? f.account : (s === 2 ? $("af-check-h") : $("af-done-h")); if (h) h.focus(); };

  const rows = (dl, v) => { dl.textContent = ""; v.forEach((x, i) => { if (i > 2 && !x) return; const t = document.createElement("dt"), d = document.createElement("dd"); t.textContent = T.L[i]; d.textContent = x; dl.append(t, d); }); };

  f.addEventListener("submit", e => {
    e.preventDefault(); const v = val();
    if (!input.hidden) {                                   // 1. 入れた内容を確かめる
      const first = [
        bad(f.account, "e-acc", /^[0-9]{5,12}$/.test(v[0]) ? "" : T.acc),
        bad(f.querySelector('input[name="ea"]'), "e-ea", v[1] ? "" : T.ea),
        bad(f.email, "e-mail", v[2] && f.email.validity.valid ? "" : T.mail),
        bad(f.mine, "e-mine", f.mine.checked ? "" : T.ok),
        bad(f.agree, "e-ok", f.agree.checked ? "" : T.ok)
      ].find(Boolean);
      if (first) { first.focus(); return; }
      f.account.value = v[0]; rows(list, v); err.hidden = true; step(2); return;
    }
    if (check.hidden || go.disabled) return;               // 2. 送る
    go.disabled = true; go.textContent = T.sending; err.hidden = true;
    // JSON で送る（FormData だと、日本語の項目名が届いたメールで文字化けする）
    const d = { access_key: key, subject: T.subject + " " + v[0] + " / " + v[1], from_name: T.from, email: v[2] };
    [0, 1, 3, 4].forEach(i => { d[T.L[i]] = v[i] || T.none; }); d[T.page] = location.origin + location.pathname;
    if (f.botcheck.checked) d.botcheck = true;
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 20000);
    fetch("https://api.web3forms.com/submit", { method: "POST", body: JSON.stringify(d), headers: { "Content-Type": "application/json", Accept: "application/json" }, signal: c.signal })
      .then(r => r.json().then(j => { if (!r.ok || !j.success) throw new Error(r.status); }))
      .then(() => { rows($("af-sent"), v); f.reset(); step(3); })
      .catch(() => {
        const a = document.createElement("a"); a.textContent = T.failLink;
        a.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(T.subject) + "&body=" + encodeURIComponent(v.map((x, i) => T.L[i] + ": " + x).join("\r\n"));
        err.replaceChildren(T.fail, a, T.failEnd); err.hidden = false; err.focus();
      })
      .finally(() => { clearTimeout(tm); go.disabled = false; go.textContent = T.send; });
  });
  $("af-back").addEventListener("click", () => step(1));
  // 直し始めたら、その欄の注意を消す
  const clr = { account: "e-acc", ea: "e-ea", email: "e-mail", mine: "e-mine", agree: "e-ok" };
  f.addEventListener("input", e => { const id = clr[e.target.name]; if (id) bad(e.target.name === "ea" ? f.querySelector('input[name="ea"]') : e.target, id, ""); });
})();
