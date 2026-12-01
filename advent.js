/* LIVEdream Academy – Adventskalender (1. bis 24. Dezember 2026, nur das Türchen des Tages, verpasst ist verpasst)
   Creator öffnen jeden Tag ein Türchen. Punkte vergibt die Datenbank (supabase/update-32-advent.sql, RPC open_advent),
   geöffnete Türchen = xp_events mit kind 'advent' und ref 'JJJJ-MM-TT'. Verpasste Türchen bleiben zu (Zofy, 1.12.).
   Leitung und Manager sehen den Kalender als Vorschau (nichts wird gespeichert). Bis 26.12. sichtbar (geöffnete Türchen ansehen), danach verschwindet alles,
   die beiden Rahmen bleiben im Rucksack und die Stempel im Malwerkzeug. */
(() => {
const L = window.LDA_LIB;
const { S, $, esc, ic, sheet, closeSheet, toast, fail, storeGet, storeSet, berlinDay } = L;
const YEAR = 2026, LAST_DAY = "2026-12-26";
const SUN = { 6:"2. Advent und Nikolaus", 13:"3. Advent", 20:"4. Advent", 24:"Heiligabend" };

/* Inhalt der 24 Türchen. Punkte müssen zur Liste in update-32-advent.sql passen. */
const D = {
  1:{ t:"ep", ep:10, h:"Willkommen im Adventskalender", p:"Ab heute wartet bis Weihnachten jeden Tag ein Türchen auf dich. Mal Punkte, mal ein Live-Tipp, mal ein Stempel für die Lounge, und an zwei Tagen ein Profilrahmen für deinen Rucksack. Schau morgen wieder rein!" },
  2:{ t:"tip", ep:0, h:"Kündige deine Feiertags-Lives als LIVE-Event an", p:"In TikTok kannst du ein Live vorab als Event planen. Deine Follower können sich erinnern lassen und bekommen Bescheid, sobald du startest. Perfekt, um deine Lives über die Feiertage anzukündigen." },
  3:{ t:"stamp", ep:0, k:"x-flocke", h:"Stempel: Schneeflocke", p:"Neu in deinem Malwerkzeug. Du findest ihn beim Malen im Lounge-Chat und auf der Traumwand." },
  4:{ t:"ep", ep:10, h:"Punkte für dich", p:"Einfach so, weil du da bist. Der Dezember ist ein starker Live-Monat, nutz ihn!" },
  5:{ t:"quiz", h:"Mini-Quiz", q:"Was gehört in die ersten Sekunden deines Videos?", a:["Ein starker Hook, der neugierig macht","Ein langes Intro mit deinem Namen","Erst mal ein paar Sekunden Stille"], why:"Die ersten Sekunden entscheiden, ob jemand weiterschaut. Ein guter Hook macht neugierig auf den Rest." },
  6:{ t:"frame", ep:0, k:"advent-winterstern", h:"Dein Profilrahmen „Winterstern“", p:"Nikolaus und 2. Advent an einem Tag, deshalb gibt es heute etwas Besonderes: einen Profilrahmen, der dir für immer bleibt. Er liegt jetzt in deinem Rucksack." },
  7:{ t:"tip", ep:0, h:"Teile jedes Video in deiner Story", p:"Wenn du ein Video postest, teile es direkt auch in deiner Story. Das geht schnell und wird oft vergessen. So sehen es auch die Follower, denen es im Feed nicht angezeigt wird, und du erinnerst nebenbei an dein nächstes Live." },
  8:{ t:"ep", ep:10, h:"Punkte für dich", p:"Ein Drittel geschafft. Bleib dran, am 24. wartet noch ein besonderer Rahmen." },
  9:{ t:"stamp", ep:0, k:"x-tanne", h:"Stempel: Tannenzweig", p:"Neu in deinem Malwerkzeug. Zusammen mit der Schneeflocke wird deine Traumwand-Kachel winterlich." },
  10:{ t:"quiz", h:"Mini-Quiz", q:"Wie oft pro Woche empfehlen wir dir, live zu gehen?", a:["Einmal im Monat reicht","Mindestens 3-mal pro Woche, zu festen Zeiten","Nur wenn du gerade Lust hast"], why:"Regelmäßige, feste Live-Zeiten helfen deiner Community, dich zu finden, und TikTok lernt, wann du da bist." },
  11:{ t:"tip", ep:0, h:"Pinne eine Frage an", p:"Pinne gleich zu Beginn einen Kommentar mit einer Frage an, zum Beispiel „Was wünscht ihr euch zu Weihnachten?“. Wer neu reinkommt, sieht sofort, worum es geht, und schreibt eher mit." },
  12:{ t:"tip", ep:0, h:"Stichwort-Filter für deinen Chat", p:"In den Live-Einstellungen kannst du Wörter festlegen, die im Chat automatisch ausgeblendet werden. So bleibt dein Chat auch angenehm, wenn über die Feiertage viele Neue vorbeikommen." },
  13:{ t:"tt", ep:0, src:"frames/tiktok-rauchglas.png", nm:"Rauchglas", h:"3. Advent: dein TikTok-Rahmen „Rauchglas“", p:"Zum dritten Advent gibt es einen edlen TikTok-Profilrahmen in Rauchglas und Schwarzmetall. Lade ihn hier herunter, mit deinem Profilbild drin oder nur den Rahmen, und setz ihn auf TikTok als Profilbild ein. Du findest ihn hier im Kalender, solange er da ist." },
  14:{ t:"stamp", ep:0, k:"x-kerze", h:"Stempel: Kerze", p:"Neu in deinem Malwerkzeug. Eine kleine Kerze für gemütliche Bilder im Lounge-Chat." },
  15:{ t:"ep", ep:10, h:"Punkte für dich", p:"Noch neun Türchen bis Weihnachten." },
  16:{ t:"quiz", h:"Mini-Quiz", q:"Was hilft am meisten, damit Zuschauer in deinem Live bleiben?", a:["Sie mit Namen begrüßen und ins Gespräch holen","Den Chat lieber nicht lesen","Lange still aufs Handy schauen"], why:"Wer sich gesehen fühlt, bleibt. Begrüße neue Zuschauer und stell Fragen, auf die man leicht antworten kann." },
  17:{ t:"tip", ep:0, h:"Hol Neue regelmäßig ab", p:"Viele kommen mitten ins Live. Sag immer wieder kurz in einem Satz, wer du bist und was gerade passiert. So bleiben Neue länger, statt verwirrt weiterzuwischen." },
  18:{ t:"ep", ep:10, h:"Punkte für dich", p:"Fast geschafft. Ab dem 20. geht es mit großen Schritten auf Weihnachten zu." },
  19:{ t:"stamp", ep:0, k:"x-komet", h:"Stempel: Stern mit Schweif", p:"Neu in deinem Malwerkzeug. Der Weihnachtsstern für deine Bilder." },
  20:{ t:"tt", ep:0, src:"frames/tiktok-winter.png", nm:"Eiskristall", h:"4. Advent: dein TikTok-Rahmen „Eiskristall“", p:"Zum vierten Advent gibt es einen winterlichen TikTok-Profilrahmen in Eisblau mit Schneeflocken. Lade ihn hier herunter, mit deinem Profilbild drin oder nur den Rahmen, und setz ihn auf TikTok als Profilbild ein. Noch vier Tage bis Weihnachten!" },
  21:{ t:"tip", ep:0, h:"Schneide ein Dankeschön-Video", p:"Schneide aus deinem Live ein kurzes Video: ein Dankeschön an deine Unterstützer oder die schönsten Highlights aus dem Stream. Das freut deine Community und bringt neue Leute in dein nächstes Live." },
  22:{ t:"quiz", h:"Mini-Quiz", q:"Du suchst einen Partner für ein Match. Wo findest du ihn am schnellsten?", a:["Irgendwen zufällig anschreiben","Gar nicht, Matches bringen nichts","In der Match-Börse hier in der App"], why:"In der Match-Börse findest du Creator aus der Agentur, die zur selben Zeit matchen wollen." },
  23:{ t:"quiz", h:"Mini-Quiz", q:"Was bringt dir ein fester Live-Plan?", a:["Gar nichts, spontan ist immer besser","Deine Zuschauer wissen, wann du da bist","Weniger Zuschauer"], why:"Feste Zeiten machen dich verlässlich. Deine Community kann sich darauf einstellen und kommt wieder." },
  24:{ t:"frame", ep:0, k:"advent-heiligenacht", h:"Frohe Weihnachten! Dein Rahmen „Heilige Nacht“", p:"Danke, dass du dieses Jahr Teil der LIVEdream-Familie bist. Zu Heiligabend gibt es deinen zweiten Weihnachtsrahmen. Er bleibt dir für immer im Rucksack." }
};
const QUIZ_OK = { 5:0, 10:1, 16:0, 22:2, 23:1 };
/* Die Reihenfolge der Türchen im Kalender (wie bei einem echten Adventskalender durcheinander) */
const ORDER = [7,19,2,22,13,5,11,24,16,3,9,18,1,14,21,8,20,12,4,23,10,6,17,15];

/* Aussehen jeder Tür: Farbe (rot, tanne, gold, creme, nacht, punkte), Lage der Zahl (m = Mitte, tl = oben links, br = unten rechts, s = Serifenschrift), Schleife ja/nein */
const LOOK = { 1:["rot","m",0],2:["tanne","tl",0],3:["gold","s",1],4:["creme","br",0],5:["nacht","m",0],6:["rot","s",1],7:["punkte","m",0],8:["tanne","s",0],
  9:["creme","m",1],10:["rot","tl",0],11:["gold","br",0],12:["nacht","s",0],13:["tanne","m",1],14:["punkte","br",0],15:["creme","s",0],16:["gold","m",0],
  17:["gold","br",0],18:["nacht","tl",0],19:["tanne","br",0],20:["rot","m",1],21:["creme","tl",0],22:["punkte","s",0],23:["tanne","m",0],24:["gold","s",1] };
const BOW = `<svg class="advbow" viewBox="0 0 40 24" aria-hidden="true"><path d="M20 12C14 2 4 2 5 9c1 6 10 5 15 3zM20 12c6-10 16-10 15-3-1 6-10 5-15 3z" fill="var(--rb)"/><path d="M20 12l-6 11M20 12l6 11" stroke="var(--rb)" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="12" r="3.4" fill="var(--rb)"/><path d="M9 6c3-1 6 1 8 4" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/></svg>`;
/* Girlande über dem Kalender: Tannenzweige mit warmen Lichtern */
const GARLAND = (() => { let n="", l="";
  for (let x=0; x<=400; x+=9){ const y=14+Math.sin(x/400*Math.PI)*16; [-1,1].forEach(q=>{ n+=`M${x} ${y.toFixed(1)}l${(5+(x%3)).toFixed(0)} ${(q*(7+(x%4))).toFixed(0)}`; }); }
  for (let k=0;k<12;k++){ const x=18+k*33, y=14+Math.sin(x/400*Math.PI)*16+6; l+=`<circle cx="${x}" cy="${y.toFixed(1)}" r="3.2" fill="${["#ffd27a","#ff6b6b","#ffe9b0"][k%3]}" style="animation-delay:${(k*.27).toFixed(2)}s"/>`; }
  return `<svg class="advgar" viewBox="0 -4 400 50" preserveAspectRatio="none" aria-hidden="true"><path d="${n}" stroke="#1f5a3e" stroke-width="3" stroke-linecap="round"/><path d="${n}" stroke="#4f9a72" stroke-opacity=".45" stroke-width="1" stroke-linecap="round"/><g class="advlights">${l}</g></svg>`; })();

/* ---------- Datum (Berlin) ---------- */
/* Ausnahme (Zofy, 1.12. abends): Türchen 1 darf am 2.12. einmalig nachgeholt werden, alle anderen nicht */
const lateOk = d => d===1 && today()===`${YEAR}-12-02`;
const today = () => window.__ADV_TODAY || berlinDay(new Date());
const dayKey = d => `${YEAR}-12-${String(d).padStart(2,"0")}`;
const active = () => { const t=today(); return t>=`${YEAR}-12-01` && t<=LAST_DAY; };
const todayN = () => { const t=today(); if (t<`${YEAR}-12-01`) return 0; if (t>`${YEAR}-12-24`) return 25; return +t.slice(8,10); };

/* ---------- Wer darf was ---------- */
const creator = () => S.me?.role==="creator";
const preview = () => !creator() || !!S.viewAs || !!S.me?.preview || !!window.__DEMO;
const PV = new Set();  /* in der Vorschau lokal geöffnet */
const mine = () => S.me?.email;
const openedEv = d => (S.xp||[]).find(x=>x.creator_email===mine() && x.kind==="advent" && x.ref===dayKey(d));
const isOpen = d => preview() ? PV.has(d) : !!openedEv(d);
const openedCount = () => { let n=0; for (let d=1;d<=24;d++) if (isOpen(d)) n++; return n; };

/* Für app.js (Rucksack) und lounge.js (Stempel): was man hinter Türchen gefunden hat */
window.adventFrames = email => { const out=[]; for (const d of [6,24]){ const has=email===mine() && (preview() ? PV.has(d) : (S.xp||[]).some(x=>x.creator_email===email && x.kind==="advent" && x.ref===dayKey(d))); if (has) out.push({ k:D[d].k, from:`Adventskalender · ${d}. Dezember` }); } return out; };
window.adventStamps = () => { const out=[]; for (const d of [3,9,14,19]) if (isOpen(d)) out.push(D[d].k); return out; };
window.adventActive = active;

/* ---------- kleine Bilder ---------- */
const GOLD="#FFB017";
function doorArt(d){
  const x=D[d];
  if (x.t==="tt") return `<img class="advst" src="${x.src}" alt="">`;
  if (x.t==="frame") return `<span class="advfr">${window.frameSvg?.(x.k, 56, true)||""}</span>`;
  if (x.t==="stamp") { const src=window.loungeStampIcon?.(x.k); return src?`<img class="advst" src="${src}" alt="">`:ic("i-palette"); }
  if (x.t==="quiz") return ic("i-quiz");
  if (x.t==="tip") return ic("i-bulb");
  return `<b class="advep">+${x.ep}</b>`;
}
function earned(d){ const e=openedEv(d); return e ? e.xp : null; }

/* ---------- Startseiten-Karte ---------- */
window.adventCard = () => {
  if (!active() || !S.me || S.me.role!=="creator") return "";
  const n=todayN(), todayDoor = n>=1 && n<=24 ? n : null, todayDone = todayDoor && isOpen(todayDoor);
  const line = todayDoor && !todayDone ? `Türchen ${todayDoor} wartet${SUN[todayDoor]?" · "+SUN[todayDoor]:""}` : todayDoor ? "Heute schon geöffnet" : "Frohe Weihnachten!";
  return `<button class="advmini${todayDoor && !todayDone?" now":""}" data-tab="advent"><span class="advm-d"><b>${todayDoor||24}</b></span>
    <span class="advm-t"><b>Adventskalender</b><small>${line}</small></span>${ic("i-chev")}</button>`;
};

/* Einmalige Ankündigung beim Öffnen der App (wie das Fenster für neue Rahmen) */
let introWait=null;
window.adventIntro = () => {
  const n=todayN();
  if (introWait || !active() || n<1 || n>24 || !S.me || S.me.role!=="creator" || (preview() && !window.__ADV_INTRO_TEST) || (!window.__ADV_INTRO_TEST && S.real?.["em"+"ail"]!==S.me["em"+"ail"])) return;
  const key="ldb-advintro-"+S.me["em"+"ail"]; if (storeGet(key)) return;
  if (document.querySelector("#sheet.show, .tour") || S.openArea || S.qz){ introWait=setTimeout(()=>{ introWait=null; window.adventIntro(); }, 1800); return; }
  storeSet(key, today());
  const done=isOpen(n);
  sheet(`<div class="advnews stack"><span class="advm-d big"><b>${n}</b></span><span class="eyebrow">Neu bis Weihnachten</span>
    <h2>Der LIVEdream-<em>Adventskalender</em></h2>
    <p class="soft">Ab jetzt wartet jeden Tag bis Heiligabend ein Türchen auf dich: Erfahrungspunkte, Live-Tipps, Mini-Quizze, Mal-Stempel für die Lounge, Weihnachts-Profilrahmen und TikTok-Rahmen zum Herunterladen.</p>
    <p class="soft"><b>Wichtig:</b> Jedes Türchen geht nur an seinem Tag auf. Verpasst ist verpasst, also denk bitte jeden Tag daran! Du findest den Kalender auf deiner Startseite unter deiner Stufe.</p>
    <div class="frnbtns"><button class="btn" data-tab-adv="advent">${done?"Zum Kalender":`Türchen ${n} öffnen`}</button><button class="btn ghost" id="sheet-x2" data-advclose="1">Später</button></div></div>`, true);
};

/* Manager: einmal am Tag daran erinnern, die Creator auf das Türchen hinzuweisen (WhatsApp mit fertigem Text) */
window.adventNudge = () => {
  const n=todayN(); if (!active() || n<1 || n>24 || S.me?.role!=="manager" || S.me?.preview) return [];
  return [{ id:"advnudge"+dayKey(n), t:`Adventskalender: Heute ist Türchen ${n} offen`, s:"Tipp drauf, dann bekommst du einen fertigen Text für deine WhatsApp-Gruppe.", go:`data-advnudge="${n}"` }];
};
/* Text für die eigene Streamer-Gruppe (Ihr-Form). Verrät, welche Art Überraschung wartet, aber nicht was genau. */
function nudgeText(n){
  const x=D[n], teaser = x.t==="frame" ? "Heute steckt ein Profilrahmen dahinter, den ihr für immer behaltet! 🖼️"
    : x.t==="tt" ? "Heute gibt es einen TikTok-Profilrahmen zum Herunterladen! ✨"
    : x.t==="stamp" ? "Heute wartet ein neuer Mal-Stempel für die Lounge. 🎨"
    : x.t==="quiz" ? "Heute gibt es ein Mini-Quiz. Wer richtig liegt, bekommt mehr Punkte! 🧠"
    : x.t==="tip" ? "Heute steckt ein Live-Tipp dahinter. 💡"
    : "Heute gibt es Erfahrungspunkte für euch. ⭐";
  return `Hey ihr Lieben! 🎄\nIm LIVEdream-Adventskalender ist heute Türchen ${n} offen${SUN[n]?" ("+SUN[n]+")":""}.\n${teaser}\nÖffnet es heute noch in der App, jedes Türchen gibt es nur an seinem Tag. Verpasst ist verpasst!\n👉 ${location.origin}`;
}
function nudgeSend(n){
  const txt=nudgeText(n);
  sheet(`<div class="stack advsheet"><span class="eyebrow">Adventskalender · Türchen ${n}</span><h2>Erinnerung für deine <em>Gruppe</em></h2>
    <p class="soft">Kopier den Text und schick ihn in deine WhatsApp-Gruppe mit deinen Streamern. Über „In WhatsApp öffnen“ kannst du die Gruppe auch direkt auswählen.</p>
    <textarea class="advnt" id="advnt" rows="9" readonly>${esc(txt)}</textarea>
    <div class="frbtns"><button class="btn" data-advcopy="${n}">${ic("i-check")} Text kopieren</button><button class="btn ghost" data-advwa="${n}">In WhatsApp öffnen</button></div></div>`, true);
}
function nudgeDone(n){
  const who=S.me?.["em"+"ail"], k="ldb-crem-"+who, h=storeGet(k)||[], id="advnudge"+dayKey(n);
  if (!h.includes(id)){ h.push(id); storeSet(k,h); }
}
async function nudgeCopy(n){
  const txt=nudgeText(n);
  try { await navigator.clipboard.writeText(txt); } catch { const a=$("#advnt"); if (a){ a.removeAttribute("readonly"); a.select(); document.execCommand?.("copy"); a.setAttribute("readonly",""); } }
  nudgeDone(n); toast("Kopiert! Jetzt in deine Gruppe einfügen."); setTimeout(()=>L.render(true), 300);
}
function nudgeWa(n){ window.open("https://wa.me/?text="+encodeURIComponent(nudgeText(n)), "_blank", "noopener"); nudgeDone(n); closeSheet(); setTimeout(()=>L.render(true), 300); }

/* ---------- Kalender-Seite ---------- */
window.adventView = () => {
  const n=todayN();
  const doors = ORDER.map(d=>{
    const st = isOpen(d) ? "open" : d>n ? "lock" : d===n ? "now" : lateOk(d) ? "late" : "gone";
    const lbl = st==="lock" ? `Türchen ${d}, öffnet am ${d}. Dezember` : st==="open" ? `Türchen ${d}, geöffnet` : st==="gone" ? `Türchen ${d}, verpasst` : `Türchen ${d} öffnen`;
    const big = d===24 || d===6 ? " big" : d===13 || d===20 ? " wide" : "", [sty,pos,rib]=LOOK[d];
    return `<button class="advd ${st}${big} s-${sty} p-${pos}" data-adv="${d}" aria-label="${lbl}"${st==="lock"||st==="gone"?" aria-disabled=\"true\"":""}>
      <span class="advin">${st==="open"?doorArt(d):""}</span>
      <span class="advleaf">${rib?`<i class="advrib"></i>${BOW}`:""}<b>${d}</b>${st==="gone"?`<small>verpasst</small>`:st==="now"?`<small class="advtoday">heute</small>`:st==="late"?`<small class="advtoday">noch heute</small>`:st==="lock"?ic("i-lock"):""}</span></button>`; }).join("");
  const pv = preview();
  return `<div class="hi"><span class="eyebrow">1. bis 24. Dezember</span><h1>Advents<em>kalender</em></h1></div>
  ${pv?`<div class="panel advpv"><b>Vorschau</b><small class="muted">${creator()?"In der Ansicht als Creator wird nichts gespeichert.":"So sehen die Creator den Kalender. Du kannst alle Türchen öffnen, es wird nichts gespeichert."}</small></div>`:""}
  <p class="soft advintro">Jeden Tag ein Türchen. Dahinter: Erfahrungspunkte, Live-Tipps, Mini-Quizze, Mal-Stempel für die Lounge, zwei Weihnachts-Profilrahmen für deinen Rucksack und zwei TikTok-Profilrahmen. Jedes Türchen geht nur an seinem Tag auf, also schau jeden Tag rein!</p>
  <div class="advwrap">${GARLAND}<div class="advgrid">${doors}</div></div>
  <p class="muted advfoot">${openedCount()} von 24 geöffnet</p>`;
};

/* ---------- Türchen öffnen ---------- */
function contentSheet(d, pts, picked){
  const x=D[d];
  const ep = pts>0 ? `<span class="advpts">+${pts} EP</span>` : "";
  let body="";
  if (x.t==="frame"){
    const me=S.me||{};
    body=`<div class="advfrbig"><span class="frprev big"><span class="lava">${L.avaInner?.(me)||""}</span>${window.frameSvg?.(x.k,150)||""}</span></div>
      <p class="soft">${esc(x.p)}</p>${creator() && !preview()?`<button class="btn" data-advwear="${esc(x.k)}">Jetzt tragen</button>`:""}`;
  } else if (x.t==="tt"){
    body=`<img class="advtt" src="${x.src}" alt="TikTok-Rahmen ${esc(x.nm)}"><p class="soft">${esc(x.p)}</p>
      <div class="frbtns"><button class="chip" data-advtt="pic" data-advd="${d}">${ic("i-cam")} TikTok-Profilbild mit Rahmen</button><button class="chip" data-advtt="frame" data-advd="${d}">Nur TikTok-Rahmen (PNG)</button></div>
      <input type="file" id="advtt-file" data-advd="${d}" accept="image/*" hidden>`;
  } else if (x.t==="stamp"){
    const src=window.loungeStampIcon?.(x.k);
    body=`<div class="advstbig">${src?`<img src="${src}" alt="">`:""}</div><p class="soft">${esc(x.p)}</p>${window.chatReady?.()?`<button class="btn ghost" data-tab-adv="wand">Zur Traumwand</button>`:""}`;
  } else if (x.t==="quiz"){
    const ok=QUIZ_OK[d];
    body=`<p class="advq">${esc(x.q)}</p><div class="advans">${x.a.map((a,i)=>`<button class="advan${picked!=null?(i===ok?" ok":i===picked?" no":""):""}" ${picked!=null?"disabled":`data-advans="${i}" data-advd="${d}"`}>${esc(a)}</button>`).join("")}</div>
      ${picked!=null?`<p class="soft">${picked===ok?"<b>Richtig!</b> ":"<b>Fast.</b> "}${esc(x.why)}</p>`:`<small class="muted">Richtig: 15 EP, sonst 5 EP.</small>`}`;
  } else body=`<p class="soft">${esc(x.p)}</p>`;
  const canShare = creator() && isOpen(d) && (x.t!=="quiz" || picked!=null);
  const shared = storeGet(shareKey(d));
  const share = canShare ? `<button class="btn ghost advshare" data-advshare="${d}"${shared?" disabled":""}>${ic("i-trophy")} ${shared?"Auf der Erfolge-Wand geteilt ✓":"Auf der Erfolge-Wand teilen"}</button>` : "";
  sheet(`<div class="stack advsheet"><span class="eyebrow">${d}. Dezember${SUN[d]?" · "+SUN[d]:""}</span><h2>${esc(x.h)}</h2>${ep}${body}${share}</div>`, true);
}

/* ---------- Auf der Erfolge-Wand teilen: Bild (1080 px, festlich) + kurzer Text ---------- */
const shareKey = d => "ldb-advshare-"+(S.me?.["em"+"ail"]||"")+"-"+d;
function shareText(d){
  const x=D[d], e=earned(d), ep=e>0?` und ${e} Erfahrungspunkte`:"";
  const what = x.t==="frame" ? `den Profilrahmen „${FRAME_NM(x.k)}“${ep}`
    : x.t==="tt" ? `den TikTok-Rahmen „${x.nm}“${ep}`
    : x.t==="stamp" ? `den Mal-Stempel „${x.h.replace(/^Stempel: /,"")}“${ep}`
    : x.t==="quiz" ? (e!=null && e>=15 ? `die Quizfrage richtig beantwortet und ${e} Erfahrungspunkte` : `beim Mini-Quiz mitgemacht${ep}`)
    : x.t==="tip" ? `einen Live-Tipp: „${x.h}“${ep}` : (e!=null?`${e} Erfahrungspunkte`:"eine Überraschung");
  return `🎄 Adventskalender, Türchen ${d}${SUN[d]?" ("+SUN[d]+")":""}: Ich habe ${what} bekommen!`;
}
const FRAME_NM = k => window.FRAMES?.[k]?.name || "";
async function shareImage(d){
  const N=1080, c=document.createElement("canvas"); c.width=c.height=N; const g=c.getContext("2d"), x=D[d];
  const load=src=>new Promise((ok,no)=>{ const im=new Image(); im.onload=()=>ok(im); im.onerror=()=>no(new Error("Bild konnte nicht gelesen werden.")); im.src=src; });
  try { await document.fonts?.load?.('700 60px "Unbounded"'); } catch {}
  const bg=g.createLinearGradient(0,0,N,N); bg.addColorStop(0,"#6a1424"); bg.addColorStop(.55,"#2a0a12"); bg.addColorStop(1,"#0f3323");
  g.fillStyle=bg; g.fillRect(0,0,N,N);
  const glow=g.createRadialGradient(N/2,N*.48,40,N/2,N*.48,N*.5); glow.addColorStop(0,"rgba(255,210,122,.28)"); glow.addColorStop(1,"rgba(255,210,122,0)");
  g.fillStyle=glow; g.fillRect(0,0,N,N);
  g.strokeStyle="rgba(233,194,122,.75)"; g.lineWidth=6; g.strokeRect(30,30,N-60,N-60);
  g.strokeStyle="rgba(233,194,122,.35)"; g.lineWidth=2; g.strokeRect(48,48,N-96,N-96);
  g.textAlign="center"; g.fillStyle="#f3d48e"; g.font='700 40px "Unbounded", Arial, sans-serif';
  g.fillText("LIVEDREAM ADVENTSKALENDER", N/2, 130);
  g.fillStyle="#fff3d6"; g.font='800 84px "Unbounded", Arial, sans-serif'; g.fillText(`Türchen ${d}`, N/2, 240);
  const box=440, bx=(N-box)/2, by=300;
  try {
    if (x.t==="frame"){ const su=URL.createObjectURL(new Blob([window.frameSvg(x.k, box, true)],{ type:"image/svg+xml" })); try{ g.drawImage(await load(su),bx,by,box,box); } finally { URL.revokeObjectURL(su); } }
    else if (x.t==="tt") g.drawImage(await load(x.src),bx,by,box,box);
    else if (x.t==="stamp"){ const src=window.loungeStampIcon?.(x.k); if (src) g.drawImage(await load(src),bx+40,by+40,box-80,box-80); }
    else { const e=earned(d); g.fillStyle="#FFB017"; g.font='800 170px "Unbounded", Arial, sans-serif'; g.fillText(e!=null?`+${e}`:"★", N/2, by+box/2+40); g.font='700 60px "Unbounded", Arial, sans-serif'; g.fillText("EP", N/2, by+box/2+130); }
  } catch(e){ console.warn(e); }
  const sub = x.t==="frame" ? `Profilrahmen „${FRAME_NM(x.k)}“` : x.t==="tt" ? `TikTok-Rahmen „${x.nm}“` : x.t==="stamp" ? x.h.replace(/^Stempel: /,"Mal-Stempel: ") : x.t==="quiz" ? "Mini-Quiz" : x.t==="tip" ? "Live-Tipp" : (SUN[d]||"Erfahrungspunkte");
  g.fillStyle="#fff3d6"; g.font='600 50px "Poppins", Arial, sans-serif'; g.fillText(sub, N/2, 860);
  const e=earned(d); if (e>0 && x.t!=="ep"){ g.fillStyle="#FFB017"; g.font='700 46px "Unbounded", Arial, sans-serif'; g.fillText(`+${e} EP`, N/2, 940); }
  return await new Promise(r=>c.toBlob(r,"image/jpeg",.86));
}
window.adventShareImage = shareImage;
async function shareWin(d){
  if (preview()) return toast("In der Vorschau wird nichts gespeichert.");
  if (storeGet(shareKey(d))) return toast("Schon auf der Erfolge-Wand geteilt.");
  const b=document.querySelector(`[data-advshare="${d}"]`); if (b) b.disabled=true;
  const who=S.me["em"+"ail"]; let path=null;
  try {
    toast("Wird geteilt …");
    const blob=await shareImage(d); path=`${who}/${Date.now()}.jpg`;
    const u=await L.sb.storage.from("erfolge").upload(path, blob, { contentType:"image/jpeg" }); if (u.error) throw u.error;
    const r=await L.sb.from("wins").insert({ author_email:who, handle:S.me.handle||null, name:S.me.name, path, body:shareText(d) });
    if (r.error) throw r.error;
    storeSet(shareKey(d), 1);
    if (b) b.innerHTML=`${ic("i-trophy")} Auf der Erfolge-Wand geteilt ✓`;
    toast("Auf der Erfolge-Wand geteilt! 🎉");
  } catch(e){
    if (path) L.sb.storage.from("erfolge").remove([path]).catch(()=>{});
    if (b) b.disabled=false;
    /5 Erfolge|20 Beiträge/.test(e?.message||"") ? toast("Für heute ist das Limit auf der Erfolge-Wand erreicht.") : fail(e);
  }
}

async function openDoor(d){
  const n=todayN(), x=D[d];
  if (d>n){ toast(`Geduld! Türchen ${d} öffnet am ${d}. Dezember.`); return; }
  if (d<n && !isOpen(d) && !lateOk(d)){ toast(`Türchen ${d} ist leider verpasst. Jedes Türchen geht nur an seinem Tag auf.`); return; }
  if (n>24 && !active()){ toast("Der Adventskalender ist vorbei."); return; }
  if (isOpen(d)){ const e=earned(d), pk=storeGet("ldb-adv-q-"+mine()+"-"+d); contentSheet(d, e, x.t==="quiz" ? (pk!=null?pk:(e!=null && e>=15?QUIZ_OK[d]:-1)) : null); return; }
  if (x.t==="quiz"){ contentSheet(d, null, null); return; }
  await claim(d, null);
}
async function claim(d, ans){
  const btn=document.querySelector(`[data-adv="${d}"]`); btn?.classList.add("opening");
  await new Promise(r=>setTimeout(r, btn?650:0));
  let pts=null;
  if (preview()){
    PV.add(d); const x=D[d];
    pts = x.t==="quiz" ? (ans===QUIZ_OK[d]?15:5) : x.ep;
  } else {
    const r=await L.sb.rpc("open_advent",{ d, a:ans });
    if (r.error){ btn?.classList.remove("opening"); return /open_advent|function|schema/i.test(r.error.message||"") ? toast("Der Adventskalender startet mit dem nächsten Update.") : fail(r.error); }
    pts=r.data==null?-1:r.data;
    if (pts<0){ btn?.classList.remove("opening"); toast("Dieses Türchen ist heute nicht mehr zu öffnen."); return; }
    S.xp.push({ creator_email:mine(), kind:"advent", ref:dayKey(d), xp:pts, created_at:new Date().toISOString() });
    if (pts>0){ L.xpToast?.(pts); L.checkLevelUp?.(mine()); }
  }
  if (ans!=null) storeSet("ldb-adv-q-"+mine()+"-"+d, ans);
  window.MF_clear?.();
  if (d===24 || D[d].t==="frame") L.confetti?.();
  L.render(true);
  contentSheet(d, pts, D[d].t==="quiz" ? ans : null);
}

/* TikTok-Rahmen zum Herunterladen (1080 px), wie frameRender in app.js: Foto rund (Radius 0,4·N) unter den Rahmen */
async function ttRender(d, file){
  const N=1080, c=document.createElement("canvas"); c.width=c.height=N; const g=c.getContext("2d");
  const load=src=>new Promise((ok,no)=>{ const im=new Image(); im.onload=()=>ok(im); im.onerror=()=>no(new Error("Bild konnte nicht gelesen werden.")); im.src=src; });
  try {
    if (file){ const u=URL.createObjectURL(file);
      try{ const im=await load(u), s=Math.min(im.naturalWidth,im.naturalHeight);
        g.fillStyle="#0c0a0e"; g.beginPath(); g.arc(N/2,N/2,N/2,0,2*Math.PI); g.fill();
        g.save(); g.beginPath(); g.arc(N/2,N/2,N*.4,0,2*Math.PI); g.clip();
        g.drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,N*.1,N*.1,N*.8,N*.8); g.restore();
      } finally { URL.revokeObjectURL(u); } }
    g.drawImage(await load(D[d].src),0,0,N,N);
    const blob=await new Promise(r=>c.toBlob(r,"image/png")), name=`LIVEdream-Agency-TikTok-Rahmen-${D[d].nm}${file?"-Profilbild":""}.png`, f=new File([blob], name, { type:"image/png" });
    if (navigator.canShare?.({ files:[f] }) && /iP(hone|ad|od)|Android/i.test(navigator.userAgent)){ try{ await navigator.share({ files:[f] }); return; }catch(e){ if (e?.name==="AbortError") return; } }
    const u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 4000);
    toast(file?"Profilbild mit Rahmen gespeichert.":"Rahmen gespeichert.");
  } catch(e){ fail(e); }
}
document.addEventListener("change", e => { if (e.target.id==="advtt-file" && e.target.files?.[0]) ttRender(+e.target.dataset.advd, e.target.files[0]); });

