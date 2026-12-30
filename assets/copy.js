// 「コピー」ボタン（紹介ページの ID）。<button data-copy="…" data-done="コピーしました" hidden> … コピーできるブラウザーのときだけ出ます。
(function () {
  if (!navigator.clipboard || !navigator.clipboard.writeText) return;
  document.querySelectorAll("button[data-copy]").forEach(b => {
    const t = b.textContent; let tm; b.hidden = false;
    b.addEventListener("click", () => navigator.clipboard.writeText(b.dataset.copy).then(() => {
      b.textContent = b.dataset.done; clearTimeout(tm); tm = setTimeout(() => { b.textContent = t; }, 2000);
    }).catch(() => {}));
  });
})();
