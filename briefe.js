/* LIVEdream Academy – Feiertags-Briefe (Zofy 19.12.2026)
   Am 24., 25., 26. und 31.12. erscheint beim Öffnen der App einmal ein kleiner persönlicher Brief vom Team der LIVEdream Agency.
   Look B „Umschlag“: ganzer Bildschirm in der Farbe des Tages, ein Umschlag mit Logo-Siegel geht auf und der Brief gleitet heraus.
   Creator und Manager bekommen ihn automatisch (Manager mit eigenem Text), die Leitung sieht ihn nur über
   Einstellungen > „Feiertags-Briefe ansehen“. Gesehen = pro Person und Brief einmal auf diesem Gerät (localStorage).
   Der Silvester-Brief kommt am 31.12. und, falls jemand an Silvester nicht reingeschaut hat, noch am 1.1.
   Testen: App mit ?brief=24 (oder 25, 26, 31) öffnen. Kein SQL nötig. */
(() => {
const L = window.LDA_LIB; if (!L) return;
const { S, esc, storeGet, storeSet, berlinDay } = L;

const SIG = "Mit Dank und den besten Wünschen";
const B = {
  "24": { kick:"24. Dezember · Heiligabend", titel:"Frohe Weihnachten", sig:SIG,
    bg:"#4a0c16", glow:"rgba(176,38,59,.55)", env:"#8e1b2c", ink:"#7a1424",
    c:["heute ist Heiligabend, und wir wollen kurz innehalten.",
       "Danke, dass du dieses Jahr Teil von LIVEdream warst. Für jedes Live, das du gemacht hast, für jede Idee, für deine Geduld an Tagen, an denen es nicht so lief, und für die Freude, die du deinen Zuschauern schenkst.",
       "Leg das Handy heute ruhig mal zur Seite und genieß die Zeit mit den Menschen, die dir wichtig sind. Wir wünschen dir einen ruhigen, warmen Heiligabend."],
    m:["heute ist Heiligabend, und wir wollen kurz innehalten.",
       "Danke, dass du dieses Jahr Teil von LIVEdream warst. Für jede Nachricht an deine Creator, jedes Gespräch, jede Extrameile und für die Geduld, die du in dein Team steckst.",
       "Leg das Handy heute ruhig mal zur Seite und genieß die Zeit mit den Menschen, die dir wichtig sind. Wir wünschen dir einen ruhigen, warmen Heiligabend."] },
  "25": { kick:"25. Dezember · 1. Weihnachtstag", titel:"Schöne Feiertage", sig:SIG,
    bg:"#0c2b20", glow:"rgba(45,138,106,.5)", env:"#1f5c45", ink:"#1f5c45",
    c:["heute ist der erste Weihnachtsfeiertag, und wir sagen nochmal Danke.",
       "Für ein Jahr voller Lives, Matches, kleiner Erfolge und großer Momente. Was du aufgebaut hast, ist nicht selbstverständlich: Zuschauer, die wegen dir wiederkommen, und eine Community, die dich kennt. Darauf darfst du richtig stolz sein.",
       "Wir sind froh, mit dir zusammenzuarbeiten, und freuen uns auf alles, was noch kommt. Genieß den Tag und lass dich feiern."],
    m:["heute ist der erste Weihnachtsfeiertag, und wir sagen nochmal Danke.",
       "Für ein Jahr voller Gespräche, Lives deiner Creator, kleiner Erfolge und großer Momente. Was deine Creator dieses Jahr erreicht haben, ist auch dein Verdienst. Darauf darfst du richtig stolz sein.",
       "Wir sind froh, mit dir zusammenzuarbeiten, und freuen uns auf alles, was noch kommt. Genieß den Tag und lass dich feiern."] },
  "26": { kick:"26. Dezember · 2. Weihnachtstag", titel:"Durchatmen", sig:SIG,
    bg:"#0d1a3a", glow:"rgba(74,111,192,.55)", env:"#2b4c8c", ink:"#2b4c8c",
    c:["heute ist der zweite Weihnachtsfeiertag, die perfekte Zeit, um mal durchzuatmen und dein Jahr Revue passieren zu lassen.",
       "Wo hast du angefangen, und wo stehst du heute? Wir sehen jeden Tag, wie viel Herz und Mühe in deinen Lives steckt. Danke für dein Vertrauen und für die schöne Zusammenarbeit in diesem Jahr.",
       "Tank heute noch einmal richtig auf. Ab morgen wartet in der App die Silvester-Aufgabe auf dich."],
    m:["heute ist der zweite Weihnachtsfeiertag, die perfekte Zeit, um mal durchzuatmen und dein Jahr Revue passieren zu lassen.",
       "Wo hat dein Team angefangen, und wo steht es heute? Wir sehen jeden Tag, wie viel Herz du in deine Creator steckst. Danke für dein Vertrauen und für die schöne Zusammenarbeit in diesem Jahr.",
       "Tank heute noch einmal richtig auf. Ab morgen wartet auf deine Creator die Silvester-Aufgabe in der App."] },
  "31": { kick:"31. Dezember · Silvester", titel:"Volle Fahrt voraus", sig:"Auf ein starkes 2027!",
    bg:"#0a0908", glow:"rgba(201,164,92,.4)", env:"#b8862e", ink:"#8a6420",
    c:["das war 2026. Und jetzt geht es erst richtig los.",
       "Alles, was du dieses Jahr gelernt hast, nimmst du mit ins neue Jahr: jede Erfahrung, jeden Fan, jedes Match. 2027 wird dein Jahr, und wir haben große Pläne, die wir mit dir umsetzen wollen.",
       "Setz dir ein Ziel, das dich ein bisschen nervös macht. Dann holen wir es uns gemeinsam. Rutsch gut rein, feier schön, und wir sehen uns im neuen Jahr im Live!"],
    m:["das war 2026. Und jetzt geht es erst richtig los.",
       "Alles, was du dieses Jahr gelernt hast, nimmst du mit ins neue Jahr. 2027 wird ein starkes Jahr für dich und dein Team, und wir haben große Pläne, die wir mit dir umsetzen wollen.",
       "Setzt euch ein Ziel, das euch ein bisschen nervös macht. Dann holen wir es uns gemeinsam. Rutsch gut rein, feier schön, und wir sehen uns im neuen Jahr!"] }
};
/* Welcher Brief an welchem Tag (Berliner Zeit) */
const DAYS = { "2026-12-24":"24", "2026-12-25":"25", "2026-12-26":"26", "2026-12-31":"31", "2027-01-01":"31" };
const test = () => (location.search.match(/[?&]brief=(24|25|26|31)\b/) || [])[1];
const todays = () => test() || DAYS[window.__BRIEF_TODAY || berlinDay(new Date())];

const anrede = who => { const h = L.cleanH?.(who?.handle); return h ? "@"+h : (L.nickOf?.(who) || ""); };

function show(k, role, who){
  const b = B[k]; if (!b) return;
  document.querySelector(".brf")?.remove();
  const txt = role === "manager" ? b.m : b.c, an = anrede(who);
  const el = document.createElement("div");
  el.className = "brf" + (matchMedia("(prefers-reduced-motion: reduce)").matches ? " open still" : "");
  el.setAttribute("role", "dialog"); el.setAttribute("aria-label", b.titel);
  el.style.cssText = `--bbg:${b.bg};--bglow:${b.glow};--benv:${b.env};--bink:${b.ink}`;
  el.innerHTML = `<div class="brf-stars"></div><div class="brf-glow"></div>
    <button class="brf-x" aria-label="Schließen">✕</button>
    <div class="brf-head"><div class="brf-kick">${esc(b.kick)}</div><h2>${esc(b.titel)}</h2></div>
    <div class="brf-card"><div class="brf-body">${an?`<p class="brf-an">${esc(an)},</p>`:""}${txt.map(p=>`<p>${esc(p)}</p>`).join("")}</div>
      <div class="brf-sig">${esc(b.sig)}<br>dein Team der LIVEdream Agency</div>
      <button class="brf-ok">Danke, schließen</button></div>
    <div class="brf-eb"><svg viewBox="0 0 290 200" aria-hidden="true"><path class="brf-back" d="M0 0H290V200H0z"/><path class="brf-flapo" d="M0 0L145 -112L290 0z"/></svg></div>
    <div class="brf-env"><svg viewBox="0 0 290 200" aria-hidden="true"><path class="brf-front" d="M0 0L145 112L290 0V200H0z"/>
      <path d="M0 200L120 95M290 200L170 95" stroke="rgba(0,0,0,.22)" stroke-width="1.5" fill="none"/>
      <path class="brf-flapc" d="M0 0L145 115L290 0z"/><path d="M0 0L145 115L290 0" fill="none" stroke="#e2b25a" stroke-width="1.2"/></svg>
      <span class="brf-seal"><img src="logo.png" alt=""></span></div>
    <div class="brf-tap">Post für dich · tippen zum Öffnen</div>`;
  const close = () => { el.classList.add("bye"); setTimeout(() => el.remove(), 350); document.body.classList.remove("noscroll"); };
  const open = () => { if (!el.classList.contains("open")) el.classList.add("open"); };
  el.addEventListener("click", e => {
    if (e.target.closest(".brf-x, .brf-ok")) return close();
    if (!el.classList.contains("open")) open();
  });
  document.body.appendChild(el); document.body.classList.add("noscroll");
  setTimeout(open, 2600);  /* wer nicht tippt, bekommt den Brief nach kurzer Zeit trotzdem geöffnet */
}

/* Beim Start: einmal pro Person und Brief, wenn gerade kein anderes Fenster offen ist */
let wait = null;
window.ldaBrief = () => {
  const k = todays(); if (!k || wait) return;
  const me = S.me, real = S.real; if (!me || !real) return;
  const t = test();
  if (!t){
    if (S.viewAs || me.preview || window.__DEMO) return;
    if (me.role !== "creator" && me.role !== "manager") return;   /* Leitung: nur Vorschau in den Einstellungen */
  }
  const key = "ldb-brief-" + k + "-" + (real.id || real.handle || L.nickOf?.(real) || "x");
  if (!t && storeGet(key)) return;
  if (document.querySelector("#sheet.show, .tour, .brf") || S.openArea || S.qz){ wait = setTimeout(() => { wait = null; window.ldaBrief(); }, 1800); return; }
  if (!t) storeSet(key, berlinDay(new Date()));
  show(k, t ? (me.role === "manager" ? "manager" : "creator") : me.role, me);
};
/* Leitung (Einstellungen): jeden Brief vorab ansehen, als Creator- oder Manager-Fassung */
window.ldaBriefPreview = (k, role) => show(k, role, S.me);
})();
