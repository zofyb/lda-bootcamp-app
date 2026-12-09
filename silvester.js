/* LIVEdream Academy – Silvester-Aufgabe (Zofy 8.12.2026)
   Vom 27.12. bis 1.1. steht auf der Startseite der Creator eine Karte mit drei Aufgaben. Wer alle drei schafft, bekommt den Silvesterrahmen
   (für immer im Rucksack, wird sofort getragen):
     1. Live-Ziel 2027 nach fester Formel in der Lounge aufhängen (Tabelle ziele_2027, RPC set_ziel2027)
     2. Den besten Live-Moment 2026 auf der Erfolge-Wand teilen (wins, Text beginnt mit MOMENT)
     3. 5 Geschenke an andere verschicken (gifts seit 27.12.)
   Die Datenbank prüft alle drei Punkte selbst (RPC finish_silvester, supabase/update-56-silvester.sql) und setzt members.silvester_done.
   Die Ziele 2027 hängen bis Ende Januar in der Lounge. Feuerwerk im Hintergrund: sparkles.js.
   Testen vor dem 27.12.: App mit ?feuerwerk öffnen (gleicher Test-Schalter wie das Feuerwerk). */
(() => {
const L = window.LDA_LIB; if (!L) return;
const { S, $, esc, ic, sheet, closeSheet, toast, fail, storeGet, berlinDay } = L;
const FROM = "2026-12-27", TO = "2027-01-01", GOALS_END = "2027-01-31", GIFTS_NEED = 5;
const FRAME = "silvester";
const MOMENT = "Mein bester Live-Moment 2026: ";
const FROM_TS = Date.parse("2026-12-26T23:00:00Z");  /* 27.12. 00:00 Berlin */
const test = () => { try { return localStorage.getItem("lda_fw_test") === "1"; } catch(e){ return false; } };
const today = () => window.__SIL_TODAY || (test() && berlinDay(new Date()) < FROM ? "2026-12-28" : berlinDay(new Date()));
const inTask = () => today() >= FROM && today() <= TO;
const me = () => S.me;
const isCreator = () => me()?.role === "creator";
const readOnly = () => !window.__DEMO && (!!S.viewAs || !!me()?.preview);
const since = t => test() || Date.parse(t) >= FROM_TS;

/* ---------- Ziele 2027 (Lounge) ---------- */
const GL = { list:null, loading:false, noUpd:false };
async function loadGoals(){
  if (GL.loading) return; GL.loading = true;
  const r = await L.sb.from("ziele_2027").select("*"); GL.loading = false;
  if (r.error){ GL.noUpd = true; GL.list = []; } else GL.list = (r.data||[]).sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at)));
  L.render(true);
}
const myGoal = () => (GL.list||[]).find(g => g.email === S.real?.email);

/* Zofy 8.12.: kein Live-Plan, sondern Ziele fürs ganze Jahr 2027. 1 bis 3 Kriterien auswählen, jedes mit einer festen Zahl. */
const CRIT = [
  ["follower",  "Follower",            "Follower"],
  ["diamanten", "Diamanten im Monat",       "Diamanten in einem Monat"],
  ["zuschauer", "Zuschauer im Live", "Zuschauer gleichzeitig im Live"],
  ["fanclub",   "Fanclub-Mitglieder",     "Mitglieder im Fanclub"],
  ["matches",   "Match-Siege im Monat", "gewonnene Matches in einem Monat"],
  ["stufe",     "Stufe in der App",         ""]
];
const LEVEL_NAMES = ["Newcomer","Rookie","Rising Star","Performer","Pro","Elite","Legend"];
const fmtN = n => Number(n).toLocaleString("de-DE");
const critLine = r => { const c = CRIT.find(x => x[0] === r.c); if (!c) return "";
  return r.c === "stufe" ? `Stufe ${r.n} (${LEVEL_NAMES[r.n-1]||""}) in der App` : `${fmtN(r.n)} ${c[2]}`; };
