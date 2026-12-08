/* LIVEdream Academy – Pop-up „Neu in der App“ nach einem Update (Zofy: Neuerungen immer per Pop-up ankündigen).
   Einmal pro Person und Update, getrennt für Creator, Manager und Leitung. Neues Update = neue UPD-Kennung + neue Listen. */
(() => {
const L = window.LDA_LIB;
const { S, ic, sheet, closeSheet, storeGet, storeSet } = L;
const UPD = "2026-12-08";
const NEWS = {
  creator: [
    ["i-star", "Ideen-Würfel", "Auf deinem Start: Sammle Würfel-Energie mit erledigten Aufgaben, Videos und Lounge-Beiträgen. Ist der Balken voll, würfelst du eine Live-Idee mit passender Mechanik. Alles Gewürfelte landet in deinem Ideenglas im Profil."],
    ["i-cal", "Mein Wochenplan", "Plan deine Lives der Woche, hak sie ab und speicher den Plan als schönes Bild für TikTok."],
    ["i-check", "Live-Check", "Vor dem Live: Wähl deine Stream-Art und geh die Checkliste durch. So bist du immer gut vorbereitet."],
    ["i-play", "Videoidee der Woche", "Ab Montag, 14.12.: Jede Woche eine neue Videoidee für deinen Video-Typ und deine Nische. Setz sie um, reich den Link ein und hol dir EP. Dein Video kann sogar Video der Woche werden."],
    ["i-chat", "Video-Feedback", "Schick deinem Manager ein TikTok-Video und bekomm eine kurze Rückmeldung."],
    ["i-learn", "Neues Quiz", "„Welcher Video-Typ bist du?“ Finde heraus, welche Videos am besten zu dir passen."],
    ["i-people", "Lektionen von deinem Manager", "Dein Manager kann dir Lektionen und Einladungen zum 1:1-Gespräch schicken. Sie erscheinen auf deinem Start. Schreib ihm kurz zurück, was du mitnimmst."]
  ],
  manager: [
    ["i-list", "Dein Tagesplan", "Jeden Tag bis zu 3 Aufgaben auf deinem Start, je 10 Punkte. Darunter siehst du unter „Heute noch möglich“ alles, was gerade Punkte bringt."],
    ["i-cal", "Betreuungsplan", "Leg pro Creator fest, wie oft (z. B. 2× pro Woche) und welche Themen ihr durchgeht. Die App erinnert dich an jede Lektion. 15 Punkte pro Lektion, 100 für einen fertigen Plan."],
    ["i-chat", "Lektion als Gespräch oder Nachricht", "Pro Lektion wählst du: 1:1-Gespräch oder die Lektion direkt schicken. Schickst du sie in der App und dein Creator antwortet, gibt es 10 Punkte extra. Fertige WhatsApp-Texte sind dabei."],
    ["i-chat", "Fragen-Bot", "Neue Kachel: Trag häufige Fragen deiner Creator mit Antwort ein. Nach der Freigabe durch die Leitung bekommst du 20 Punkte."],
    ["i-list", "Aufgaben-Vorlagen", "Beim Aufgabe-Stellen kannst du jetzt eine Vorlage wählen, und du bekommst jeden Tag einen Vorschlag."],
    ["i-star", "Das sehen deine Creator heute", "Hook des Tages, Trend und Impuls der Woche stehen jetzt direkt auf deinem Start."],
    ["i-play", "Video-Feedback", "Deine Creator können dir TikTok-Videos schicken. Du gibst kurz Feedback in der App."],
    ["i-crown", "Neue Manager-Stufen", "Die Manager-Stufen sind neu eingeteilt: Coach ab 2.500, Mentor ab 8.000, Senior-Coach ab 18.000, Head-Coach ab 38.000 Punkten."]
  ],
  lead: [
    ["i-fire", "Videos & Trends", "Unter „Videos & Trends“: Trend der Woche eintragen, eingereichte Videoideen genehmigen und das Video der Woche wählen. Die Videoidee der Woche startet am Montag, 14.12."],
    ["i-chat", "Fragen-Bot: Vorschläge der Manager", "Manager schlagen Fragen mit Antwort vor. Im Bereich „Fragen-Bot“ gebt ihr sie frei. Die App zeigt euch dabei ähnliche vorhandene Fragen."],
    ["i-cal", "Betreuungsplan & Tagesplan", "Manager haben jetzt einen Tagesplan, einen Betreuungsplan pro Creator und schicken Lektionen in der App. Alles zählt in die Manager-Punkte."],
    ["i-star", "Für Creator neu", "Ideen-Würfel mit Ideenglas, Wochenplan als Bild, Live-Check, Videoidee der Woche, Video-Feedback und das Quiz „Welcher Video-Typ bist du?“."],
    ["i-crown", "Manager-Stufen", "Neu eingeteilt: Coach 2.500, Mentor 8.000, Senior-Coach 18.000, Head-Coach 38.000 Punkte."]
  ]
};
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
    sheet(`<div class="bcpop upd"><span class="bcic">${ic("i-spark")}</span>
      <span class="eyebrow">Neu in der App</span><h2>Das ist <em>neu</em></h2>
      <div class="updlist">${xs.map(([i, t, x]) => `<div class="updrow"><span class="bt-ic">${ic(i)}</span><div><b>${t}</b><p>${x}</p></div></div>`).join("")}</div>
      <p class="muted" style="margin:0">Alles findest du auch in der App-Tour und im Fragen-Bot (das „?“ oben).</p>
      <div class="frnbtns"><button class="btn gold" data-updok="1">Los geht's</button></div></div>`, true);
  }, 3500);
};
document.addEventListener("click", e => { if (e.target.closest?.("[data-updok]")) { e.preventDefault(); closeSheet(); } });
})();
