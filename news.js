/* LIVEdream Academy – Pop-up „Neu in der App“ nach einem Update (Zofy: Neuerungen immer per Pop-up ankündigen).
   Einmal pro Person und Update, getrennt für Creator, Manager und Leitung. Neues Update = neue UPD-Kennung + neue Listen. */
(() => {
const L = window.LDA_LIB;
const { S, ic, sheet, closeSheet, storeGet, storeSet, esc } = L;
/* Kennung pro Rolle: so sehen Creator/Manager die Liste vom 16.12. weiter, falls sie sie noch nicht gesehen haben. */
const UPD = { creator:"2026-12-19", manager:"2026-12-19", lead:"2026-12-19" };
/* LIVEdream-TikTok-Filter (Zofy 18.12., Variante C: Kachel auf Start + Filter-Aufgabe) */
const FL = {
  creator: ["i-tiktok", "Neu auf deinem Start: LIVEdream-Filter", "Unsere eigenen TikTok-Filter. Öffne sie direkt in TikTok und speichere sie als Favorit. Gerade gehen sie nur in Videos. <b>Filter-Aufgabe:</b> Poste ein Video mit einem LIVEdream-Filter, reich den Link ein und hol dir nach Freigabe 15 EP, einmal pro Filter."],
  manager: ["i-tiktok", "Neu für deine Creator: LIVEdream-Filter", "Creator haben jetzt die Kachel „LIVEdream-Filter“ auf ihrem Start: unsere eigenen TikTok-Filter zum Speichern (gerade nur für Videos). Für ein Video mit Filter gibt es nach Freigabe durch die Leitung 15 EP, einmal pro Filter. Erinnere deine Creator gern daran."],
  lead: ["i-tiktok", "Neu: LIVEdream-Filter + Filter-Aufgabe", "Creator haben die Kachel „LIVEdream-Filter“ mit allen 5 TikTok-Filtern. Eingereichte Filter-Videos prüft ihr unter „Videos &amp; Trends“ ganz unten: genehmigt = 15 EP, einmal pro Filter und Creator."]
};
/* Liste vom 18.12. (Modi-Handouts): wer sie noch nicht gesehen hat, bekommt sie im neuen Pop-up mit dazu. */
const OLD_UPD = "2026-12-18";
const NEWS = {
  creator: [
    ["i-learn", "Neu in der Akademie: 2 Modi-Handouts", "<b>Modi-Leitfaden für Streamer</b>: für dich als Streamer. Wie du gute Modis findest, in TikTok ernennst, ihnen die richtigen Rechte gibst und sie schulst, mit Tipps je nach Content-Art. <b>Modi-Handout</b>: zum Weitergeben an deine Modis. Ihre Aufgaben im LIVE und die wichtigsten TikTok-Richtlinien kurz erklärt."]
  ],
  manager: [
    ["i-learn", "Neu in der Akademie: 2 Modi-Handouts", "<b>Modi-Leitfaden für Streamer</b>: für die Streamer selbst. Modis finden, in TikTok ernennen, Rechte vergeben, schulen, Tipps je nach Content-Art. <b>Modi-Handout</b>: zum Weitergeben an die Modis deiner Creator. Aufgaben im LIVE und die wichtigsten TikTok-Richtlinien. Gern deinen Creatorn empfehlen."]
  ],
  lead: [
    ["i-learn", "Neu in der Akademie: 2 Modi-Handouts", "<b>Modi-Leitfaden für Streamer</b>: für die Streamer selbst. Modis finden, in TikTok ernennen, Rechte vergeben, schulen, Tipps je nach Content-Art. <b>Modi-Handout</b>: zum Weitergeben an die Modis deiner Creator. Aufgaben im LIVE und die wichtigsten TikTok-Richtlinien. Gern deinen Creatorn empfehlen."]
  ]
};
/* Liste vom 17.12. (Leitung, zur Info): TikTok-Liste zwei Felder, Team-Formular. Liste vom 16.12. (Creator/Manager): 1:1-Karte, Wunschzeiten, Zeiten einmalig + Zeitraum sperren. */
/* Modi-Handouts in der Akademie (Zofy 18.12.): Knopf öffnet die Inhalte direkt, sonst geht es zur Akademie. */
const modiItems = () => (S.extras || []).filter(x => /modi/i.test(x.title || "") && x.path && x.path !== "youtube" && !x.on_request && !x.variant && x.level == null && x.kind !== "reward");
/* Leitung, Liste vom 16.12. (zur Info): 1:1-Karte auf Start, Zeiten einmalig + Zeitraum sperren. */
/* Liste vom 15.12. (zur Info): Trend der Woche einreichen, Videos in der Lounge. */
/* Liste vom 08.12. (zur Info): Ideen-Würfel, Live-Plan, Live-Check, Videoidee der Woche, Video-Feedback, Video-Typ-Quiz, Lektionen,
   Manager-Tagesplan, Betreuungsplan, Fragen-Bot-Vorschläge, Aufgaben-Vorlagen, Manager-Stufen. */
const showNews = (role, withModi) => {
  const xs = (withModi ? NEWS[role] || [] : []).concat(FL[role] ? [FL[role]] : []);
  if (!xs.length) return;
  const mi = withModi ? modiItems().slice(0, 2) : [];
  const akGo = S.me?.role === "creator" ? 'data-tab="lernen" data-learn="akademie"' : 'data-tab="akademie"';
  const flBtn = `<button class="btn ghost" data-updok="1" data-tab="kr" data-krv="fl">${role === "creator" ? "Zu den Filtern" : "Filter ansehen"}</button>`;
  const btns = flBtn + (mi.length ? mi.map(x => `<button class="btn ghost" data-updok="1" data-view="${esc(x.path)}" data-vt="${esc(x.title)}" data-extra="${esc(String(x.id))}">${esc(x.title)} öffnen</button>`).join("") : "")
    + (withModi ? `<button class="btn ghost" data-updok="1" ${akGo}>Zur Akademie</button>` : "");
  sheet(`<div class="bcpop upd"><span class="bcic">${ic("i-spark")}</span>
    <span class="eyebrow">Neu in der App</span><h2>Das ist <em>neu</em></h2>
    <div class="updlist">${xs.map(([i, t, x]) => `<div class="updrow"><span class="bt-ic">${ic(i)}</span><div><b>${t}</b><p>${x}</p></div></div>`).join("")}</div>
    ${withModi ? `<p class="muted" style="margin:0">Die Modi-Handouts findest du in der Akademie.</p>` : ""}
    <div class="frnbtns" style="flex-wrap:wrap">${btns}<button class="btn gold" data-updok="1">Alles klar</button></div></div>`, true);
};
/* Vorschau für die Leitung (Zofy 9.12.: alles Neue vorab ansehbar): Einstellungen → „Update-Pop-up ansehen“, speichert nichts */
window.updNewsPreview = role => showNews(FL[role] ? role : "creator", false);
let done = false, wait = null;
window.updNews = () => {
  if (done || wait || !S.me || S.viewAs || S.me.preview || window.__DEMO || S.real?.email !== S.me.email) return;
  const role = S.real?.role === "lead" ? "lead" : S.me.role === "manager" ? "manager" : "creator";
  const key = "ldb-upd-" + UPD[role] + "-" + S.me.email;
  if (storeGet(key)) { done = true; return; }
  /* ganz neue Creator (Startliste läuft noch) brauchen keine „Neu“-Liste */
  if (role === "creator" && !S.me.start_done && "start_done" in S.me) { done = true; storeSet(key, 1); return; }
  wait = setTimeout(() => { wait = null;
    if (document.querySelector("#sheet.show, .tour, #win.show") || S.openArea || S.qz) return window.updNews();
    done = true; storeSet(key, 1);
    const oldKey = "ldb-upd-" + OLD_UPD + "-" + S.me.email, withModi = !storeGet(oldKey); storeSet(oldKey, 1);
    showNews(role, withModi);
  }, 3500);
};
document.addEventListener("click", e => { if (e.target.closest?.("[data-updok]")) { e.preventDefault(); closeSheet(); } });
})();