const goalText = rows => rows.map(r => "• " + critLine(r)).join("\n");
function goalSheet(){
  const v = (storeGet("ldb-sil-draft2") || []).concat([{},{},{}]).slice(0,3);
  const row = (r,i) => `<div class="silrow"><span class="silnr">${i+1}</span><select data-silc="${i}"><option value="">${i?"(optional) Kriterium …":"Kriterium wählen …"}</option>${CRIT.map(c=>`<option value="${c[0]}" ${c[0]===r.c?"selected":""}>${esc(c[1])}</option>`).join("")}</select>
    <input data-siln="${i}" type="number" inputmode="numeric" min="1" max="100000000" placeholder="Zahl" value="${esc(r.n||"")}"></div>`;
  sheet(`<div class="stack silsheet"><span class="eyebrow">Silvester-Aufgabe 1 von 3</span><h2>Deine <em>Ziele für 2027</em></h2>
    <p class="soft">Was willst du nächstes Jahr erreichen? Wähl 1 bis 3 Kriterien und schreib zu jedem eine genaue Zahl. Nicht „mehr Follower“, sondern zum Beispiel „5.000 Follower“. Deine Ziele hängen danach in der Lounge, alle können dich anfeuern.</p>
    <div class="silform">${v.map(row).join("")}</div>
    <button class="btn gold" data-silsave="1">In der Lounge aufhängen</button>
    ${myGoal()?`<button class="btn ghost" data-sildel="1">Ziele abnehmen</button>`:""}</div>`, true);
}
async function goalSave(del){
  let z = "";
  if (!del){
    const rows = [0,1,2].map(i => ({ c:document.querySelector(`[data-silc="${i}"]`).value, n:parseInt(document.querySelector(`[data-siln="${i}"]`).value,10)||0 }));
    try { localStorage.setItem("ldb-sil-draft2", JSON.stringify(rows)); } catch(e){}
    const used = rows.filter(r => r.c);
    if (!used.length) return toast("Wähl mindestens ein Kriterium aus.");
    if (used.some(r => r.n < 1)) return toast("Schreib zu jedem Kriterium eine genaue Zahl.");
    if (rows.some(r => !r.c && r.n)) return toast("Wähl zu jeder Zahl aus, was sie bedeutet.");
    if (new Set(used.map(r => r.c)).size < used.length) return toast("Jedes Kriterium bitte nur einmal.");
    if (used.some(r => r.c === "stufe" && (r.n < 2 || r.n > 7))) return toast("Bei der Stufe geht nur 2 bis 7.");
    z = goalText(used);
  }
  if (readOnly() || window.__DEMO){
    GL.list = (GL.list||[]).filter(g => g.email !== S.real?.email);
    if (!del) GL.list.unshift({ email:S.real?.email, name:L.nickOf?.(S.real)||"", handle:L.cleanH?.(S.real?.handle)||null, ziel:z, updated_at:new Date().toISOString() });
    closeSheet(); L.render(true); return toast(window.__DEMO && !readOnly() ? "Demo: dein Ziel hängt in der Lounge." : "Vorschau: nichts gespeichert.");
  }
  const r = await L.sb.rpc("set_ziel2027", { z: del ? "" : z });
  if (r.error) return /gesperrtes Wort/.test(r.error.message) ? toast("Da steht ein Wort drin, das in der Lounge nicht erlaubt ist.") : fail(r.error);
  closeSheet(); GL.list = null; toast(del ? "Ziel abgenommen." : "Dein Ziel 2027 hängt in der Lounge! 🎆"); await loadGoals(); check();
}
window.silvesterGoals = () => {
  if (today() < FROM || today() > GOALS_END || GL.noUpd) return "";
  if (!GL.list){ setTimeout(loadGoals); return ""; }
  const my = myGoal(), others = GL.list.filter(g => g !== my), canAdd = isCreator() && inTask() && !my;
  if (!others.length && !my && !canAdd) return "";
  const who = g => g === my ? "Meine Ziele" : esc(g.name || (g.handle ? "@"+g.handle : "Jemand")) + (g.handle && g.name ? ` <small>@${esc(g.handle)}</small>` : "");
  const card = g => `<div class="silgoal ${g===my?"me":""}"><span class="silgw">${who(g)}</span><p>${esc(g.ziel).replace(/\n/g,"<br>")}</p>${g===my&&isCreator()?`<button class="lnk" data-silgoal="1">Bearbeiten</button>`:""}</div>`;
  return `<div class="silgoals"><div class="sec"><span>🎆 Unsere Ziele für 2027</span><small>bis Ende Januar</small></div>
    <div class="silgrow">${canAdd?`<button class="silgoal add" data-silgoal="1"><span class="silgw">Deine Ziele 2027</span><p>Tipp hier: Was willst du 2027 erreichen? ✍️</p></button>`:""}${[my, ...others].filter(Boolean).map(card).join("")}</div></div>`;
};

