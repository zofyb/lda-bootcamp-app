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

const UNITS = [
  ["follower", "Follower"],
  ["diamanten", "Diamanten im Monat"],
  ["stunden", "Live-Stunden im Monat"],
  ["tage", "gültige Live-Tage im Monat"],
  ["matches", "Matches pro Woche"]
];
const MONTHS = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const HOURS = ["1","1,5","2","3","4"];
const fmtN = n => Number(n).toLocaleString("de-DE");
function goalText(v){
  const u = UNITS.find(x => x[0] === v.u)?.[1] || "";
  return `Bis Ende ${v.m} 2027 will ich ${fmtN(v.n)} ${u} erreichen. Dafür gehe ich ${v.d} ${v.d==="1"?"Tag":"Tage"} pro Woche je ${v.h} ${v.h==="1"?"Stunde":"Stunden"} live. Mein erster Schritt im Januar: ${v.s}`;
}
function goalSheet(){
  const v = storeGet("ldb-sil-draft") || {};
  const sel = (id, opts, cur) => `<select id="${id}">${opts.map(([k,t]) => `<option value="${esc(k)}" ${k===cur?"selected":""}>${esc(t)}</option>`).join("")}</select>`;
  sheet(`<div class="stack silsheet"><span class="eyebrow">Silvester-Aufgabe 1 von 3</span><h2>Dein <em>Live-Ziel 2027</em></h2>
    <p class="soft">Füll die Lücken aus. So wird dein Ziel richtig konkret. Es hängt danach in der Lounge, alle können es sehen und dich anfeuern.</p>
    <div class="silform">
      <p>Bis Ende ${sel("sil-m", MONTHS.map(m=>[m,m]), v.m||"Juni")} 2027</p>
      <p>will ich <input id="sil-n" type="number" inputmode="numeric" min="1" max="10000000" placeholder="Zahl" value="${esc(v.n||"")}"> ${sel("sil-u", [["","bitte wählen …"],...UNITS], v.u||"")}</p>
      <p>erreichen. Dafür gehe ich ${sel("sil-d", [1,2,3,4,5,6,7].map(n=>[String(n),String(n)]), v.d||"4")} Tage pro Woche</p>
      <p>je ${sel("sil-h", HOURS.map(h=>[h,h]), v.h||"2")} Stunden live.</p>
      <p>Mein erster Schritt im Januar:</p>
      <input id="sil-s" type="text" maxlength="90" placeholder="z. B. jeden Sonntag meinen Live-Plan in die Story posten" value="${esc(v.s||"")}">
    </div>
    <button class="btn gold" data-silsave="1">In der Lounge aufhängen</button>
    ${myGoal()?`<button class="btn ghost" data-sildel="1">Ziel abnehmen</button>`:""}</div>`, true);
}
async function goalSave(del){
  let z = "";
  if (!del){
    const v = { m:$("#sil-m").value, n:String(parseInt($("#sil-n").value,10)||""), u:$("#sil-u").value, d:$("#sil-d").value, h:$("#sil-h").value, s:$("#sil-s").value.trim() };
    try { localStorage.setItem("ldb-sil-draft", JSON.stringify(v)); } catch(e){}
    if (!v.n || +v.n < 1) return toast("Trag eine Zahl ein, die du erreichen willst.");
    if (!v.u) return toast("Wähl aus, was du erreichen willst.");
    if (v.s.length < 8) return toast("Schreib deinen ersten Schritt auf, ganz konkret.");
    z = goalText(v);
    if (window.loungeIsBad?.(z)) return toast("Da steht ein Wort drin, das in der Lounge nicht erlaubt ist.");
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
  const who = g => g === my ? "Mein Ziel" : esc(g.name || (g.handle ? "@"+g.handle : "Jemand")) + (g.handle && g.name ? ` <small>@${esc(g.handle)}</small>` : "");
  const card = g => `<div class="silgoal ${g===my?"me":""}"><span class="silgw">${who(g)}</span><p>${esc(g.ziel)}</p>${g===my&&isCreator()?`<button class="lnk" data-silgoal="1">Bearbeiten</button>`:""}</div>`;
  return `<div class="silgoals"><div class="sec"><span>🎆 Live-Ziele 2027</span><small>bis Ende Januar</small></div>
    <div class="silgrow">${canAdd?`<button class="silgoal add" data-silgoal="1"><span class="silgw">Dein Ziel 2027</span><p>Tipp hier und füll die Lücken aus ✍️</p></button>`:""}${[my, ...others].filter(Boolean).map(card).join("")}</div></div>`;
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
    { k:"goal", t:"Live-Ziel 2027 in die Lounge", s:"Mit fester Formel, ganz konkret", ok:!!myGoal(), go:"data-silgoal=\"1\"" },
    { k:"moment", t:"Besten Live-Moment 2026 teilen", s:"Auf der Erfolge-Wand", ok:!!myMoment(), go:"data-silmoment=\"1\"" },
    { k:"gifts", t:`${GIFTS_NEED} Geschenke verschicken`, s:n>=GIFTS_NEED?"Geschafft":`${Math.min(n,GIFTS_NEED)} von ${GIFTS_NEED} seit dem 27.12.`, ok:n>=GIFTS_NEED, go:"data-tab=\"geschenke\"" }
  ];
}
const done = m => !!m?.silvester_done;
const preview = (sz) => `<span class="frprev silprev"><span class="lava">${L.avaInner(me())}</span>${window.FRAMES?.[FRAME] ? window.frameSvg(FRAME, sz) : `<span class="silq" aria-hidden="true">?</span>`}</span>`;
window.silvesterCard = () => {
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

/* Rucksack: Rahmen für alle, die es geschafft haben (für immer) */
window.silvesterFrames = email => {
  const m = L.member(email) || (S.me?.email === email ? S.me : null);
  return done(m) && window.FRAMES?.[FRAME] ? [{ k:FRAME, from:"Silvester-Aufgabe" }] : [];
};

document.addEventListener("click", e => {
  const t = e.target.closest("[data-silgoal],[data-silsave],[data-sildel],[data-silmoment],[data-silmsave]"); if (!t) return;
  if (t.dataset.silgoal) return goalSheet();
  if (t.dataset.silsave) return goalSave(false);
  if (t.dataset.sildel) return goalSave(true);
  if (t.dataset.silmoment) return myMoment() ? (S.tab = "erfolge", L.render()) : momentSheet();
  if (t.dataset.silmsave) return momentSave();
});
})();
