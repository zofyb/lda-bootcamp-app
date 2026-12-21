/* LIVEdream Academy – geführte App-Tour (Creator und Manager).
   Startet einmal nach der ersten Anmeldung, danach jederzeit über „App-Tour“ (Werkzeug-Symbol oben → Einstellungen & Hilfe).
   Jeder Schritt: tab = Ansicht, die geöffnet wird; sel = Element, das hervorgehoben wird (fehlt es, wird der Schritt übersprungen). */
(() => {
const L = () => window.LDA_APP || {};
const CREATOR = [
  { t:"Willkommen in der LIVEdream Academy! 💜", x:"In einer Minute zeigen wir dir, wo du was findest. Du kannst die Tour jederzeit beenden und später wieder starten." },
  { tab:"start", sel:".bn", t:"Deine Navigationsleiste", x:"Unten findest du alle Bereiche der App. Wir gehen sie einmal von links nach rechts durch." },
  { tab:"start", sel:'.bn [data-tab="start"]', t:"Start", x:"Deine Startseite: Hier siehst du auf einen Blick, was heute für dich wichtig ist. Schauen wir kurz rein." },
  { tab:"start", sel:".next", t:"Als Nächstes", x:"Hier steht immer, was gerade für dich dran ist." },
  { tab:"start", sel:".slp", t:"Deine Startliste", x:"Für deinen Start: ein paar kleine Schritte, einer nach dem anderen. Tipp auf „Los“, dann kommst du direkt hin. Hast du alle geschafft, bekommst du 14 Tage lang den Profilrahmen „Neu dabei“, und alle sehen dich auf der Erfolge-Wand. Danach verschwindet die Liste." },
  { tab:"start", sel:".remind", t:"Erinnerungen", x:"Termine, Meetings und Gespräche mit deinem Manager tauchen hier auf. Mit dem Haken blendest du sie aus." },
  { tab:"start", sel:".tcard", t:"1:1-Gespräch mit deinem Manager", x:"Hier buchst du jederzeit ein Gespräch bei deinem Manager: Tipp auf „Termin buchen“ und such dir eine freie Zeit aus. Passt keine Zeit, tipp auf „Wunschzeit anfragen“. Dein Manager muss die Wunschzeit dann erst bestätigen. Hast du schon einen Termin, steht er hier als schmale Zeile." },
  { tab:"start", sel:".wk", t:"Deine Woche", x:"Jeden Montag fasst diese Karte deine letzte Woche zusammen: erledigte Aufgaben, gesammelte EP, Tage in der App und wie viel bis zur nächsten Stufe fehlt. Mit dem Haken blendest du sie aus." },
  { tab:"start", sel:".kr-wp", t:"Dein Live-Plan", x:"Plane, an welchen Tagen und um wie viel Uhr du live gehst. Den Starttag wählst du selbst, dann gilt dein Plan 7 Tage. Du bekommst ein fertiges Bild in drei Looks, das du auf TikTok posten kannst. Nach jedem Live tippst du auf „Erledigt“." },
  { tab:"start", sel:".kr-wf", t:"Ideen-Würfel", x:"Sammle Würfel-Energie mit genehmigten Aufgaben, eingereichten Videos und Nachrichten im Lounge-Chat. Ist der Balken voll, wirfst du den Würfel: Du bekommst eine zufällige Idee für dein Live und die Mechanik-Karte dazu. Keine Kombination kommt doppelt, und jede neue Karte wird dabei freigeschaltet. Alle Würfe sammelst du in deinem Ideenglas im Profil. Tipp aufs ⓘ, um zu sehen, wie du Energie bekommst." },
  { tab:"start", sel:".kr-daily", t:"Live-Check, Videoidee, Trend und Filter", x:"„Ich gehe gleich live“ öffnet deinen Live-Check: Stream-Art wählen (auch mehrere, dann hilft dir der Mixer) und alles abhaken. Jeden Montag gibt es eine Videoidee der Woche für deinen Video-Typ und deine Nische, dazu den Trend der Woche: Mach ihn nach, reich dein Video ein und hol dir EP, die besten reposten wir. Unter „LIVEdream-Filter“ findest du unsere eigenen TikTok-Filter zum Speichern, für ein Video mit Filter gibt es auch EP. Über „Video-Feedback“ schickst du deinem Manager ein Video und bekommst eine Rückmeldung." },
  { tab:"start", sel:".advmini", t:"Adventskalender", x:"Bis Weihnachten: Tipp auf das Schild, dann öffnet sich der Kalender. Jeden Tag wartet ein Türchen: Live-Tipps, Extras für die Lounge, Schnee in der App, Downloads und zwei Weihnachts-Profilrahmen für deinen Rucksack. Jedes Türchen geht nur an seinem Tag auf, also schau jeden Tag rein." },
  { tab:"start", sel:".xpday", t:"Heute Erfahrungspunkte sammeln", x:"Hier siehst du jeden Tag, womit du noch Punkte sammeln kannst. Tipp auf eine Zeile, dann kommst du direkt hin." },
  { tab:"start", sel:".atasks", t:"Deine Aufgaben", x:"Von der Agenturleitung oder deinem Manager bekommst du hier Tages-, Wochen- oder Monatsaufgaben. Tipp auf „Nachweis anhängen“ und schick eine Nachricht, einen Link oder einen Screenshot. Sobald es bestätigt ist, bekommst du die Erfahrungspunkte." },
  { tab:"start", sel:".lvhero", t:"Level und Erfahrungspunkte", x:"Für alles, was du in der App machst, bekommst du Erfahrungspunkte (kurz EP) und steigst auf. Bei jeder Stufe wartet eine Überraschungs-Belohnung auf dich. Was es ist, erfährst du erst, wenn du sie erreichst. Einen ersten Rahmen bekommst du schon für das Streamer-Typ-Quiz, alle Rahmen liegen im Profil unter 🎒 Rucksack. Tipp auf den Kreis für Details. Die EP für deine Lives kommen einmal im Monat, warum, erklärt dir das ⓘ neben „Live“." },
  { tab:"start", sel:".gcard", t:"Geschenke schicken", x:"Direkt unter deiner Stufe: Jeden Tag kannst du kleine Geschenke mit einer Nachricht verschicken, an jede Person einmal am Tag. Tipp einfach auf „Geschenk schicken“. Jedes Geschenk, das du bekommst, landet als Sammelobjekt in deinem Regal." },
  { tab:"start", sel:".gcfol", t:"Folgen und Follower", x:"Geschenke schickst du an Streamer, denen du in der App folgst. Folgen kannst du auf der Erfolge-Wand, in der Match-Börse, im Lounge-Chat und im Memory. Folgt dir jemand, tipp auf „Zurückfolgen“, dann könnt ihr euch gegenseitig beschenken. Hier siehst du, wer dir folgt und wem du folgst. Tipp auf eine Person, dann siehst du ihr ganzes Profil mit Stufe, Abzeichen und Rahmen." },
  { tab:"start", sel:".eow", t:"Empfehlung der Woche", x:"Wer letzte Woche die meisten Erfahrungspunkte gesammelt hat, wird hier die ganze Woche allen vorgestellt. Schau in den Lives vorbei! Vielleicht stehst du ja nächste Woche hier." },
  { tab:"start", sel:".daily", t:"Hook des Tages und Impuls der Woche", x:"Jeden Tag eine neue Hook-Idee für deine Videos, jede Woche ein Impuls. Beides gibt Erfahrungspunkte." },
  { tab:"start", sel:".tiles", t:"Alle Bereiche", x:"Akademie, Quizze, Kalender, Match-Börse, Erfolge-Wand (dort feiert und kommentiert ihr eure Erfolge), 1:1-Termin mit deinem Manager, Unser Team und mehr. Eine Zahl am Bereich heißt: Da gibt es etwas Neues für dich. Sie verschwindet, sobald du reingeschaut hast. Klein darunter steht, was gerade läuft oder ansteht. Einfach antippen." },
  { tab:"start", sel:'.tiles [data-tab="memory"]', t:"LIVEdream Memory", x:"Ein Minispiel für zwischendurch: Finde die Paare mit Leuten aus der Agentur. Wen du findest, kommt in dein Sammelalbum, und du kannst direkt folgen. Wichtig: Du selbst tauchst im Memory nur auf, wenn du ein Profilbild hochgeladen hast." },
  { tab:"start", sel:'.tiles [data-tab="lounge"]', t:"Lounge-Chat und Traumwand", x:"Hier trefft ihr euch: Im Lounge-Chat schreibst du mit allen aus der Agentur und kannst auch Bilder malen und schicken. Tipp auf eine Nachricht, um mit einem Emoji zu reagieren. Auf der Traumwand malt jeder Kacheln, die zusammen ein Kunstwerk ergeben. Montags kommt die fertige Wand auf die Erfolge-Wand. Bleib nett: Beleidigungen werden nicht verschickt, und jede Nachricht kann gemeldet werden." },
  { tab:"start", sel:".ranks", t:"Ranglisten", x:"Ganz unten auf der Startseite: die Top 5 der Agentur aus dem Backstage (Diamanten und Fleißigste) und die App-Rangliste. Die App-Rangliste startet jeden Montag neu. Wer am Ende der Woche auf Platz 1 steht, wird die nächste Woche als Empfehlung der Woche vorgestellt." },
  { tab:"lernen", sel:'.bn [data-tab="lernen"]', t:"Lernen", x:"Hier findest du das Bootcamp: Bist du dabei oder hast du schon bestanden, siehst du hier deine Themen und Ergebnisse. Sonst bewirbst du dich hier für die nächste Runde und siehst, wann sie startet und bis wann die Bewerbung offen ist, und was dich beim Bestehen erwartet. Dazu kommen die Akademie mit Schulungen und die Quizze. Schulungen, Handouts und Infos öffnest du direkt in der App zum Ansehen. Unsere Logos und Overlays kannst du in der Akademie herunterladen. Unterlagen mit Schloss gibt es nur auf Anfrage: antippen und Zugang anfragen." },
  { tab:"kalender", sel:'.bn [data-tab="kalender"]', t:"Kalender", x:"Alle Kampagnen und Termine der Agentur. Hier buchst du auch dein 1:1-Gespräch mit deinem Manager." },
  { tab:"anim", sel:'.bn [data-tab="anim"]', t:"Animation", x:"Du möchtest eine eigene Animation für deine Lives? Hier siehst du Beispiele und Preise und kannst direkt anfragen." },
  { sel:"#kk-open", t:"Sag's uns", x:"Fragen, Wünsche oder Kritik? Schick sie uns hier, auf Wunsch anonym." },
  { tab:"profil", sel:'.bn [data-tab="profil"]', t:"Profil", x:"Dein Profil mit Level, Abzeichen, Flamme und deinen Ergebnissen." },
  { tab:"profil", sel:".avup", t:"Ganz wichtig: dein Profilbild", x:"Lade ein Foto hoch, auf dem man dein Gesicht gut erkennt. So erkennen dich dein Manager und das Team sofort. Nur mit Profilbild tauchst du auch im Memory-Spiel auf, und andere können dich dort finden und dir folgen." },
  { tab:"profil", sel:".bag", t:"🎒 Rucksack: deine Profilrahmen", x:"Hier liegen alle Profilrahmen, die du dir verdient hast: vom Streamer-Typ-Quiz, ab Rookie (Stufe 2), aus dem Adventskalender, von der Silvester-Aufgabe, für die geschaffte Startliste (der Rahmen „Neu dabei“), fürs bestandene Bootcamp (der Rahmen „Schatzkammer“) und für besondere Abzeichen wie „Wunderkammer“ und „Großes Herz“. Alle Rahmen bleiben für immer in deinem Rucksack, nur „Neu dabei“ ist nach 14 Tagen wieder weg. Einen neuen Rahmen trägst du sofort automatisch. Tipp einen Rahmen an, dann trägst du ihn, alle sehen ihn um dein Profilbild. Bei Rahmen mit TikTok-Version lädst du hier auch dein TikTok-Profilbild mit Rahmen herunter. Urkunde und Bronze-TikTok-Rahmen vom Bootcamp findest du, wenn du auf dein Abzeichen „Bestanden“ tippst." },
  { tab:"profil", sel:".instcard", inst:true, t:"📲 App installieren", x:"Ganz unten in deinem Profil: Tipp auf „Installieren“, dann hast du die LIVEdream Academy mit unserem Logo bei deinen anderen Apps. Sie öffnet sich im Vollbild, ohne Browserleiste, und du bist mit einem Tipp drin. Auf dem iPhone zeigt dir der Knopf, wie es über „Teilen“ geht." },
  { tab:"start", sel:"#inv-open", t:"Oben: Streamer einladen", x:"Kennst du jemanden, der zu uns passt? Teil deinen Link. Für jeden neuen Streamer, den die Agenturleitung aufnimmt, gibt es eine Money Gun und Erfahrungspunkte." },
  { tab:"start", sel:"#rp-open", t:"Oben: Einstellungen & Hilfe", x:"Hinter dem Werkzeug findest du die Einstellungen (z. B. die Optik „Dunkel“ oder „Klassisch“, App installieren, Passwort, Abmelden, diese Tour) und kannst uns Probleme oder Wünsche zur App schicken. Schreib kurz, was los ist, und häng bis zu 3 Screenshots an. Das ist nicht anonym, damit wir nachfragen können. Die Antwort der Agenturleitung siehst nur du, wieder beim Werkzeug." },
  { tab:"start", sel:"#bot-open", t:"Oben: Fragen & Antworten", x:"Du hast eine Frage zur App? Tipp auf das Fragezeichen. Der Fragen-Bot kennt die Antworten auf die häufigsten Fragen." },
  { tab:"start", sel:"#who .wabtn", t:"Oben: WhatsApp-Community", x:"Hier kommst du in unsere WhatsApp-Community." },
  { t:"Fertig! 🎉", x:"Die Tour findest du jederzeit wieder oben beim Werkzeug-Symbol unter „Einstellungen & Hilfe“. Viel Spaß in der Academy!" }
];
const MANAGER = [
  { t:"Willkommen, schön dass du dabei bist! 💜", x:"Wir zeigen dir kurz, wie du deine Creator in der App betreust. Du kannst die Tour jederzeit beenden und später wieder starten." },
  { tab:"uebersicht", sel:'.remind.hot, .tiles [data-tab="termine"]', hot:true, t:"Wichtig: Trag deine 1:1-Zeiten ein!", x:"Als Erstes legst du unter 1:1-Termine deine festen Zeiten fest, zum Beispiel montags 11 bis 13 Uhr. Erst dann können deine Creator ein Gespräch bei dir buchen. Ändern kannst du sie später jederzeit mit dem Stift." },
  { tab:"uebersicht", sel:".bn", t:"Deine Navigationsleiste", x:"Unten findest du alle Bereiche. Wir gehen sie einmal von links nach rechts durch." },
  { tab:"uebersicht", sel:'.bn [data-tab="uebersicht"]', t:"Start", x:"Deine Startseite mit allem, was gerade ansteht. Schauen wir kurz rein." },
  { tab:"uebersicht", sel:'.next[data-tab="team"]', t:"Dein Team-Profil", x:"Trag Profilbild und TikTok-Namen ein, damit deine Creator dich unter „Unser Team“ finden." },
  { tab:"uebersicht", sel:".bt-tp", t:"Dein Tagesplan", x:"Jeden Tag höchstens 3 Aufgaben, die die App für dich aussucht: eine Lektion aus dem Betreuungsplan, ein fälliger Glückwunsch, ein Creator, mit dem du lange keinen Kontakt hattest, oder einer, der noch nicht in der App ist. Jede erledigte Aufgabe bringt 10 Punkte." },
  { tab:"uebersicht", sel:".bt-setup, .tiles [data-tab=\"bt\"]", t:"Betreuungsplan", x:"Für eine feste, strukturierte Betreuung jedes Creators: Du wählst, wie oft (z. B. 2× am Tag, 3× pro Woche oder 1× im Monat), an welchen Tagen und welche Themen aus dem Leitfaden. Die App sagt dir dann, wann welche Lektion dran ist. Pro Lektion wählst du: 1:1-Gespräch oder Lektion direkt schicken. Über die App gibt es Extrapunkte. Jede Lektion bringt 15 Punkte, ein fertiger Plan 100 extra." },
  { tab:"uebersicht", sel:".tiles [data-tab=\"fv\"]", t:"Fragen-Bot", x:"Fragen, die du von deinen Creatorn immer wieder bekommst, trägst du hier mit Antwort ein. Die App zeigt dir, ob es schon etwas Ähnliches gibt. Gibt die Leitung den Eintrag frei, beantwortet der Fragen-Bot ihn für alle, und du bekommst 20 Punkte." },
  { tab:"uebersicht", sel:".dcats", t:"Zu erledigen, Neuigkeiten, Termine", x:"Bei „Zu erledigen“ zeigt die Zahl rechts, was du noch tun musst. Bei Neuigkeiten und Terminen zählt sie nur Neues, das du noch nicht gesehen hast, und verschwindet, sobald du reingeschaut hast. Was gerade läuft oder ansteht, steht klein darunter. Tippe auf eine Zeile, dann klappt sie auf und ein Tipp bringt dich direkt hin." },
  { tab:"uebersicht", sel:".wrecap", t:"Deine Woche", x:"Jeden Montag fasst diese Karte die letzte Woche zusammen: wie viele deiner Creator in der App waren, wie viele EP sie gesammelt haben, wer am fleißigsten war und wer abgetaucht ist. Mit dem Haken blendest du sie aus." },
  { tab:"uebersicht", sel:".cheers", t:"Zum Gratulieren", x:"Erreicht einer deiner Creator eine neue Stufe, ein Abzeichen, das Monatsziel, das Bootcamp oder teilt einen Erfolg, steht es hier. Tippe auf „Gratulieren“, such dir einen Text aus oder schreib selbst. Dein Creator sieht den Glückwunsch auf seiner Startseite." },
  { tab:"uebersicht", sel:".tfeed", t:"Was deine Creator gemacht haben", x:"Pro Creator siehst du, was er heute oder diese Woche in der App gemacht hat, zum Beispiel Videos, Quizze, Aufgaben oder Geschenke. Tippe auf eine Zeile, dann öffnet sich seine Betreuung mit allen Einträgen des Tages." },
  { tab:"uebersicht", sel:".atile", t:"Aufgaben für deine Creator", x:"Hier stellst du Tages-, Wochen- oder Monatsaufgaben an alle deine Creator oder an einzelne. Fertige Vorlagen bringen sie direkt zu Lounge, Traumwand, Memory und mehr. Deine Creator hängen einen Nachweis an, du genehmigst, dann bekommen sie die Erfahrungspunkte und du Punkte für deine Manager-Stufe. Laufende Aufgaben stehen direkt im Kasten: wer sie gestellt hat, an wen sie geht und wie viele schon erledigt haben." },
  { tab:"uebersicht", sel:".lplist", t:"Level-Prognose", x:"Hier siehst du, wer von deinen Creatorn wann die nächste Stufe erreicht, wenn er so weitermacht: diese Woche, diesen Monat, nächsten Monat oder später. Dazu, wie viele Erfahrungspunkte noch fehlen. So weißt du, wen du gerade anfeuern kannst. Tippe auf einen Namen für seine Betreuung." },
  { tab:"uebersicht", sel:".gcard", t:"Geschenke schicken", x:"Unter deinen Terminen: Du kannst Kollegen und deinen Creatorn kleine Geschenke mit einer Nachricht schicken, an jede Person einmal am Tag, ganz ohne Folgen. Punkte gibt es dafür nicht, aber Abzeichen und ein Regal voller Sammelobjekte." },
  { tab:"uebersicht", sel:".eow", t:"Empfehlung der Woche", x:"Platz 1 der App-Rangliste aus der letzten Woche wird hier allen vorgestellt. Die Rangliste startet jeden Montag neu. Ein guter Anlass, deine Creator zum Mitmachen in der App zu motivieren." },
  { tab:"uebersicht", sel:".remind:not(.hot)", t:"Erinnerungen", x:"Fällige Aufgaben, gebuchte 1:1-Termine und Meetings stehen oben auf der Startseite." },
  { tab:"uebersicht", sel:'.tiles [data-tab="mwand"]', t:"Manager-Wand", x:"Nur für euch Manager und die Leitung: Teilt Erfolge eurer Creator, Tipps, die funktioniert haben, und Level-Aufstiege. Reagieren und kommentieren ausdrücklich erwünscht!" },
  { tab:"uebersicht", sel:".mbadges", t:"Deine Manager-Abzeichen", x:"Für Gespräche, Aufgaben, Aufsteiger und vieles mehr sammelst du Abzeichen. Unter „So bekommst du die Abzeichen“ steht, was dafür nötig ist." },
  { tab:"uebersicht", sel:'.tiles [data-tab="lounge"]', t:"Lounge-Chat und Traumwand", x:"Ein gemeinsamer Chat für alle in der Academy, mit Text, gemalten Bildern und Emoji-Reaktionen, und die Traumwand, auf der jede Woche ein gemeinsames Kunstwerk entsteht. Schreib ruhig mit, deine Creator freuen sich. Nachrichten verschwinden nach 7 Tagen." },
  { tab:"uebersicht", sel:'.tiles [data-tab="memory"]', t:"LIVEdream Memory", x:"Ein Minispiel für zwischendurch: Finde die Paare mit Leuten aus der Agentur. Wen du findest, kommt in dein Sammelalbum. Du tauchst selbst nur auf, wenn du ein Profilbild hast." },
  { tab:"creator", sel:'.bn [data-tab="creator"]', t:"Betreuung", x:"Alle deine Creator. Pro Creator hakst du den Leitfaden ab, und trägst Gespräche ein. Dafür bekommst du Punkte für deine Manager-Stufe." },
  { tab:"creator", sel:".amps", t:"Aktivitäts-Ampel", x:"Grün heißt heute oder gestern in der App, Gelb vor 2 bis 6 Tagen, Rot seit einer Woche oder länger nicht da. Die Kästchen zeigen die letzten 14 Tage. Tippe auf Rot, um zu sehen, wer gerade ein kurzes Hallo von dir gebrauchen kann. In der Betreuung eines Creators tippst du auf ein Kästchen und siehst, was er an dem Tag gemacht hat." },
  { tab:"bewerten", sel:'.bn [data-tab="bewerten"]', t:"Bewerten", x:"Bootcamp-Abgaben deiner Creator: 1 oder 2 Punkte vergeben und kurzes Feedback schreiben." },
  { tab:"kalender", sel:'.bn [data-tab="kalender"]', t:"Kalender und 1:1-Termine", x:"Kampagnen der Agentur und deine 1:1-Gespräche. Unter 1:1-Termine legst du fest, wann Creator bei dir buchen können: jede Woche oder nur einmal an einem bestimmten Tag. Dort sperrst du auch einzelne Tage oder ganze Zeiträume (z. B. Urlaub). Fragt ein Creator eine Wunschzeit außerhalb deiner Zeiten an, bekommst du ein Pop-up und bestätigst oder lehnst ab. An gesperrten Tagen ist keine Anfrage möglich." },
  { tab:"akademie", sel:'.bn [data-tab="akademie"]', t:"Lernen", x:"Die Akademie mit allen Schulungen, genau wie deine Creator sie sehen. Schulungen, Handouts und Infos öffnen in der App nur zum Ansehen, ohne Download. Logos und Overlays gibt es dort zum Herunterladen. Am Computer kannst du Dateien zum Hochladen einfach auf das Feld ziehen, mehrere Fotos werden ein Inhalt zum Durchblättern. Manche Unterlagen bekommen Creator nur auf Anfrage (Schloss), für dich sind sie immer offen." },
  { tab:"uebersicht", sel:"#rp-open", t:"Oben: Einstellungen & Hilfe", x:"Hinter dem Werkzeug: Einstellungen (Optik „Dunkel“ oder „Klassisch“, Tour, Passwort, Abmelden) und „Problem oder Wunsch“. Ein Fehler in der App oder eine Idee? Schreib kurz, was los ist, und häng Screenshots an. Die Agenturleitung sieht, von wem es kommt, und antwortet dir dort. Deine Creator haben das Werkzeug auch." },
  { tab:"uebersicht", sel:"#rp-open", t:"🎒 Dein Profilrahmen", x:"Als Manager hast du den Rahmen „Team“, den nur Manager und Agenturleitung bekommen. Du findest ihn hinter dem Werkzeug unter „Einstellungen“ im Rucksack. Dort tippst du an, ob du ihn trägst oder ohne Rahmen gehst. Die anderen sehen ihn zum Beispiel in der Lounge und in den Ranglisten." },
  { tab:"uebersicht", sel:"#bot-open", t:"Oben: Fragen & Antworten", x:"Der Fragen-Bot beantwortet häufige Fragen zur App. Auch deine Creator finden ihn dort, schick sie bei Fragen gern dahin." },
  { tab:"uebersicht", sel:"#share-app", t:"Oben: App teilen", x:"Schick Creatorn, die noch nicht in der App sind, einfach den Link." },
  { tab:"uebersicht", sel:"#pw-open", t:"Oben: Dein Konto", x:"Tippe auf deinen Kreis: Dort lädst du dein Profilbild hoch, legst ein Passwort fest und startest diese Tour wieder." },
  { t:"Fertig! 🎉", x:"Die Tour findest du jederzeit wieder: oben beim Werkzeug-Symbol unter „Einstellungen & Hilfe“." }
];
const stepsFor = role => role==="creator" ? CREATOR : role==="manager" ? MANAGER : null;
// Manager-Tour v2 (29.11.): neuer Schritt zu den 1:1-Zeiten, deshalb sehen Manager sie noch einmal.
const key = () => "ldb-tour-"+L().S.me.role+(L().S.me.role==="manager"?"-v2":"")+"-"+L().S.me.email;
let run=null, autoTried=false;

function go(step){
  if (!step.tab) return;
  const want = step.tab;
  if (L().S.tab!==want || L().S.openArea || L().S.creator || L().S.pend || L().S.qz){
    L().S.openArea=null; L().S.creator=null; L().S.pend=null; L().S.qz=null; L().S.tab=want; L().render();
  }
}
function find(step){
  if (!step.sel) return null;
  const el=[...document.querySelectorAll(step.sel)].find(e=>e.offsetParent!==null || getComputedStyle(e).position==="fixed");
  return el||null;
}
function show(i, dir=1){
  const steps=run.steps;
  while (i>=0 && i<steps.length){
    go(steps[i]);
    if (!steps[i].sel || find(steps[i])) break;
    i+=dir;
  }
  if (i<0) i=0;
  if (i>=steps.length) return end(true);
  run.i=i;
  const st=steps[i], el=find(st), box=run.box, hole=run.hole;
  box.innerHTML=`<div class="tourbub panel stack${st.hot?" hot":""}" role="dialog" aria-live="polite">
    <div class="tourhead"><span class="eyebrow">App-Tour · Schritt ${i+1}</span><button class="lnk" data-tour="end">Beenden</button></div>
    <h3>${st.t}</h3><p class="soft">${st.x}</p>
    <div class="tourbtns">${i>0?`<button class="btn ghost small" data-tour="back">Zurück</button>`:""}<button class="btn small" data-tour="next">${i===steps.length-1?"Los geht's":"Weiter"}</button></div></div>`;
  const place=()=>{
    const bub=box.firstElementChild;
    if (!el){ hole.style.cssText="display:none"; run.ov.classList.add("dim"); bub.style.top="50%"; bub.style.transform="translate(-50%,-50%)"; return; }
    run.ov.classList.remove("dim");
    const r=el.getBoundingClientRect(), p=8, bh=bub.offsetHeight, gap=16;
    bub.style.transform="translateX(-50%)";
    if (r.height > innerHeight*.5){ // hohes Element: sichtbaren Teil markieren, Erklärung unten
      const top=Math.max(8, r.top-p), bot=Math.min(r.bottom+p, innerHeight-bh-12-gap);
      hole.style.cssText=`display:block;left:${r.left-p}px;top:${top}px;width:${r.width+2*p}px;height:${Math.max(40,bot-top)}px`;
      bub.style.top=(innerHeight-bh-12)+"px"; return;
    }
    hole.style.cssText=`display:block;left:${r.left-p}px;top:${r.top-p}px;width:${r.width+2*p}px;height:${r.height+2*p}px`;
    const below=innerHeight-r.bottom;
    if (below>bh+gap+p) bub.style.top=(r.bottom+p+gap)+"px";
    else if (r.top>bh+gap+p) bub.style.top=(r.top-p-gap-bh)+"px";
    else bub.style.top=Math.max(12, innerHeight-bh-12)+"px";
  };
  if (el){
    const r=el.getBoundingClientRect();
    if (r.height > innerHeight*.5){ el.scrollIntoView({block:"start"}); window.scrollBy(0,-20); }
    else if (r.top<70 || r.bottom>innerHeight-90) el.scrollIntoView({block:"center"});
  }
  requestAnimationFrame(()=>requestAnimationFrame(place));
  run.place=place;
}
function start(role){
  const inApp=matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
  const steps=stepsFor(role||L().S.me.role)?.filter(s=>!s.inst || !inApp); if (!steps) return;
  L().closeSheet?.();
  if (run){ run.ov.remove(); run=null; }
  const ov=document.createElement("div"); ov.className="tour";
  ov.innerHTML=`<div class="tourhole"></div><div class="tourbox"></div>`;
  document.body.appendChild(ov); document.body.classList.add("noscroll");
  run={ steps, i:0, ov, hole:ov.querySelector(".tourhole"), box:ov.querySelector(".tourbox") };
  ov.addEventListener("click", e=>{
    const b=e.target.closest("[data-tour]"); if (!b) return;
    const a=b.dataset.tour;
    if (a==="next") show(run.i+1, 1); else if (a==="back") show(run.i-1, -1); else end(true);
  });
  show(0);
}
function end(done){
  if (!run) return;
  run.ov.remove(); document.body.classList.remove("noscroll");
  const steps=run.steps, prev=run.prev; run=null;
  if (prev){ const S=L().S; S.tourPrev=false; S.viewAs=prev.viewAs; S.tab=prev.tab; L().render(); return; }
  if (done && L().S.me && !L().S.viewAs && !window.__DEMO) L().storeSet(key(), new Date().toISOString());
  if (done && L().S.me){ L().S.tab = L().S.me.role==="creator" ? "start" : "uebersicht"; L().render(); }
}
addEventListener("resize", ()=>run?.place?.());
/* Leitung: Tour so ansehen, wie ein Creator bzw. Manager sie sieht (auch in der Demo) */
function preview(role){
  const S=L().S, pick=S.members.filter(m=>m.role===role && (role!=="creator" || m.handle)), who=pick.find(m=>role!=="creator" || inBoot(m)) || pick[0];
  if (!who) return;
  const prev={ viewAs:S.viewAs, tab:S.tab };
  L().closeSheet?.(); S.viewAs=who.email; S.tourPrev=true; S.tab=role==="creator"?"start":"uebersicht"; L().render();
  start(role); if (run) run.prev=prev;
}
const inBoot = m => L().inBootcamp ? L().inBootcamp(m) : m.bootcamp!==false;
document.addEventListener("click", e=>{
  if (e.target.closest("#tour-open")){ e.preventDefault(); start(); return; }
  const p=e.target.closest("[data-tourprev]"); if (p){ e.preventDefault(); preview(p.dataset.tourprev); }
});
/* Wird nach jedem Rendern aufgerufen: startet die Tour einmal automatisch nach der ersten Anmeldung. */
window.tourAuto = () => {
  if (autoTried || run || !L().S.me || L().S.viewAs || window.__DEMO || !stepsFor(L().S.me.role)) return;
  if (L().S.me.role!==L().S.real?.role) return;
  if (L().storeGet(key())) { autoTried=true; return; }
  autoTried=true;
  const tryStart=(n)=>{ if (run) return; if (document.querySelector("#sheet.show") || L().S.openArea || L().S.qz){ if (n<20) setTimeout(()=>tryStart(n+1), 1500); return; } start(); };
  setTimeout(()=>tryStart(0), 900);
};
window.tourStart = start;
})();