/* ---------- Bester Live-Moment 2026 (Erfolge-Wand) ---------- */
const myMoment = () => (S.wins||[]).find(w => w.author_email === me()?.email && String(w.body||"").startsWith(MOMENT) && since(w.created_at));
function momentSheet(){
  sheet(`<div class="stack silsheet"><span class="eyebrow">Silvester-Aufgabe 2 von 3</span><h2>Dein bester <em>Live-Moment 2026</em></h2>
    <p class="soft">Welcher Moment in deinen Lives war dieses Jahr der schönste? Ein Rekord, ein gewonnenes Match, ein besonderer Zuschauer, ein Lacher … Er erscheint auf der Erfolge-Wand.</p>
    <label class="f" for="sil-mt">${esc(MOMENT.trim())}<textarea id="sil-mt" maxlength="400" rows="4" placeholder="Erzähl kurz, was passiert ist und warum er dir so viel bedeutet."></textarea></label>
    <label class="f" for="sil-mi">Screenshot (freiwillig)<input id="sil-mi" type="file" accept="image/*"></label>
    <button class="btn gold" data-silmsave="1">Auf der Erfolge-Wand teilen</button></div>`, true);
}
async function momentSave(){
  const t = ($("#sil-mt")?.value||"").trim(), f = $("#sil-mi")?.files?.[0];
  if (t.length < 10) return toast("Erzähl ein bisschen mehr über deinen Moment.");
  if (readOnly()) return toast("In der Vorschau wird nichts gespeichert.");
  const btn = $("[data-silmsave]"); if (btn) btn.disabled = true;
  let path = null;
  try {
    if (f && !window.__DEMO){ toast("Bild wird hochgeladen …"); const blob = await L.shrinkShot(f); path = `${me().email}/${Date.now()}.jpg`;
      const u = await L.sb.storage.from("erfolge").upload(path, blob, { contentType:"image/jpeg" }); if (u.error) throw u.error; }
    const r = await L.sb.from("wins").insert({ author_email:me().email, handle:me().handle||null, name:me().name, path, body:MOMENT + t });
    if (r.error){ if (path) L.sb.storage.from("erfolge").remove([path]).catch(()=>{}); throw r.error; }
    closeSheet(); toast("Geteilt! 🎆"); await L.refresh(); L.render(true); check();
  } catch(e){ if (btn) btn.disabled = false; /5 Erfolge|20 Beiträge/.test(e?.message||"") ? toast("Für heute ist das Limit der Erfolge-Wand erreicht. Morgen geht es wieder.") : fail(e); }
}

/* ---------- Geschenke ---------- */
const giftsSent = () => (S.gifts||[]).filter(g => g.from_email === me()?.email && since(g.created_at)).length;

