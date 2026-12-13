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
  1:{ t:"ep", ep:10, h:"Willkommen im Adventskalender", p:"Ab heute wartet bis Weihnachten jeden Tag ein Türchen auf dich: Live-Tipps, Stempel für die Lounge, Downloads, Überraschungen für die App und zwei Profilrahmen für deinen Rucksack. Schau morgen wieder rein!" },
  2:{ t:"tip", ep:0, h:"Kündige deine Feiertags-Lives als LIVE-Event an", p:"In TikTok kannst du ein Live vorab als Event planen. Deine Follower können sich erinnern lassen und bekommen Bescheid, sobald du startest. Perfekt, um deine Lives über die Feiertage anzukündigen." },
  3:{ t:"bubble", h:"Deine festliche Chatblase", p:"Wenn du jetzt in der Lounge schreibst, erscheinen deine Nachrichten in einer winterlichen Chatblase. Alle sehen sie, bis Silvester." },
  4:{ t:"wall", src:"advent/handy-hintergrund.jpg", vid:"advent/handy-hintergrund.mp4", prev:"advent/handy-hintergrund-vorschau.mp4", h:"Dein Handy-Hintergrund", p:"Ein winterlicher Hintergrund für dein Handy mit Schneefall, Sternen und Nordlicht, mit dem LIVEdream-Logo im Schnee. Speichere ihn als Video (bewegter Hintergrund) oder als Bild und stell ihn als Sperrbildschirm oder Hintergrund ein." },
  5:{ t:"quiz", h:"Mini-Quiz", q:"Was gehört in die ersten Sekunden deines Videos?", a:["Ein starker Hook, der neugierig macht","Ein langes Intro mit deinem Namen","Erst mal ein paar Sekunden Stille"], why:"Die ersten Sekunden entscheiden, ob jemand weiterschaut. Ein guter Hook macht neugierig auf den Rest." },
  6:{ t:"frame", ep:0, k:"advent-schneeball", h:"Dein Profilrahmen „Schneeballschlacht“", p:"Nikolaus und 2. Advent an einem Tag, deshalb gibt es heute etwas Besonderes: einen Profilrahmen, der dir für immer bleibt. Er liegt jetzt in deinem Rucksack." },
  7:{ t:"tip", ep:0, h:"Teile jedes Video in deiner Story", p:"Wenn du ein Video postest, teile es direkt auch in deiner Story. Das geht schnell und wird oft vergessen. So sehen es auch die Follower, denen es im Feed nicht angezeigt wird, und du erinnerst nebenbei an dein nächstes Live." },
  8:{ t:"snow", h:"Schneefall in deiner App", p:"Ab jetzt schneit es in deiner App, bis Ende Januar. Nur bei dir und allen, die dieses Türchen geöffnet haben. Bis Ende Januar kannst du ihn jederzeit oben über das Werkzeug-Symbol unter „Einstellungen“ an- und ausschalten (oder hier)." },
  9:{ t:"stamp", ep:0, k:"x-tanne", h:"Stempel: Tannenzweig", p:"Neu in deinem Malwerkzeug. Damit wird deine Traumwand-Kachel winterlich." },
  10:{ t:"wish", h:"Dein Wunschzettel in der Lounge", p:"Schreib bis zu drei Live-Ziele auf deinen Wunschzettel. Er hängt in der Lounge, alle können ihn sehen und dich anfeuern. Er hängt dort bis Silvester." },
  11:{ t:"tip", ep:0, h:"Pinne eine Frage an", p:"Pinne gleich zu Beginn einen Kommentar mit einer Frage an, zum Beispiel „Was wünscht ihr euch zu Weihnachten?“. Wer neu reinkommt, sieht sofort, worum es geht, und schreibt eher mit." },
  12:{ t:"tip", ep:0, h:"Stichwort-Filter für deinen Chat", p:"In den Live-Einstellungen kannst du Wörter festlegen, die im Chat automatisch ausgeblendet werden. So bleibt dein Chat auch angenehm, wenn über die Feiertage viele Neue vorbeikommen." },
  13:{ t:"tt", ep:0, src:"frames/tiktok-rauchglas.png", nm:"Rauchglas", h:"3. Advent: dein TikTok-Rahmen „Rauchglas“", p:"Zum dritten Advent gibt es einen edlen TikTok-Profilrahmen in Rauchglas und Schwarzmetall. Lade ihn hier herunter, mit deinem Profilbild drin oder nur den Rahmen, und setz ihn auf TikTok als Profilbild ein. Du findest ihn hier im Kalender, solange er da ist." },
  14:{ t:"logo", h:"Deine LIVEdream-Logo-Animation", src:{ handy:"advent/logo-handy.png", pc:"advent/logo-pc.png" }, vid:{ handy:"advent/logo-handy.mp4", pc:"advent/logo-pc.mp4" }, p:"Eine kleine Logo-Animation für deine Lives, einmal für Handy-Streamer und einmal für PC-Streamer, jeweils als Animation und als Bild. Wähl deine Version und lade sie herunter." },
  15:{ t:"ovl", src:"advent/schneefall-overlay.mp4", src2:"advent/schneefall-overlay-hoch.mp4", h:"Weihnachts-Overlay: Schneefall", p:"Für PC-Streamer: ein Schneefall-Loop auf Greenscreen, im Querformat (16:9) und im Hochformat (9:16), Full HD, 12 Sekunden. In OBS oder TikTok LIVE Studio als Medienquelle einfügen, Endlosschleife einschalten und das Grün per Chroma-Key ausblenden." },
  16:{ t:"stamp", ep:0, k:"x-flocke", h:"Stempel: Schneeflocke", p:"Neu in deinem Malwerkzeug. Du findest ihn beim Malen im Lounge-Chat und auf der Traumwand." },
  17:{ t:"tip", ep:0, h:"Hol Neue regelmäßig ab", p:"Viele kommen mitten ins Live. Sag immer wieder kurz in einem Satz, wer du bist und was gerade passiert. So bleiben Neue länger, statt verwirrt weiterzuwischen." },
  18:{ t:"plan", h:"Neues Design für deinen Live-Plan", p:"Dein Live-Plan von der Startseite bekommt einen Weihnachts-Look. Ein Tipp, und dein Plan ist im neuen Design gespeichert, perfekt für TikTok über die Feiertage. Den Look findest du ab jetzt auch beim Live-Plan unter „Look wählen“." },
  19:{ t:"stamp", ep:0, k:"x-komet", h:"Stempel: Stern mit Schweif", p:"Neu in deinem Malwerkzeug. Der Weihnachtsstern für deine Bilder." },
  20:{ t:"tt", ep:0, src:"frames/tiktok-winter.png", nm:"Eiskristall", h:"4. Advent: dein TikTok-Rahmen „Eiskristall“", p:"Zum vierten Advent gibt es einen winterlichen TikTok-Profilrahmen in Eisblau mit Schneeflocken. Lade ihn hier herunter, mit deinem Profilbild drin oder nur den Rahmen, und setz ihn auf TikTok als Profilbild ein. Noch vier Tage bis Weihnachten!" },
  21:{ t:"stamp", ep:0, k:"x-kerze", h:"Stempel: Kerze", p:"Neu in deinem Malwerkzeug. Eine kleine Kerze für gemütliche Bilder im Lounge-Chat." },
  22:{ t:"plan", look:"w", nm:"Winternacht", h:"Zweites Design für deinen Live-Plan", p:"Noch ein Look für die Feiertage: „Winternacht“ mit Sternenhimmel und Schnee. Ein Tipp, und dein Live-Plan ist im neuen Design gespeichert. Den Look findest du ab jetzt auch beim Live-Plan unter „Look wählen“." },
  23:{ t:"profil", h:"Dein Profil als Bild", p:"Dein Profil als Bild: Rahmen, Stufe, Erfahrungspunkte und Abzeichen, genau auf deinem aktuellen Stand. Du darfst es gern auf TikTok posten. Bitte erwähne dabei die App nicht, also keine Werbung für die App." },
  24:{ t:"frame", ep:0, k:"advent-santa", h:"Frohe Weihnachten! Dein Rahmen „Frohe Weihnachten“", p:"Danke, dass du dieses Jahr Teil von LIVEdream bist. Zu Heiligabend gibt es deinen zweiten Weihnachtsrahmen. Er bleibt dir für immer im Rucksack." }
};
const QUIZ_OK = { 5:0 };  /* Tür 22 ist seit 9.12. ein Live-Plan-Look statt Quiz (Zofy) */
const SNOW_END = "2027-01-31";  /* Schnee bleibt bis Ende Januar (Zofy 1.12.) */
const XMAS_END = "2026-12-31";  /* Wunschzettel und Chatblase nur bis Silvester (Zofy 1.12.) */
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
/* Zofy 2.12.: Die Agenturleitung sieht den ganzen Kalender schon offen (nur Vorschau, nichts wird gespeichert) */
const leadAll = () => S.real?.role==="lead";
const PV = new Set();  /* in der Vorschau lokal geöffnet */
const mine = () => S.me?.email;
const openedEv = d => (S.xp||[]).find(x=>x.creator_email===mine() && x.kind==="advent" && x.ref===dayKey(d));
const isOpen = d => preview() ? PV.has(d) : !!openedEv(d);
const openedCount = () => { let n=0; for (let d=1;d<=24;d++) if (isOpen(d)) n++; return n; };

