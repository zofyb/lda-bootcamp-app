/* LIVEdream Academy – Ideen-Würfel (Zofy 7.12.2026)
   Creator-Start: Würfel mit Würfel-Energie (Aufgabe 40, Video 30, Lounge 10, max. 3/Tag; voll bei 100, max. 1 Wurf pro Tag).
   Jeder Wurf = Idee (WAS) + Mechanik-Karte (WIE). Gesperrte Karten werden durchs Würfeln freigeschaltet.
   Ideenglas = alle bisherigen Würfe (Profil + Ansicht "wf"). Datenbank: supabase/update-50-wuerfel.sql. Keine EP. Kein Glücksspiel. */
(() => {
const L = window.LDA_LIB;
const { S, esc, ic, sheet, closeSheet, toast, fail, storeGet, storeSet, berlinDay } = L;
const WF = window.WF = { rolls: [], en: 0, noUpd: false, busy: false, arten: null };
const D = () => window.LDA_WUERFEL;
const me = () => S.me || {};
const isCreator = () => me().role === "creator";
const preview = () => !isCreator() || !!S.viewAs || !!me().preview || !!window.__DEMO;
const today = () => berlinDay(new Date());
const VOLL = () => D().energie.voll;
const ART = { alle:"Alle", talk:"Talk", chill:"Chill", wissen:"Wissen", talent:"Talent", gaming:"Gaming", multi:"Multi-Guest", unterwegs:"Unterwegs", match:"Match", show:"Show" };
const mech = k => D().mech.find(m => m.k === k);
const dShort = ds => { const d = new Date(ds + "T12:00:00Z"); return `${d.getUTCDate()}.${d.getUTCMonth() + 1}.`; };
const pKey = () => "ldb-wf-" + (me().email || "x");

window.wfLoad = async () => {
  if (!S.me || !isCreator() || window.__DEMO || preview()) { WF.rolls = storeGet(pKey()) || []; WF.en = VOLL(); return; }
  const [r, e] = await Promise.all([
    L.sb.from("wuerfel_wurf").select("*").eq("email", me().email).order("created_at", { ascending: false }).limit(500),
    L.sb.rpc("wuerfel_energie") ]);
  WF.noUpd = !!(r.error || e.error);
  WF.rolls = r.data || []; WF.en = e.error ? 0 : (e.data || 0);
};
const owned = () => new Set(D().mech.filter(m => m.start).map(m => m.k).concat(WF.rolls.map(r => r.mech)));
const rolledToday = () => WF.rolls.find(r => r.day === today());
const canRoll = () => !rolledToday() && WF.en >= VOLL();
function selArten(){
  if (WF.arten) return WF.arten;
  const lc = storeGet("ldb-lc-" + me().email + "-" + today());
  return (lc?.sel || []).filter(k => ART[k]);
}
function pick(){
  const sel = selArten(), recent = new Set(WF.rolls.slice(0, 40).map(r => r.idee));
  const all = D().ideen.map((x, i) => [x, i]);
  let pool = all.filter(([x, i]) => (!sel.length || x[0] === "alle" || sel.includes(x[0])) && !recent.has(i));
  if (!pool.length) pool = all.filter(([x]) => !sel.length || x[0] === "alle" || sel.includes(x[0]));
  const [x, i] = pool[Math.floor(Math.random() * pool.length)], m = x[2][Math.floor(Math.random() * x[2].length)];
  return { idee: i, mech: m, neu: !owned().has(m) };
}
const die = n => `<span class="wf-face f${n}">${Array.from({ length: n }, () => "<i></i>").join("")}</span>`;
function resultHtml(r, big){
  const x = D().ideen[r.idee], m = mech(r.mech); if (!x || !m) return "";
  return `<div class="wf-res ${big ? "big" : ""}"><div><span class="wf-lbl">WAS</span><b>${esc(x[1])}</b><small class="muted">${x[0] === "alle" ? "Passt zu jedem Live" : esc(ART[x[0]] || "")}</small></div>
    <div><span class="wf-lbl">WIE</span><b>${esc(m.n)}${r.neu ? ` <em class="wf-new">Neue Karte!</em>` : ""}</b><small>${esc(m.s)}</small></div></div>`;
}

/* ---------- Karte auf dem Creator-Start ---------- */
window.wfCard = () => {
  if (!isCreator() || !D() || (WF.noUpd && !preview())) return "";
  const t = rolledToday(), pct = Math.max(0, Math.min(100, Math.round(WF.en / VOLL() * 100))), sel = selArten();
  const sub = t ? "Heute schon gewürfelt. Morgen wieder!" : canRoll() ? "Voll! Tipp auf den Würfel." : `Noch ${VOLL() - Math.max(0, WF.en)} Energie bis zum nächsten Wurf`;
  return `<div class="panel stack kr-wf">
    <div class="wf-head"><button class="wf-die ${canRoll() ? "ready" : ""}" data-wfroll="1" aria-label="Würfeln">${die(t ? (t.idee % 6) + 1 : 5)}</button>
      <div class="wf-info"><b>Ideen-Würfel</b><small class="muted">${sub}</small>
      <div class="wf-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      <button class="linkbtn wf-how" data-wfhow="1">Würfel-Energie: ${Math.max(0, Math.min(WF.en, VOLL()))} von ${VOLL()} ⓘ</button></div></div>
    ${t ? resultHtml(t) : `<div class="wf-arten">${Object.keys(ART).filter(k => k !== "alle").map(k => `<button class="chip ${sel.includes(k) ? "on" : ""}" data-wfart="${k}">${ART[k]}</button>`).join("")}</div>`}
    <button class="btn ghost small" data-tab="kr" data-krv="wf">🫙 Ideenglas${WF.rolls.length ? ` (${WF.rolls.length})` : ""} und Karten</button></div>`;
};
function howSheet(){
  const E = D().energie;
  sheet(`<div class="sh"><span class="eyebrow">Ideen-Würfel</span><h2>So sammelst du <em>Würfel-Energie</em></h2></div>
    <ul class="qzlist"><li>Aufgabe vom Manager oder der Leitung genehmigt: <b>+${E.aufgabe}</b></li><li>Video eingereicht (Videoidee der Woche oder Video-Feedback): <b>+${E.video}</b></li><li>Nachricht im Lounge-Chat: <b>+${E.lounge}</b> (höchstens ${E.loungeMaxTag} am Tag)</li></ul>
    <p class="soft">Bei ${E.voll} ist der Balken voll und du darfst würfeln, höchstens einmal am Tag. Jeder Wurf gibt dir eine Idee für dein Live und die Mechanik, mit der du sie umsetzt. Manchmal würfelst du eine neue Mechanik-Karte frei.</p>`);
}
async function roll(btn){
  if (WF.busy) return;
  if (rolledToday()) return toast("Heute hast du schon gewürfelt. Morgen wieder!");
  if (WF.en < VOLL()) return howSheet();
  WF.busy = true; btn?.classList.add("rolling");
  const r = pick(); r.day = today();
  const wait = new Promise(res => setTimeout(res, 1100));
  if (preview()) { await wait; WF.rolls.unshift(r); storeSet(pKey(), WF.rolls.slice(0, 60)); }
  else {
    const [x] = await Promise.all([L.sb.rpc("wuerfel_werfen", { p_idee: r.idee, p_mech: r.mech, p_neu: r.neu }), wait]);
    if (x.error) { WF.busy = false; btn?.classList.remove("rolling"); return fail(x.error); }
    WF.en = x.data; WF.rolls.unshift({ ...r, email: me().email, created_at: new Date().toISOString() });
  }
  WF.busy = false;
  if (r.neu) L.confetti?.();
  sheet(`<div class="sh"><span class="eyebrow">Dein Wurf für heute</span><h2>${r.neu ? "Neue Karte freigeschaltet!" : "Deine Live-Idee"}</h2></div>${resultHtml(r, true)}
    <p class="muted" style="margin:0;font-size:12.5px">Liegt jetzt in deinem Ideenglas im Profil.</p><button class="btn gold" data-wfok="1">Mach ich!</button>`);
  L.render(true);
}

/* ---------- Ideenglas + Kartensammlung (Ansicht "wf") ---------- */
window.wfView = () => {
  if (!D()) return "";
  const own = owned(), n = D().mech.length;
  return `<div class="stack"><span class="eyebrow">Ideen-Würfel</span><h1>Dein <em>Ideenglas</em></h1>
    <p class="muted" style="margin:0">Alle Ideen, die du bisher gewürfelt hast. Probier sie gern noch einmal aus.</p></div>
    <div class="panel stack wf-glas">${WF.rolls.length ? WF.rolls.map(r => `<div class="wf-row"><small class="muted">${dShort(r.day)}</small>${resultHtml(r)}</div>`).join("") : `<p class="muted" style="margin:0">Noch leer. Sammle Würfel-Energie und wirf den Würfel auf deiner Startseite.</p>`}</div>
    <div class="sec"><span>Mechanik-Karten</span><small>${[...own].filter(k => mech(k)).length} von ${n}</small></div>
    <div class="wf-cards">${D().mech.slice().sort((a, b) => own.has(b.k) - own.has(a.k)).map(m => own.has(m.k) ? `<div class="wf-card"><b>${esc(m.n)}</b><small>${esc(m.s)}</small></div>` : `<div class="wf-card off"><b>${ic("i-lock")} ???</b><small>Wird beim Würfeln freigeschaltet.</small></div>`).join("")}</div>`;
};
/* Profil: Ideenglas-Kachel (nur eigenes Profil) */
window.wfGlas = email => {
  if (!D() || !isCreator() || email !== me().email || (WF.noUpd && !preview())) return "";
  return `<button class="setcard" data-tab="kr" data-krv="wf"><span class="kic">🫙</span><span><b>Ideenglas</b><small class="muted">${WF.rolls.length ? `${WF.rolls.length} gewürfelte ${WF.rolls.length === 1 ? "Idee" : "Ideen"}` : "Noch leer: wirf den Ideen-Würfel auf deiner Startseite."}</small></span>${ic("i-chev")}</button>`;
};

document.addEventListener("click", e => {
  const el = e.target.closest?.("button"); if (!el) return;
  const d = el.dataset || {};
  if (d.wfroll) return roll(el);
  if (d.wfhow) return howSheet();
  if (d.wfok) return closeSheet();
  if (d.wfart) { const s = new Set(selArten()); s.has(d.wfart) ? s.delete(d.wfart) : s.add(d.wfart); WF.arten = [...s]; L.render(true); }
});
})();