/* ---------- Startseite ---------- */
function steps(){
  const n = giftsSent();
  return [
    { k:"goal", t:"Deine Ziele für 2027 in die Lounge", s:"1 bis 3 Ziele, jedes mit genauer Zahl", ok:!!myGoal(), go:"data-silgoal=\"1\"" },
    { k:"moment", t:"Besten Live-Moment 2026 teilen", s:"Auf der Erfolge-Wand", ok:!!myMoment(), go:"data-silmoment=\"1\"" },
    { k:"gifts", t:`${GIFTS_NEED} Geschenke verschicken`, s:n>=GIFTS_NEED?"Geschafft":`${Math.min(n,GIFTS_NEED)} von ${GIFTS_NEED} seit dem 27.12.`, ok:n>=GIFTS_NEED, go:"data-tab=\"geschenke\"" }
  ];
}
const done = m => !!m?.silvester_done;
const preview = (sz) => `<span class="frprev silprev"><span class="lava">${L.avaInner(me())}</span>${window.FRAMES?.[FRAME] ? window.frameSvg(FRAME, sz) : `<span class="silq" aria-hidden="true">?</span>`}</span>`;
/* Ankündigung (Zofy 9.12., Entwurf C): ab 25.12. (2 Tage vorher, Zofy) ein schmaler, verschlossener Streifen mit Schloss, nichts lässt sich öffnen.
   Tippen zeigt nur, wann es losgeht. Die Leitung sieht den Streifen in der Creator-Vorschau schon vorher. */
const TEASE = "2026-12-25";
const LOCK = `<svg viewBox="0 0 74 90" aria-hidden="true"><defs><linearGradient id="sillg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".45" stop-color="#f0a947"/><stop offset="1" stop-color="#9a5a1c"/></linearGradient></defs>
  <path d="M17 40V26a20 20 0 0 1 40 0v14" fill="none" stroke="url(#sillg)" stroke-width="7"/><rect x="5" y="38" width="64" height="48" rx="7" fill="#140810" stroke="url(#sillg)" stroke-width="3"/>
  <path d="M37 44 L60 62 L37 80 L14 62Z" fill="none" stroke="url(#sillg)" stroke-width="1.6"/><path d="M37 50 L52 62 L37 74 L22 62Z" fill="#1d0c14" stroke="url(#sillg)" stroke-width="1"/>
  <circle cx="37" cy="59" r="4.2" fill="url(#sillg)"/><path d="M35 61h4l1.5 8h-7z" fill="url(#sillg)"/><path d="M9 44h8M57 44h8M9 80h8M57 80h8" stroke="url(#sillg)" stroke-width="1.4"/></svg>`;
function teaser(){
  const d = Math.max(1, Math.round((Date.parse(FROM) - Date.parse(today())) / 864e5));
  const lead = !!me()?.preview && today() < TEASE;
  return `<button class="silcard silstrip" data-silsoon="1" aria-label="Silvester-Aufgabe, verschlossen bis 27.12.">
    <span class="sillock">${LOCK}</span>
    <span class="siltx"><span class="eyebrow">${d === 1 ? "Ab morgen" : "Ab 27.12."}</span><b>Silvester-Aufgabe</b><small>Neuer Rahmen zu gewinnen${lead ? " · Vorschau: Creator sehen das ab 25.12." : ""}</small></span>
    <span class="silchip">noch ${d} ${d === 1 ? "Tag" : "Tage"}</span></button>`;
}
window.silvesterCard = () => {
  if (isCreator() && !inTask() && today() < FROM && (today() >= TEASE || me()?.preview)) return teaser();
  if (!isCreator() || !inTask()) return "";
  if (!GL.list && !GL.noUpd){ setTimeout(loadGoals); }
  if (done(me())) return `<div class="silcard done">${preview(64)}<div><b>Silvesterrahmen geholt 🎆</b><small>Du trägst ihn jetzt. Bis zum 1.1. funkelt außerdem Feuerwerk im Hintergrund der App.</small></div></div>`;
  const st = steps(), n = st.filter(x => x.ok).length;
  if (n === st.length) setTimeout(finish, 50);
  return `<div class="silcard"><div class="silhead">${preview(70)}<div><span class="eyebrow">Silvester-Aufgabe · bis 1.1.</span><b>Hol dir den Silvesterrahmen</b>
      <small>Schaff alle drei Aufgaben, dann gehört der Rahmen für immer dir. Bis zum 1.1. funkelt außerdem Feuerwerk im Hintergrund der App.</small></div></div>
    <div class="silsteps">${st.map((x,i) => `<button class="silstep ${x.ok?"ok":""}" ${x.go}><span class="sln">${x.ok?ic("i-check"):i+1}</span><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>${x.ok?"":ic("i-chev")}</button>`).join("")}</div>
    <small class="silcount">${n} von ${st.length} geschafft</small></div>`;
};

