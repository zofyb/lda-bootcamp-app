/* LIVEdream Academy – Pop-up „Neu in der App“ nach einem Update (Zofy: Neuerungen immer per Pop-up ankündigen).
   Einmal pro Person und Update, getrennt für Creator, Manager und Leitung. Neues Update = neue UPD-Kennung + neue Listen. */
(() => {
const L = window.LDA_LIB;
const { S, ic, sheet, closeSheet, storeGet, storeSet } = L;
/* Kennung pro Rolle: so sehen Creator/Manager die Liste vom 16.12. weiter, falls sie sie noch nicht gesehen haben. */
const UPD = { creator:"2026-12-16", manager:"2026-12-16", lead:"2026-12-17" };
const NEWS = {
  creator: [
    ["i-clock", "1:1-Gespräch direkt auf Start", "Auf deiner Startseite buchst du jetzt jederzeit ein Gespräch bei deinem Manager. Passt keine freie Zeit, frag eine Wunschzeit an. Dein Manager bestätigt sie dann."]
  ],
  manager: [
    ["i-clock", "Wunschzeit-Anfragen", "Creator können dir jetzt auch eine Zeit außerhalb deiner festen Zeiten vorschlagen. Du bekommst ein Pop-up und bestätigst oder lehnst unter 1:1-Termine ab. An gesperrten Tagen geht keine Anfrage."],
    ["i-cal", "Zeiten einmalig + Zeitraum sperren", "Bei „Meine freien Zeiten“ wählst du jetzt „Jede Woche“ oder „Nur einmal“ an einem Datum. Urlaub sperrst du mit „Zeitraum sperren“ in einem Schritt."]
  ],
  lead: [
    ["i-tiktok", "Neue Creator im Monat freischalten", "Unter Teilnehmer → TikTok-Liste gibt es jetzt zwei Felder: TikTok-Name und Manager. Auf „Hinzufügen“ tippen, dann kann sich die Person sofort registrieren, ohne auf die nächste Backstage-Liste zu warten. Alle anderen bleiben unverändert."],
    ["i-team", "Manager oder Leitung hinzufügen", "Das Formular dafür steht jetzt direkt unter der TikTok-Liste. Die lange Namensliste ist eingeklappt („Alle Namen anzeigen“). Creator trägst du nur über die TikTok-Liste ein."]
  ]
};
/* Leitung, Liste vom 16.12. (zur Info): 1:1-Karte auf Start, Zeiten einmalig + Zeitraum sperren. */
/* Liste vom 15.12. (zur Info): Trend der Woche einreichen, Videos in der Lounge. */
/* Liste vom 08.12. (zur Info): Ideen-Würfel, Live-Plan, Live-Check, Videoidee der Woche, Video-Feedback, Video-Typ-Quiz, Lektionen,
   Manager-Tagesplan, Betreuungsplan, Fragen-Bot-Vorschläge, Aufgaben-Vorlagen, Manager-Stufen. */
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
