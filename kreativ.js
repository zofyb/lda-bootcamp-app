/* LIVEdream Academy – Kreativ-Paket (Zofy 7.12.2026)
   Creator-Start: Live-Plan, früher Wochenplan (Bild für TikTok), Live-Check vor dem Stream (mit Mixer), Videoidee der Woche (Typ + Nische),
   Trend der Woche, Video-Feedback vom Manager. Leitung: Videoideen prüfen, Video der Woche, Trend der Woche eintragen.
   Datenbank: supabase/update-49-kreativ.sql. Trend der Woche liegt in settings.trend_woche (JSON).
   Regeln: keine EP für Live-Check und Live-Plan. Nur @handle zeigen, nie Klarnamen. Kein Glücksrad. */
(() => {
const L = window.LDA_LIB;
const { S, $, esc, ic, sheet, closeSheet, toast, fail, storeGet, storeSet, berlinDay } = L;
const KR = window.KR = { v:"", wp:[], wahl:[], abg:[], tra:[], noTr:false, fla:[], noFl:false, fb:[], votw:[], noUpd:false, step:1, draft:null, lcSel:null, lcLen:120, vSel:{} };
const VI = () => window.LDA_VI, LC = () => window.LDA_LIVECHECK;
const DAYS = [["mo","Mo","Montag"],["di","Di","Dienstag"],["mi","Mi","Mittwoch"],["do","Do","Donnerstag"],["fr","Fr","Freitag"],["sa","Sa","Samstag"],["so","So","Sonntag"]];
const MON = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const TIMES = Array.from({ length: 48 }, (_, i) => String(Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00"));
const CHIPS = ["Talk","Match","Gaming","Mitmach-Show","Unterwegs","Kreativ","Musik","Wissen","Chill"];
const me = () => S.me || {};
const myMail = () => me().email;
const isCreator = () => me().role === "creator";
const isLead = () => S.real?.role === "lead" && !S.viewAs;
const isMgr = () => me().role === "manager";
const preview = () => !isCreator() || !!S.viewAs || !!me().preview || !!window.__DEMO;
const today = () => berlinDay(new Date());
const addDays = (ds, n) => { const d = new Date(ds + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mondayOf = ds => { const d = new Date(ds + "T12:00:00Z"); return addDays(ds, -((d.getUTCDay() + 6) % 7)); };
const thisMon = () => mondayOf(today());
const nextMon = () => addDays(thisMon(), 7);
const dayIdx = () => (new Date(today() + "T12:00:00Z").getUTCDay() + 6) % 7;
const dShort = ds => { const d = new Date(ds + "T12:00:00Z"); return `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`; };
const rangeTxt = mon => { const a = new Date(mon + "T12:00:00Z"), b = new Date(addDays(mon, 6) + "T12:00:00Z");
  return a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}. – ${b.getUTCDate()}. ${MON[b.getUTCMonth()]}` : `${a.getUTCDate()}. ${MON[a.getUTCMonth()]} – ${b.getUTCDate()}. ${MON[b.getUTCMonth()]}`; };
const go = v => { KR.v = v; S.tab = "kr"; L.render(); scrollTo(0, 0); };
const isTT = u => /^https:\/\/([a-z0-9-]+\.)*tiktok\.com\//i.test(String(u || "").trim());
const hOf = e => { const m = L.member(e); return m?.handle ? "@" + L.cleanH(m.handle) : (L.nickOf?.(e) || "Creator"); };

/* ---------- Daten laden (aus refresh in app.js) ---------- */
window.krLoad = async () => {
  if (!S.me || window.__DEMO) { KR.noUpd = !window.__DEMO; demoFill(); return; }
  const q = t => L.sb.from(t).select("*");
  const [wp, vw, va, vf, vo, ta, s65, fa] = await Promise.all([
    q("wochenplan").gte("week", addDays(today(), -14)),
    q("vi_wahl").gte("week", addDays(thisMon(), -56)),
    q("vi_abgaben").order("created_at", { ascending: false }).limit(400),
    q("video_feedback").order("created_at", { ascending: false }).limit(200),
    L.sb.rpc("video_der_woche"),
    q("trend_abgaben").order("created_at", { ascending: false }).limit(400),
    L.sb.from("vi_abgaben").select("share_text").limit(1),
    q("filter_abgaben").order("created_at", { ascending: false }).limit(500) ]);
  KR.noUpd = !!(wp.error || vw.error || va.error || vf.error);
  KR.wp = wp.data || []; KR.wahl = vw.data || []; KR.abg = va.data || []; KR.fb = vf.data || []; KR.votw = vo.error ? [] : (vo.data || []);
  KR.noTr = !!ta.error; KR.tra = ta.data || []; KR.no65 = !!s65.error;
  KR.noFl = !!fa.error; KR.fla = fa.data || [];
};
function demoFill(){
  if (!window.__DEMO) return;
  const c = (S.members || []).filter(m => m.role === "creator").slice(1, 3);
  if (!KR._dtr && c.length) { KR._dtr = true;
    KR.tra = c.map((m, i) => ({ id: "demo-tr-" + i, email: m.email, week: thisMon(), titel: trend()?.t || "Trend der Woche", link: "https://www.tiktok.com/@tiktok", status: i ? "ok" : "offen", repost: false, share_text: i ? null : "Mein Teddy ist voll verdreht gelandet, schafft ihr das auch?" })); }
  if (!KR._dfl && c.length) { KR._dfl = true;
    KR.fla = [{ id: "demo-fl-0", email: c[0].email, filter: "studio", link: "https://www.tiktok.com/@tiktok", status: "offen", created_at: new Date().toISOString() }]; }
  if (KR._demo) return; KR._demo = true;
  KR.votw = [{ week: thisMon(), handle: "melubricks", link: "https://www.tiktok.com/@tiktok", typ: "sketch", nische: "humor" }];
}

/* ---------- Trend der Woche (settings.trend_woche) ---------- */
const trend = () => { try { const t = JSON.parse(S.settings?.trend_woche || "null"); return t && t.t ? t : null; } catch { return null; } };
const trendNow = () => { const t = trend(); return t && t.wk && t.wk <= today() && addDays(t.wk, 7) > today() ? t : null; };

/* ---------- Live-Plan (früher „Wochenplan“, Zofy 9.12.: umbenannt; Starttag frei wählbar, der Plan gilt 7 Tage ab Starttag) ----------
   week = Starttag des Plans (ab update-61 jeder Tag, vorher immer Montag). Tage sind nach Wochentag gespeichert (mo…so), das passt bei 7 Tagen am Stück. */
const wdIdx = ds => (new Date(ds + "T12:00:00Z").getUTCDay() + 6) % 7;
const daysFrom = wk => { const s = wdIdx(wk); return DAYS.slice(s).concat(DAYS.slice(0, s)); };
const dayLabel = ds => `${DAYS[wdIdx(ds)][1]} ${dShort(ds)}`;
const wpDays = r => DAYS.filter(([k]) => r?.days?.[k]);
const myRows = () => { const out = KR.wp.filter(r => r.email === myMail());
  if (preview()) for (let i = -14; i <= 8; i++) { const k = addDays(today(), i), x = storeGet("ldb-wp-" + k); if (x && !out.some(r => r.week === k)) out.push(x); }
  return out; };
const wpRow = wk => myRows().find(r => r.week === wk) || null;
const curRow = () => myRows().filter(r => wpDays(r).length && r.week <= today() && addDays(r.week, 6) >= today()).sort((a, b) => b.week.localeCompare(a.week))[0] || null;
const upRow = () => myRows().filter(r => wpDays(r).length && r.week > today()).sort((a, b) => a.week.localeCompare(b.week))[0] || null;
async function wpSave(row, from){
  if (preview()) { if (from && from !== row.week) storeSet("ldb-wp-" + from, null); storeSet("ldb-wp-" + row.week, row); return true; }
  const data = { email: myMail(), week: row.week, days: row.days, look: row.look || "a", done: row.done || [] };
  const r = from && from !== row.week
    ? await L.sb.from("wochenplan").update(data).eq("email", myMail()).eq("week", from).select().single()
    : await L.sb.from("wochenplan").upsert(data, { onConflict: "email,week" }).select().single();
  if (r.error) { fail(r.error); return false; }
  KR.wp = KR.wp.filter(x => !(x.email === myMail() && (x.week === row.week || x.week === from))).concat(r.data); return true;
}
function wpCard(){
  const r = curRow() || upRow();
  if (!r) return `<div class="panel kr-wp"><span class="eyebrow">Mein Live-Plan</span>
    <h2>Wann bist du live?</h2><p class="muted" style="margin:0">Plane deine Lives für die nächsten 7 Tage, ab dem Tag, den du wählst. Du bekommst ein fertiges Bild, das du auf TikTok posten kannst. So wissen deine Zuschauer, wann sie dich finden.</p>
    <button class="btn gold" data-krwp="${today()}">${ic("i-cal")} Live-Plan einrichten</button></div>`;
  const end = addDays(r.week, 6), active = r.week <= today(), ti = active ? dayIdx() : -1, done = new Set(r.done || []), tk = active ? DAYS[ti][0] : null, td = tk ? r.days[tk] : null;
  const cells = daysFrom(r.week).map(([k, s]) => { const d = r.days[k], dn = done.has(k), i = DAYS.findIndex(x => x[0] === k);
    return `<div><i class="${dn ? "d" : d ? "p" : ""} ${i === ti ? "tdy" : ""}">${dn ? "✓" : d ? esc(String(d.t || "").slice(0, 2)) : "–"}</i><small>${s}</small></div>`; }).join("");
  const nx = myRows().some(x => wpDays(x).length && x.week > r.week), nextStart = addDays(r.week, 7), soon = active && today() >= addDays(r.week, 5);
  return `<div class="panel kr-wp"><span class="eyebrow">Mein Live-Plan · ${dShort(r.week)}–${dShort(end)}</span>
    <div class="kr-wk">${cells}</div>
    ${!active ? `<p class="muted" style="margin:0">Dein Plan startet am ${dayLabel(r.week)}</p>` : td ? `<div class="kr-today"><b>${esc(td.t)}</b><span>Heute${td.p ? ": " + esc(td.p) : ""}<small>Live-Check vorher nicht vergessen</small></span>${done.has(tk) ? `<span class="kr-ok on">Erledigt ✓</span>` : `<button class="kr-ok" data-krdone="${tk}">Erledigt</button>`}</div>` : `<p class="muted" style="margin:0">Heute ist kein Live geplant.</p>`}
    <div class="actions"><button class="btn ghost small" data-krwp="${r.week}">Plan ändern</button><button class="btn ghost small" data-krimg="${r.week}">${ic("i-share")} Bild</button></div>
    ${soon ? (nx ? `<p class="muted" style="margin:0">Dein nächster Live-Plan steht ✓</p>` : `<div class="kr-next"><b>Nächsten Live-Plan ab ${dayLabel(nextStart)}?</b><div class="actions"><button class="btn small" data-krcopy="1">Wie bisher übernehmen</button><button class="btn ghost small" data-krwp="${nextStart}">Neu planen</button></div></div>`) : ""}
  </div>`;
}
function wpView(){
  const d = KR.draft; if (!d) { KR.v = ""; return window.krStartFallback?.() || ""; }
  const step = KR.step, order = daysFrom(d.week);
  if (step === 1) {
    const rows = order.filter(([k]) => d.days[k]).map(([k, s]) => { const x = d.days[k], open = KR.open === k;
      return `<div class="kr-dr ${open ? "open" : ""}"><b>${s}</b><select class="kr-t" data-krtime="${k}">${TIMES.map(t => `<option ${t === (x.t || "20:00") ? "selected" : ""}>${t}</option>`).join("")}</select>
        <button class="kr-w ${x.p ? "" : "e"}" data-kropen="${k}">${esc(x.p || "Plan hinzufügen")}</button>
        ${open ? `<div class="kr-chips">${CHIPS.map(c => `<button class="chip ${x.p === c ? "on" : ""}" data-krchip="${k}" data-v="${esc(c)}">${c}</button>`).join("")}</div>
        <input class="kr-in" maxlength="28" placeholder="Eigener Text (optional)" data-krplan="${k}" value="${esc(x.p || "")}">` : ""}</div>`; }).join("");
    const starts = []; for (let i = 0; i <= 7; i++) starts.push(addDays(today(), i)); if (!starts.includes(d.week)) starts.unshift(d.week);
    return `<div class="stack"><span class="eyebrow">Schritt 1 von 2</span><h1>Dein <em>Live-Plan</em></h1></div>
      <div class="panel stack">
      <b>Ab welchem Tag?</b>
      <select class="kr-start" data-krstart="1">${starts.map(ds => `<option value="${ds}" ${ds === d.week ? "selected" : ""}>${ds === today() ? "Heute, " : ds === addDays(today(), 1) ? "Morgen, " : ""}${DAYS[wdIdx(ds)][2]} ${dShort(ds)}</option>`).join("")}</select>
      <p class="muted" style="margin:0">Dein Plan gilt 7 Tage: ${dShort(d.week)} bis ${dShort(addDays(d.week, 6))}</p>
      <b>An welchen Tagen gehst du live?</b>
      <div class="kr-days">${order.map(([k, s]) => `<button class="${d.days[k] ? "on" : ""}" data-krday="${k}">${s}</button>`).join("")}</div>
      ${rows ? `<b>Um wie viel Uhr? Und was planst du? <span class="muted" style="font-weight:400">(optional)</span></b>${rows}
      <label class="kr-same"><input type="checkbox" id="kr-same"> Gleiche Uhrzeit an allen Tagen</label>` : `<p class="muted" style="margin:0">Tippe die Tage an, an denen du live gehst.</p>`}
      <button class="btn gold" data-krstep="2" ${rows ? "" : "disabled"}>Weiter: Look wählen</button></div>`;
  }
  const lk = d.look || "a";
  return `<div class="stack"><span class="eyebrow">Schritt 2 von 2</span><h1>Wähle deinen <em>Look</em></h1></div>
    <div class="panel stack">
    <div class="kr-looks">${[["a", "App"], ["b", "TikTok"], ["c", "Tickets"]].concat(window.adventXmasLooks?.() || []).map(([k, n]) => `<button class="${lk === k ? "on" : ""}" data-krlook="${k}"><canvas width="216" height="384" data-krprev="${k}"></canvas><span>${n}</span></button>`).join("")}</div>
    <button class="btn gold" id="kr-wp-save">${ic("i-check")} Speichern und Bild laden</button>
    <p class="kr-tip"><b>Tipp:</b> Poste das Bild als Foto-Beitrag und pinne es an. Schreib dazu: „Wann bist du dabei?“</p>
    <button class="btn ghost" id="kr-wp-only">Ohne Bild fertig</button>
    <button class="btn ghost small" data-krstep="1">← Zurück</button></div>`;
}
function wpOpen(wk){
  const r = wpRow(wk);
  KR.draft = r ? JSON.parse(JSON.stringify({ week: r.week, from: r.week, days: r.days || {}, look: r.look || "a", done: r.done || [] })) : { week: wk || today(), days: {}, look: "a", done: [] };
  KR.step = 1; KR.open = null; go("wp");
}

/* ---------- Live-Plan als Bild (1080 × 1920, TikTok-Ränder: 150 px links/rechts, nichts unter y 1440) ---------- */
let fontsReady = null;
function loadFonts(){
  if (fontsReady) return fontsReady;
  const f = [["KR-M", "fonts/michroma-400-latin.woff2", "400"], ["KR-P", "fonts/poppins-400-latin.woff2", "400"], ["KR-P", "fonts/poppins-600-latin.woff2", "600"],
    ["KR-P", "fonts/poppins-700-latin.woff2", "700"], ["KR-U", "fonts/unbounded-800-latin.woff2", "800"], ["KR-U", "fonts/unbounded-500-latin.woff2", "500"], ["KR-T", "fonts/tiktoksans-latin.woff2", "300 900"]];
  fontsReady = Promise.all(f.map(([n, u, w]) => new FontFace(n, `url(${u})`, { weight: w }).load().then(x => document.fonts.add(x)).catch(() => {})))
    .then(() => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = "logo-cloud.png"; }))
    .then(img => { KR.logo = img; });
  return fontsReady;
}
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function glow(g, x, y, r, col){ const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function fitText(g, t, max){ let s = t; while (s.length > 1 && g.measureText(s).width > max) s = s.slice(0, -1); return s === t ? t : s.trimEnd() + "…"; }
function wrap2(g, t, max){ if (g.measureText(t).width <= max) return [t]; const w = t.split(" "); let a = "";
  for (let i = 0; i < w.length; i++) { const n = a ? a + " " + w[i] : w[i]; if (g.measureText(n).width > max && a) return [a, fitText(g, w.slice(i).join(" "), max)]; a = n; } return [fitText(g, t, max)]; }
function seeded(n){ let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function logoRow(g, y, font, col){
  g.font = font; const tw = g.measureText("LIVEdream Agency").width, lw = KR.logo ? 62 * KR.logo.width / KR.logo.height : 0, w = lw + 18 + tw, x = 540 - w / 2;
  if (KR.logo) g.drawImage(KR.logo, x, y - 31, lw, 62);
  g.fillStyle = col; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("LIVEdream Agency", x + lw + 18, y + 2);
}
function drawPlan(c, d){
  const g = c.getContext("2d"), W = 1080, H = 1920; g.save(); g.scale(c.width / W, c.height / H);
  const days = daysFrom(d.week).map(([k, s]) => [s.toUpperCase(), d.days[k]]), rng = rangeTxt(d.week), look = d.look || "a";
  g.textBaseline = "middle";
  if (look === "a") {
    g.fillStyle = "#060208"; g.fillRect(0, 0, W, H);
    glow(g, 120, 300, 550, "rgba(155,47,201,.42)"); glow(g, 1000, 1310, 550, "rgba(194,79,224,.30)");
    const r = seeded(7); for (let i = 0; i < 52; i++) { const x = r() * W, y = r() * H, s = 1 + r() * 2.6;
      if (x > 140 && x < 940 && y > 220 && y < 1420) continue; g.globalAlpha = .35 + r() * .5; glow(g, x, y, s * 4, "rgba(255,255,255,.35)"); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    logoRow(g, 303, '400 26px "KR-M"', "#f3eef5");
    g.fillStyle = "#f3eef5"; g.textAlign = "center"; g.font = '400 56px "KR-M"'; g.fillText("MEINE LIVES", 540, 410); g.fillText("DIESE WOCHE", 540, 483);
    g.fillStyle = "#FFB017"; g.font = '600 40px "KR-P"'; g.fillText(rng, 540, 556);
    const top = 610, rh = 110, ph = rh * 7;
    g.save(); g.shadowColor = "rgba(155,47,201,.45)"; g.shadowBlur = 40; rr(g, 150, top, 780, ph, 28); const pg = g.createLinearGradient(0, top, 0, top + ph); pg.addColorStop(0, "rgba(26,12,32,.95)"); pg.addColorStop(1, "rgba(14,6,18,.95)"); g.fillStyle = pg; g.fill(); g.restore();
    rr(g, 150, top, 780, ph, 28); g.strokeStyle = "rgba(194,79,224,.55)"; g.lineWidth = 1.5; g.stroke();
    days.forEach(([s, x], i) => { const y = top + i * rh + rh / 2; if (i) { g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(150, top + i * rh, 780, 1); }
      g.textAlign = "left"; g.font = '400 34px "KR-M"'; g.fillStyle = x ? "#f3eef5" : "#6a6370"; g.fillText(s, 184, y);
      if (!x) { g.font = '400 30px "KR-P"'; g.fillText("frei", 294, y); return; }
      g.font = '400 42px "KR-M"'; g.fillStyle = "#FFB017"; g.fillText(x.t || "", 294, y);
      if (x.p) { g.font = '400 30px "KR-P"'; g.fillStyle = "#ece6ef"; const ls = wrap2(g, x.p, 380); ls.forEach((l, j) => g.fillText(l, 509, y + (j - (ls.length - 1) / 2) * 34)); } });
  } else if (look === "x") {
    /* Weihnachts-Look aus Adventskalender-Türchen 18 (rot, dunkel, tannengrün, gold, Schnee, cremefarbene Zeilen) */
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#6a1424"); bg.addColorStop(.5, "#2a0a12"); bg.addColorStop(1, "#0f3323"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    glow(g, W / 2, H * .3, W * .8, "rgba(255,210,122,.22)");
    const r = seeded(5); for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, s = 1.5 + r() * 3.5; if (x > 140 && x < 940 && y > 560 && y < 1430) continue; g.globalAlpha = .35 + r() * .55; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = "rgba(233,194,122,.6)"; g.lineWidth = 5; g.strokeRect(30, 30, W - 60, H - 60);
    logoRow(g, 250, '600 26px "KR-P"', "#f3d48e");
    g.textAlign = "center"; g.fillStyle = "#f3d48e"; g.font = '800 40px "KR-U"'; g.fillText("MEIN FEIERTAGS-", 540, 345);
    g.fillStyle = "#fff3d6"; g.font = '800 108px "KR-U"'; g.fillText("Live-Plan", 540, 445);
    g.fillStyle = "#f3d48e"; g.font = '600 40px "KR-P"'; g.fillText(rng, 540, 525);
    const top = 580, rh = 120;
    days.forEach(([s, x], i) => { const y = top + i * rh;
      g.fillStyle = x ? "rgba(255,243,214,.95)" : "rgba(255,243,214,.14)"; rr(g, 150, y, 780, rh - 22, 30); g.fill(); const m = y + (rh - 22) / 2;
      g.textAlign = "left"; g.fillStyle = x ? "#6a1424" : "rgba(255,243,214,.7)"; g.font = '800 38px "KR-U"'; g.fillText(s, 186, m + 2);
      if (!x) { g.textAlign = "right"; g.font = '400 36px "KR-P"'; g.fillStyle = "rgba(255,243,214,.55)"; g.fillText("–", 894, m); return; }
      g.fillStyle = "#0f3323"; g.font = '700 42px "KR-P"'; g.fillText(x.t || "", 300, m + 2);
      if (x.p) { g.textAlign = "right"; g.font = '600 30px "KR-P"'; g.fillStyle = "#6a1424"; const ls = wrap2(g, x.p, 380); ls.forEach((l, j) => g.fillText(l, 894, m + (j - (ls.length - 1) / 2) * 34)); } });
  } else if (look === "w") {
    /* Winternacht aus Adventskalender-Türchen 22: Nachthimmel, Sterne, Polarlicht, Schneehügel, Schnee auf der Tafel */
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#070a22"); bg.addColorStop(.6, "#141238"); bg.addColorStop(1, "#1d1a44"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    glow(g, 880, 240, 420, "rgba(110,240,190,.12)"); glow(g, 200, 1600, 500, "rgba(120,90,220,.18)");
    const st = seeded(3); for (let i = 0; i < 120; i++) { const x = st() * W, y = st() * 700, s = .8 + st() * 2; g.globalAlpha = .4 + st() * .6; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = "#dfe6f5"; g.beginPath(); g.moveTo(0, 1720); g.quadraticCurveTo(300, 1630, 600, 1700); g.quadraticCurveTo(860, 1760, 1080, 1660); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    const sn = seeded(9); for (let i = 0; i < 140; i++) { const x = sn() * W, y = sn() * H, s = 1.5 + sn() * 4; if (x > 140 && x < 940 && y > 230 && y < 1430) continue; g.globalAlpha = .4 + sn() * .5; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    logoRow(g, 300, '400 26px "KR-M"', "#eef2ff");
    g.textAlign = "center"; g.fillStyle = "#eef2ff"; g.font = '400 56px "KR-M"'; g.fillText("MEINE LIVES", 540, 405); g.fillText("ÜBER DIE FEIERTAGE", 540, 478);
    g.fillStyle = "#ffd27a"; g.font = '600 40px "KR-P"'; g.fillText(rng, 540, 552);
    const top = 660, rh = 110, ph = rh * 7;  /* Zofy 9.12.: mehr Luft zwischen Datum und Tafel, Ende bei 1430 (TikTok-Grenze 1440) */
    g.save(); g.shadowColor = "rgba(140,170,255,.4)"; g.shadowBlur = 40; rr(g, 150, top, 780, ph, 28); g.fillStyle = "rgba(14,16,44,.92)"; g.fill(); g.restore();
    rr(g, 150, top, 780, ph, 28); g.strokeStyle = "rgba(200,215,255,.5)"; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = "#f4f7ff"; g.beginPath(); g.moveTo(160, top + 6); for (let x = 160; x < 920; x += 40) g.quadraticCurveTo(x + 20, top - 26 - ((x / 40) % 3) * 6, x + 40, top + 4); g.lineTo(920, top + 16); g.lineTo(160, top + 16); g.fill();
    days.forEach(([s, x], i) => { const y = top + i * rh + rh / 2 + 6; if (i) { g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(150, top + i * rh, 780, 1); }
      g.textAlign = "left"; g.font = '400 34px "KR-M"'; g.fillStyle = x ? "#eef2ff" : "#5c6488"; g.fillText(s, 184, y);
      if (!x) { g.font = '400 30px "KR-P"'; g.fillText("frei", 294, y); return; }
      g.font = '400 42px "KR-M"'; g.fillStyle = "#ffd27a"; g.fillText(x.t || "", 294, y);
      if (x.p) { g.font = '400 30px "KR-P"'; g.fillStyle = "#e6eaff"; const ls = wrap2(g, x.p, 380); ls.forEach((l, j) => g.fillText(l, 509, y + (j - (ls.length - 1) / 2) * 34)); } });
  } else if (look === "b") {
    g.fillStyle = "#0b0b10"; g.fillRect(0, 0, W, H);
    g.filter = "blur(90px)"; g.fillStyle = "rgba(37,244,238,.28)"; g.beginPath(); g.arc(50, 430, 310, 0, 7); g.fill();
    g.fillStyle = "rgba(254,44,85,.30)"; g.beginPath(); g.arc(1030, 1250, 350, 0, 7); g.fill();
    g.fillStyle = "rgba(254,44,85,.16)"; g.beginPath(); g.arc(50, 1790, 250, 0, 7); g.fill(); g.filter = "none";
    g.lineWidth = 3; g.strokeStyle = "rgba(37,244,238,.35)"; g.beginPath(); g.arc(1150, 390, 210, 0, 7); g.stroke();
    g.strokeStyle = "rgba(254,44,85,.35)"; g.beginPath(); g.arc(30, 1330, 150, 0, 7); g.stroke();
    logoRow(g, 329, '600 28px "KR-T"', "#fff");
    g.textAlign = "center"; g.fillStyle = "#fff"; g.font = '900 78px "KR-T"'; g.fillText("MEINE LIVES", 540, 432);
    const gr = g.createLinearGradient(330, 0, 750, 0); gr.addColorStop(0, "#25F4EE"); gr.addColorStop(1, "#FE2C55"); g.fillStyle = gr; g.fillText("DIESE WOCHE", 540, 508);
    g.font = '800 36px "KR-T"'; const dw = g.measureText(rng).width + 60; rr(g, 540 - dw / 2, 560, dw, 58, 29); g.fillStyle = "#FE2C55"; g.fill(); g.fillStyle = "#fff"; g.fillText(rng, 540, 590);
    const cell = (x0, y0, w, s, x) => { const h = 340;
      if (!x) { g.setLineDash([10, 8]); g.lineWidth = 2; g.strokeStyle = "rgba(255,255,255,.18)"; rr(g, x0, y0, w, h, 34); g.stroke(); g.setLineDash([]); }
      else { rr(g, x0, y0, w, h, 34); g.fillStyle = "#1d1d26"; g.fill(); g.save(); rr(g, x0, y0, w, h, 34); g.clip(); glow(g, x0 + w / 2, y0, w * .8, "rgba(254,44,85,.22)"); g.restore(); g.lineWidth = 1.5; g.strokeStyle = "rgba(255,255,255,.08)"; rr(g, x0, y0, w, h, 34); g.stroke(); }
      g.font = '800 30px "KR-T"'; const pw = g.measureText(s).width + 40; rr(g, x0 + w / 2 - pw / 2, y0 + 20, pw, 50, 25); g.fillStyle = x ? "#fff" : "rgba(255,255,255,.08)"; g.fill();
      g.fillStyle = x ? "#0b0b10" : "rgba(255,255,255,.5)"; g.textAlign = "center"; g.fillText(s, x0 + w / 2, y0 + 46);
      if (!x) { g.font = '600 28px "KR-T"'; g.fillStyle = "rgba(255,255,255,.4)"; g.fillText("frei", x0 + w / 2, y0 + 190); return; }
      g.font = '900 48px "KR-T"'; g.fillStyle = "#fff"; g.fillText(x.t || "", x0 + w / 2, y0 + 140);
      if (x.p) { g.font = '600 27px "KR-T"'; g.fillStyle = "rgba(255,255,255,.85)"; wrap2(g, x.p, w - 24).forEach((l, j) => g.fillText(l, x0 + w / 2, y0 + 192 + j * 32)); }
      g.font = '800 20px "KR-T"'; g.fillStyle = "#FE2C55"; g.textAlign = "left"; const lw = g.measureText("LIVE").width, lx = x0 + w / 2 - (lw + 20) / 2;
      g.beginPath(); g.arc(lx + 6, y0 + 308, 6, 0, 7); g.fill(); g.fillText("LIVE", lx + 20, y0 + 309); };
    const w4 = (780 - 3 * 14) / 4, w3 = (780 - 2 * 14) / 3;
    days.slice(0, 4).forEach(([s, x], i) => cell(150 + i * (w4 + 14), 660, w4, s, x));
    days.slice(4).forEach(([s, x], i) => cell(150 + i * (w3 + 14), 1014, w3, s, x));
  } else {
    g.fillStyle = "#f6efe4"; g.fillRect(0, 0, W, H);
    glow(g, 216, 288, 600, "rgba(233,180,216,.45)"); glow(g, 918, 1536, 650, "rgba(185,163,227,.45)"); glow(g, 972, 384, 500, "rgba(244,194,107,.30)");
    const r = seeded(11), cols = ["#b9a3e3", "#e8b4d8", "#f19a8e", "#f4c26b", "#9fd6cf"];
    for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H; if (x > 130 && x < 950 && y > 220 && y < 1430) { r(); r(); continue; }
      g.save(); g.translate(x, y); g.rotate(r() * 3.14); g.globalAlpha = .85; g.fillStyle = cols[Math.floor(r() * 5)]; rr(g, -9, -4, 18, 9, 2); g.fill(); g.restore(); }
    logoRow(g, 300, '600 26px "KR-P"', "#2b2230");
    g.textAlign = "center"; g.fillStyle = "#2b2230"; g.font = '800 62px "KR-U"'; g.fillText("MEINE LIVES", 540, 404); g.fillText("DIESE WOCHE", 540, 475);
    g.font = '500 38px "KR-U"'; g.fillText(rng, 540, 545);
    const live = days.filter(([, x]) => x), free = days.filter(([, x]) => !x), th = live.length > 5 ? 112 : 140, gap = live.length > 5 ? 14 : 18;
    live.forEach(([s, x], i) => { const y0 = 600 + i * (th + gap), bg = "#f6efe4";
      g.save(); g.shadowColor = "rgba(80,50,20,.18)"; g.shadowBlur = 24; g.shadowOffsetY = 8; rr(g, 150, y0, 780, th, 14); g.fillStyle = "#fff"; g.fill(); g.restore();
      g.save(); rr(g, 150, y0, 780, th, 14); g.clip(); g.fillStyle = "#2b2230"; g.fillRect(150, y0, 160, th); g.restore();
      g.setLineDash([10, 8]); g.strokeStyle = "#b9aebd"; g.lineWidth = 4; g.beginPath(); g.moveTo(312, y0 + 10); g.lineTo(312, y0 + th - 10); g.stroke(); g.setLineDash([]);
      g.fillStyle = bg; [[310, y0], [310, y0 + th], [150, y0 + th / 2], [930, y0 + th / 2]].forEach(([cx, cy]) => { g.beginPath(); g.arc(cx, cy, 13, 0, 7); g.fill(); });
      g.fillStyle = "#fff"; g.font = '800 44px "KR-U"'; g.textAlign = "center"; g.fillText(s, 230, y0 + th / 2 + 2);
      g.textAlign = "left"; g.fillStyle = "#2b2230"; g.font = '800 48px "KR-U"'; g.fillText(x.t || "", 340, y0 + th / 2 + 2);
      if (x.p) { g.font = '600 28px "KR-P"'; const ls = wrap2(g, x.p, 300); ls.forEach((l, j) => g.fillText(l, 540, y0 + th / 2 + (j - (ls.length - 1) / 2) * 32)); }
      for (let b = 0, bx = 862; b < 13; b++) { const bw = [3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3][b]; g.fillRect(bx, y0 + th / 2 - 42, bw, 84); bx += bw + 2; } });
    if (free.length) { g.textAlign = "center"; g.fillStyle = "#6d6272"; g.font = '400 28px "KR-P"';
      const names = daysFrom(d.week).filter(([k]) => !d.days[k]).map(x => x[2]); g.fillText("Frei: " + (names.length > 1 ? names.slice(0, -1).join(", ") + " und " + names.slice(-1) : names[0]), 540, 600 + live.length * (th + gap) + 30); }
  }
  g.restore();
}
async function wpImage(d){
  await loadFonts(); const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; drawPlan(c, d);
  const blob = await new Promise(r => c.toBlob(r, "image/png")), name = `Live-Plan-${d.week}.png`;
  try { const f = new File([blob], name, { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e?.name === "AbortError") return; }
  const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  toast("Bild gespeichert. Du findest es in deinen Downloads.");
}
/* Für Adventskalender-Türchen 18 (Weihnachten, "x") und 22 (Winternacht, "w"): eigener Plan dieser (oder nächster) Woche im neuen Look */
window.krXmas = {
  row: () => curRow() || upRow(),
  paint: async (c, look = "x") => { const r = window.krXmas.row(); if (!r) return false; await loadFonts(); drawPlan(c, { ...r, look }); return true; },
  apply: async (look = "x") => { const r = window.krXmas.row(); if (!r) return false; const row = { ...r, look }; if (!(await wpSave(row))) return false; await wpImage(row); L.render(true); return true; },
  create: (look = "x") => { wpOpen(today()); if (KR.draft) KR.draft.look = look; }
};
function paintPreviews(){ const d = KR.draft; if (!d) return; loadFonts().then(() => document.querySelectorAll("[data-krprev]").forEach(c => drawPlan(c, { ...d, look: c.dataset.krprev }))); }

/* ---------- Live-Check ---------- */
const lcKey = () => "ldb-lc-" + myMail() + "-" + today();
const lcState = () => storeGet(lcKey()) || { sel: [], done: {}, len: 120 };
const lcPut = s => storeSet(lcKey(), s);
function lcMerged(sel){
  const A = LC().arten.filter(a => sel.includes(a.k)).sort((a, b) => a.r - b.r), seen = new Set(), vorher = [];
  A.forEach(a => a.vorher.forEach(v => { const k = v.toLowerCase().replace(/[^a-zäöüß]/g, "").slice(0, 30); if (!seen.has(k)) { seen.add(k); vorher.push([a.k, v]); } }));
  return { A, vorher };
}
function lcView(){
  const st = lcState(), sel = st.sel || [], C = LC();
  const pick = `<div class="stack"><span class="eyebrow">Ich gehe gleich live</span><h1>Live-<em>Check</em></h1><p class="muted" style="margin:0">${esc(C.motto)}</p></div>
    <div class="panel stack"><b>Was machst du heute? <span class="muted" style="font-weight:400">Eine oder mehrere Arten</span></b>
    <div class="kr-arten">${C.arten.map(a => `<button class="${sel.includes(a.k) ? "on" : ""}" data-krart="${a.k}">${ic(a.ic)}<span>${a.n}${a.sub ? `<small>${a.sub}</small>` : ""}</span></button>`).join("")}</div></div>`;
  const chk = (id, txt, why) => `<label class="kr-ck ${st.done[id] ? "done" : ""}"><input type="checkbox" data-krck="${id}" ${st.done[id] ? "checked" : ""}><span>${esc(txt)}${why ? `<details><summary>Warum?</summary>${esc(why)}</details>` : ""}</span></label>`;
  const basisAll = C.basis.every((_, i) => st.done["b" + i]);
  let out = pick + `<div class="panel stack"><div class="kr-h"><b>Basis-Check</b><button class="chip" data-krall="1">${basisAll ? "Alle abgehakt ✓" : "Alle abhaken"}</button></div>
    ${C.basis.map(([t, w], i) => chk("b" + i, t, w)).join("")}</div>`;
  if (!sel.length) return out;
  const { A, vorher } = lcMerged(sel);
  if (A.length > 1) {
    const len = Math.max(30, +st.len || 120), core = len - 10, wsum = A.reduce((s, a) => s + (a.r === 3 ? 1.3 : 1), 0);
    const parts = A.map(a => [a, Math.max(10, Math.round(core * (a.r === 3 ? 1.3 : 1) / wsum / 5) * 5)]);
    out += `<div class="panel stack kr-mix"><b>${ic("i-spark")} Dein Mixer</b>
      <label class="kr-len">Wie lange willst du live sein? <select data-krlen="1">${[60, 90, 120, 150, 180, 240].map(m => `<option value="${m}" ${m === len ? "selected" : ""}>${m >= 60 ? (m / 60).toString().replace(".", ",") + " Std." : m + " Min."}</option>`).join("")}</select></label>
      <ol class="kr-flow"><li><b>5 Min.</b> Ankommen, kurz begrüßen, Plan für heute ansagen.</li>
      ${parts.map(([a, m], i) => `<li><b>ca. ${m} Min.</b> ${esc(a.n)}${i ? `<small>Überleitung: ${esc(C.ueber[a.k] || "")}</small>` : ""}</li>`).join("")}
      <li><b>5 Min.</b> Danken, nächstes Live ankündigen.</li></ol>
      <p class="muted" style="margin:0">Ruhiges zuerst zum Warmwerden, Wettkampf in der Mitte, Höhepunkt am Ende. Setz <b>ein</b> Live-Ziel, das über alle Teile läuft.</p></div>`;
  }
  out += `<div class="panel stack"><b>Vorher</b>${vorher.map(([k, v], i) => chk("v" + k + i, v)).join("")}</div>
    ${A.map(a => `<div class="panel stack kr-phase"><b>${ic(a.ic)} ${esc(a.n)}</b>
      <p><span>Die ersten 5 Minuten</span>${esc(a.start)}</p><p><span>Während</span>${esc(a.waehrend)}</p><p><span>Danach</span>${esc(a.danach)}</p>
      <p class="kr-rule"><span>Achtung Richtlinien</span>${esc(a.regel)}</p></div>`).join("")}`;
  return out;
}

/* ---------- Videoidee der Woche ---------- */
const viStarted = () => today() >= VI().start;
const viWeekIdx = mon => Math.max(0, Math.round((new Date(mon + "T12:00:00Z") - new Date(VI().start + "T12:00:00Z")) / 6048e5));
const viWahl = (mon = thisMon()) => KR.wahl.find(w => w.email === myMail() && w.week === mon) || (preview() ? storeGet("ldb-viw-" + mon) : null);
const viIdea = (typ, ni, mon = thisMon()) => { const ws = VI().w[typ]; if (!ws?.length) return null; const f = ws[viWeekIdx(mon) % ws.length], it = f.i[ni] || [];
  return { f: f.f, h: f.h, idee: it[0] || "", hook: it[1] || f.k || "" }; };
const tName = k => (VI().typen.find(t => t[0] === k) || [, k])[1];
const nName = k => (VI().nischen.find(t => t[0] === k) || [, k])[1];
const myAbg = (mon = thisMon()) => KR.abg.find(a => a.email === myMail() && a.week === mon) || (preview() ? storeGet("ldb-via-" + mon) : null);
function viQuizHint(){
  const q = (S.qres || []).filter(r => r.creator_email === myMail()), vt = q.find(r => r.quiz === "video"), ni = q.find(r => r.quiz === "nische");
  return { typ: vt?.result || null, ni: ni?.result || null };
}
function viView(){
  if (!viStarted() && !isLead()) return `<div class="stack"><span class="eyebrow">Ab Montag, ${dShort(VI().start)}</span><h1>Videoidee der <em>Woche</em></h1><p class="muted">Ab Montag bekommst du hier jede Woche eine Videoidee, genau passend zu deinem Video-Typ und deiner Nische.</p></div>`;
  const w = viWahl(), hint = viQuizHint();
  if (!w) {
    const s = KR.vSel; if (!s.typ && hint.typ && VI().w[hint.typ]) s.typ = hint.typ; if (!s.ni && hint.ni) s.ni = hint.ni;
    return `<div class="stack"><span class="eyebrow">Diese Woche · ${dShort(thisMon())}–${dShort(addDays(thisMon(), 6))}</span><h1>Videoidee der <em>Woche</em></h1>
      <p class="muted" style="margin:0">Wähle deinen Video-Typ und deine Nische. Du bekommst genau eine Idee dafür. Die Wahl gilt die ganze Woche, nächsten Montag wählst du neu.</p></div>
      <div class="panel stack"><b>1. Dein Video-Typ</b>${hint.typ ? "" : `<p class="muted" style="margin:0;font-size:12.5px">Tipp: Das Quiz <button class="linkbtn" data-qz="video">„Welcher Video-Typ bist du?“</button> verrät dir deinen Typ.</p>`}
      <div class="kr-pick">${VI().typen.map(([k, n]) => `<button class="chip ${s.typ === k ? "on" : ""}" data-krtyp="${k}">${n}${hint.typ === k ? " ★" : ""}</button>`).join("")}</div>
      <b>2. Deine Nische</b>
      <div class="kr-pick">${VI().nischen.map(([k, n]) => `<button class="chip ${s.ni === k ? "on" : ""}" data-krni="${k}">${n}${hint.ni === k ? " ★" : ""}</button>`).join("")}</div>
      <button class="btn gold" id="kr-vi-go" ${s.typ && s.ni ? "" : "disabled"}>${ic("i-bulb")} Idee für diese Woche zeigen</button></div>`;
  }
  const id = viIdea(w.typ, w.nische), a = myAbg();
  return `<div class="stack"><span class="eyebrow">${esc(tName(w.typ))} · ${esc(nName(w.nische))}</span><h1>Videoidee der <em>Woche</em></h1></div>
    <div class="panel stack kr-idea"><span class="kr-fmt">${esc(id.f)}</span><h2>${esc(id.idee)}</h2>
    ${id.hook ? `<p class="kr-hook">Hook: „${esc(id.hook)}“</p>` : ""}<p class="muted" style="margin:0"><b>So geht's:</b> ${esc(id.h)}</p>
    <p class="kr-tip"><b>Tipp für diese Woche:</b> ${esc(VI().tipp)}</p></div>
    <div class="panel stack"><b>${ic("i-tiktok")} Video gepostet? Reich es ein</b>
    ${a ? `<p style="margin:0">${a.status === "ok" ? `✅ Genehmigt, du hast <b>15 EP</b> bekommen.${a.votw ? " 🏆 Und es ist das <b>Video der Woche</b>!" : ""}` : a.status === "nein" ? `❌ Leider nicht genehmigt${a.reason ? `: ${esc(a.reason)}` : "."} Du kannst einen neuen Link einreichen.` : "⏳ Eingereicht, die Leitung schaut es sich an."}</p>
      <a class="muted" href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.link)}</a>${shareInfo(a)}` : `<p class="muted" style="margin:0">Wenn die Leitung dein Video freigibt, bekommst du 15 EP.</p>`}
    ${!a || a.status === "nein" ? `<input id="kr-vi-link" type="url" inputmode="url" placeholder="https://www.tiktok.com/@du/video/…">${shareBox("vi")}<button class="btn" id="kr-vi-send">Einreichen</button>` : ""}</div>`;
}

/* ---------- Video-Feedback (Creator → eigener Manager) ---------- */
const myFb = () => KR.fb.filter(f => f.email === myMail());
function fbView(){
  const list = myFb();
  return `<div class="stack"><span class="eyebrow">Für dich vom Manager</span><h1>Video-<em>Feedback</em></h1>
    <p class="muted" style="margin:0">Schick deinem Manager den Link zu einem deiner TikTok-Videos. Du bekommst eine kurze Rückmeldung, was gut ist und was du besser machen kannst.</p></div>
    <div class="panel stack"><input id="kr-fb-link" type="url" inputmode="url" placeholder="https://www.tiktok.com/@du/video/…">
    <input id="kr-fb-note" maxlength="300" placeholder="Worauf soll dein Manager achten? (optional)"><button class="btn gold" id="kr-fb-send">${ic("i-share")} An meinen Manager schicken</button></div>
    ${list.length ? `<div class="sec"><span>Deine Videos</span></div>${list.map(f => `<div class="panel stack kr-fb"><a href="${esc(f.link)}" target="_blank" rel="noopener">${esc(f.link)}</a>${f.note ? `<small class="muted">Deine Frage: ${esc(f.note)}</small>` : ""}
      ${f.feedback ? `<div class="kr-fbt"><b>Feedback:</b> ${esc(f.feedback)}</div>` : `<small class="muted">⏳ Wartet auf Feedback</small>`}</div>`).join("")}` : ""}`;
}
/* Leitung sieht alle Videos, zuständig ist sie aber nur für eigene Creator und Creator ohne (aktiven) Manager */
const fbMine = f => { if (!isLead()) return true; const mg = L.member(f.email)?.manager_email;
  return !mg || mg === S.real?.email || !["manager", "lead"].includes(L.member(mg)?.role); };
const mgrOfName = e => { const m = L.member(L.member(e)?.manager_email); return m ? (L.nickOf?.(m.email) || "Manager") : "Manager"; };
function mfbView(){
  const allOpen = KR.fb.filter(f => !f.feedback), open = allOpen.filter(fbMine), other = allOpen.filter(f => !fbMine(f)), done = KR.fb.filter(f => f.feedback).slice(0, 20);
  const row = f => `<div class="panel stack kr-fb"><b>${esc(hOf(f.email))}</b><a href="${esc(f.link)}" target="_blank" rel="noopener">${esc(f.link)}</a>${f.note ? `<small class="muted">Frage: ${esc(f.note)}</small>` : ""}
    ${f.feedback ? `<div class="kr-fbt">${esc(f.feedback)}</div>` : `<textarea data-krfbt="${f.id}" rows="3" maxlength="1000" placeholder="Was ist gut? Was kann besser werden? (Hook, Länge, Licht, Ton …)"></textarea>
    <label class="kr-same"><input type="checkbox" data-krshare="${f.id}"> Auch in der Lounge teilen (mit @Name und Feedback)</label><button class="btn small" data-krfbsend="${f.id}">Feedback senden</button>`}</div>`;
  return `<div class="stack"><span class="eyebrow">Deine Creator</span><h1>Video-<em>Feedback</em></h1><p class="muted" style="margin:0">Kurz und ehrlich: eine Sache, die gut ist, und eine, die besser werden kann.</p></div>
    ${open.length ? open.map(row).join("") : `<p class="muted">Gerade wartet niemand auf Feedback.</p>`}
    ${other.length ? `<details class="panel"><summary class="muted">Bei anderen Managern offen (${other.length}): nur zur Info, das beantwortet ihr Manager</summary><div class="stack" style="margin-top:10px">${other.map(f => row(f).replace(`<b>${esc(hOf(f.email))}</b>`, `<b>${esc(hOf(f.email))} <small class="muted">· bei ${esc(mgrOfName(f.email))}</small></b>`)).join("")}</div></details>` : ""}
    ${done.length ? `<div class="sec"><span>Schon beantwortet</span></div>${done.map(row).join("")}` : ""}`;
}

/* ---------- Leitung: Videoideen prüfen, Video der Woche, Trend der Woche ---------- */
function leadView(){
  demoFill();
  const t = trend() || {}, mon = thisMon(), open = KR.abg.filter(a => a.status === "offen"), wk = KR.abg.filter(a => a.status === "ok" && a.week === mon), votw = KR.abg.find(a => a.votw && a.week === mon);
  const ab = a => `<div class="panel stack kr-fb"><b>${esc(hOf(a.email))}</b><small class="muted">${esc(tName(a.typ))} · ${esc(nName(a.nische))} · Woche ab ${dShort(a.week)}</small>
    ${a.typ && a.nische ? `<small class="muted">Idee: ${esc(viIdea(a.typ, a.nische, a.week)?.idee || "")}</small>` : ""}
    <a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.link)}</a>${a.share_text ? `<small class="muted">💬 ${a.shared_at ? "In der Lounge geteilt" : "Wird beim Genehmigen in der Lounge geteilt"}: „${esc(a.share_text)}“</small>` : ""}
    ${a.status === "offen" ? `<input data-krreason="${a.id}" maxlength="300" placeholder="Grund, falls abgelehnt (optional)"><div class="actions"><button class="btn small" data-krok="${a.id}">✓ Genehmigen (15 EP)</button><button class="btn ghost small" data-krno="${a.id}">Ablehnen</button></div>`
      : `<div class="actions">${a.votw ? `<span class="chip gold">🏆 Video der Woche</span>` : `<button class="btn ghost small" data-krvotw="${a.id}">🏆 Zum Video der Woche machen</button>`}</div>`}</div>`;
  const tOpen = KR.tra.filter(a => a.status === "offen"), tOk = KR.tra.filter(a => a.status === "ok" && a.week === mon);
  const tr = a => `<div class="panel stack kr-fb"><b>${esc(hOf(a.email))}</b><small class="muted">Trend: ${esc(a.titel || "")} · Woche ab ${dShort(a.week)}</small>
    <a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.link)}</a>${a.share_text ? `<small class="muted">💬 ${a.shared_at ? "In der Lounge geteilt" : "Wird beim Genehmigen in der Lounge geteilt"}: „${esc(a.share_text)}“</small>` : ""}
    ${a.status === "offen" ? `<input data-krtreason="${a.id}" maxlength="300" placeholder="Grund, falls abgelehnt (optional)"><div class="actions"><button class="btn small" data-krtok="${a.id}">✓ Genehmigen (15 EP)</button><button class="btn ghost small" data-krtno="${a.id}">Ablehnen</button></div>`
      : `<div class="actions">${a.repost ? `<button class="chip gold" data-krtrep="${a.id}" data-v="0">🔁 Repostet</button>` : `<button class="btn ghost small" data-krtrep="${a.id}" data-v="1">🔁 Als repostet markieren</button>`}</div>`}</div>`;
  const trSec = KR.noTr ? `<div class="sec"><span>Trend-Videos</span></div><p class="muted">Das Einreichen von Trend-Videos ist da, sobald update-64 ausgeführt ist.</p>`
    : `<div class="sec"><span>Trend der Woche: zu prüfen (${tOpen.length})</span></div>${tOpen.length ? tOpen.map(tr).join("") : `<p class="muted">Nichts offen.</p>`}
    <div class="sec"><span>Trend-Videos genehmigt diese Woche</span></div><p class="muted" style="margin:0;font-size:12.5px">Die besten repostet ihr auf TikTok und markiert sie hier. Der Creator sieht dann „LIVEdream hat dein Video repostet“.</p>${tOk.length ? tOk.map(tr).join("") : `<p class="muted">Noch keine.</p>`}`;
  return `<div class="stack"><span class="eyebrow">Leitung</span><h1>Videos &amp; <em>Trends</em></h1></div>
    <div class="panel stack"><b>${ic("i-fire")} Trend der Woche</b><p class="muted" style="margin:0">Erscheint bei allen Creatorn auf dem Start, eine Woche lang ab dem gewählten Montag. Nur Formate oder Songs aus der Commercial Music Library. Der Hinweis auf kommerzielle Musik steht bei den Creatorn automatisch unter dem Trend.</p>
    <label class="f">Ab Montag<input type="date" id="kr-tr-wk" value="${esc(t.wk || (dayIdx() === 0 ? mon : nextMon()))}"></label>
    <label class="f">Titel<input id="kr-tr-t" maxlength="60" value="${esc(t.t || "")}" placeholder="z. B. „Ich als …“-Format"></label>
    <label class="f">So geht's<textarea id="kr-tr-x" rows="4" maxlength="600" placeholder="Was ist der Trend und wie machen Creator ihn nach?">${esc(t.x || "")}</textarea></label>
    <label class="f">Beispielvideo (TikTok-Link)<input id="kr-tr-l" type="url" value="${esc(t.l || "")}" placeholder="https://www.tiktok.com/@…/video/…"></label>
    <div class="actions"><button class="btn" id="kr-tr-save">Speichern</button>${t.t ? `<button class="btn ghost small" id="kr-tr-del">Entfernen</button>` : ""}</div></div>
    <div class="sec"><span>Videoidee der Woche: zu prüfen (${open.length})</span></div>${open.length ? open.map(ab).join("") : `<p class="muted">Nichts offen.</p>`}
    <div class="sec"><span>Genehmigt diese Woche${votw ? " · Video der Woche gewählt ✓" : ""}</span></div>${wk.length ? wk.map(ab).join("") : `<p class="muted">Noch keine.</p>`}
    ${trSec}${flLeadSec()}`;
}
window.krLeadCard = () => {
  if (!isLead() || KR.noUpd) return "";
  const n = KR.abg.filter(a => a.status === "offen").length + KR.tra.filter(a => a.status === "offen").length + KR.fla.filter(a => a.status === "offen").length, tr = trendNow() || (trend() && trend().wk > today() ? trend() : null);
  return `<button class="drow panel" data-tab="kr" data-krv="lead"><b>${n || "🎬"}</b><span>Videos &amp; Trends${n ? ": Videos prüfen" : ""}<small class="muted" style="display:block">${tr ? "Trend der Woche steht ✓" : "Trend der Woche fehlt noch"}</small></span>${ic("i-chev")}</button>`;
};
window.krMgrOpen = () => KR.noUpd ? 0 : KR.fb.filter(f => !f.feedback && fbMine(f)).length;

/* ---------- Karten auf dem Creator-Start ---------- */
window.krStart = () => {
  if (!isCreator() || (KR.noUpd && !preview())) return "";
  const w = viWahl(), tr = trendNow(), fbNew = myFb().filter(f => f.feedback && !storeGet("ldb-fbseen-" + f.id)).length;
  const lcs = lcState(), lcN = (lcs.sel || []).length;
  const cards = [
    `<button class="dcard" data-tab="kr" data-krv="lc"><span class="dic">${ic("i-check")}</span><b>Ich gehe gleich live</b><small>${lcN ? "Live-Check läuft" : "Live-Check"}</small></button>`,
    `<button class="dcard" data-tab="kr" data-krv="vi"><span class="dic">${ic("i-bulb")}</span><b>Videoidee der Woche</b><small>${!viStarted() ? "ab " + dShort(VI().start) : w ? (myAbg()?.status === "ok" ? "Erledigt ✓" : "Deine Idee ansehen") : "Typ + Nische wählen"}</small></button>`,
    tr ? `<button class="dcard" data-krtrend="1"><span class="dic">${ic("i-fire")}</span><b>Trend der Woche</b><small>${myTr()?.status === "ok" ? "Erledigt ✓" : esc(tr.t)}</small></button>` : "",
    `<button class="dcard" data-tab="kr" data-krv="fl"><span class="dic">${ic("i-tiktok")}</span><b>LIVEdream-Filter</b><small>${flDoneN() ? flDoneN() + " von " + FILTERS.length + " erledigt" : FILTERS.length + " eigene TikTok-Filter"}</small></button>`,
    `<button class="dcard" data-tab="kr" data-krv="fb"><span class="dic">${ic("i-play")}</span><b>Video-Feedback</b><small>${fbNew ? fbNew + " neue Rückmeldung" : "Video an Manager"}</small>${fbNew ? `<i class="dot">${fbNew}</i>` : ""}</button>`
  ].filter(Boolean);
  return wpCard() + (window.wfCard?.() || "") + `<div class="daily kr-daily">${cards.join("")}</div>`;
};
/* In der Lounge teilen (Zofy 14.12., Variante A): Haken + Pflichttext, gepostet wird erst bei der Freigabe durch die Leitung */
const shareBox = k => KR.no65 && !preview() ? "" : `<label class="kr-same"><input type="checkbox" id="kr-${k}-sh" data-krsh="${k}"> Auch in der Lounge teilen</label>
  <textarea id="kr-${k}-st" rows="2" maxlength="300" hidden placeholder="Schreib kurz etwas dazu (mind. 15 Zeichen), z. B. wie es lief oder was du ausprobiert hast"></textarea>`;
const shareInfo = a => !a.share_text ? "" : `<small class="muted">${a.shared_at ? "💬 In der Lounge geteilt" : a.status === "nein" ? "" : "💬 Wird nach der Freigabe in der Lounge geteilt"}</small>`;
const shareVal = k => { if (!$("#kr-" + k + "-sh")?.checked) return { ok: true, v: null }; const v = ($("#kr-" + k + "-st")?.value || "").trim();
  return v.length < 15 ? { ok: false } : { ok: true, v }; };
/* Trend-Video einreichen (Zofy 14.12.: wie Videoidee, Leitung prüft, 15 EP, die besten reposten wir) */
const myTr = (mon = thisMon()) => KR.tra.find(a => a.email === myMail() && a.week === mon) || (preview() ? storeGet("ldb-tra-" + mon) : null);
function trSubmit(){
  if (!isCreator() || (KR.noTr && !preview())) return "";
  const a = myTr();
  return `<div class="panel stack kr-trsub"><b>${ic("i-tiktok")} Nachgemacht? Reich dein Video ein</b>
    ${a ? `<p style="margin:0">${a.status === "ok" ? `✅ Genehmigt, du hast <b>15 EP</b> bekommen.${a.repost ? " 🔁 LIVEdream hat dein Video repostet!" : ""}` : a.status === "nein" ? `❌ Leider nicht genehmigt${a.reason ? `: ${esc(a.reason)}` : "."} Du kannst einen neuen Link einreichen.` : "⏳ Eingereicht, die Leitung schaut es sich an."}</p>
      <a class="muted" href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.link)}</a>${shareInfo(a)}`
      : `<p class="muted" style="margin:0">Poste deine Version auf TikTok und füg hier den Link ein. Gibt die Leitung es frei, bekommst du <b>15 EP</b>. Die besten Videos reposten wir auf LIVEdream.</p>`}
    ${!a || a.status === "nein" ? `<input id="kr-trv-link" type="url" inputmode="url" placeholder="https://www.tiktok.com/@du/video/…">${shareBox("trv")}<button class="btn" id="kr-trv-send">Einreichen</button>` : ""}</div>`;
}
function trendSheet(){
  const t = trendNow(); if (!t) return;
  sheet(`<div class="sh"><span class="eyebrow">Trend der Woche</span><h2>${esc(t.t)}</h2></div><p class="soft" style="white-space:pre-line">${esc(t.x || "")}</p>
    ${t.l ? `<a class="btn" href="${esc(t.l)}" target="_blank" rel="noopener">${ic("i-tiktok")} Beispielvideo ansehen</a>` : ""}
    <p class="muted" style="margin:0;font-size:12.5px">Achtung Musik: Nutze nur kommerzielle Musik aus der Commercial Music Library von TikTok oder deinen eigenen Ton. Den Sound aus dem Beispielvideo bitte nicht einfach übernehmen.</p>${trSubmit()}`);
}

/* ---------- LIVEdream-TikTok-Filter (Zofy 18.12., Variante C: Kachel auf Start + Filter-Aufgabe) ----------
   Die eigenen TikTok-Filter der Agentur. Creator öffnen sie in TikTok und speichern sie dort als Favorit.
   Aufgabe: Video mit einem Filter posten, Link einreichen, die Leitung genehmigt: 15 EP pro Filter (einmal je Filter).
   Datenbank: supabase/update-68-tiktok-filter.sql (Tabelle filter_abgaben). Saubere Links ohne Teilen-Kennung. */
const FILTERS = [
  { k: "stream-overlay", n: "Stream-Overlay", l: "https://www.tiktok.com/sticker/LIVEdream-Stream-Overlay-5292452604" },
  { k: "studio", n: "Studio", l: "https://www.tiktok.com/sticker/LIVEdream-Studio-5292458069" },
  { k: "agentur-live", n: "Agentur-Live", l: "https://www.tiktok.com/sticker/LIVEdream-Agentur-Live-5292457524" },
  { k: "weihnachten", n: "Weihnachten", l: "https://www.tiktok.com/sticker/LIVEdream-Weihnachten-5292454755" },
  { k: "xmas-stream", n: "Xmas-Stream", l: "https://www.tiktok.com/sticker/LIVEdream-Xmas-Stream-5292458277" }
];
const flName = k => FILTERS.find(f => f.k === k)?.n || k;
const myFl = k => KR.fla.find(a => a.email === myMail() && a.filter === k) || (preview() ? storeGet("ldb-fla-" + k) : null);
const flDoneN = () => FILTERS.filter(f => myFl(f.k)?.status === "ok").length;
function flView(){
  demoFill();
  const cr = isCreator(), off = KR.noFl && !preview();
  const row = f => { const a = cr ? myFl(f.k) : null;
    return `<div class="panel stack kr-fl"><b>${ic("i-tiktok")} LIVEdream ${esc(f.n)}</b>
      <a class="btn" href="${esc(f.l)}" target="_blank" rel="noopener">Filter in TikTok öffnen</a>
      ${!cr || off ? "" : a ? `<p style="margin:0">${a.status === "ok" ? "✅ Genehmigt, du hast <b>15 EP</b> bekommen." : a.status === "nein" ? `❌ Leider nicht genehmigt${a.reason ? `: ${esc(a.reason)}` : "."} Du kannst einen neuen Link einreichen.` : "⏳ Eingereicht, die Leitung schaut es sich an."}</p>
        <a class="muted" href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.link)}</a>` : ""}
      ${cr && !off && (!a || a.status === "nein") ? `<details><summary class="muted">Video mit diesem Filter gepostet? Link einreichen</summary><div class="stack" style="margin-top:8px">
        <input data-krfllink="${f.k}" type="url" inputmode="url" placeholder="https://www.tiktok.com/@du/video/…"><button class="btn small" data-krflsend="${f.k}">Einreichen</button></div></details>` : ""}</div>`; };
  return `<div class="stack"><span class="eyebrow">Unsere eigenen TikTok-Filter</span><h1>LIVEdream-<em>Filter</em></h1>
    <p class="muted" style="margin:0">Tipp auf „Filter in TikTok öffnen“ und dann in TikTok auf <b>Zu Favoriten hinzufügen</b>. So findest du den Filter beim Filmen immer unter Effekte → Favoriten.</p>
    <p class="muted" style="margin:0">Gerade gehen die Filter nur in <b>Videos</b>, noch nicht im LIVE.</p></div>
    ${cr ? `<div class="panel stack"><b>${ic("i-fire")} Filter-Aufgabe</b><p class="muted" style="margin:0">Poste ein Video mit einem LIVEdream-Filter und reich den TikTok-Link hier ein. Gibt die Leitung es frei, bekommst du <b>15 EP</b>. Das geht einmal pro Filter.${off ? " Das Einreichen ist gleich da, die Leitung muss noch ein Update ausführen." : ` Stand: ${flDoneN()} von ${FILTERS.length}.`}</p></div>` : ""}
    ${FILTERS.map(row).join("")}`;
}
function flLeadSec(){
  if (KR.noFl && !window.__DEMO) return `<div class="sec"><span>LIVEdream-Filter</span></div><p class="muted">Das Einreichen von Filter-Videos ist da, sobald update-68 ausgeführt ist.</p>`;
  const open = KR.fla.filter(a => a.status === "offen"), done = KR.fla.filter(a => a.status === "ok").slice(0, 10);
  const r = a => `<div class="panel stack kr-fb"><b>${esc(hOf(a.email))}</b><small class="muted">Filter: LIVEdream ${esc(flName(a.filter))}</small>
    <a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.link)}</a>
    ${a.status === "offen" ? `<input data-krflreason="${a.id}" maxlength="300" placeholder="Grund, falls abgelehnt (optional)"><div class="actions"><button class="btn small" data-krflok="${a.id}">✓ Genehmigen (15 EP)</button><button class="btn ghost small" data-krflno="${a.id}">Ablehnen</button></div>` : ""}</div>`;
  return `<div class="sec"><span>LIVEdream-Filter: zu prüfen (${open.length})</span></div><p class="muted" style="margin:0;font-size:12.5px">Videos mit einem unserer TikTok-Filter. Genehmigt gibt es 15 EP, einmal pro Filter und Creator.</p><button class="btn ghost small" data-tab="kr" data-krv="fl">Filter-Seite ansehen</button>
    ${open.length ? open.map(r).join("") : `<p class="muted">Nichts offen.</p>`}
    ${done.length ? `<details class="panel"><summary class="muted">Zuletzt genehmigt (${done.length})</summary><div class="stack" style="margin-top:10px">${done.map(r).join("")}</div></details>` : ""}`;
}

/* ---------- Video der Woche (Erfolge-Wand) ---------- */
window.krVotwCard = () => {
  const v = (KR.votw || [])[0]; if (!v || addDays(v.week, 14) <= today()) return "";
  return `<div class="panel stack kr-votw"><span class="eyebrow">🏆 Video der Woche · ${dShort(v.week)}</span><b>@${esc(L.cleanH(v.handle || ""))}</b>
    <small class="muted">${esc(tName(v.typ || ""))}${v.nische ? " · " + esc(nName(v.nische)) : ""}</small><a class="btn small" href="${esc(v.link)}" target="_blank" rel="noopener">${ic("i-tiktok")} Video ansehen</a></div>`;
};

/* ---------- Abzeichen ---------- */
window.krBadges = email => {
  if (KR.noUpd) return [];
  const own = email === myMail(), staff = S.me?.role !== "creator";
  if (!own && !staff) return [];
  const a = KR.abg.filter(x => x.email === email), ok = a.filter(x => x.status === "ok").length;
  return [
    { ic: "i-play", t: "Erstes Video eingereicht", on: a.length > 0, how: "Reich deine erste Videoidee der Woche als TikTok-Link ein." },
    { ic: "i-trophy", t: "Video der Woche", on: a.some(x => x.votw), how: "Die Leitung wählt jede Woche ein eingereichtes Video zum Video der Woche." },
    { ic: "i-bulb", t: "10 Videoideen umgesetzt", on: ok >= 10, how: `Setz 10 Videoideen der Woche um, die genehmigt werden (insgesamt, nicht am Stück). Stand: ${ok} von 10.` }
  ];
};

/* ---------- Ansicht ---------- */
window.krView = () => {
  if (KR.noUpd && !preview()) return `<div class="panel"><p class="muted" style="margin:0">Diese Funktion ist gleich da. Die Leitung muss noch ein Update ausführen.</p></div>`;
  const v = KR.v;
  const html = v === "wp" ? wpView() : v === "lc" ? lcView() : v === "vi" ? viView() : v === "fb" ? fbView() : v === "mfb" ? mfbView() : v === "lead" ? leadView() : v === "fl" ? flView() : v === "wf" ? (window.wfView?.() || "") : "";
  if (v === "wp" && KR.step === 2) setTimeout(paintPreviews, 0);
  if (v === "fb") myFb().forEach(f => f.feedback && storeSet("ldb-fbseen-" + f.id, 1));
  return html || `<p class="muted">Nichts zu sehen.</p>`;
};

/* ---------- Klicks ---------- */
document.addEventListener("click", e => { const t = e.target.closest?.("[data-krv]"); if (t) KR.v = t.dataset.krv; }, true);
document.addEventListener("click", async e => {
  const el = e.target.closest?.("button, label, input"); if (!el) return;
  const d = el.dataset || {};
  if (d.krwp) return wpOpen(d.krwp);
  if (d.krtrend) return trendSheet();
  if (d.krimg) { const r = wpRow(d.krimg); if (r) wpImage({ week: r.week, days: r.days, look: r.look || "a" }).catch(fail); return; }
  if (d.krdone) { const r = curRow(); if (!r) return; const done = new Set(r.done || []); done.add(d.krdone);
    const row = { ...r, done: [...done] }; if (await wpSave(row)) { L.confetti?.(); toast("Stark! Live abgehakt."); L.render(true); } return; }
  if (d.krcopy) { const r = curRow(); if (!r) return; const row = { week: addDays(r.week, 7), days: r.days, look: r.look || "a", done: [] };
    if (await wpSave(row)) { toast("Dein nächster Live-Plan steht."); L.render(true); } return; }
  const D = KR.draft;
  if (d.krday && D) { if (D.days[d.krday]) delete D.days[d.krday]; else { const any = Object.values(D.days)[0]; D.days[d.krday] = { t: any?.t || "20:00" }; } L.render(true); return; }
  if (d.kropen && D) { KR.open = KR.open === d.kropen ? null : d.kropen; L.render(true); return; }
  if (d.krchip && D) { const x = D.days[d.krchip]; if (x) x.p = x.p === d.v ? "" : d.v; L.render(true); return; }
  if (d.krstep && D) { KR.step = +d.krstep; KR.open = null; L.render(); scrollTo(0, 0); return; }
  if (d.krlook && D) { D.look = d.krlook; document.querySelectorAll("[data-krlook]").forEach(b => b.classList.toggle("on", b.dataset.krlook === d.krlook)); return; }
  if (el.id === "kr-wp-save" || el.id === "kr-wp-only") { if (!D) return; el.disabled = true;
    const ok = await wpSave({ week: D.week, days: D.days, look: D.look, done: D.week === D.from ? D.done || [] : [] }, D.from); el.disabled = false; if (!ok) return;
    if (el.id === "kr-wp-save") await wpImage(D).catch(fail); toast("Live-Plan gespeichert."); KR.draft = null; KR.v = ""; S.tab = "start"; L.render(); scrollTo(0, 0); return; }
  /* Live-Check */
  if (d.krart) { const s = lcState(); s.sel = s.sel.includes(d.krart) ? s.sel.filter(x => x !== d.krart) : s.sel.concat(d.krart); lcPut(s); L.render(true); return; }
  if (d.krall) { const s = lcState(), all = LC().basis.every((_, i) => s.done["b" + i]); LC().basis.forEach((_, i) => { s.done["b" + i] = !all; }); lcPut(s); L.render(true); return; }
  /* Videoidee */
  if (d.krtyp) { KR.vSel.typ = d.krtyp; L.render(true); return; }
  if (d.krni) { KR.vSel.ni = d.krni; L.render(true); return; }
  if (el.id === "kr-vi-go") { const s = KR.vSel; if (!s.typ || !s.ni) return; el.disabled = true;
    if (preview()) storeSet("ldb-viw-" + thisMon(), { email: myMail(), week: thisMon(), typ: s.typ, nische: s.ni });
    else { const r = await L.sb.from("vi_wahl").insert({ email: myMail(), week: thisMon(), typ: s.typ, nische: s.ni }).select().single();
      if (r.error) { el.disabled = false; return fail(r.error); } KR.wahl.push(r.data); }
    L.render(); scrollTo(0, 0); return; }
  if (el.id === "kr-vi-send") { const link = ($("#kr-vi-link")?.value || "").trim(); if (!isTT(link)) return toast("Bitte einen TikTok-Link einfügen (https://www.tiktok.com/…).");
    const sh = shareVal("vi"); if (!sh.ok) return toast("Schreib bitte mindestens 15 Zeichen zu deinem Video."); el.disabled = true;
    if (preview()) { storeSet("ldb-via-" + thisMon(), { email: myMail(), week: thisMon(), link, status: "offen", share_text: sh.v }); toast("In der Vorschau wird nichts gespeichert."); L.render(true); return; }
    const old = myAbg(), r = old ? await L.sb.from("vi_abgaben").update({ link, ...(KR.no65 ? {} : { share_text: sh.v }) }).eq("id", old.id).select().single() : await L.sb.from("vi_abgaben").insert({ email: myMail(), week: thisMon(), link, ...(KR.no65 ? {} : { share_text: sh.v }) }).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); }
    KR.abg = KR.abg.filter(a => a.id !== r.data.id).concat(r.data); toast("Eingereicht! Die Leitung schaut es sich an."); L.render(true); return; }
  /* Trend-Video */
  if (el.id === "kr-trv-send") { const link = ($("#kr-trv-link")?.value || "").trim(); if (!isTT(link)) return toast("Bitte einen TikTok-Link einfügen (https://www.tiktok.com/…).");
    const sh = shareVal("trv"); if (!sh.ok) return toast("Schreib bitte mindestens 15 Zeichen zu deinem Video."); el.disabled = true;
    if (preview()) { storeSet("ldb-tra-" + thisMon(), { email: myMail(), week: thisMon(), link, status: "offen", share_text: sh.v }); toast("In der Vorschau wird nichts gespeichert."); trendSheet(); return; }
    const old = myTr(), r = old ? await L.sb.from("trend_abgaben").update({ link, ...(KR.no65 ? {} : { share_text: sh.v }) }).eq("id", old.id).select().single() : await L.sb.from("trend_abgaben").insert({ email: myMail(), week: thisMon(), link, ...(KR.no65 ? {} : { share_text: sh.v }) }).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); }
    KR.tra = KR.tra.filter(a => a.id !== r.data.id).concat(r.data); toast("Eingereicht! Die Leitung schaut es sich an."); trendSheet(); L.render(true); return; }
  if (d.krtok || d.krtno) { const id = d.krtok || d.krtno, reason = (document.querySelector(`[data-krtreason="${id}"]`)?.value || "").trim();
    const upd = d.krtok ? { status: "ok" } : { status: "nein", reason: reason || null };
    if (window.__DEMO) { KR.tra = KR.tra.map(a => a.id === id ? { ...a, ...upd } : a); toast("Vorschau: nichts gespeichert."); L.render(true); return; }
    el.disabled = true; const r = await L.sb.from("trend_abgaben").update(upd).eq("id", id).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); } KR.tra = KR.tra.map(a => a.id === id ? r.data : a); toast(d.krtok ? "Genehmigt, 15 EP vergeben." : "Abgelehnt."); L.render(true); return; }
  if (d.krtrep) { const id = d.krtrep, v = d.v === "1";
    if (window.__DEMO) { KR.tra = KR.tra.map(a => a.id === id ? { ...a, repost: v } : a); L.render(true); return; }
    el.disabled = true; const r = await L.sb.from("trend_abgaben").update({ repost: v }).eq("id", id).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); } KR.tra = KR.tra.map(a => a.id === id ? r.data : a); toast(v ? "Als repostet markiert." : "Markierung entfernt."); L.render(true); return; }
  /* LIVEdream-Filter */
  if (d.krflsend) { const k = d.krflsend, link = (document.querySelector(`[data-krfllink="${k}"]`)?.value || "").trim();
    if (!isTT(link)) return toast("Bitte einen TikTok-Link einfügen (https://www.tiktok.com/…).");
    if (preview()) { storeSet("ldb-fla-" + k, { email: myMail(), filter: k, link, status: "offen" }); toast("In der Vorschau wird nichts gespeichert."); L.render(true); return; }
    el.disabled = true; const old = myFl(k);
    const r = old ? await L.sb.from("filter_abgaben").update({ link }).eq("id", old.id).select().single() : await L.sb.from("filter_abgaben").insert({ email: myMail(), filter: k, link }).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); }
    KR.fla = KR.fla.filter(a => a.id !== r.data.id).concat(r.data); toast("Eingereicht! Die Leitung schaut es sich an."); L.render(true); return; }
  if (d.krflok || d.krflno) { const id = d.krflok || d.krflno, reason = (document.querySelector(`[data-krflreason="${id}"]`)?.value || "").trim();
    const upd = d.krflok ? { status: "ok" } : { status: "nein", reason: reason || null };
    if (window.__DEMO) { KR.fla = KR.fla.map(a => a.id === id ? { ...a, ...upd } : a); toast("Vorschau: nichts gespeichert."); L.render(true); return; }
    el.disabled = true; const r = await L.sb.from("filter_abgaben").update(upd).eq("id", id).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); } KR.fla = KR.fla.map(a => a.id === id ? r.data : a); toast(d.krflok ? "Genehmigt, 15 EP vergeben." : "Abgelehnt."); L.render(true); return; }
  /* Video-Feedback */
  if (el.id === "kr-fb-send") { const link = ($("#kr-fb-link")?.value || "").trim(), note = ($("#kr-fb-note")?.value || "").trim();
    if (!isTT(link)) return toast("Bitte einen TikTok-Link einfügen (https://www.tiktok.com/…).");
    if (preview()) return toast("In der Vorschau wird nichts gespeichert.");
    el.disabled = true; const r = await L.sb.from("video_feedback").insert({ email: myMail(), link, note: note || null }).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); } KR.fb.unshift(r.data); toast("Geschickt! Dein Manager meldet sich."); L.render(true); return; }
  if (d.krfbsend) { const id = d.krfbsend, txt = (document.querySelector(`[data-krfbt="${id}"]`)?.value || "").trim(), share = document.querySelector(`[data-krshare="${id}"]`)?.checked;
    if (txt.length < 3) return toast("Bitte ein kurzes Feedback schreiben."); el.disabled = true;
    const r = await L.sb.from("video_feedback").update({ feedback: txt, shared: !!share }).eq("id", id).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); }
    KR.fb = KR.fb.map(f => f.id === id ? r.data : f);
    if (share) { const c = await L.sb.from("chat_msgs").insert({ body: `🎬 Video-Feedback für ${hOf(r.data.email)}: ${txt}\n${r.data.link}`.slice(0, 1000) }); if (c.error) console.warn(c.error); }
    toast("Feedback gesendet."); L.render(true); return; }
  /* Leitung */
  if (d.krok || d.krno) { const id = d.krok || d.krno, reason = (document.querySelector(`[data-krreason="${id}"]`)?.value || "").trim(); el.disabled = true;
    const r = await L.sb.from("vi_abgaben").update(d.krok ? { status: "ok" } : { status: "nein", reason: reason || null }).eq("id", id).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); } KR.abg = KR.abg.map(a => a.id === id ? r.data : a); toast(d.krok ? "Genehmigt, 15 EP vergeben." : "Abgelehnt."); L.render(true); return; }
  if (d.krvotw) { const a = KR.abg.find(x => x.id === d.krvotw); if (!a) return; el.disabled = true;
    const prev = KR.abg.find(x => x.votw && x.week === a.week && x.id !== a.id);
    if (prev) { const p = await L.sb.from("vi_abgaben").update({ votw: false }).eq("id", prev.id).select().single(); if (!p.error) KR.abg = KR.abg.map(x => x.id === prev.id ? p.data : x); }
    const r = await L.sb.from("vi_abgaben").update({ votw: true }).eq("id", a.id).select().single();
    if (r.error) { el.disabled = false; return fail(r.error); } KR.abg = KR.abg.map(x => x.id === a.id ? r.data : x);
    const vo = await L.sb.rpc("video_der_woche"); if (!vo.error) KR.votw = vo.data || []; toast("Video der Woche gewählt. Es steht jetzt auf der Erfolge-Wand."); L.render(true); return; }
  if (el.id === "kr-tr-save" || el.id === "kr-tr-del") {
    const del = el.id === "kr-tr-del", t = { wk: mondayOf($("#kr-tr-wk")?.value || nextMon()), t: ($("#kr-tr-t")?.value || "").trim(), x: ($("#kr-tr-x")?.value || "").trim(), l: ($("#kr-tr-l")?.value || "").trim() };
    if (!del && (t.t.length < 3 || t.x.length < 10)) return toast("Bitte Titel und Erklärung ausfüllen.");
    if (!del && t.l && !isTT(t.l)) return toast("Der Beispiel-Link muss ein TikTok-Link sein.");
    el.disabled = true; const v = del ? null : JSON.stringify(t);
    const r = await L.sb.from("settings").upsert({ key: "trend_woche", value: v }, { onConflict: "key" }); el.disabled = false;
    if (r.error) return fail(r.error); S.settings.trend_woche = v; toast(del ? "Trend entfernt." : `Gespeichert. Sichtbar ab ${dShort(t.wk)}.`); L.render(true); return; }
});
document.addEventListener("change", async e => {
  const el = e.target, d = el.dataset || {}, D = KR.draft;
  if (d.krstart && D) { const ex = wpRow(el.value); if (ex && el.value !== D.from) { toast(`Ab ${dayLabel(el.value)} hast du schon einen Live-Plan. Den kannst du auf der Startseite ändern.`); el.value = D.week; return; } D.week = el.value; L.render(true); return; }
  if (d.krtime && D) { const x = D.days[d.krtime]; if (!x) return; x.t = el.value || "20:00";
    if ($("#kr-same")?.checked) { Object.values(D.days).forEach(v => { v.t = x.t; }); L.render(true); } return; }
  if (el.id === "kr-same" && el.checked && D) { const f = Object.values(D.days)[0]; if (f) Object.values(D.days).forEach(v => { v.t = f.t; }); L.render(true); setTimeout(() => { const c = $("#kr-same"); if (c) c.checked = true; }); return; }
  if (d.krsh) { const t = $("#kr-" + d.krsh + "-st"); if (t) { t.hidden = !el.checked; if (el.checked) t.focus(); } return; }
  if (d.krck) { const s = lcState(); s.done[d.krck] = el.checked; lcPut(s); el.closest(".kr-ck")?.classList.toggle("done", el.checked); return; }
  if (d.krlen) { const s = lcState(); s.len = +el.value; lcPut(s); L.render(true); return; }
});
document.addEventListener("input", e => { const el = e.target, d = el.dataset || {}, D = KR.draft;
  if (d.krplan && D && D.days[d.krplan]) D.days[d.krplan].p = el.value.slice(0, 28); });
})();
/* Zeilen für „Zu erledigen“ bei Manager und Leitung */
window.krTodo = () => { const K = window.KR; if (!K || K.noUpd) return [];
  const out = [['data-tab="kr" data-krv="mfb"', "Video-Feedback geben", window.krMgrOpen()]];
  if (window.LDA_LIB.S.real?.role === "lead" && !window.LDA_LIB.S.viewAs) out.push(['data-tab="kr" data-krv="lead"', "Videos prüfen", K.abg.filter(a => a.status === "offen").length + (K.tra || []).filter(a => a.status === "offen").length]);
  return out; };