document.addEventListener("click", e => {
  const t=e.target.closest("[data-adv],[data-advans],[data-advwear],[data-tab-adv],[data-advtt],[data-advnudge],[data-advclose],[data-advshare],[data-advcopy],[data-advwa]"); if (!t) return;
  if (t.dataset.adv){ openDoor(+t.dataset.adv); return; }
  if (t.dataset.advans!=null){ claim(+t.dataset.advd, +t.dataset.advans); return; }
  if (t.dataset.advwear){ closeSheet(); L.pickFrame?.(t.dataset.advwear); return; }
  if (t.dataset.advtt==="frame"){ ttRender(+t.dataset.advd, null); return; }
  if (t.dataset.advtt==="pic"){ document.getElementById("advtt-file")?.click(); return; }
  if (t.dataset.advclose){ closeSheet(); return; }
  if (t.dataset.advcopy){ nudgeCopy(+t.dataset.advcopy); return; }
  if (t.dataset.advwa){ nudgeWa(+t.dataset.advwa); return; }
  if (t.dataset.advshare){ shareWin(+t.dataset.advshare); return; }
  if (t.dataset.advnudge){ nudgeSend(+t.dataset.advnudge); return; }
  if (t.dataset.tabAdv){ closeSheet(); S.tab=t.dataset.tabAdv; L.render(); }
});
})();