/* Alle drei geschafft: die Datenbank prüft nach und vergibt den Rahmen */
let busy = false;
async function finish(){
  if (busy || readOnly() || done(me())) return;
  if (steps().some(x => !x.ok)) return;
  busy = true;
  try {
    let at = new Date().toISOString();
    if (!window.__DEMO){ const r = await L.sb.rpc("finish_silvester"); if (r.error){ console.warn(r.error); return; } if (!r.data) return; at = r.data; }
    [S.me, S.real, L.member(me().email)].forEach(x => { if (x && x.email === me().email) x.silvester_done = at; });
    window.MF_clear?.();
    if (!window.FRAMES?.[FRAME]) setTimeout(() => { toast("Alle drei geschafft! 🎆 Dein Silvesterrahmen kommt gleich in deinen Rucksack."); L.confetti(); }, 300);
    else L.confetti();
    L.render(true);
  } finally { busy = false; }
}
const check = () => setTimeout(() => { if (isCreator() && inTask()) finish(); }, 300);

/* Kalender (Zofy 9.12.): die Silvester-Aufgabe steht als LIVEdream-Kampagne im Kampagnen-Kalender. Vor dem Start nur ein
   kurzer Hinweis ohne die drei Aufgaben, ab 27.12. mit allen Infos und Knopf zur Startseite. */
(window.APP_CAMPAIGNS = window.APP_CAMPAIGNS || []).push(() => {
  const open = today() >= FROM;
  if (isCreator() && !me()?.preview && today() < TEASE) return [];   /* Creator sehen den Eintrag erst ab der Ankündigung (25.12.) */
  return [{ id:"app-silvester", kind:"livedream", title:"Silvester-Aufgabe", starts:FROM, ends:TO,
    body: open
      ? "Schaff alle drei Aufgaben auf deiner Startseite, dann gehört der Silvesterrahmen „Mitternacht“ für immer dir:\n1. Deine Ziele für 2027 in die Lounge (1 bis 3 Ziele, jedes mit genauer Zahl)\n2. Deinen besten Live-Moment 2026 auf der Erfolge-Wand teilen\n3. 5 Geschenke an andere verschicken\nBis zum 1.1. funkelt außerdem Feuerwerk im Hintergrund der App."
      : "Vom 27.12. bis 1.1. gibt es eine kleine Silvester-Aufgabe in der App, als Belohnung wartet ein neuer Profilrahmen. Ab dem 25.12. siehst du auf deiner Startseite schon die Ankündigung, am 27.12. um 0 Uhr geht die Aufgabe auf.",
    go: open && isCreator() ? ["Zur Silvester-Aufgabe", "start"] : null }];
});

/* Rucksack: Rahmen für alle, die es geschafft haben (für immer) */
window.silvesterFrames = email => {
  const m = L.member(email) || (S.me?.email === email ? S.me : null);
  return done(m) && window.FRAMES?.[FRAME] ? [{ k:FRAME, from:"Silvester-Aufgabe" }] : [];
};

document.addEventListener("click", e => {
  if (e.target.closest("[data-silsoon]")) return toast("🔒 Noch verschlossen. Die Silvester-Aufgabe öffnet am 27.12. um 0 Uhr.");
  const t = e.target.closest("[data-silgoal],[data-silsave],[data-sildel],[data-silmoment],[data-silmsave]"); if (!t) return;
  if (t.dataset.silgoal) return goalSheet();
  if (t.dataset.silsave) return goalSave(false);
  if (t.dataset.sildel) return goalSave(true);
  if (t.dataset.silmoment) return myMoment() ? (S.tab = "erfolge", L.render()) : momentSheet();
  if (t.dataset.silmsave) return momentSave();
});
})();
