/* LIVEdream Academy – Pop-up „Neu in der App“ nach einem Update (Zofy: Neuerungen immer per Pop-up ankündigen).
   Einmal pro Person und Update, getrennt für Creator, Manager und Leitung. Neues Update = neue UPD-Kennung + neue Listen. */
(() => {
const L = window.LDA_LIB;
const { S, ic, sheet, closeSheet, storeGet, storeSet } = L;
const UPD = "2026-12-15";
const NEWS = {
  creator: [
    ["i-fire", "Trend der Woche einreichen", "Mach den Trend der Woche nach, poste dein Video und reich den TikTok-Link direkt im Trend ein. Gibt die Leitung es frei, bekommst du 15 EP. Die besten Videos reposten wir auf LIVEdream."],
    ["i-chat", "Deine Videos in der Lounge", "Beim Einreichen von Trend oder Videoidee kannst du dein Video auch in der Lounge teilen. Schreib kurz etwas dazu, nach der Freigabe sehen es alle."]
  ],
  manager: [],
  lead: [
    ["i-fire", "Trend-Videos prüfen", "Creator können ihr Trend-der-Woche-Video einreichen. Unter „Videos & Trends“ genehmigt ihr es (15 EP) und markiert die Videos, die ihr repostet habt."],
    ["i-chat", "Videos in der Lounge", "Creator können eingereichte Trend- und Videoideen-Videos mit kurzem Text in der Lounge teilen. Gepostet wird erst, wenn ihr genehmigt."]
  ]
};
/* Liste vom 08.12. (zur Info): Ideen-Würfel, Live-Plan, Live-Check, Videoidee der Woche, Video-Feedback, Video-Typ-Quiz, Lektionen,
   Manager-Tagesplan, Betreuungsplan, Fragen-Bot-Vorschläge, Aufgaben-Vorlagen, Manager-Stufen. */
let done = false, wait = null;
window.updNews = () => {
  if (done || wait || !S.me || S.viewAs || S.me.preview || window.__DEMO || S.real?.email !== S.me.email) return;
  const role = S.real?.role === "lead" ? "lead" : S.me.role === "manager" ? "manager" : "creator";
  const key = "ldb-upd-" + UPD + "-" + S.me.email;
  if (storeGet(key)) { done = true; return; }
  /* ganz neue Creator (Startliste läuft noch) brauchen keine „Neu“-Liste */
  if (role === "creator" && !S.me.start_done && "start_done" in S.me) { done = true; storeSet(key, 1); return; }
  wait = setTimeout(() => { wait = null;
    if (document.querySelector("#sheet.show, .tour, #win.show") || S.openArea || S.qz) return window.updNews();
    done = true; storeSet(key, 1);
    const xs = NEWS[role];
    if (!xs?.length) return;
    sheet(`<div class="bcpop upd"><span class="bcic">${ic("i-spark")}</span>
      <span class="eyebrow">Neu in der App</span><h2>Das ist <em>neu</em></h2>
      <div class="updlist">${xs.map(([i, t, x]) => `<div class="updrow"><span class="bt-ic">${ic(i)}</span><div><b>${t}</b><p>${x}</p></div></div>`).join("")}</div>
      <p class="muted" style="margin:0">Alles findest du auch in der App-Tour und im Fragen-Bot (das „?“ oben).</p>
      <div class="frnbtns"><button class="btn gold" data-updok="1">Los geht's</button></div></div>`, true);
  }, 3500);
};
document.addEventListener("click", e => { if (e.target.closest?.("[data-updok]")) { e.preventDefault(); closeSheet(); } });
})();