/* Für app.js (Rucksack) und lounge.js (Stempel): was man hinter Türchen gefunden hat */
window.adventFrames = email => { const out=[]; for (const d of [6,24]){ const has=email===mine() && (preview() ? PV.has(d) : (S.xp||[]).some(x=>x.creator_email===email && x.kind==="advent" && x.ref===dayKey(d))); if (has) out.push({ k:D[d].k, from:`Adventskalender · ${d}. Dezember` }); } return out; };
window.adventStamps = () => { const out=[]; for (const d of [9,16,19,21])  /* Zofy 13.12.: Kerze von 14 auf 21 */ if (isOpen(d)) out.push(D[d].k); return out; };
window.adventActive = active;
/* Zofy 9.12.: Weihnachts-Look für den Live-Plan, sobald Türchen 18 offen ist (Leitung sieht ihn immer) */
window.adventXmasLooks = () => [[18,"x","Weihnachten"],[22,"w","Winternacht"]].filter(([d])=>isOpen(d) || S.real?.role==="lead").map(([,k,n])=>[k,n]);

/* ---------- kleine Bilder ---------- */
const GOLD="#FFB017";
const EMO = { logo:"✨", wall:"📱", snow:"❄️", wish:"📜", ovl:"🎬", bubble:"💬", plan:"🗓️", profil:"🪪" };
function doorArt(d){
  const x=D[d];
  if (x.t==="tt") return `<img class="advst" src="${x.src}" alt="">`;
  if (x.t==="frame") return `<span class="advfr">${window.frameSvg?.(x.k, 56, true)||""}</span>`;
  if (x.t==="stamp") { const src=window.loungeStampIcon?.(x.k); return src?`<img class="advst" src="${src}" alt="">`:ic("i-palette"); }
  if (x.t==="quiz") return ic("i-quiz");
  if (x.t==="tip") return ic("i-bulb");
  if (EMO[x.t]) return `<span class="advemo">${EMO[x.t]}</span>`;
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
  snowSync();
  const n=todayN();
  if (introWait || !active() || n<1 || n>24 || !S.me || S.me.role!=="creator" || (preview() && !window.__ADV_INTRO_TEST) || (!window.__ADV_INTRO_TEST && S.real?.["em"+"ail"]!==S.me["em"+"ail"])) return;
  const key="ldb-advintro-"+S.me["em"+"ail"]; if (storeGet(key)) return;
  if (document.querySelector("#sheet.show, .tour") || S.openArea || S.qz){ introWait=setTimeout(()=>{ introWait=null; window.adventIntro(); }, 1800); return; }
  storeSet(key, today());
  const done=isOpen(n);
  sheet(`<div class="advnews stack"><span class="advm-d big"><b>${n}</b></span><span class="eyebrow">Neu bis Weihnachten</span>
    <h2>Der LIVEdream-<em>Adventskalender</em></h2>
    <p class="soft">Ab jetzt wartet jeden Tag bis Heiligabend ein Türchen auf dich: Live-Tipps, Mal-Stempel und Extras für die Lounge, Schnee in der App, Downloads, Weihnachts-Profilrahmen und TikTok-Rahmen.</p>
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
    : x.t==="wall" || x.t==="ovl" || x.t==="logo" || x.t==="plan" || x.t==="profil" ? "Heute gibt es etwas zum Herunterladen! 📥"
    : x.t==="snow" || x.t==="wish" || x.t==="bubble" ? "Heute schaltet ihr eine Überraschung in der App frei! ❄️"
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
    const st = isOpen(d) ? "open" : leadAll() ? (d===n ? "now" : "free") : d>n ? "lock" : d===n ? "now" : lateOk(d) ? "late" : "gone";
    const lbl = st==="lock" ? `Türchen ${d}, öffnet am ${d}. Dezember` : st==="open" ? `Türchen ${d}, geöffnet` : st==="gone" ? `Türchen ${d}, verpasst` : `Türchen ${d} öffnen`;
    const big = d===24 || d===6 ? " big" : d===13 || d===20 ? " wide" : "", [sty,pos,rib]=LOOK[d];
    return `<button class="advd ${st}${big} s-${sty} p-${pos}" data-adv="${d}" aria-label="${lbl}"${st==="lock"||st==="gone"?" aria-disabled=\"true\"":""}>
      <span class="advin">${st==="open"?doorArt(d):""}</span>
      <span class="advleaf">${rib?`<i class="advrib"></i>${BOW}`:""}<b>${d}</b>${st==="gone"?`<small>verpasst</small>`:st==="now"?`<small class="advtoday">heute</small>`:st==="late"?`<small class="advtoday">noch heute</small>`:st==="lock"?ic("i-lock"):""}</span></button>`; }).join("");
  const pv = preview();
  return `<div class="hi"><span class="eyebrow">1. bis 24. Dezember</span><h1>Advents<em>kalender</em></h1></div>
  ${pv?`<div class="panel advpv"><b>Vorschau</b><small class="muted">${creator()?"In der Ansicht als Creator wird nichts gespeichert.":"So sehen die Creator den Kalender. Du kannst alle Türchen öffnen, es wird nichts gespeichert."}</small>
    ${S.real?.role==="lead"?`<div class="frbtns"><button class="chip" data-advdl="15">🎬 Overlay quer</button><button class="chip" data-advdl="15" data-advv="hoch">🎬 Overlay hoch</button></div>`:""}</div>`:""}
  <p class="soft advintro">Jeden Tag ein Türchen. Dahinter: Live-Tipps, Mal-Stempel und Extras für die Lounge, Schnee in der App, Downloads wie Handy-Hintergrund, zwei Weihnachts-Looks für deinen Live-Plan, zwei Weihnachts-Profilrahmen für deinen Rucksack und zwei TikTok-Profilrahmen. Jedes Türchen geht nur an seinem Tag auf, also schau jeden Tag rein!</p>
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
  } else if (x.t==="wall"){
    body=`<video class="advwall" src="${x.prev}" poster="${x.src}" autoplay muted loop playsinline preload="metadata" aria-label="Handy-Hintergrund"></video><p class="soft">${esc(x.p)}</p><div class="frbtns"><button class="btn" data-advdl="${d}" data-advv="vid">${ic("i-dl")} Als Video speichern</button><button class="btn ghost" data-advdl="${d}">${ic("i-dl")} Als Bild speichern</button></div><small class="muted">Bewegter Hintergrund: auf Android direkt als Video, auf dem iPhone als Live-Foto (vorher umwandeln, zum Beispiel mit einer App wie „intoLive“).</small>`;
  } else if (x.t==="logo"){
    /* Zofy 13.12.: Logo-Animation, Handy- und PC-Version, je Animation + Bild. Vorauswahl nach „Ich streame am …“ aus dem Profil */
    const dv=LOGO_DEV();
    body=`<div class="seg advlogoseg">${["handy","pc"].map(k=>`<button aria-pressed="${k===dv}" data-advlogo="${k}">${k==="handy"?"Handy-Streamer":"PC-Streamer"}</button>`).join("")}</div>
      <video class="advlogo ${dv}" id="advlogov" src="${x.vid[dv]}" poster="${x.src[dv]}" autoplay muted loop playsinline preload="metadata"></video><p class="soft">${esc(x.p)}</p>
      <div class="frbtns"><button class="btn" data-advdl="${d}" data-advv="vid">${ic("i-dl")} Animation laden</button><button class="btn ghost" data-advdl="${d}">${ic("i-dl")} Bild laden</button></div>`;
  } else if (x.t==="ovl"){
    body=`<video class="advovl" src="${x.src}" autoplay loop muted playsinline></video><p class="soft">${esc(x.p)}</p><div class="frbtns"><button class="btn" data-advdl="${d}">${ic("i-dl")} Querformat 16:9 laden</button><button class="btn" data-advdl="${d}" data-advv="hoch">${ic("i-dl")} Hochformat 9:16 laden</button></div>`;
  } else if (x.t==="snow"){
    body=`<p class="soft">${esc(x.p)}</p>${snowBtn()}`;
  } else if (x.t==="wish"){
    body=`${wishPaper(`<span class="advwt">Wunschzettel</span><span class="advwv">Meine Live-Ziele:</span><ul><li>…</li><li>…</li><li>…</li></ul>`, "prev")}<p class="soft">${esc(x.p)}</p>${window.chatReady?.()?`<button class="btn" data-advwish="1">Wunschzettel schreiben</button>`:""}`;
  } else if (x.t==="bubble"){
    body=`<div class="cm me deco-winter advbubprev"><div class="cmb"><p>So sieht deine Nachricht jetzt in der Lounge aus ✨</p></div></div><p class="soft">${esc(x.p)}</p>${window.chatReady?.()?`<button class="btn ghost" data-tab-adv="lounge">Zur Lounge</button>`:""}`;
  } else if (x.t==="plan"){
    const has=!!window.krXmas?.row(), lk=x.look||"x";
    body=`${has?`<canvas class="advwpx" width="540" height="960" id="advwpx"></canvas>`:""}<p class="soft">${esc(x.p)}</p>
      ${has?`<button class="btn" data-advwpx="${lk}">${ic("i-check")} Für meinen Live-Plan übernehmen</button>`:`<p class="muted">Du hast noch keinen Live-Plan. Leg ihn an, dann bekommst du ihn gleich im ${x.nm?"Look „"+x.nm+"“":"Weihnachts-Look"}.</p><button class="btn" data-advwpnew="${lk}">${ic("i-cal")} Live-Plan anlegen</button>`}`;
  } else if (x.t==="profil"){
    body=`<div class="advprof" id="advprof"><p class="muted">Bild wird erstellt …</p></div><p class="soft">${esc(x.p)}</p><button class="btn" data-advprofdl="1">${ic("i-dl")} Bild speichern</button>`;
  } else body=`<p class="soft">${esc(x.p)}</p>`;
  /* Zofy 8.12.: Teilen nur am Tag des Türchens (Tür 1 auch beim Nachholen am 2.12.) */
  const canShare = creator() && isOpen(d) && (todayN()===d || lateOk(d)) && (x.t!=="quiz" || picked!=null);
  const shared = storeGet(shareKey(d));
  const share = canShare ? `<button class="btn ghost advshare" data-advshare="${d}"${shared?" disabled":""}>${ic("i-trophy")} ${shared?"Auf der Erfolge-Wand geteilt ✓":"Auf der Erfolge-Wand teilen"}</button>` : "";
  sheet(`<div class="stack advsheet"><span class="eyebrow">${d}. Dezember${SUN[d]?" · "+SUN[d]:""}</span><h2>${esc(x.h)}</h2>${ep}${body}${share}</div>`, true);
  if (x.t==="profil") profPreview();
  if (x.t==="plan"){ const cv=document.getElementById("advwpx"); if (cv) window.krXmas?.paint(cv, x.look||"x"); }
}

