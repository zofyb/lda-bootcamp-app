/* LIVEdream Academy – Ideen-Würfel (Zofy 7.12.2026)
   Creator-Start: Würfel mit Würfel-Energie (Aufgabe 40, Video 30, Lounge 10, max. 3/Tag; voll bei 100, max. 1 Wurf pro Tag).
   Jeder Wurf = Idee (WAS) + Mechanik-Karte (WIE). Gesperrte Karten werden durchs Würfeln freigeschaltet.
   Ideenglas = alle bisherigen Würfe (Profil + Ansicht "wf"). Datenbank: supabase/update-50-wuerfel.sql. Keine EP. Kein Glücksspiel. */
(() => {
const L = window.LDA_LIB;
const { S, esc, ic, sheet, closeSheet, toast, fail, storeGet, storeSet, berlinDay } = L;
const WF = window.WF = { rolls: [], en: 0, noUpd: false, busy: false };
const D = () => window.LDA_WUERFEL;
const me = () => S.me || {};
const isCreator = () => me().role === "creator";
const preview = () => !isCreator() || !!S.viewAs || !!me().preview || !!window.__DEMO;
const today = () => berlinDay(new Date());
const VOLL = () => D().energie.voll;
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
const owned = () => new Set(WF.rolls.map(r => r.mech));
const rolledToday = () => WF.rolls.find(r => r.day === today());
/* Alle Kombinationen aus Idee + Karte; jede kommt nur einmal. Sind alle gewürfelt, ist der Würfel gesperrt. */
const allPairs = () => D().ideen.flatMap((x, i) => [...new Set(x[2])].map(m => i + ":" + m));
const leftPairs = () => { const done = new Set(WF.rolls.map(r => r.idee + ":" + r.mech)); return allPairs().filter(k => !done.has(k)); };
const allDone = () => !leftPairs().length;
const canRoll = () => !rolledToday() && !allDone() && WF.en >= VOLL();
function pick(){
  const L2 = leftPairs(), [i, m] = L2[Math.floor(Math.random() * L2.length)].split(":");
  return { idee: +i, mech: m, neu: !owned().has(m) };
}
/* 3D-Würfel: 6 Seiten, Augen per CSS. Endseite = (idee % 6) + 1 */
const FACE_ROT = { 1:[0,0], 2:[0,-90], 3:[-90,0], 4:[90,0], 5:[0,90], 6:[0,180] };
const pips = n => `<span class="wf-face f${n}">${Array.from({ length: n }, () => "<i></i>").join("")}</span>`;
const cube = n => { const [x, y] = FACE_ROT[n] || FACE_ROT[5];
  return `<span class="wf-scene"><span class="wf-cube" style="transform:rotateX(-18deg) rotateY(24deg) rotateX(${x}deg) rotateY(${y}deg)">${[1,2,3,4,5,6].map(k => `<span class="wf-side s${k}">${pips(k)}</span>`).join("")}</span></span>`; };
const pct = () => Math.max(0, Math.min(100, Math.round(WF.en / VOLL() * 100)));
const bar = () => `<div class="wf-barrow"><div class="wf-bar" role="progressbar" aria-label="Würfel-Energie" aria-valuenow="${pct()}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct()}%"></i></div>
  <button class="wf-info-btn" data-wfhow="1" aria-label="So sammelst du Würfel-Energie">i</button></div>
  <small class="muted wf-entxt">Würfel-Energie ${Math.max(0, Math.min(WF.en, VOLL()))} / ${VOLL()}</small>`;
function resultHtml(r, big){
  const x = D().ideen[r.idee], m = mech(r.mech); if (!x || !m) return "";
  return `<div class="wf-res ${big ? "big" : ""}"><div><span class="wf-lbl">WAS</span><b>${esc(x[1])}</b></div>
    <div><span class="wf-lbl">WIE</span><b>${esc(m.n)}${r.neu ? ` <em class="wf-new">Neue Karte!</em>` : ""}</b><small>${esc(m.s)}</small></div></div>`;
}
/* Ideenglas als Bild: Glas mit gefalteten Zetteln, je Wurf ein Zettel (max. 14 sichtbar) */
function jar(n){
  const cols = ["#ffb017","#b04fd6","#f4e7c9","#7b2fa3","#ffd36b"], k = Math.min(n, 14), notes = [];
  for (let i = 0; i < k; i++) { const row = Math.floor(i / 3), x = 25 + (i % 3) * 17 + (row % 2) * 5, y = 96 - row * 14, r = ((i * 37) % 50) - 25;
    notes.push(`<rect x="${x}" y="${y}" width="16" height="12" rx="2" fill="${cols[i % cols.length]}" transform="rotate(${r} ${x + 6} ${y + 4})"/>`); }
  return `<svg class="wf-jar" viewBox="0 0 100 120" aria-hidden="true"><rect x="28" y="6" width="44" height="12" rx="3" fill="#c99a2e"/><rect x="26" y="15" width="48" height="5" rx="2" fill="#a77c1f"/>
    <path d="M30 20h40c0 6 10 8 10 20v62c0 8-6 13-14 13H34c-8 0-14-5-14-13V40c0-12 10-14 10-20z" fill="rgba(255,255,255,.06)" stroke="rgba(255,236,200,.55)" stroke-width="2"/>
    ${notes.join("")}<path d="M28 44v52" stroke="rgba(255,255,255,.25)" stroke-width="3" stroke-linecap="round"/></svg>`;
}

/* ---------- Karte auf dem Creator-Start ---------- */
window.wfCard = () => {
  if (!isCreator() || !D() || (WF.noUpd && !preview())) return "";
  const t = rolledToday();
  const sub = allDone() ? "Du hast alle Ideen gesammelt! Der Würfel ruht erst mal." : t ? "Heute schon gewürfelt. Morgen wieder!" : canRoll() ? "Voll! Tipp auf den Würfel." : `Noch ${VOLL() - Math.max(0, WF.en)} Energie bis zum nächsten Wurf`;
  return `<div class="panel stack kr-wf">
    <div class="wf-head"><button class="wf-die ${canRoll() ? "ready" : ""}" data-wfroll="1" aria-label="Würfeln">${cube(t ? (t.idee % 6) + 1 : 5)}</button>
      <div class="wf-info"><b>Ideen-Würfel</b><small class="muted">${sub}</small>${bar()}</div></div>
    ${t ? resultHtml(t) : ""}
    <button class="btn ghost small" data-tab="kr" data-krv="wf">🫙 Ideenglas${WF.rolls.length ? ` (${WF.rolls.length})` : ""}</button></div>`;
};
function howSheet(){
  const E = D().energie;
  sheet(`<div class="sh"><span class="eyebrow">Ideen-Würfel</span><h2>So sammelst du <em>Würfel-Energie</em></h2></div>
    <ul class="qzlist"><li>Aufgabe vom Manager oder der Leitung genehmigt: <b>+${E.aufgabe}</b></li><li>Video eingereicht (Videoidee der Woche oder Video-Feedback): <b>+${E.video}</b></li><li>Nachricht im Lounge-Chat: <b>+${E.lounge}</b> (höchstens ${E.loungeMaxTag} am Tag)</li></ul>
    <p class="soft">Bei ${E.voll} ist der Balken voll und du darfst würfeln, höchstens einmal am Tag. Jeder Wurf gibt dir eine Idee für dein Live und die Mechanik, mit der du sie umsetzt. Manchmal würfelst du eine neue Mechanik-Karte frei.</p>`);
}
async function roll(btn){
  if (WF.busy) return;
  if (allDone()) return toast("Du hast alle Ideen gesammelt! Neue kommen bald dazu.");
  if (rolledToday()) return toast("Heute hast du schon gewürfelt. Morgen wieder!");
  if (WF.en < VOLL()) return howSheet();
  WF.busy = true;
  const r = pick(); r.day = today();
  const c = btn?.querySelector(".wf-cube"), n = (r.idee % 6) + 1, [fx, fy] = FACE_ROT[n];
  if (c) { btn.classList.remove("ready"); btn.classList.add("rolling");
    c.style.transition = "none"; c.style.transform = "rotateX(-18deg) rotateY(24deg) rotateX(0deg) rotateY(0deg) rotateZ(0deg)"; void c.offsetWidth;
    c.style.transition = "transform 1.6s cubic-bezier(.2,.75,.25,1)";
    c.style.transform = `rotateX(-18deg) rotateY(24deg) rotateX(${fx + 720}deg) rotateY(${fy + 1080}deg) rotateZ(360deg)`; }
  const wait = new Promise(res => setTimeout(res, 1750));
  if (preview()) { await wait; WF.rolls.unshift(r); storeSet(pKey(), WF.rolls.slice(0, 600)); }
  else {
    const [x] = await Promise.all([L.sb.rpc("wuerfel_werfen", { p_idee: r.idee, p_mech: r.mech, p_neu: r.neu }), wait]);
    if (x.error) { WF.busy = false; btn?.classList.remove("rolling"); return fail(x.error); }
    WF.en = x.data; WF.rolls.unshift({ ...r, email: me().email, created_at: new Date().toISOString() });
  }
  WF.busy = false; btn?.classList.remove("rolling");
  if (r.neu) L.confetti?.();
  sheet(`<div class="sh"><span class="eyebrow">Dein Wurf für heute</span><h2>${r.neu ? "Neue Karte freigeschaltet!" : "Deine Live-Idee"}</h2></div>${resultHtml(r, true)}
    <p class="muted" style="margin:0;font-size:12.5px">Liegt jetzt in deinem Ideenglas im Profil.</p><button class="btn gold" data-wfok="1">Mach ich!</button>`);
  L.render(true);
}

/* ---------- Ideenglas + Kartensammlung (Ansicht "wf") ---------- */
window.wfView = () => {
  if (!D()) return "";
  const own = owned(), n = D().mech.length, total = allPairs().length;
  return `<div class="stack"><span class="eyebrow">Ideen-Würfel</span><h1>Dein <em>Ideenglas</em></h1>
    <p class="muted" style="margin:0">Alle Ideen, die du bisher gewürfelt hast. Probier sie gern noch einmal aus.</p></div>
    <div class="panel wf-glashead">${jar(WF.rolls.length)}<div class="stack" style="gap:6px;flex:1"><b>${WF.rolls.length} von ${total} Ideen gesammelt</b>${isCreator() ? bar() : ""}</div></div>
    <div class="panel stack wf-glas">${WF.rolls.length ? WF.rolls.map(r => { const x = D().ideen[r.idee], m = mech(r.mech); return x && m ? `<details class="wf-row"><summary><small class="muted">${dShort(r.day)}</small><b>${esc(x[1])}</b><span class="wf-mn">${esc(m.n)}</span></summary><p>${esc(m.s)}</p></details>` : ""; }).join("") : `<p class="muted" style="margin:0">Noch leer. Sammle Würfel-Energie und wirf den Würfel auf deiner Startseite.</p>`}</div>
    <div class="sec"><span>Mechanik-Karten</span><small>${[...own].filter(k => mech(k)).length} von ${n}</small></div>
    <div class="wf-cards">${D().mech.slice().sort((a, b) => own.has(b.k) - own.has(a.k)).map(m => own.has(m.k) ? `<div class="wf-card"><b>${esc(m.n)}</b><small>${esc(m.s)}</small></div>` : `<div class="wf-card off"><b>${ic("i-lock")} ???</b><small>Wird beim Würfeln freigeschaltet.</small></div>`).join("")}</div>`;
};
/* Profil: Ideenglas mit Energiebalken (nur eigenes Profil) */
window.wfGlas = email => {
  if (!D() || !isCreator() || email !== me().email || (WF.noUpd && !preview())) return "";
  const last = WF.rolls[0], x = last && D().ideen[last.idee];
  return `<div class="sec"><span>🫙 Ideenglas</span><small>${WF.rolls.length} ${WF.rolls.length === 1 ? "Idee" : "Ideen"}</small></div>
    <div class="panel wf-prof"><button class="wf-jarbtn" data-tab="kr" data-krv="wf" aria-label="Ideenglas öffnen">${jar(WF.rolls.length)}</button>
    <div class="stack" style="gap:6px;flex:1;min-width:0">${x ? `<small class="muted">Zuletzt gewürfelt</small><b class="wf-last">${esc(x[1])}</b>` : `<b>Noch leer</b><small class="muted">Wirf den Ideen-Würfel auf deiner Startseite.</small>`}
    ${bar()}<button class="btn ghost small" data-tab="kr" data-krv="wf">Alle Ideen und Karten</button></div></div>`;
};

document.addEventListener("click", e => {
  const el = e.target.closest?.("button"); if (!el) return;
  const d = el.dataset || {};
  if (d.wfroll) return roll(el);
  if (d.wfhow) return howSheet();
  if (d.wfok) return closeSheet();
});
})();
