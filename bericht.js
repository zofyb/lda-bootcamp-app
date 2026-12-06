/* LIVEdream Academy – Monatsbericht als PDF (heller Look, Zofy 6.12.2026)
   Wird erst beim Tippen auf „PDF erstellen“ nachgeladen (Leitung > Monatsbericht). Zeichnet mit jsPDF zwei A4-Seiten.
   Die Zahlen kommen fertig aus rbModel() in app.js. Creator nur mit @Handle, keine Klarnamen. */
(() => {
const C = { text:"#22132b", muted:"#7a6886", accent:"#7b2fa8", gold:"#c98a00", line:"#e7dcee", card:"#faf6fc", bg2:"#f7f2fa", up:"#1f8a47", down:"#c0392b", track:"#efe6f4" };
const W = 210, X0 = 15, X1 = 195, CW = X1 - X0;
const nf = n => Number(n || 0).toLocaleString("de-DE");
const nf1 = n => Number(n || 0).toLocaleString("de-DE", { maximumFractionDigits:1 });

async function b64(url){
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer()); let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
}
async function setup(){
  const doc = new window.jspdf.jsPDF({ unit:"mm", format:"a4", orientation:"portrait" });
  const [p4, p7, mi, logo] = await Promise.all(["fonts/poppins-400-latin.ttf","fonts/poppins-700-latin.ttf","fonts/michroma-400-latin.ttf","logo-cloud.png"].map(b64));
  doc.addFileToVFS("p4.ttf", p4); doc.addFont("p4.ttf", "P", "normal");
  doc.addFileToVFS("p7.ttf", p7); doc.addFont("p7.ttf", "P", "bold");
  doc.addFileToVFS("mi.ttf", mi); doc.addFont("mi.ttf", "M", "normal");
  return { doc, logo:"data:image/png;base64," + logo };
}

async function pdf(M, filename){
  const { doc, logo } = await setup();
  const font = (f, st, size, col) => { doc.setFont(f, st); doc.setFontSize(size); doc.setTextColor(col || C.text); };
  const tw = s => doc.getTextWidth(String(s));
  const box = (x, y, w, h, fill=C.card) => { doc.setFillColor(fill); doc.setDrawColor(C.line); doc.setLineWidth(0.25); doc.roundedRect(x, y, w, h, 2.5, 2.5, "FD"); };

  /* Vergleich zum Vormonat: pct = Prozent, sonst Differenz */
  const delta = (cur, prev, pct) => {
    if (prev == null) return null;
    if (pct){ if (!prev) return cur ? { t:"neu", c:C.muted } : null; const p = Math.round((cur - prev) / prev * 100); return { t:(p > 0 ? "+" : p < 0 ? "−" : "±") + Math.abs(p) + " %", c:p > 0 ? C.up : p < 0 ? C.down : C.muted }; }
    const d = cur - prev; return { t:(d > 0 ? "+" : d < 0 ? "−" : "±") + nf(Math.abs(d)), c:d > 0 ? C.up : d < 0 ? C.down : C.muted };
  };
  const kpi = (x, y, w, h, label, value, dl, sub) => {
    box(x, y, w, h);
    font("P", "normal", 7.5, C.muted); doc.text(label, x + 3.5, y + 5.5);
    font("P", "bold", 18, C.text); doc.text(String(value), x + 3.5, y + 14);
    let yy = y + 19;
    if (dl){ font("P", "bold", 7.5, dl.c); doc.text(dl.t, x + 3.5, yy); const w1 = tw(dl.t); font("P", "normal", 7.5, C.muted); doc.text(" zum Vormonat", x + 3.5 + w1, yy); yy += 4; }
    if (sub){ font("P", "normal", 7, C.muted); doc.text(doc.splitTextToSize(sub, w - 7).slice(0, 2), x + 3.5, yy); }
  };
  const kpiRow = (y, items, h=27) => { const g = 3.5, w = (CW - g * 3) / 4; items.forEach((it, i) => kpi(X0 + i * (w + g), y, w, h, ...it)); return y + h; };
  const bars = (x, y, w, rows, max, unit="") => {
    const lw = 32, vw = 17, bw = w - lw - vw - 4;
    rows.forEach((r, i) => {
      const yy = y + i * 6.4;
      font("P", "normal", 8, C.text); doc.text(doc.splitTextToSize(r.l, lw)[0], x, yy + 2.6);
      doc.setFillColor(C.track); doc.roundedRect(x + lw + 1, yy, bw, 3.2, 1.6, 1.6, "F");
      const f = max ? Math.max(0.02, Math.min(1, r.n / max)) : 0;
      if (f){ doc.setFillColor(i === 0 ? C.gold : C.accent); doc.roundedRect(x + lw + 1, yy, bw * f, 3.2, 1.6, 1.6, "F"); }
      font("P", "bold", 8, C.text); doc.text(nf(r.n) + unit, x + w, yy + 2.6, { align:"right" });
    });
  };
  const h2 = (n, title, y) => {
    doc.setDrawColor(C.accent); doc.setLineWidth(0.35); doc.circle(X0 + 3, y - 1.4, 3, "S");
    font("P", "bold", 7.5, C.accent); doc.text(String(n), X0 + 3, y - 0.3, { align:"center" });
    font("M", "normal", 10.5, C.accent); doc.text(title, X0 + 8.5, y);
    return y + 4.5;
  };
  const head = () => {
    doc.addImage(logo, "PNG", X0, 11, 25, 20.3);
    font("M", "normal", 18, C.text); doc.text("Monatsbericht", X0 + 30, 22);
    font("P", "normal", 9, C.muted); doc.text("LIVEdream Academy · Bootcamp-App", X0 + 30, 28);
    font("M", "normal", 13, C.gold); doc.text(M.label, X1, 21, { align:"right" });
    font("P", "normal", 7.5, C.muted); doc.text("erstellt am " + M.created, X1, 26.5, { align:"right" });
    doc.setDrawColor(C.gold); doc.setLineWidth(0.45); doc.line(X0, 35, X1, 35);
  };
  const foot = n => {
    font("P", "normal", 6.8, C.muted);
    doc.text("LIVEdream Agency · interner Bericht · Creator nur mit @Handle, keine Klarnamen", X0, 289);
    doc.text(`Seite ${n} von 2`, X1, 289, { align:"right" });
  };
  const empty = (x, y, t) => { font("P", "normal", 8, C.muted); doc.text(doc.splitTextToSize(t, 75), x, y); };

  /* ---------- Seite 1 ---------- */
  head();
  let y = h2(1, "Auf einen Blick", 44);
  const pctAct = M.registered ? Math.round(M.active / M.registered * 100) : 0;
  y = kpiRow(y, [
    ["Creator in der Agentur", nf(M.creators), null, `${nf(M.registered)} in der App registriert${M.newCr ? ` · ${M.newCr} neu` : ""}`],
    ["Aktiv in der App", nf(M.active), delta(M.active, M.activePrev), `${pctAct} % der registrierten Creator`],
    ["Diamanten gesamt", M.hasBs ? nf(M.dia) : "–", M.hasBs && M.hasPrevBs ? delta(M.dia, M.diaPrev, true) : null, M.hasBs ? "laut Backstage-Liste" : "Backstage-Liste fehlt noch"],
    ["LIVE-Stunden gesamt", M.hasBs ? nf(Math.round(M.hours)) + " h" : "–", M.hasBs && M.hasPrevBs ? delta(M.hours, M.hoursPrev, true) : null, M.hasBs && M.liveCr ? `Ø ${nf1(M.hours / M.liveCr)} h pro Creator` : ""]
  ]);

  y = h2(2, "LIVE-Leistung (Backstage)", y + 9);
  const bw2 = (CW - 5) / 2, bh2 = 46;
  box(X0, y, bw2, bh2); box(X0 + bw2 + 5, y, bw2, bh2);
  font("P", "bold", 8.5); doc.text("Top 5 nach Diamanten", X0 + 4, y + 6.5);
  if (M.top5.length) bars(X0 + 4, y + 11, bw2 - 8, M.top5, M.top5[0].n); else empty(X0 + 4, y + 13, "Für diesen Monat ist noch keine Backstage-Liste hochgeladen.");
  const xr = X0 + bw2 + 5;
  font("P", "bold", 8.5); doc.text("LIVE-Tage", xr + 4, y + 6.5);
  if (M.hasBs){
    const mw = (bw2 - 8 - 6) / 3;
    [[nf(M.days), "LIVE-Tage gesamt"], [nf1(M.daysAvg), "Ø LIVE-Tage"], [nf(M.days15), "mit 15+ Tagen"]].forEach(([v, l], i) => {
      const mx = xr + 4 + i * (mw + 3); box(mx, y + 10, mw, 17, "#ffffff");
      font("P", "bold", 13); doc.text(v, mx + mw / 2, y + 18, { align:"center" });
      font("P", "normal", 6.8, C.muted); doc.text(l, mx + mw / 2, y + 23.5, { align:"center" });
    });
    let ty = y + 33; font("P", "normal", 7.5, C.muted); doc.text("Größter Sprung zum Vormonat:", xr + 4, ty); ty += 4.5;
    const jl = [M.jumpDia && [M.jumpDia.h, ` +${M.jumpDia.pct} % Diamanten`], M.jumpDays && [M.jumpDays.h, ` +${M.jumpDays.dd} LIVE-Tage`]].filter(Boolean);
    if (!jl.length){ font("P", "normal", 7.5, C.muted); doc.text(M.hasPrevBs ? "kein Anstieg" : "keine Vormonatszahlen", xr + 4, ty); }
    jl.forEach(([h, t]) => { font("P", "bold", 8, C.text); doc.text(h, xr + 4, ty); const w1 = tw(h); font("P", "normal", 8, C.muted); doc.text(t, xr + 4 + w1, ty); ty += 4.5; });
  } else empty(xr + 4, y + 13, "Für diesen Monat ist noch keine Backstage-Liste hochgeladen.");
  y += bh2;

  y = h2(3, "Nutzung der App", y + 9);
  const bh3 = 14 + Math.max(M.weeks.length, M.pages.length, 3) * 6.4;
  box(X0, y, bw2, bh3); box(xr, y, bw2, bh3);
  font("P", "bold", 8.5); doc.text("Aktive Creator pro Woche", X0 + 4, y + 6.5);
  bars(X0 + 4, y + 11, bw2 - 8, M.weeks, Math.max(M.registered, ...M.weeks.map(w => w.n), 1));
  font("P", "bold", 8.5); doc.text("Meistgenutzte Bereiche (Aufrufe)", xr + 4, y + 6.5);
  if (M.pages.length) bars(xr + 4, y + 11, bw2 - 8, M.pages, M.pages[0].n); else empty(xr + 4, y + 13, "Noch keine Aufrufe erfasst.");
  y += bh3;

  y = h2(4, "Lernen und Fortschritt", y + 9);
  const lv = Object.entries(M.lvBy || {}).map(([n, k]) => `${k}× ${n}`).join(" · ");
  kpiRow(y, [
    ["Aufgaben erledigt", nf(M.tasks), delta(M.tasks, M.tasksPrev), "bestätigt von Managern und Leitung"],
    ["Lernvideos angesehen", nf(M.plays), delta(M.plays, M.playsPrev), "Bootcamp und Akademie"],
    ["Stufen-Aufstiege", nf(M.levels), delta(M.levels, M.levelsPrev), lv || "Stufen-Belohnung freigeschaltet"],
    ["Bootcamp-Abgaben", nf(M.subs), delta(M.subs, M.subsPrev), M.bootapps ? `${M.bootapps} neue Bewerbungen` : "Aufgaben im Bootcamp"]
  ]);
  foot(1);

  /* ---------- Seite 2 ---------- */
  doc.addPage(); head();
  y = h2(5, "Manager-Übersicht", 44);
  const cols = [["Manager", 0, "left"], ["Creator", 46, "left"], ["aktiv in App", 68, "left"], ["Diamanten Team", 96, "left"], ["Aufgaben geprüft", 128, "left"], ["1:1-Termine", 158, "left"]];
  const rh = 7.5, th = 10 + Math.max(M.mgrs.length, 1) * rh;
  box(X0, y, CW, th);
  font("P", "normal", 7, C.muted); cols.forEach(([t, dx]) => doc.text(t, X0 + 4 + dx, y + 6));
  doc.setDrawColor(C.line); doc.setLineWidth(0.25); doc.line(X0 + 3, y + 8, X1 - 3, y + 8);
  M.mgrs.forEach((m, i) => {
    const ry = y + 8 + (i + 1) * rh - 2.3;
    const vals = [m.name, nf(m.cr), m.reg ? `${m.act} von ${m.reg}` : "–", M.hasBs ? nf(m.dia) : "–", nf(m.rev), nf(m.bk)];
    vals.forEach((v, k) => { font("P", k === 0 ? "bold" : "normal", 8.5, C.text); doc.text(doc.splitTextToSize(String(v), 40)[0], X0 + 4 + cols[k][1], ry); });
    if (i < M.mgrs.length - 1){ doc.setDrawColor(C.line); doc.line(X0 + 3, ry + 2.6, X1 - 3, ry + 2.6); }
  });
  if (!M.mgrs.length) empty(X0 + 4, y + 14, "Noch keine Creator einem Manager zugeordnet.");
  y += th;

  y = h2(6, "Community und Wachstum", y + 9);
  y = kpiRow(y, [
    ["Erfolge geteilt", nf(M.wins), delta(M.wins, M.winsPrev), "Erfolge-Wand"],
    ["Match-Börse", nf(M.matches), delta(M.matches, M.matchesPrev), `Inserate · ${nf(M.mlikes)}× Interesse`],
    ["Neue Streamer empfohlen", nf(M.refs), delta(M.refs, M.refsPrev), `${nf(M.refsOk)} angenommen`],
    ["Wünsche und Meldungen", nf(M.reports), delta(M.reports, M.reportsPrev), `${nf(M.reportsDone)} davon erledigt`]
  ]);

  const bullets = (title, n, items, barCol, y0) => {
    let yy = h2(n, title, y0);
    font("P", "normal", 9, C.text);
    const lines = items.map(t => doc.splitTextToSize(t, CW - 16));
    const h = 7 + lines.reduce((a, l) => a + l.length * 4.6 + 1.2, 0);
    doc.setFillColor(C.bg2); doc.roundedRect(X0, yy, CW, h, 2, 2, "F");
    doc.setFillColor(barCol); doc.rect(X0, yy, 1.3, h, "F");
    let ty = yy + 6.5;
    lines.forEach(l => { doc.setFillColor(C.text); doc.circle(X0 + 7, ty - 1.2, 0.6, "F"); font("P", "normal", 9, C.text); doc.text(l, X0 + 10, ty); ty += l.length * 4.6 + 1.2; });
    return yy + h;
  };
  y = bullets("Highlights des Monats", 7, M.highlights.length ? M.highlights : ["Noch keine Zahlen für diesen Monat."], C.gold, y + 9);
  if (M.notes) bullets("Ausblick und Notizen", 8, M.notes.split(/\n+/).map(s => s.trim()).filter(Boolean).slice(0, 8), C.accent, y + 9);
  foot(2);

  doc.save(filename || `LIVEdream-Monatsbericht-${M.ym}.pdf`);
  return doc;
}
window.LDA_BERICHT = { pdf };
})();
