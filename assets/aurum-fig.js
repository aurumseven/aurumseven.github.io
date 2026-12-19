// AURUM SEVEN の製品ページの図（しくみの図）
(function () {
const s = document.getElementById("fig");
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const P = [[0,-2.4],[7,-1.3],[13,-0.3],[19,0.9],[24,0.4],[29,-0.45],[33,0],[38,0.8],[42,1.25],[46,0.95],[52,2.05],[56,1.75],[61,3.05],[66,3.9],[70,3.45],[75,4.7],[80,5.5],[84,5.05],[88,5.85],[91,5.0],[94,4.35],[100,3.7]];
const draw = () => {
  const W = s.clientWidth, H = s.clientHeight, narrow = W < 520;
  const L = narrow ? 12 : 22, R = narrow ? 38 : 48, T = 26, B = 34;
  const lo = -2.8, hi = 6.6, x = v => L + v / 100 * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const path = P.map((p, i) => (i ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1)).join(" ");
  // 損切りの線: 最初 −1R → +1R で建値 → +2R から 最高値 − 1.5R を追いかける
  let stop = [], peak = 0;
  for (let t = 33; t <= 94; t++) {
    let v = 0; for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const a = P[i - 1], b = P[i]; v = a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); break; }
    peak = Math.max(peak, v);
    let sl = -1; if (peak >= 1) sl = 0.05; if (peak >= 2) sl = Math.max(0.05, peak - 1.5);
    stop.push([t, sl]);
  }
  const sp = stop.map((p, i) => (i ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1)).join(" ");
  const gold = css("--gold"), ink = css("--ink"), mute = css("--mute"), red = css("--stop"), grn = css("--win"), bg = css("--card");
  const dot = (t, v, c, lab, dx, dy, anchor) => `<circle cx="${x(t)}" cy="${y(v)}" r="6" fill="${c}" stroke="${bg}" stroke-width="2"/>` +
    `<text x="${x(t) + dx}" y="${y(v) + dy}" fill="${ink}" font-size="${narrow ? 12 : 14}" text-anchor="${anchor || "start"}">${lab}</text>`;
  const lv = [-1, 0, 1, 2, 3, 4, 5, 6].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${css("--line")}" stroke-width="1"/>` +
    `<text x="${W - 6}" y="${y(v) + 4}" fill="${mute}" font-size="12" text-anchor="end">${v > 0 ? "+" : ""}${v}R</text>`).join("");
  s.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="font-family:inherit"><style>text{paint-order:stroke;stroke:${bg};stroke-width:4px}</style>${lv}
    <line x1="${x(33)}" x2="${x(42)}" y1="${y(-1)}" y2="${y(-1)}" stroke="${red}" stroke-width="2" stroke-dasharray="5 4"/>
    <path d="${sp}" fill="none" stroke="${red}" stroke-width="2" stroke-dasharray="5 4" opacity=".85"/>
    <path d="${path}" fill="none" stroke="${gold}" stroke-width="${narrow ? 3 : 4}" stroke-linejoin="round" stroke-linecap="round"/>
        ${dot(33, 0, gold, "押し目で買い", 8, 20, "start")}
    <text x="${x(37)}" y="${y(-1) + 18}" fill="${red}" font-size="${narrow ? 12 : 14}">損切り −1R</text>
    ${dot(42, 1.25, ink, narrow ? "+1Rで建値へ" : "+1Rで損切りを建値へ", -8, -14, "end")}
    ${dot(52, 2.05, grn, "ブースト①", -8, -14, "end")}
    ${dot(61, 3.05, grn, "ブースト②", -8, -14, "end")}
    ${narrow ? `<text x="${x(99)}" y="${y(1.75)}" fill="${red}" font-size="12" text-anchor="end">利益を追いかける</text><text x="${x(99)}" y="${y(1.75) + 16}" fill="${red}" font-size="12" text-anchor="end">損切り</text>` : `<text x="${x(93)}" y="${y(2.1)}" fill="${red}" font-size="14" text-anchor="end">利益を追いかける損切り</text>`}
    ${dot(94, 4.35, red, "", 0, 0)}
    ${narrow ? `<text x="${x(99)}" y="${y(3.1)}" fill="${ink}" font-size="12" text-anchor="end">ここで決済</text><text x="${x(99)}" y="${y(3.1) + 16}" fill="${ink}" font-size="12" text-anchor="end">+4.4R</text>` : `<text x="${x(99)}" y="${y(3.0)}" fill="${ink}" font-size="14" text-anchor="end">ここで決済 +4.4R</text>`}
  </svg>`;
};
const ro = new ResizeObserver(draw); ro.observe(s);
})();