/* ---------- Auf der Erfolge-Wand teilen: Bild (1080 px, festlich) + kurzer Text ---------- */
const shareKey = d => "ldb-advshare-"+(S.me?.["em"+"ail"]||"")+"-"+d;
function shareText(d){
  const x=D[d], e=earned(d), ep=e>0?` und ${e} Erfahrungspunkte`:"";
  const what = x.t==="frame" ? `den Profilrahmen „${FRAME_NM(x.k)}“${ep}`
    : x.t==="tt" ? `den TikTok-Rahmen „${x.nm}“${ep}`
    : x.t==="stamp" ? `den Mal-Stempel „${x.h.replace(/^Stempel: /,"")}“${ep}`
    : x.t==="quiz" ? (e!=null && e>=15 ? `die Quizfrage richtig beantwortet und ${e} Erfahrungspunkte` : `beim Mini-Quiz mitgemacht${ep}`)
    : x.t==="tip" ? `einen Live-Tipp${ep}`
    : x.t==="wall" ? "einen winterlichen Handy-Hintergrund" : x.t==="snow" ? "Schneefall für meine App ❄️" : x.t==="wish" ? "einen Wunschzettel für meine Live-Ziele"
    : x.t==="logo" ? "eine LIVEdream-Logo-Animation für meine Lives" : x.t==="ovl" ? "ein Schneefall-Overlay für meine Lives" : x.t==="bubble" ? "eine festliche Chatblase für die Lounge" : x.t==="plan" ? (x.nm ? `das Design „${x.nm}“ für meinen Live-Plan` : "ein Weihnachts-Design für meinen Live-Plan")
    : x.t==="profil" ? "mein Profil als Bild" : (e>0?`${e} Erfahrungspunkte`:"eine Überraschung");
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
    else if (x.t==="tip" || x.t==="quiz"){ g.font='260px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(x.t==="tip"?"💡":"🧠", N/2, by+box/2+90); }
    else if (EMO[x.t]){ g.font='260px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(EMO[x.t], N/2, by+box/2+90); }
    else { const e=earned(d); g.fillStyle="#FFB017"; g.font='800 170px "Unbounded", Arial, sans-serif'; g.fillText(e>0?`+${e}`:"★", N/2, by+box/2+40); if (e>0){ g.font='700 60px "Unbounded", Arial, sans-serif'; g.fillText("EP", N/2, by+box/2+130); } }
  } catch(e){ console.warn(e); }
  const sub = x.t==="frame" ? `Profilrahmen „${FRAME_NM(x.k)}“` : x.t==="tt" ? `TikTok-Rahmen „${x.nm}“` : x.t==="stamp" ? x.h.replace(/^Stempel: /,"Mal-Stempel: ") : x.t==="quiz" ? "Mini-Quiz" : x.t==="tip" ? "Live-Tipp" : EMO[x.t] ? x.h.replace(/^Dein(e)? /,"") : (SUN[d]||"Erfahrungspunkte");
  g.fillStyle="#fff3d6"; g.font='600 50px "Poppins", Arial, sans-serif'; g.fillText(sub, N/2, 860);
  const e=earned(d); if (e>0 && x.t!=="ep"){ g.fillStyle="#FFB017"; g.font='700 46px "Unbounded", Arial, sans-serif'; g.fillText(`+${e} EP`, N/2, 940); }
  return await new Promise(r=>c.toBlob(r,"image/jpeg",.86));
}
window.adventShareImage = shareImage;
async function shareBlob(d){
  if (D[d].t!=="profil") return shareImage(d);
  const c=await profCanvas(); return await new Promise(r=>c.toBlob(r,"image/jpeg",.88));
}
async function shareWin(d){
  if (preview()) return toast("In der Vorschau wird nichts gespeichert.");
  if (storeGet(shareKey(d))) return toast("Schon auf der Erfolge-Wand geteilt.");
  if (todayN()!==d && !lateOk(d)) return toast("Teilen geht nur am Tag des Türchens.");
  const b=document.querySelector(`[data-advshare="${d}"]`); if (b) b.disabled=true;
  const who=S.me["em"+"ail"]; let path=null;
  try {
    toast("Wird geteilt …");
    const blob=await shareBlob(d); path=`${who}/${Date.now()}.jpg`;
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
  if (!leadAll() && d>n){ toast(`Geduld! Türchen ${d} öffnet am ${d}. Dezember.`); return; }
  if (!leadAll() && d<n && !isOpen(d) && !lateOk(d)){ toast(`Türchen ${d} ist leider verpasst. Jedes Türchen geht nur an seinem Tag auf.`); return; }
  if (!leadAll() && n>24 && !active()){ toast("Der Adventskalender ist vorbei."); return; }
  if (isOpen(d)){ const e=earned(d), pk=storeGet("ldb-adv-q-"+mine()+"-"+d); contentSheet(d, e, x.t==="quiz" ? (pk!=null?pk:(e!=null && e>=15?QUIZ_OK[d]:-1)) : null); return; }
  if (x.t==="quiz"){ if (preview()){ PV.add(d); L.render(true); } contentSheet(d, null, null); return; }  /* Vorschau: Quiz-Türchen geht beim Ansehen auf (Zofy 9.12.) */
  await claim(d, null);
}
async function claim(d, ans){
  const btn=document.querySelector(`[data-adv="${d}"]`); btn?.classList.add("opening");
  await new Promise(r=>setTimeout(r, btn?650:0));
  let pts=null;
  if (preview()){
    PV.add(d); const x=D[d];
    pts = x.t==="quiz" ? (ans===QUIZ_OK[d]?15:5) : (x.ep||0);
  } else {
    const r=await L.sb.rpc("open_advent",{ d, a:ans });
    if (r.error){ btn?.classList.remove("opening"); return /open_advent|function|schema/i.test(r.error.message||"") ? toast("Der Adventskalender startet mit dem nächsten Update.") : fail(r.error); }
    pts=r.data==null?-1:r.data;
    if (pts<0){ btn?.classList.remove("opening"); toast("Dieses Türchen ist heute nicht mehr zu öffnen."); return; }
    S.xp.push({ creator_email:mine(), kind:"advent", ref:dayKey(d), xp:pts, created_at:new Date().toISOString() });
    if (pts>0){ L.xpToast?.(pts); L.checkLevelUp?.(mine()); }
    /* Zofy 2.12.: Neuer Rahmen wird sofort getragen; das Türchen zeigt ihn schon, also kein zweites Rahmen-Fenster */
    const fk=D[d].t==="frame" && D[d].k;
    if (fk){ const s=await L.sb.rpc("set_frame",{ k:fk }); if (!s.error){ [S.me, S.real, L.member?.(mine())].forEach(m=>{ if (m && m["em"+"ail"]===mine()) m.frame=fk; }); }
      const sk="ldb-frseen-"+mine(), seen=storeGet(sk)||[]; if (!seen.includes(fk)) storeSet(sk, [...seen, fk]); }
  }
  if (ans!=null) storeSet("ldb-adv-q-"+mine()+"-"+d, ans);
  window.MF_clear?.();
  if (d===24 || D[d].t==="frame") L.confetti?.();
  if (D[d].t==="snow" && !isLeadReal() && !preview()) storeSet(snowKey(), null);
  L.render(true);
  contentSheet(d, pts, D[d].t==="quiz" ? ans : null);
}

/* ---------- Gemeinsame Hilfen für Downloads ---------- */
const loadImg = (src, cors) => new Promise((ok,no)=>{ const im=new Image(); if (cors) im.crossOrigin="anonymous"; im.onload=()=>ok(im); im.onerror=()=>no(new Error("Bild konnte nicht gelesen werden.")); im.src=src; });
async function saveFile(blob, name, msg){
  const f=new File([blob], name, { type:blob.type });
  if (navigator.canShare?.({ files:[f] }) && /iP(hone|ad|od)|Android/i.test(navigator.userAgent)){ try{ await navigator.share({ files:[f] }); return; }catch(e){ if (e?.name==="AbortError") return; } }
  const u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 4000);
  if (msg) toast(msg);
}
let logoDev=null;
const LOGO_DEV = () => logoDev || (L.member?.(S.me?.["em"+"ail"])||S.me||{}).stream_device || "handy";
async function dlStatic(d, hoch){
  const x=D[d];
  if (x.t==="logo"){ const dv=LOGO_DEV(), v=hoch==="vid", u=v?x.vid[dv]:x.src[dv];
    try { const r=await fetch(u); if (!r.ok) throw new Error("Datei nicht gefunden."); await saveFile(await r.blob(), `LIVEdream-Logo-${dv==="pc"?"PC":"Handy"}${v?"-Animation":""}.${u.split(".").pop()}`, "Gespeichert."); } catch(e){ fail(e); }
    return; }
  const vid = hoch==="vid" && x.vid;
  try { const r=await fetch(vid ? x.vid : hoch && x.src2 ? x.src2 : x.src); if (!r.ok) throw new Error("Datei nicht gefunden.");
    await saveFile(await r.blob(), vid ? "LIVEdream-Handy-Hintergrund-animiert.mp4" : x.t==="ovl" ? `LIVEdream-Schneefall-Overlay-Greenscreen-${hoch?"Hochformat-9x16":"Querformat-16x9"}.mp4` : "LIVEdream-Handy-Hintergrund.jpg", "Gespeichert."); }
  catch(e){ fail(e); }
}
const fontsReady = async () => { try { await Promise.all(['800 60px "Unbounded"','700 60px "Unbounded"','600 40px "Poppins"','400 40px "Poppins"'].map(f=>document.fonts?.load?.(f))); } catch {} };
const pubLabel = () => { const m=S.me||{}, h=L.cleanH?.(m.handle)||""; return { name:L.nickOf?.(m) || (h?"@"+h:"Creator"), h }; };
function festiveBg(g, W, H){
  const bg=g.createLinearGradient(0,0,W,H); bg.addColorStop(0,"#6a1424"); bg.addColorStop(.5,"#2a0a12"); bg.addColorStop(1,"#0f3323");
  g.fillStyle=bg; g.fillRect(0,0,W,H);
  const gl=g.createRadialGradient(W/2,H*.3,40,W/2,H*.3,W*.8); gl.addColorStop(0,"rgba(255,210,122,.22)"); gl.addColorStop(1,"rgba(255,210,122,0)"); g.fillStyle=gl; g.fillRect(0,0,W,H);
  snowDots(g, W, H, 90);
  g.strokeStyle="rgba(233,194,122,.75)"; g.lineWidth=6; g.strokeRect(30,30,W-60,H-60);
  g.strokeStyle="rgba(233,194,122,.35)"; g.lineWidth=2; g.strokeRect(48,48,W-96,H-96);
}
function snowDots(g, W, H, n){ let r=7; const rnd=()=>{ r=(r*9301+49297)%233280; return r/233280; };
  for (let i=0;i<n;i++){ g.fillStyle=`rgba(255,255,255,${(.15+rnd()*.45).toFixed(2)})`; g.beginPath(); g.arc(rnd()*W, rnd()*H, 1.5+rnd()*4, 0, 2*Math.PI); g.fill(); } }
async function drawLogo(g, cx, y, h){ try { const im=await loadImg("logos/LIVEdream-Logo.png"); const w=h*im.naturalWidth/im.naturalHeight; g.drawImage(im, cx-w/2, y, w, h); } catch {} }

/* ---------- Türchen 8: Schneefall in der App (bis Ende Januar, nur wer das Türchen geöffnet hat) ---------- */
/* Zofy 8.12.: Aus muss aus bleiben. Schlüssel hängt an der ECHTEN Person (S.real), nicht an der gerade gewählten Ansicht.
   Die Leitung hat nur ihren Test-Schalter, egal welche Ansicht sie gerade anschaut. */
const snowKey = () => "ldb-snow-off-"+(S.real?.["em"+"ail"]||"");
const isLeadReal = () => S.real?.role==="lead";
/* Leitung: kann den Schnee zum Testen für sich einschalten (Kalender-Vorschau unter Mehr) */
const leadTest = () => isLeadReal() && !!storeGet("ldb-snow-test");
const snowHas = () => !!S.me && today()<=SNOW_END && (isLeadReal() || (S.me.role==="creator" && isOpen(8)));
const snowOff = () => isLeadReal() ? !leadTest() : !!storeGet(snowKey());
const snowOn = () => snowHas() && !snowOff() && !matchMedia("(prefers-reduced-motion: reduce)").matches;
let SN=null;
function snowSync(){ const on=snowOn(); if (on && !SN) snowStart(); else if (!on && SN) snowStop(); }
function snowStart(){
  const c=document.createElement("canvas"); c.className="advsnow"; c.setAttribute("aria-hidden","true"); document.body.appendChild(c);
  const g=c.getContext("2d"), dpr=Math.min(2, window.devicePixelRatio||1);
  const fit=()=>{ c.width=innerWidth*dpr; c.height=innerHeight*dpr; };
  fit(); addEventListener("resize", fit);
  const F=Array.from({ length:Math.round(Math.min(70, innerWidth/9)) }, ()=>({ x:Math.random(), y:Math.random(), r:1+Math.random()*2.6, v:.25+Math.random()*.7, p:Math.random()*6.3, a:.35+Math.random()*.5 }));
  let last=performance.now();
  const tick=t=>{ SN.raf=requestAnimationFrame(tick); if (document.hidden) { last=t; return; } const dt=Math.min(50, t-last)/16.7; last=t;
    g.clearRect(0,0,c.width,c.height);
    for (const f of F){ f.y+=f.v*dt/innerHeight*1.6; f.p+=.02*dt; if (f.y>1.02){ f.y=-.02; f.x=Math.random(); }
      g.fillStyle=`rgba(255,255,255,${f.a})`; g.beginPath(); g.arc((f.x*innerWidth+Math.sin(f.p)*14)*dpr, f.y*innerHeight*dpr, f.r*dpr, 0, 2*Math.PI); g.fill(); } };
  SN={ c, fit, raf:requestAnimationFrame(tick) };
}
function snowStop(){ cancelAnimationFrame(SN.raf); removeEventListener("resize", SN.fit); SN.c.remove(); SN=null; }
function snowBtn(){ const off=snowOff(); return `<button class="btn${off?"":" ghost"}" data-advsnow="1">❄️ Schneefall ${off?"einschalten":"ausschalten"}</button>`; }
/* Für das Profil (app.js): Schalter, solange der Schnee freigeschaltet ist */
window.adventSnowBtn = () => isLeadReal() && today()<=SNOW_END ? `<button class="btn ghost small" data-advsnowtest="1">❄️ Schnee ${leadTest()?"aus":"an"} (Test)</button>`
  : snowHas() ? `<button class="btn ghost small" data-advsnow="1">❄️ Schnee ${snowOff()?"an":"aus"}</button>` : "";
window.adventSnowSync = snowSync;
/* Beim App-Start kommen die Daten erst nach dem ersten Zeichnen: regelmäßig abgleichen, damit der Schnee zum gespeicherten Schalter passt */
setInterval(()=>{ try { snowSync(); } catch(e){} }, 2000);

/* ---------- Türchen 10: Wunschzettel in der Lounge (alle sehen ihn, bis Silvester) ---------- */
const WL = { list:null, loading:false, noUpd:false };
const wishHas = () => !!S.me && S.me.role==="creator" && isOpen(10) && today()<=XMAS_END;
async function loadWishes(){
  if (WL.loading) return; WL.loading=true;
  const r=await L.sb.from("advent_wishes").select("*"); WL.loading=false;
  if (r.error){ WL.noUpd=true; WL.list=[]; } else WL.list=(r.data||[]).sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at)));
  if (S.tab==="lounge") L.render(true);
}
const wishName = w => w["em"+"ail"]===S.real?.["em"+"ail"] ? "Du" : esc(w.name || (w.handle?"@"+w.handle:"Jemand"));
window.adventWishes = () => {
  if (today()>XMAS_END || WL.noUpd) return "";
  if (!WL.list){ setTimeout(loadWishes); return ""; }
  const mineE=S.real?.["em"+"ail"], my=WL.list.find(w=>w["em"+"ail"]===mineE), others=WL.list.filter(w=>w!==my);
  if (!others.length && !my && !wishHas()) return "";
  const card = w => wishPaper(`<span class="advwt">Wunschzettel</span><span class="advwv">von ${w===my?"mir":wishName(w)}${w.handle&&w!==my?` · @${esc(w.handle)}`:""}</span>
    <ul>${String(w.goals).split("\n").filter(Boolean).map(z=>`<li>${esc(z)}</li>`).join("")}</ul>${w===my?`<button class="lnk" data-advwish="1">Bearbeiten</button>`:""}`, w===my?"me":"");
  return `<div class="advwishes"><div class="sec"><span>🎄 Wunschzettel: Live-Ziele</span><small>bis Silvester</small></div>
    <div class="advwrow">${!my&&wishHas()?wishPaper(`<span class="advwt">Wunschzettel</span><span class="advwv">Schreib deine Live-Ziele auf ✍️</span>`, "add", 'data-advwish="1"', "button"):""}${[my, ...others].filter(Boolean).map(card).join("")}</div></div>`;
};
/* Ein Zettel: Schleife oben, Papier mit Linien und gezacktem Rand */
const wishPaper = (inner, cls="", attr="", tag="div") => `<${tag} class="advwish ${cls}" ${attr}><span class="advwbow">${BOW}</span><div class="advwp">${inner}</div></${tag}>`;
function wishSheet(){
  const my=(WL.list||[]).find(w=>w["em"+"ail"]===S.real?.["em"+"ail"]), v=String(my?.goals||"").split("\n");
  sheet(`<div class="stack advsheet"><span class="eyebrow">Wunschzettel · Lounge</span><h2>Deine <em>Live-Ziele</em></h2>
    <p class="soft">Was wünschst du dir für deine Lives? Schreib bis zu drei Ziele auf deinen Zettel. Alle in der Lounge sehen ihn und können dich anfeuern.</p>
    ${wishPaper(`<span class="advwt">Wunschzettel</span><span class="advwv">Meine Live-Ziele:</span><ul>${[0,1,2].map(i=>`<li><input data-advwi="${i}" maxlength="120" aria-label="Ziel ${i+1}" placeholder="${["z. B. 1.000 Follower","z. B. jede Woche 3 Lives","noch ein Wunsch …"][i]}" value="${esc(v[i]||"")}"></li>`).join("")}</ul>`, "edit")}
    <button class="btn" data-advwishsave="1">Aufhängen</button>${my?`<button class="btn ghost" data-advwishdel="1">Wunschzettel abnehmen</button>`:""}</div>`, true);
}
async function wishSave(del){
  const g=del ? "" : [...document.querySelectorAll("[data-advwi]")].map(i=>i.value.trim()).filter(Boolean).join("\n");
  if (!del && !g) return toast("Schreib mindestens ein Ziel auf.");
  if (!del && window.loungeIsBad?.(g)) return toast("Da steht ein Wort drin, das in der Lounge nicht erlaubt ist.");
  const mineE=S.real?.["em"+"ail"];
  if (preview()){
    WL.list=(WL.list||[]).filter(w=>w["em"+"ail"]!==mineE);
    if (!del) WL.list.unshift({ ["em"+"ail"]:mineE, name:L.nickOf?.(S.real)||"", handle:L.cleanH?.(S.real?.handle)||null, goals:g, updated_at:new Date().toISOString() });
    closeSheet(); L.render(true); return toast("Vorschau: nichts gespeichert.");
  }
  const r=await L.sb.rpc("set_wish",{ g }); if (r.error) return /gesperrtes Wort/.test(r.error.message)?toast("Da steht ein Wort drin, das in der Lounge nicht erlaubt ist."):fail(r.error);
  closeSheet(); WL.list=null; toast(del?"Wunschzettel abgenommen.":"Dein Wunschzettel hängt in der Lounge! 🎄"); await loadWishes();
}

/* ---------- Türchen 3: festliche Chatblase (die Datenbank markiert die Nachricht, alle sehen sie) ---------- */
window.adventBubble = () => isOpen(3) && today()<=XMAS_END;

/* ---------- Türchen 18: Feiertags-Live-Plan (Mo–So) als Story-Bild ---------- */
const DAYS = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
const planKey = () => "ldb-advplan-"+(S.me?.["em"+"ail"]||"");
async function planMake(){
  const v=[...document.querySelectorAll("[data-advplan]")].map(i=>i.value.trim()); storeSet(planKey(), v);
  if (!v.some(Boolean)) return toast("Trag mindestens einen Tag ein.");
  await fontsReady();
  const W=1080, H=1920, c=document.createElement("canvas"); c.width=W; c.height=H; const g=c.getContext("2d");
  festiveBg(g, W, H); g.textAlign="center";
  g.fillStyle="#f3d48e"; g.font='700 40px "Unbounded", Arial, sans-serif'; g.fillText("MEIN FEIERTAGS-", W/2, 220);
  g.fillStyle="#fff3d6"; g.font='800 112px "Unbounded", Arial, sans-serif'; g.fillText("Live-Plan", W/2, 350);
  const { name, h }=pubLabel(); g.fillStyle="#f3d48e"; g.font='600 46px "Poppins", Arial, sans-serif'; g.fillText(h?"@"+h:name, W/2, 430);
  const top=500, rh=150;
  DAYS.forEach((dn,i)=>{ const y=top+i*rh, has=!!v[i];
    g.fillStyle=has?"rgba(255,243,214,.95)":"rgba(255,243,214,.14)"; rr(g, 110, y, W-220, rh-28, 34); g.fill();
    g.textAlign="left"; g.fillStyle=has?"#6a1424":"rgba(255,243,214,.7)"; g.font='700 44px "Unbounded", Arial, sans-serif'; g.fillText(dn, 160, y+86);
    g.textAlign="right"; g.fillStyle=has?"#0f3323":"rgba(255,243,214,.55)"; g.font=`${has?600:400} 46px "Poppins", Arial, sans-serif`; g.fillText(has?fitText(g, v[i], 430):"–", W-160, y+88); });
  g.textAlign="center"; g.fillStyle="#fff3d6"; g.font='600 42px "Poppins", Arial, sans-serif'; g.fillText("Schaut vorbei! 🎄", W/2, top+7*rh+70);
  await drawLogo(g, W/2, H-250, 140);
  const blob=await new Promise(r=>c.toBlob(r,"image/png"));
  await saveFile(blob, "Feiertags-Live-Plan.png", "Dein Live-Plan ist gespeichert.");
}
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function fitText(g, t, w){ t=String(t); if (g.measureText(t).width<=w) return t; while (t.length>1 && g.measureText(t+"…").width>w) t=t.slice(0,-1); return t+"…"; }

/* ---------- Türchen 23: Profil als Bild (aktueller Stand, mit Logo) ---------- */
const symSrc = (id, col) => { const sy=document.getElementById(id); if (!sy) return null;
  return "data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sy.getAttribute("viewBox")||"0 0 24 24"}" width="96" height="96" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${sy.innerHTML}</svg>`); };
function hexPath(g, cx, cy, r){ g.beginPath(); for (let k=0;k<6;k++){ const a=Math.PI/6+k*Math.PI/3; g[k?"lineTo":"moveTo"](cx+r*Math.cos(a), cy+r*Math.sin(a)); } g.closePath(); }
/* Zofy 9.12.: große Rahmen (z. B. Silvester) dürfen Logo und Namen nicht verdecken, Fußzeile lesbar, Platz besser nutzen.
   Layout "a" Kompakt (Logo oben), "b" Logo unten, "c" Infokarte. Inhalt wird senkrecht mittig gesetzt.
   Zofy 9.12.: Layout "a" gewählt, Name, Stufe und Abzeichen dabei zusammen auf einer gläsernen Karte (wie bei "c"). */
const PROF_LAYOUT = () => window.__PROF_LAYOUT || "a";
async function profCanvas(noAva){
  await fontsReady();
  const W=1080, H=1920, c=document.createElement("canvas"); c.width=W; c.height=H; const g=c.getContext("2d"), LY=PROF_LAYOUT();
  const me=S.me||{}, em=me["em"+"ail"], xp=L.xpOf?.(em)||0, lv=L.levelOf?.(xp)||{ n:1, name:"", pct:0 }, [ca,cb]=L.lvColors?.(lv.i)||["#e6a8f7","#9b2fc9"];
  const bg=g.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#1c0820"); bg.addColorStop(.55,"#2a0c30"); bg.addColorStop(1,"#0d0812"); g.fillStyle=bg; g.fillRect(0,0,W,H);
  [[W*.2,H*.22,"rgba(194,79,224,.30)"],[W*.85,H*.62,"rgba(214,64,159,.22)"]].forEach(([x,y,col])=>{ const r=g.createRadialGradient(x,y,10,x,y,W*.7); r.addColorStop(0,col); r.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=r; g.fillRect(0,0,W,H); });
  snowDots(g, W, H, 70);
  g.strokeStyle="rgba(233,194,122,.6)"; g.lineWidth=5; g.strokeRect(30,30,W-60,H-60);
  const fk=L.frameOf?.(em), F=fk&&window.FRAMES?.[fk];
  const bs=(L.allBadges?.(em)||[]).filter(b=>b.on).slice(0,8), { name, h }=pubLabel(), hasH=h && name!=="@"+h;
  /* Höhen der Blöcke: Rahmen (Dateirahmen ragen weit nach oben und zur Seite), Text, Abzeichen, Fußzeile */
  const logoH = LY==="a" ? 120 : 0, gap=34, oy=F?.oy||0;
  const rows = Math.ceil(bs.length/4), innerH = 386 + (hasH?58:0) + (bs.length ? rows*165+30 : 70);  /* Name, @, Stufe, EP, Balken, "noch … EP", Abzeichen */
  const footH = LY==="a" ? 50 : 180;
  const cardPad = LY==="b" ? 0 : 44, blockH = innerH + cardPad*2;
  /* Rahmen so groß wie möglich, aber alles passt aufs Bild (oben/unten je 90 px Luft) */
  const fixed = (logoH?logoH+gap:0) + gap + blockH + gap + footH, ratio = F?.file ? 400/260 : 1.07;
  const fd = Math.round(Math.min(F?.file ? 560 : 600, (H-180-fixed)/ratio)), sc=fd/260;
  const fTop = F?.file ? -fd/2+(-120+oy)*sc : -fd/2-20, fBot = F?.file ? -fd/2+(280+oy)*sc : fd/2+20;
  const total = fixed + (fBot-fTop);
  let y = Math.max(70, (H-total)/2);
  if (logoH){ await drawLogo(g, W/2, y, logoH); y+=logoH+gap; }
  const cx=W/2, cy=y-fTop, R=fd*.53, ar=fk?fd*.3:R-40; y=cy+fBot+gap;
  /* Profilbild mit Fortschrittsring und Rahmen */
  g.lineWidth=18; g.strokeStyle="rgba(255,255,255,.1)"; g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI); g.stroke();
  const lg=g.createLinearGradient(cx-R,cy-R,cx+R,cy+R); lg.addColorStop(0,ca); lg.addColorStop(1,cb);
  if (lv.pct>0){ g.strokeStyle=lg; g.lineCap="round"; g.shadowColor=ca; g.shadowBlur=24; g.beginPath(); g.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+2*Math.PI*lv.pct/100); g.stroke(); g.shadowBlur=0; }
  g.save(); g.beginPath(); g.arc(cx,cy,ar,0,2*Math.PI); g.clip();
  const ag=g.createLinearGradient(cx-ar,cy-ar,cx+ar,cy+ar); ag.addColorStop(0,"#9b2fc9"); ag.addColorStop(1,"#d6409f"); g.fillStyle=ag; g.fillRect(cx-ar,cy-ar,2*ar,2*ar);
  const src=!noAva && (String(L.avaInner?.(me)||"").match(/src="([^"]+)"/)||[])[1];
  let drawn=false;
  if (src){ try { const im=await loadImg(src.replace(/&amp;/g,"&"), true), s=Math.min(im.naturalWidth,im.naturalHeight); g.drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,cx-ar,cy-ar,2*ar,2*ar); drawn=true; } catch {} }
  if (!drawn){ g.fillStyle="#fff"; g.textAlign="center"; g.font=`800 ${Math.round(ar*.8)}px "Unbounded", Arial, sans-serif`; g.fillText(String(name).replace(/^@/,"").charAt(0).toUpperCase(), cx, cy+ar*.28); }
  g.restore();
  if (F){ try {
    if (F.file){ const im=await loadImg(`frames/${fk}.webp`); g.drawImage(im, cx-fd/2+(-100+30)*sc, cy-fd/2+(-150+oy+30)*sc, 400*sc, 400*sc); }
    else { const su=URL.createObjectURL(new Blob([window.frameSvg(fk, fd, true)],{ type:"image/svg+xml" })); try { g.drawImage(await loadImg(su), cx-fd/2, cy-fd/2, fd, fd); } finally { URL.revokeObjectURL(su); } }
  } catch(e){ console.warn(e); } }
  /* Stufenzahl */
  const sx=cx+R*.72, sy=cy+R*.72; g.fillStyle=lg; g.beginPath(); g.arc(sx, sy, 50, 0, 2*Math.PI); g.fill(); g.lineWidth=5; g.strokeStyle="#1c0820"; g.stroke();
  g.fillStyle="#1c0820"; g.textAlign="center"; g.font='800 50px "Unbounded", Arial, sans-serif'; g.fillText(String(lv.n), sx, sy+18);
  /* Karte für Name, Stufe und Abzeichen: gläsern (Hintergrund verschwommen, heller Schimmer oben, feiner Rand) */
  const cardTop=y;
  if (cardPad){ g.save(); rr(g,90,y,W-180,blockH,40); g.clip(); g.filter="blur(22px)"; g.drawImage(c,0,0); g.filter="none";
    const gl=g.createLinearGradient(0,y,0,y+blockH); gl.addColorStop(0,"rgba(255,255,255,.13)"); gl.addColorStop(.35,"rgba(255,255,255,.06)"); gl.addColorStop(1,"rgba(255,255,255,.03)"); g.fillStyle=gl; g.fillRect(90,y,W-180,blockH); g.restore();
    rr(g,90,y,W-180,blockH,40); g.strokeStyle="rgba(255,255,255,.28)"; g.lineWidth=2; g.stroke();
    g.strokeStyle="rgba(255,255,255,.5)"; g.lineWidth=2; g.beginPath(); g.moveTo(150,y+1); g.lineTo(W-150,y+1); g.stroke(); y+=cardPad; }
  /* Name, Stufe, EP */
  y+=60; g.fillStyle="#fff"; g.font='800 68px "Unbounded", Arial, sans-serif'; g.fillText(fitText(g, name, W-240), W/2, y);
  if (hasH){ y+=58; g.fillStyle="rgba(255,255,255,.7)"; g.font='500 40px "Poppins", Arial, sans-serif'; g.fillText("@"+h, W/2, y); }
  y+=90; g.fillStyle="#FFB017"; g.font='700 50px "Unbounded", Arial, sans-serif'; g.fillText(`Stufe ${lv.n} · ${lv.name}`, W/2, y);
  y+=66; g.fillStyle="#fff"; g.font='600 44px "Poppins", Arial, sans-serif'; g.fillText(`${Number(xp).toLocaleString("de-DE")} Erfahrungspunkte`, W/2, y);
  y+=32; const bw=720, bx=(W-bw)/2; g.fillStyle="rgba(255,255,255,.12)"; rr(g,bx,y,bw,22,11); g.fill();
  if (lv.pct>0){ g.fillStyle=lg; rr(g,bx,y,Math.max(22,bw*lv.pct/100),22,11); g.fill(); }
  y+=68; if (lv.next){ g.fillStyle="rgba(255,255,255,.65)"; g.font='400 32px "Poppins", Arial, sans-serif'; g.fillText(`noch ${Number(lv.next-xp).toLocaleString("de-DE")} EP bis ${lv.nextName}`, W/2, y); }
  /* Abzeichen */
  y+=70; g.fillStyle="#f3d48e"; g.font='700 36px "Unbounded", Arial, sans-serif'; g.fillText(bs.length?`ABZEICHEN · ${bs.length}`:"ABZEICHEN", W/2, y);
  if (!bs.length){ g.fillStyle="rgba(255,255,255,.6)"; g.font='400 34px "Poppins", Arial, sans-serif'; g.fillText("Die ersten kommen bestimmt bald!", W/2, y+65); y+=70; }
  for (let i=0;i<bs.length;i++){ const row=Math.floor(i/4), inRow=Math.min(4, bs.length-row*4), col=i%4, step=220, x0=W/2-(inRow-1)*step/2, x=x0+col*step, by=y+90+row*165;
    hexPath(g,x,by,58); g.fillStyle="rgba(155,47,201,.35)"; g.fill(); g.lineWidth=4; g.strokeStyle=bs[i].p?"#ffd76a":"#e6a8f7"; g.stroke();
    const s=symSrc(bs[i].ic, bs[i].p?"#ffd76a":"#f1d6fb"); if (s){ try { g.drawImage(await loadImg(s), x-32, by-32, 64, 64); } catch {} }
    g.fillStyle="#fff"; g.font='500 24px "Poppins", Arial, sans-serif'; g.fillText(fitText(g, bs[i].t, 200), x, by+92); }
  y = cardTop + blockH;
  /* Fußzeile direkt unter dem Inhalt */
  y+=gap+20; const stand=`Stand ${new Date().toLocaleDateString("de-DE")}`;
  if (LY==="a"){ g.fillStyle="rgba(243,212,142,.9)"; g.font='600 32px "Poppins", Arial, sans-serif'; g.fillText(`LIVEdream Agency · ${stand}`, W/2, y+10); }
  else { await drawLogo(g, W/2, y-20, 110); g.fillStyle="rgba(243,212,142,.9)"; g.font='600 30px "Poppins", Arial, sans-serif'; g.fillText(stand, W/2, y+130); }
  try { c.toDataURL(); } catch { return profCanvas(true); }  /* Profilbild ohne Freigabe: lieber ohne Foto als kaputt */
  return c;
}
let profBlob=null;
async function profPreview(){
  const box=$("#advprof"); if (!box) return;
  try { const c=await profCanvas(); profBlob=await new Promise(r=>c.toBlob(r,"image/png")); const u=URL.createObjectURL(profBlob); box.innerHTML=`<img src="${u}" alt="Dein Profil als Bild">`; }
  catch(e){ box.innerHTML=`<p class="err">Das Bild konnte nicht erstellt werden.</p>`; console.warn(e); }
}
async function profSave(){
  if (!profBlob){ const c=await profCanvas(); profBlob=await new Promise(r=>c.toBlob(r,"image/png")); }
  await saveFile(profBlob, "Mein-LIVEdream-Profil.png", "Bild gespeichert. Viel Spaß beim Posten!");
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
  const t=e.target.closest("[data-adv],[data-advans],[data-advwear],[data-tab-adv],[data-advtt],[data-advnudge],[data-advclose],[data-advshare],[data-advcopy],[data-advwa],[data-advdl],[data-advlogo],[data-advsnowtest],[data-advsnow],[data-advwish],[data-advwishsave],[data-advwishdel],[data-advplanmk],[data-advprofdl],[data-advwpx],[data-advwpnew]"); if (!t) return;
  if (t.dataset.advlogo){ logoDev=t.dataset.advlogo; const x=D[14], v=$("#advlogov"); document.querySelectorAll("[data-advlogo]").forEach(b=>b.setAttribute("aria-pressed", b.dataset.advlogo===logoDev)); if (v){ v.className="advlogo "+logoDev; v.poster=x.src[logoDev]; v.src=x.vid[logoDev]; v.play?.().catch(()=>{}); } return; }
  if (t.dataset.advdl){ dlStatic(+t.dataset.advdl, t.dataset.advv==="vid" ? "vid" : t.dataset.advv==="hoch"); return; }
  if (t.dataset.advsnowtest){ storeSet("ldb-snow-test", leadTest()?null:1); snowSync(); if (t.closest("#sheet")) t.outerHTML=window.adventSnowBtn(); else L.render(true); toast(leadTest()?"Es schneit! ❄️ (nur bei dir)":"Schneefall aus."); return; }
  if (t.dataset.advsnow){ if (isLeadReal()) storeSet("ldb-snow-test", leadTest()?null:1); else storeGet(snowKey()) ? storeSet(snowKey(), null) : storeSet(snowKey(), 1); snowSync(); const off=snowOff();
    if (t.closest(".advsheet")) t.outerHTML=snowBtn(); else L.render(true); toast(off?"Schneefall aus.":"Es schneit! ❄️"); return; }
  if (t.dataset.advwishsave){ wishSave(false); return; }
  if (t.dataset.advwishdel){ wishSave(true); return; }
  if (t.dataset.advwish){ if (!WL.list) loadWishes(); if (!t.closest(".advwishes")){ closeSheet(); S.tab="lounge"; L.render(); } setTimeout(wishSheet, t.closest(".advwishes")?0:400); return; }
  if (t.dataset.advplanmk){ planMake(); return; }
  if (t.dataset.advwpx){ if (preview()) return toast("In der Vorschau wird nichts gespeichert."); t.disabled=true; window.krXmas?.apply(t.dataset.advwpx).then(ok=>{ if (ok){ closeSheet(); toast(t.dataset.advwpx==="w" ? "Dein Live-Plan hat jetzt den Look „Winternacht“. ❄️" : "Dein Live-Plan hat jetzt den Weihnachts-Look. 🎄"); } else t.disabled=false; }); return; }
  if (t.dataset.advwpnew){ closeSheet(); window.krXmas?.create(t.dataset.advwpnew); return; }
  if (t.dataset.advprofdl){ profSave(); return; }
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
