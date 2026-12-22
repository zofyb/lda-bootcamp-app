/* LIVEdream Academy – Lounge: gemeinsamer Chat (Text + gemalte Bilder, keine Fotos) und Traumwand (1 Kachel pro Woche).
   Datenbank: supabase/update-31-lounge.sql. Chat-Nachrichten verschwinden nach 7 Tagen.
   Wortfilter: feste Liste (auch in der Datenbank) + eigene Wörter der Leitung (settings 'chatfilter'). */
(() => {
const L = window.LDA_LIB;
const { S, $, esc, linkText, ic, sheet, closeSheet, toast, fail, storeGet, storeSet, berlinDay, member, fullLabel, nickOf, cleanH, followBtn, avaInner } = L;
const LG = window.LG = { msgs:[], heads:[], reps:[], muted:[], noUpd:false, full:false, wall:{}, wk:0, wallLoading:false, poll:null, rx:[], rxOpen:null, noRx:false };
const me = () => S.me?.email;
const lead = () => S.real?.role==="lead" && !S.viewAs;
const preview = () => !!(S.viewAs || S.me?.preview);
const seenKey = () => "ldb-chatseen-"+S.real?.email;

/* ---------- Wortfilter (gleiche Logik wie chat_bad in der Datenbank) ---------- */
const BAD = ["arschloch","arschgeige","hurensohn","hurenkind","hure","fotze","missgeburt","spast","spasti","mongo","behindert",
  "schlampe","nutte","schwuchtel","kanake","neger","nigger","nigga","wichser","wixxer","wixer","fickdich","fickt","ficken","ficker","fick",
  "bastard","drecksau","dreckssau","penner","vollidiot","idiot","krüppel","krueppel","transe","missgestalt","verreck","verrecke",
  "bringdichum","tötedich","toetedich","kys","killyourself","siegheil","heilhitler","fuck","bitch","cunt","whore","slut","retard","faggot"];
const TR = { "0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","8":"b","@":"a","$":"s","!":"i","|":"i","€":"e" };
const norm = t => String(t||"").toLowerCase().replace(/[013578@$!|€4]/g, c=>TR[c]).replace(/[^a-zäöüß]/g,"");
const extraWords = () => Array.isArray(S.settings?.chatfilter) ? S.settings.chatfilter : [];
const isBad = window.loungeIsBad = t => { const n=norm(t); if (!n) return false; return BAD.some(w=>n.includes(w)) || extraWords().map(norm).some(w=>w.length>=3 && n.includes(w)); };

/* ---------- Laden ---------- */
// leicht, bei jedem refresh(): nur Kopfdaten für Punkte auf der Startseite
window.loungeLoad = async () => {
  if (!L.sb || !S.real) return;
  const h=await L.sb.from("chat_msgs").select("id,email,created_at").order("created_at",{ ascending:false }).limit(300);
  LG.noUpd=!!h.error; LG.heads=h.data||[];
  if (LG.noUpd) return;
  const [rp,mu]=await Promise.all([ L.sb.from("chat_reports").select("*"), L.sb.from("chat_muted").select("*") ]);
  LG.reps=rp.data||[]; LG.muted=mu.data||[];
  /* Meldungen zu Nachrichten, die nicht mehr sichtbar sind (älter als 7 Tage, aber noch nicht aufgeräumt),
     zählen nicht mit. Sonst zeigt die Startseite „gemeldet“, im Chat steht aber nichts (Zofy 5.12.). */
  const ids=[...new Set(LG.reps.map(r=>r.msg_id))];
  if (ids.length){ const v=await L.sb.from("chat_msgs").select("id").in("id", ids);
    if (!v.error){ const ok=new Set((v.data||[]).map(x=>x.id)), gone=ids.filter(id=>!ok.has(id));
      if (gone.length){ LG.reps=LG.reps.filter(r=>ok.has(r.msg_id)); if (lead()) L.sb.from("chat_reports").delete().in("msg_id", gone).then(()=>{}); } } }
  setTimeout(()=>window.wallArchive?.(), 3000);
};
async function loadChat(){
  const r=await L.sb.from("chat_msgs").select("*").order("created_at",{ ascending:true }).limit(400);
  if (r.error){ LG.noUpd=true; return; }
  LG.msgs=r.data||[]; LG.full=true;
  await loadRx();
  { const ok=new Set(LG.msgs.map(m=>m.id)); if (LG.msgs.length<400) LG.reps=LG.reps.filter(x=>ok.has(x.msg_id)); }
  await loadPeople(LG.msgs);
}
/* ---------- Reaktionen (update-54): 6 feste Emojis, eine pro Person und Nachricht ---------- */
const RX = ["💜","😂","🔥","👏","😮","🙏"];
const rxOk = () => !preview() || !!window.__DEMO;   /* Demo: ausprobieren erlaubt, wird nicht gespeichert */
async function loadRx(){
  if (window.__DEMO){ LG.rx=window.__DEMO_DB?.chat_reactions||[]; return; }
  const r=await L.sb.from("chat_reactions").select("msg_id,email,emoji").limit(5000);
  LG.noRx=!!r.error; if (!r.error) LG.rx=r.data||[];
}
const rxSig = () => LG.rx.map(x=>x.msg_id+x.email+x.emoji).sort().join("|");
function rxRow(m){
  const mine=LG.rx.find(x=>x.msg_id===m.id && x.email===(window.__DEMO?S.me?.email:S.real?.email))?.emoji;
  const cnt={}; LG.rx.forEach(x=>{ if (x.msg_id===m.id) cnt[x.emoji]=(cnt[x.emoji]||0)+1; });
  const have=RX.filter(e=>cnt[e]);
  const pills=have.length?`<div class="cmrx">${have.map(e=>`<button class="cmrxp${mine===e?" on":""}" data-cmrx="${esc(m.id)}" data-e="${e}" aria-label="${e} ${cnt[e]}, ${mine===e?"deine Reaktion entfernen":"auch so reagieren"}">${e}<b>${cnt[e]}</b></button>`).join("")}</div>`:"";
  const bar=LG.rxOpen===m.id?`<div class="cmrxbar" role="group" aria-label="Reagieren">${RX.map(e=>`<button class="${mine===e?"on":""}" data-cmrx="${esc(m.id)}" data-e="${e}" aria-label="Mit ${e} reagieren">${e}</button>`).join("")}</div>`:"";
  return bar+pills;
}
async function react(id, e){
  if (!rxOk()) return toast("In der Vorschau wird nichts gespeichert.");
  if (LG.muted.some(x=>x.email===S.real?.email) && !lead()) return toast("Du bist gerade für den Chat gesperrt.");
  const me=window.__DEMO?S.me.email:S.real.email, old=LG.rx.find(x=>x.msg_id===id && x.email===me);
  const before=LG.rx.slice();
  LG.rx=LG.rx.filter(x=>!(x.msg_id===id && x.email===me));
  if (!old || old.emoji!==e) LG.rx.push({ msg_id:id, email:me, emoji:e });
  LG.rxOpen=null; paintChat();
  if (window.__DEMO){ window.__DEMO_DB.chat_reactions=LG.rx; return; }
  const r=old && old.emoji===e
    ? await L.sb.from("chat_reactions").delete().eq("msg_id", id).eq("email", me)
    : await L.sb.from("chat_reactions").upsert({ msg_id:id, email:me, emoji:e }, { onConflict:"msg_id,email" });
  if (r.error){ LG.rx=before; paintChat(); return toast(/Pause|gesperrt/.test(r.error.message)?r.error.message:"Reaktion ging nicht: "+r.error.message); }
}
/* Profilbild + Rahmen der Schreibenden: wer noch nicht bekannt ist, wird per peer_people nachgeladen */
async function loadPeople(ms){
  const miss=[...new Set(ms.map(m=>m.email))].filter(e=>e && e!==S.real?.email && !member(e));
  if (!miss.length) return;
  const pp=await L.sb.rpc("peer_people",{ emails:miss }); if (!pp.error) L.addPeers(pp.data);
}
const personOf = m => m.email===S.real?.email ? S.real : (member(m.email) || { email:m.email, handle:m.handle, name:m.name });
/* Rahmen im Chat: Standbild für alle (sonst ruckelt es und Handys schaffen nur wenige Videos gleichzeitig).
   Nur die neueste Nachricht zeigt ihren Rahmen einmal animiert. Tippen aufs Bild zeigt Person + Rahmen groß. */
function chatAva(m, newest){
  const p=personOf(m);
  if (newest && L.frameOf(m.email)){ const fk=L.frameOf(m.email);
    return `<button class="cmava" data-cmava="${esc(m.email)}" aria-label="Profil von ${who(m)} ansehen"><span class="rkava fr${window.FRAMES[fk]?.file?" tall":""}" style="--s:30px;--f:50px"><span class="lava" style="font-size:11px">${avaInner(p)}</span><span class="lframe">${window.frameSvg(fk,50,false,false,true)}</span></span></button>`; }
  return `<button class="cmava" data-cmava="${esc(m.email)}" aria-label="Profil von ${who(m)} ansehen">${L.rankAva(p,0,30)}</button>`;
}
function personSheet(email){
  if (L.openProfile) return L.openProfile(email);   /* volles Profil (app.js, update-34) */
  const m=LG.msgs.slice().reverse().find(x=>x.email===email) || { email }, p=personOf(m), fk=L.frameOf(email), F=fk&&window.FRAMES[fk];
  const h=cleanH(p.handle||m.handle);
  sheet(`<div class="stack lgperson"><span class="frprev big${F?.file?" tall":""}"><span class="lava">${avaInner(p)}</span>${fk?window.frameSvg(fk,150):""}</span>
    <h2>${email===S.real?.email?"Du":who(m)}</h2>${h?`<a href="https://www.tiktok.com/@${encodeURIComponent(h)}" target="_blank" rel="noopener">@${esc(h)}</a>`:""}
    ${fk?`<p class="muted">Trägt den Rahmen <b>„${esc(F.name)}“</b></p>`:""}${email!==S.real?.email?followBtn(email):""}</div>`, true);
  L.frameVids();
}
async function loadWall(key){
  if (LG.wallLoading) return; LG.wallLoading=true;
  const r=await L.sb.from("wall_tiles").select("*").eq("week", key);
  LG.wallLoading=false;
  if (r.error){ LG.noUpd=true; LG.wall[key]=[]; } else LG.wall[key]=r.data||[];
  if (S.tab==="wand") window.LDA_APP.render(true);
  else if (S.tab==="lounge"){ const c=$("#wallcard"); if (c) c.outerHTML=wallCard(); }
}

/* ---------- Punkte für Startseite / Mehr ---------- */
window.chatDot = () => {
  if (LG.noUpd) return 0;
  if (lead()) { const open=new Set(LG.reps.map(r=>r.msg_id)); if (open.size) return open.size; }
  const seen=+(storeGet(seenKey())||0);
  return LG.heads.filter(m=>m.email!==S.real?.email && +new Date(m.created_at)>seen).length;
};
/* Nur echte Meldungen (für „gemeldete Chat-Nachrichten“ bei der Leitung). chatDot fällt ohne Meldungen auf
   ungelesene Nachrichten zurück, das darf dort nicht mitzählen (Zofy 8.12.: 13 neue Nachrichten standen als „gemeldet“ da). */
window.chatRepDot = () => LG.noUpd ? 0 : new Set((LG.reps||[]).map(r=>r.msg_id)).size;
window.chatReady = () => !LG.noUpd;
window.chatSaid = e => (LG.heads||[]).some(m=>m.email===e) || (LG.msgs||[]).some(m=>m.email===e);

/* ---------- Gemeinsamer Kopf ---------- */
const segs = act => `<div class="seg" role="group" aria-label="Lounge"><button data-tab="lounge" aria-pressed="${act==="lounge"}">💬 Chat</button><button data-tab="wand" aria-pressed="${act==="wand"}">🎨 Traumwand</button></div>`;
const soon = () => `<div class="stack"><span class="eyebrow">Hier trefft ihr euch</span><h1>Die <em>Lounge</em></h1>
  <p class="muted">Kommt mit dem nächsten Update.${S.real?.role==="lead"?" Dafür muss noch update-31-lounge.sql in Supabase ausgeführt werden.":""}</p></div>`;
const tm = d => new Date(d).toLocaleTimeString("de-DE",{ hour:"2-digit", minute:"2-digit" });
const dayLbl = d => { const x=berlinDay(d), t=berlinDay(new Date()), y=berlinDay(new Date(Date.now()-864e5));
  return x===t?"Heute":x===y?"Gestern":new Date(d).toLocaleDateString("de-DE",{ weekday:"long", day:"numeric", month:"numeric" }); };
const who = m => esc(m.name || (m.handle?"@"+m.handle:"Jemand"));

/* ---------- Chat ---------- */
window.loungeView = () => {
  if (LG.noUpd) return soon();
  if (!LG.full){ loadChat().then(()=>{ if (S.tab==="lounge") window.LDA_APP.render(true); }); }
  const muted=LG.muted.some(x=>x.email===S.real?.email) && !lead();
  return `<div class="stack"><span class="eyebrow">Hier trefft ihr euch</span><h1>Die <em>Lounge</em></h1></div>
  ${segs("lounge")}
  <details class="chrules" ${storeGet("ldb-chatrules-"+S.real?.email)?"":"open"}><summary>📌 Chat-Regeln: bitte lesen</summary>
    <ul><li><b>Respektvoll bleiben.</b> Keine Beleidigungen, kein Mobbing, keine Hetze. Solche Wörter werden gar nicht erst verschickt.</li>
    <li><b>Der Chat wird betreut.</b> Die Agenturleitung schaut regelmäßig rein und prüft jede gemeldete Nachricht.</li>
    <li><b>Melden statt streiten.</b> Stört dich etwas, tipp unter der Nachricht auf „Melden“.</li>
    <li><b>Wer sich nicht benimmt, wird gesperrt.</b> Dann kann man nur noch mitlesen.</li>
    <li><b>Nichts Privates posten:</b> keine Telefonnummern, Adressen oder Passwörter.</li>
    <li>Nur für alle in der LIVEdream Academy. Nachrichten verschwinden nach 7 Tagen.</li></ul>
    <button class="chip" id="ch-rules-ok">Verstanden 💜</button></details>
  ${lead()?leadBox():""}
  ${wallCard()}
  ${window.silvesterGoals?.()||""}
  ${window.adventWishes?.()||""}
  <div class="chat" id="chatlist">${LG.full?chatList():`<p class="muted">Lädt …</p>`}</div>
  ${muted?`<p class="err">Du bist gerade für den Chat gesperrt. Bei Fragen meld dich bei der Agenturleitung.</p>`
  :`<div class="chatbar"><button class="chdraw" id="ch-draw" aria-label="Bild malen" title="Bild malen">${ic("i-palette")}</button>
    <textarea id="ch-in" rows="1" maxlength="500" placeholder="Schreib was Nettes …" aria-label="Nachricht"></textarea>
    <button class="btn small" id="ch-send">Senden</button></div>`}`;
};
/* Traumwand-Knopf im Chat: zeigt, wie voll die Wand dieser Woche ist */
function wallCard(){
  const key=wkOf(0), tiles=LG.wall[key];
  if (!tiles && !LG.wallLoading) setTimeout(()=>loadWall(key));
  const mine=(tiles||[]).filter(t=>t.email===S.real?.email), n=nOf(tiles);
  const mini=tiles?`<span class="wcmini" style="grid-template-columns:repeat(${n},1fr)">${Array.from({length:n*n},(_,i)=>{ const t=tiles.find(x=>x.slot===i); return t?`<img src="${esc(t.img)}" alt="">`:`<i></i>`; }).join("")}</span>`:`<span class="wcmini"></span>`;
  return `<button class="wallcard" id="wallcard" data-tab="wand">${mini}<span><b>🎨 Traumwand der Woche</b><small>${tiles?`${tiles.length} von ${n*n} Kacheln bemalt. `:""}${mine.length?`Du hast Kachel ${mine.map(t=>t.slot+1).join(", ")} gemalt ✓${!PER()||mine.length<PER()?" Noch eine?":""}`:"Such dir eine Kachel aus und mal mit!"}</small></span>${ic("i-chev")}</button>`;
}
function leadBox(){
  const open=[...new Set(LG.reps.map(r=>r.msg_id))];
  return `<div class="panel lgmod"><div class="lgmodh"><b>${open.length?`⚠️ ${open.length} gemeldete ${open.length===1?"Nachricht":"Nachrichten"}`:"Keine Meldungen"}</b>
    <button class="chip" id="ch-filter">Wortfilter${extraWords().length?` (${extraWords().length})`:""}</button></div>
    ${open.length?`<small class="muted">Gemeldete Nachrichten sind im Chat rot markiert.</small> <button class="lnk" data-goto=".cm.rep">Zur ersten</button>`:""}
    ${LG.muted.length?`<small class="muted">Für den Chat gesperrt: ${LG.muted.map(x=>esc(fullLabel(member(x.email))||x.email)).join(", ")}</small>`:""}</div>`;
}
function chatList(){
  if (!LG.msgs.length) return `<p class="muted chempty">Noch ist es still hier. Schreib die erste Nachricht oder mal ein Bild! 🎨</p>`;
  let out="", lastDay="", last=null;
  const newestId=LG.msgs[LG.msgs.length-1]?.id;
  for (const m of LG.msgs){
    const d=dayLbl(m.created_at); if (d!==lastDay){ out+=`<div class="chday"><span>${esc(d)}</span></div>`; lastDay=d; last=null; }
    const mine=m.email===S.real?.email, cnt=LG.reps.filter(r=>r.msg_id===m.id).length, iRep=LG.reps.some(r=>r.msg_id===m.id && r.email===S.real?.email);
    const same=last && last.email===m.email && (+new Date(m.created_at)-+new Date(last.created_at))<5*6e4;
    const muted=LG.muted.some(x=>x.email===m.email);
    out+=`<div class="cm${mine?" me":""}${m.deco==="winter"?" deco-winter":""}${same?" cont":""}${lead()&&cnt?" rep":""}" id="cm-${esc(m.id)}">
      ${same?"":`<div class="cmh">${chatAva(m, m.id===newestId || (LG.msgs[LG.msgs.length-1]?.email===m.email && !LG.msgs.slice(LG.msgs.indexOf(m)+1).some(x=>x.email!==m.email)))}${mine?`<b>Du</b>`:`<b class="pflink" data-prof="${esc(m.email)}">${who(m)}</b>`}${!mine&&m.handle&&m.name!=="@"+m.handle?`<button class="pflink cmh-h" data-prof="${esc(m.email)}">@${esc(m.handle)}</button>`:""}${m.role&&m.role!=="creator"?`<span class="cmteam">Team</span>`:""}</div>`}
      <div class="cmb">${m.body?`<p>${linkText(m.body)}</p>`:""}${m.img?`<button class="cmimg" data-cmimg="${esc(m.id)}" aria-label="Bild groß ansehen"><img src="${esc(m.img)}" alt="Gemaltes Bild"></button>`:""}</div>
      ${LG.noRx?"":rxRow(m)}
      <div class="cma"><time>${tm(m.created_at)}</time>
        ${!LG.noRx&&rxOk()?`<button data-cmrxopen="${esc(m.id)}" aria-label="Reagieren">${LG.rxOpen===m.id?"Schließen":"Reagieren"}</button>`:""}
        ${!mine&&!preview()?(iRep?`<span>Gemeldet ✓</span>`:`<button data-cmrep="${esc(m.id)}">Melden</button>`):""}
        ${mine||lead()?`<button data-cmdel="${esc(m.id)}">Löschen</button>`:""}
        ${!mine?followBtn(m.email):""}
        ${lead()&&cnt?`<b class="cmcnt">${cnt}× gemeldet</b><button data-cmok="${esc(m.id)}">Ist okay</button>`:""}
        ${lead()&&!mine&&m.role==="creator"?`<button data-cmmute="${esc(m.email)}">${muted?"Entsperren":"Sperren"}</button>`:""}</div>
    </div>`;
    last=m;
  }
  return out;
}
function paintChat(stick){
  const el=$("#chatlist"); if (!el) return;
  const near=stick || el.scrollHeight-el.scrollTop-el.clientHeight<80;
  el.innerHTML=chatList(); if (near) el.scrollTop=el.scrollHeight; L.frameVids();
  storeSet(seenKey(), Date.now());
}
async function poll(){
  if (S.tab!=="lounge" || document.hidden || LG.noUpd || !LG.full || !S.real) return;
  const lastAt=LG.msgs.length?LG.msgs[LG.msgs.length-1].created_at:new Date(Date.now()-7*864e5).toISOString();
  const r=await L.sb.from("chat_msgs").select("*").gt("created_at", lastAt).order("created_at",{ ascending:true }).limit(100);
  /* Reaktionen nur jedes 4. Mal (≈ alle 32 s) neu holen: lädt jedes Mal alle Reaktionen (Datenverbrauch, 8.12.) */
  LG.rxTick=(LG.rxTick||0)+1; if (LG.rxTick%4===1) pollRx().catch(console.warn);
  if (r.error || !r.data?.length) return;
  const have=new Set(LG.msgs.map(m=>m.id)); const add=r.data.filter(m=>!have.has(m.id));
  if (add.length){ await loadPeople(add); LG.msgs.push(...add); add.forEach(m=>LG.heads.unshift({ id:m.id, email:m.email, created_at:m.created_at })); paintChat(); }
}
/* Reaktionen der anderen alle 8 s nachladen, nur neu zeichnen wenn sich etwas geändert hat */
async function pollRx(){
  if (S.tab!=="lounge" || document.hidden || LG.noUpd || LG.noRx || !LG.full || !S.real || window.__DEMO) return;
  const sig=rxSig(); await loadRx(); if (rxSig()!==sig) paintChat();
}
setInterval(()=>poll().catch(console.warn), 8000);

async function send(img){
  if (preview()) return toast("In der Vorschau wird nichts gespeichert.");
  const inp=$("#ch-in"), body=(inp?.value||"").trim();
  if (!body && !img) return;
  if (isBad(body)) return toast("Deine Nachricht enthält ein Wort, das im Chat nicht erlaubt ist.");
  const btn=$("#ch-send"); if (btn) btn.disabled=true;
  const r=await L.sb.from("chat_msgs").insert(img?{ body:body||null, img }:{ body });
  if (btn) btn.disabled=false;
  if (r.error){ return toast(/gesperrtes Wort/.test(r.error.message)?"Deine Nachricht enthält ein Wort, das im Chat nicht erlaubt ist.":/gesperrt|Pause|Höchstens/.test(r.error.message)?r.error.message:"Fehler: "+r.error.message); }
  if (inp) inp.value="";
  storeSet("ldb-sl-hallo-"+S.real.email, 1);   /* Startliste: „Im Lounge-Chat Hallo sagen“ erledigt */
  if (window.__DEMO){ const l=window.__DEMO_DB?.chat_msgs, x=l&&l[l.length-1]; if (x) Object.assign(x,{ email:S.real.email, name:nickOf(S.real)||S.real.name, handle:cleanH(S.real.handle)||null, role:S.real.role, deco:window.adventBubble?.()?"winter":null }); }
  await loadChat(); paintChat(true);
}

function reportSheet(id){
  sheet(`<div class="stack"><span class="eyebrow">Melden</span><h2>Nachricht melden?</h2>
    <p class="muted">Die Agenturleitung schaut sie sich an und löscht sie, wenn sie gegen unsere Regeln verstößt. Wer gemeldet hat, sieht niemand außer der Leitung.</p>
    <button class="btn" data-cmrepok="${esc(id)}">Ja, melden</button><button class="btn ghost" id="sheet-x2">Abbrechen</button></div>`, true);
}
function imgSheet(id){
  const m=LG.msgs.find(x=>x.id===id); if (!m?.img) return;
  sheet(`<div class="stack lgbig"><img src="${esc(m.img)}" alt="Gemaltes Bild"><p class="muted">Gemalt von ${m.email===S.real?.email?"<b>dir</b>":`<button class="pflink" data-prof="${esc(m.email)}"><b>${who(m)}</b>${m.handle?` (@${esc(m.handle)})`:""}</button>`}</p>${m.email!==S.real?.email?followBtn(m.email):""}</div>`, true);
}
function filterSheet(){
  sheet(`<div class="stack"><span class="eyebrow">Nur für die Leitung</span><h2>Wortfilter</h2>
    <p class="muted">Diese Wörter können im Chat nicht verschickt werden. Gängige Beleidigungen sind schon fest eingebaut (${BAD.length} Wörter). Hier kannst du eigene ergänzen, durch Komma getrennt. Auch Schreibweisen wie „H.u.r.3“ werden erkannt.</p>
    <label class="f" for="cf-words">Eigene Wörter<textarea id="cf-words" rows="4" placeholder="z. B. wort1, wort2">${esc(extraWords().join(", "))}</textarea></label>
    <button class="btn" id="cf-save">Speichern</button>
    <details><summary class="muted">Fest eingebaute Wörter ansehen</summary><p class="muted" style="font-size:12px">${esc(BAD.join(", "))}</p></details></div>`);
}

/* ---------- Malen (Chat-Bild und Traumwand) ---------- */
const COLS=["#ffffff","#e6c19c","#111111","#e6a8f7","#c24fe0","#9b2fc9","#d6409f","#ff5a5a","#ff9f40","#FFB017","#ffe066","#5fe3a8","#1f6b3f","#3fb8ff","#2d5bff","#8b5a2b"];
const P = { col:"#c24fe0", size:10, tool:"pen", stamp:"💜", brand:"stern-gold", bg:"#ffffff", undo:[], ctx:null, cv:null, onSave:null };
/* LIVEdream-Stempel: unsere Wolke und die Funkel-Sterne aus dem Logo */
const BRAND=[["wolke","Wolke"],["stern-gold","Stern gold"],["stern-weiss","Stern beige"],["stern-lila","Stern lila"],["funkeln","Funkeln"]];
const CLOUD=new Image(); CLOUD.src="logos/LIVEdream-Wolke.png";
function star(ctx, x, y, r, col){
  const c=r*.16, P4=[[0,-r],[r,0],[0,r],[-r,0]], C4=[[c,-c],[c,c],[-c,c],[-c,-c]];
  ctx.save(); ctx.translate(x,y); ctx.fillStyle=col; ctx.shadowColor=col; ctx.shadowBlur=r*.4;
  ctx.beginPath(); ctx.moveTo(0,-r); for (let i=0;i<4;i++){ const n=P4[(i+1)%4]; ctx.quadraticCurveTo(C4[i][0],C4[i][1],n[0],n[1]); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
/* Winter-Stempel aus dem Adventskalender (advent.js): Schneeflocke, Tannenzweig, Kerze, Stern mit Schweif. Gezeichnet, keine Emojis. */
const XMAS=[["x-flocke","Schneeflocke"],["x-tanne","Tannenzweig"],["x-kerze","Kerze"],["x-komet","Stern mit Schweif"]];
const myBrand = () => { const own=window.adventStamps?.()||[]; return [...BRAND, ...XMAS.filter(([k])=>own.includes(k))]; };
function xmasStamp(ctx, k, x, y, sz){
  ctx.save(); ctx.translate(x,y); ctx.lineCap="round"; ctx.lineJoin="round";
  if (k==="x-flocke"){
    const s=sz*.48; ctx.strokeStyle="#8cc8ff"; ctx.shadowColor="#5aa8f0"; ctx.shadowBlur=s*.3; ctx.lineWidth=Math.max(1.5,s*.12);
    for (let i=0;i<6;i++){ const a=i*Math.PI/3-Math.PI/2, c=Math.cos(a), si=Math.sin(a);
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(c*s,si*s); ctx.stroke();
      for (const t of [.45,.72]){ const bx=c*s*t, by=si*s*t, L=s*(t<.5?.3:.2);
        for (const q of [-1,1]){ const a2=a+q*.75; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+Math.cos(a2)*L, by+Math.sin(a2)*L); ctx.stroke(); } } }
    ctx.fillStyle="#FFB017"; ctx.beginPath(); ctx.arc(0,0,s*.1,0,7); ctx.fill();
  } else if (k==="x-tanne"){
    const s=sz*.55; ctx.rotate(-.5); ctx.strokeStyle="#6a4a2a"; ctx.lineWidth=Math.max(1.5,s*.07);
    ctx.beginPath(); ctx.moveTo(-s,0); ctx.lineTo(s,0); ctx.stroke();
    ctx.strokeStyle="#3f8a68"; ctx.lineWidth=Math.max(1.4,s*.07);
    for (let i=0;i<9;i++){ const t=-s*.9+i*s*.22, L=s*(.42-i*.025);
      for (const q of [-1,1]){ ctx.beginPath(); ctx.moveTo(t,0); ctx.lineTo(t+L*.55, q*L); ctx.stroke(); } }
    ctx.fillStyle="#FFB017"; ctx.shadowColor="#FFB017"; ctx.shadowBlur=s*.15; ctx.beginPath(); ctx.arc(-s*.15, s*.22, s*.09, 0, 7); ctx.fill();
  } else if (k==="x-kerze"){
    const s=sz*.5, w=s*.42, h=s*.95;
    const g=ctx.createLinearGradient(-w/2,0,w/2,0); g.addColorStop(0,"#c9a0d8"); g.addColorStop(.45,"#f6e6ff"); g.addColorStop(1,"#9a6ab0");
    ctx.fillStyle=g; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-w/2, -h*.25, w, h, w*.18); else ctx.rect(-w/2,-h*.25,w,h); ctx.fill();
    ctx.strokeStyle="#3a2010"; ctx.lineWidth=Math.max(1,s*.05); ctx.beginPath(); ctx.moveTo(0,-h*.25); ctx.lineTo(0,-h*.38); ctx.stroke();
    ctx.shadowColor="#FFB017"; ctx.shadowBlur=s*.6; ctx.fillStyle="#FFB017";
    ctx.beginPath(); ctx.moveTo(0,-h*.95); ctx.quadraticCurveTo(w*.42,-h*.5,0,-h*.36); ctx.quadraticCurveTo(-w*.42,-h*.5,0,-h*.95); ctx.fill();
    ctx.shadowBlur=0; ctx.fillStyle="#fff6d6"; ctx.beginPath(); ctx.ellipse(0,-h*.5,w*.1,h*.1,0,0,7); ctx.fill();
  } else if (k==="x-komet"){
    const s=sz*.5;
    const g=ctx.createLinearGradient(s*.3,-s*.3,-s,s); g.addColorStop(0,"rgba(255,231,163,.95)"); g.addColorStop(1,"rgba(255,231,163,0)");
    ctx.strokeStyle=g; ctx.lineWidth=Math.max(2,s*.16); ctx.beginPath(); ctx.moveTo(s*.3,-s*.3); ctx.quadraticCurveTo(-s*.1,s*.5,-s,s*.85); ctx.stroke();
    ctx.restore(); star(ctx, x+s*.3, y-s*.3, s*.55, "#FFB017"); return;
  }
  ctx.restore();
}
function brandStamp(ctx, k, x, y, sz){
  if (k.startsWith("x-")) return xmasStamp(ctx, k, x, y, sz);
  if (k==="wolke"){ if (!CLOUD.complete || !CLOUD.naturalWidth) return; const w=sz*1.6, h=w*CLOUD.naturalHeight/CLOUD.naturalWidth; ctx.drawImage(CLOUD, x-w/2, y-h/2, w, h); return; }
  if (k==="funkeln"){ star(ctx,x,y,sz*.45,"#FFB017"); star(ctx,x+sz*.42,y-sz*.32,sz*.22,"#e6c19c"); star(ctx,x-sz*.38,y+sz*.3,sz*.16,"#e6a8f7"); return; }
  star(ctx, x, y, sz*.5, k==="stern-gold"?"#FFB017":k==="stern-weiss"?"#e6c19c":"#e6a8f7");
}
const brandIcon = k => { const c=document.createElement("canvas"); c.width=c.height=72; brandStamp(c.getContext("2d"), k, 36, 36, 52); return c.toDataURL(); };
window.loungeStampIcon = brandIcon;
/* Eigenes Profilbild halb durchsichtig als Vorlage */
async function avatarImg(){
  const p=S.real?.avatar; if (!p) return null;
  let url=null;
  const st=L.sb.storage.from("profilbilder");
  if (typeof st.download==="function"){ const d=await st.download(p); if (!d.error && d.data) url=URL.createObjectURL(d.data); }
  if (!url) url=document.querySelector(`img[data-avatar="${CSS.escape(p)}"]`)?.src || null;
  if (!url) return null;
  return await new Promise(res=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>res(null); im.src=url; });
}
/* Nachbar-Kacheln: Ränder der Kacheln oben, unten, links, rechts (Zofy 2.12.), damit man über die Kante weitermalen kann */
function nbOf(slot){
  const w=LG.wall[wkOf(0)]||[], n=nOf(w), at=s=>w.find(x=>x.slot===s)?.img||null, r=Math.floor(slot/n), c=slot%n;
  const o={ t:r>0?at(slot-n):null, b:r<n-1?at(slot+n):null, l:c>0?at(slot-1):null, r:c<n-1?at(slot+1):null };
  return Object.values(o).some(Boolean) ? o : null;
}
function drawNb(cv, nb){
  const x=cv.getContext("2d"), E=30; x.clearRect(0,0,300,300);
  const put=(src,sx,sy,sw,sh,dx,dy)=>{ if (!src) return; const im=new Image(); im.onload=()=>x.drawImage(im,sx,sy,sw,sh,dx,dy,sw,sh); im.src=src; };
  put(nb.t, 0,240-E,240,E, E,0); put(nb.b, 0,0,240,E, E,240+E); put(nb.l, 240-E,0,E,240, 0,E); put(nb.r, 0,0,E,240, 240+E,E);
}
function openPainter({ title, sub, btn, init, onSave, nb }){
  P.onSave=onSave; P.undo=[]; P.tool="pen";
  sheet(`<div class="stack painter"><span class="eyebrow">${esc(sub||"Malen")}</span><h2>${esc(title)}</h2>
    <div class="pntwrap" id="pnt-wrap"><canvas id="pnt-nb" width="300" height="300" aria-hidden="true"></canvas><canvas id="pnt-cv" width="240" height="240" aria-label="Malfläche"></canvas></div>
    ${nb?`<button class="chip" id="pnt-nbtg" aria-pressed="false">Nachbar-Kacheln zeigen</button>`:""}
    <div class="ptcols">${COLS.map(c=>`<button class="ptc${c===P.col?" on":""}" data-ptcol="${c}" style="--c:${c}" aria-label="Farbe ${c}"></button>`).join("")}</div>
    <div class="pttools">
      <button class="chip${P.size===4?" on":""}" data-ptsz="4">Klein</button><button class="chip${P.size===10?" on":""}" data-ptsz="10">Mittel</button><button class="chip${P.size===22?" on":""}" data-ptsz="22">Groß</button>
      <button class="chip" data-pttool="eraser">Radierer</button><button class="chip" data-pttool="fill">Ganz füllen</button>
      <button class="chip" id="pnt-undo">↶ Zurück</button><button class="chip" id="pnt-clear">Neu</button></div>
    <div class="ptstamps"><small class="muted">Stempel:</small>${myBrand().map(([k,l])=>`<button data-ptbrand="${k}" aria-label="Stempel ${l}"><img src="${brandIcon(k)}" alt=""></button>`).join("")}</div>
    ${S.real?.avatar?`<button class="chip ptav" id="pnt-avatar">${ic("i-user")} Mein Profilbild als Vorlage</button>`:""}
    <button class="btn" id="pnt-save">${esc(btn)}</button></div>`);
  const cv=$("#pnt-cv"), ctx=cv.getContext("2d"); P.cv=cv; P.ctx=ctx; P.nb=nb||null; if (nb) drawNb($("#pnt-nb"), nb);
  ctx.fillStyle=P.bg; ctx.fillRect(0,0,240,240);
  if (init){ const im=new Image(); im.onload=()=>ctx.drawImage(im,0,0,240,240); im.src=init; }
  let down=false, lx=0, ly=0;
  const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*240/r.width, (e.clientY-r.top)*240/r.height]; };
  const snap=()=>{ P.undo.push(ctx.getImageData(0,0,240,240)); if (P.undo.length>25) P.undo.shift(); };
  cv.addEventListener("pointerdown", e=>{ e.preventDefault(); const [x,y]=pos(e); snap();
    if (P.tool==="brand"){ brandStamp(ctx, P.brand, x, y, P.size*1.2+12); return; }
    if (P.tool==="stamp"){ ctx.font=`${Math.round(P.size*3+18)}px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(P.stamp,x,y); return; }
    down=true; lx=x; ly=y; cv.setPointerCapture(e.pointerId); dot(x,y); });
  cv.addEventListener("pointermove", e=>{ if (!down) return; const [x,y]=pos(e);
    ctx.strokeStyle=P.tool==="eraser"?P.bg:P.col; ctx.lineWidth=P.size; ctx.lineCap="round"; ctx.lineJoin="round";
    ctx.beginPath(); ctx.moveTo(lx,ly); ctx.lineTo(x,y); ctx.stroke(); lx=x; ly=y; });
  const up=()=>{ down=false; }; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up); cv.addEventListener("pointerleave",up);
  function dot(x,y){ ctx.fillStyle=P.tool==="eraser"?P.bg:P.col; ctx.beginPath(); ctx.arc(x,y,P.size/2,0,Math.PI*2); ctx.fill(); }
}
function exportPainter(){
  const cv=P.cv; let u=cv.toDataURL("image/webp",.85);
  if (!/^data:image\/webp/.test(u)) u=cv.toDataURL("image/jpeg",.85);
  if (u.length>118000) u=cv.toDataURL("image/jpeg",.6);
  return u;
}
const blankPainter = () => { if (!P.ctx) return true; const d=P.ctx.getImageData(0,0,240,240).data, [r,g,b]=[parseInt(P.bg.slice(1,3),16),parseInt(P.bg.slice(3,5),16),parseInt(P.bg.slice(5,7),16)];
  for (let i=0;i<d.length;i+=16) if (Math.abs(d[i]-r)+Math.abs(d[i+1]-g)+Math.abs(d[i+2]-b)>24) return false; return true; };

/* ---------- Traumwand ---------- */
// Größe und Kacheln pro Person: settings 'traumwand' = { n:4, per:3 } (wie in der Datenbank), Standard jetzt 4 x 4 (Zofy 22.12.)
const WN = () => +(S.settings?.traumwand?.n) || 4;
const PER = () => +(S.settings?.traumwand?.per) || 0;   // 0 = unbegrenzt
/* Zofy 22.12.: Wand jetzt 4 x 4. Ältere Wochen (6 x 6) bleiben in voller Größe sichtbar: Größe pro Woche = mindestens so groß wie die höchste bemalte Kachel. */
const nOf = ts => Math.max(WN(), Math.ceil(Math.sqrt(1 + Math.max(-1, ...(ts||[]).map(t => +t.slot)))));
const wkOf = off => { const d=new Date(berlinDay(new Date())+"T12:00:00Z"); d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7)+7*off); return d.toISOString().slice(0,10); };
const wkTxt = k => { const a=new Date(k+"T12:00:00Z"), b=new Date(+a+6*864e5); const f=x=>`${x.getUTCDate()}.${x.getUTCMonth()+1}.`; return `${f(a)} bis ${f(b)}`; };
window.wallView = () => {
  if (LG.noUpd) return soon();
  const key=wkOf(LG.wk), tiles=LG.wall[key], cur=LG.wk===0;
  if (!tiles) loadWall(key);
  const n=nOf(tiles), mine=(tiles||[]).filter(t=>t.email===S.real?.email), left=lead()||!PER()?99:PER()-mine.length, canNew=cur && left>0 && !preview();
  const cells=[]; for (let i=0;i<n*n;i++){ const t=(tiles||[]).find(x=>x.slot===i);
    cells.push(t?`<button class="wt${t.email===S.real?.email?" mine":""}" data-wt="${i}" aria-label="Kachel ${i+1} von ${who(t)}"><img src="${esc(t.img)}" alt=""></button>`
      : canNew && i<WN()*WN()?`<button class="wt free" data-wtnew="${i}" aria-label="Kachel ${i+1} bemalen">${i+1}</button>`:`<span class="wt empty">${i+1}</span>`); }
  return `<div class="stack"><span class="eyebrow">Jede Woche neu</span><h1>Die <em>Traumwand</em></h1></div>
  ${segs("wand")}
  <p class="muted lgnote">Jede Woche darf jeder ${PER()?`bis zu ${PER()}`:"so viele"} Kacheln bemalen${PER()?"":", wie frei sind"}. Such dir eine freie Nummer aus und mal los. Deine Kachel kommt an ihren Platz und gleichzeitig in den Chat. Tipp auf eine bemalte Kachel, dann siehst du, wer sie gemalt hat. Am Montag kommt das fertige Kunstwerk auf die Erfolge-Wand, und eine neue Wand startet.</p>
  <div class="wkbar"><button class="chip" data-wkoff="-1" ${LG.wk<=-12?"disabled":""} aria-label="Woche davor">‹</button><b>${cur?"Diese Woche":"Woche"} · ${wkTxt(key)}</b><button class="chip" data-wkoff="1" ${cur?"disabled":""} aria-label="Woche danach">›</button></div>
  ${tiles?`<div class="wall" style="grid-template-columns:repeat(${n},1fr)">${cells.join("")}</div>
    <p class="muted wallst">${tiles.filter(t=>t.slot<n*n).length} von ${n*n} Kacheln bemalt.${cur&&!preview()?(left>0?` Du kannst diese Woche noch ${left>9?"beliebig viele":left} ${left===1?"Kachel":"Kacheln"} malen. Tipp auf eine freie Nummer!`:` Du hast deine ${PER()} Kacheln für diese Woche gemalt.`)+(mine.length?" Deine sind golden umrandet, du kannst sie bis Sonntag neu malen.":""):""}</p>`:`<p class="muted">Lädt …</p>`}`;
};
function tileSheet(slot){
  const key=wkOf(LG.wk), t=(LG.wall[key]||[]).find(x=>x.slot===slot); if (!t) return;
  const mine=t.email===S.real?.email, cur=LG.wk===0;
  sheet(`<div class="stack lgbig"><img src="${esc(t.img)}" alt="Kachel"><p>Gemalt von ${mine?"<b>dir</b>":`<button class="pflink" data-prof="${esc(t.email)}"><b>${who(t)}</b>${t.handle?` @${esc(t.handle)}`:""}</button>`}</p>
    <small class="muted">Woche ${wkTxt(key)}</small>
    <div class="btns">${!mine?followBtn(t.email):""}${mine&&cur&&!preview()?`<button class="btn small" data-wtedit="${slot}">Neu malen</button>`:""}${(mine&&cur||lead())&&!preview()?`<button class="btn ghost small" data-wtdel="${slot}">${mine?"Löschen":"Kachel entfernen"}</button>`:""}</div></div>`, true);
}
async function saveTile(slot, img, edit){
  const key=wkOf(0);
  const r = edit ? await L.sb.from("wall_tiles").update({ img }).eq("week", key).eq("slot", slot)
                 : await L.sb.from("wall_tiles").insert({ week:key, slot, email:S.real.email, img });
  if (r.error){ return toast(/duplicate|unique|wall_tiles_pkey/i.test(r.error.message)?"Die Kachel hat gerade jemand anderes genommen. Such dir eine andere aus.":/Höchstens/.test(r.error.message)?r.error.message:"Fehler: "+r.error.message); }
  if (window.__DEMO){ const x=(window.__DEMO_DB?.wall_tiles||[]).find(t=>t.slot===slot && t.week===key); if (x) Object.assign(x,{ email:S.real.email, name:nickOf(S.real)||S.real.name, handle:cleanH(S.real.handle)||null }); }
  /* gleichzeitig in den Chat */
  const c=await L.sb.from("chat_msgs").insert({ body:`hat Kachel ${slot+1} der Traumwand ${edit?"neu ":""}gemalt 🎨`, img });
  if (c.error) console.warn(c.error);
  else if (window.__DEMO){ const l=window.__DEMO_DB?.chat_msgs, x=l&&l[l.length-1]; if (x) Object.assign(x,{ email:S.real.email, name:nickOf(S.real)||S.real.name, handle:cleanH(S.real.handle)||null, role:S.real.role }); }
  LG.full=false;
  closeSheet(); toast("Deine Kachel hängt an der Wand und ist im Chat 🎨"); delete LG.wall[key]; LG.wk=0; window.LDA_APP.render(true);
}

/* Montags: fertige Wand der Vorwoche als Gesamtbild auf die Erfolge-Wand (macht die App der Leitung, einmal pro Woche) */
let archTried=false;
async function wallArchive(){
  if (archTried || !lead() || window.__DEMO || LG.noUpd || S.noUpd16) return; archTried=true;
  const key=wkOf(-1), title=`🎨 Traumwand ${wkTxt(key)}`;
  if (storeGet("ldb-wallpost-"+key) || (S.wins||[]).some(w=>String(w.body||"").startsWith(title))) return;
  const r=await L.sb.from("wall_tiles").select("*").eq("week", key); if (r.error || !r.data?.length) return;
  const n=nOf(r.data), tiles=r.data.filter(t=>t.slot<n*n).sort((a,b)=>a.slot-b.slot), cv=document.createElement("canvas"), T=Math.round(960/n), G=0; /* nahtlos, ohne Fugen (Zofy 2.12.) */ cv.width=cv.height=n*T+(n+1)*G;
  const ctx=cv.getContext("2d"); ctx.fillStyle="#0c0510"; ctx.fillRect(0,0,cv.width,cv.height);
  for (let i=0;i<n*n;i++){ ctx.fillStyle="#ffffff"; ctx.fillRect(G+(i%n)*(T+G), G+Math.floor(i/n)*(T+G), T, T); }
  await Promise.all(tiles.map(t=>new Promise(res=>{ const im=new Image(); im.onload=()=>{ ctx.drawImage(im, G+(t.slot%n)*(T+G), G+Math.floor(t.slot/n)*(T+G), T, T); res(); }; im.onerror=res; im.src=t.img; })));
  const blob=await new Promise(res=>cv.toBlob(res,"image/jpeg",.88)); if (!blob) return;
  const path=`${S.real.email}/traumwand-${key}.jpg`;
  const u=await L.sb.storage.from("erfolge").upload(path, blob, { contentType:"image/jpeg", upsert:true }); if (u.error) return console.warn(u.error);
  const credits=tiles.map(t=>`${t.slot+1}: ${t.name||"?"}${t.handle&&t.name!=="@"+t.handle?` (@${t.handle})`:""}`).join(" · ");
  const ppl=new Set(tiles.map(t=>t.email)).size;
  const body=`${title}: unser gemeinsames Kunstwerk! ${tiles.length} ${tiles.length===1?"Kachel":"Kacheln"} von ${ppl} ${ppl===1?"Person":"Leuten"}. Gemalt haben (Kachel: Name): ${credits}`.slice(0,2990);
  const w=await L.sb.from("wins").insert({ author_email:S.real.email, handle:S.real.handle||null, name:S.real.name, path, body });
  if (w.error){ L.sb.storage.from("erfolge").remove([path]).catch(()=>{}); return console.warn(w.error); }
  storeSet("ldb-wallpost-"+key, 1);
}
window.wallArchive = () => wallArchive().catch(console.warn);

/* ---------- Klicks ---------- */
/* Nachricht (Text) antippen = Emoji-Leiste auf/zu */
document.addEventListener("click", e => {
  if (e.target.closest("button,a")) return;
  const b=e.target.closest(".cm .cmb"); if (!b || LG.noRx || !rxOk()) return;
  const id=b.closest(".cm").id.slice(3); LG.rxOpen=LG.rxOpen===id?null:id; paintChat();
});
document.addEventListener("click", async e => {
  const t=e.target.closest("button"); if (!t) return;
  try {
    if (t.id==="sheet-x2") return closeSheet();
    if (t.id==="ch-send") return send();
    if (t.id==="ch-rules-ok"){ storeSet("ldb-chatrules-"+S.real.email, 1); t.closest("details").open=false; return; }
    if (t.id==="ch-draw"){ if (preview()) return toast("In der Vorschau wird nichts gespeichert.");
      return openPainter({ title:"Bild für den Chat", sub:"Lounge-Chat", btn:"In den Chat schicken", onSave:img=>{ closeSheet(); return send(img); } }); }
    if (t.dataset.cmrx) return react(t.dataset.cmrx, t.dataset.e);
    if (t.dataset.cmrxopen){ LG.rxOpen=LG.rxOpen===t.dataset.cmrxopen?null:t.dataset.cmrxopen; return paintChat(); }
    if (t.dataset.cmrep) return reportSheet(t.dataset.cmrep);
    if (t.dataset.cmrepok){ const r=await L.sb.from("chat_reports").insert({ msg_id:t.dataset.cmrepok, email:S.real.email }); if (r.error && !/duplicate/i.test(r.error.message)) return fail(r.error);
      if (window.__DEMO) LG.reps.push({ msg_id:t.dataset.cmrepok, email:S.real.email });
      closeSheet(); toast("Danke, die Agenturleitung schaut es sich an."); await window.loungeLoad(); return paintChat(); }
    if (t.dataset.cmdel){ const id=t.dataset.cmdel; if (LG._del!==id){ LG._del=id; t.textContent="Wirklich löschen?"; return; }
      const r=await L.sb.from("chat_msgs").delete().eq("id", id); if (r.error) return fail(r.error); LG.msgs=LG.msgs.filter(m=>m.id!==id); LG.reps=LG.reps.filter(x=>x.msg_id!==id); return window.LDA_APP.render(true); }
    if (t.dataset.cmok){ const r=await L.sb.from("chat_reports").delete().eq("msg_id", t.dataset.cmok); if (r.error) return fail(r.error); LG.reps=LG.reps.filter(x=>x.msg_id!==t.dataset.cmok); return window.LDA_APP.render(true); }
    if (t.dataset.cmmute){ const em=t.dataset.cmmute, on=LG.muted.some(x=>x.email===em);
      const r=on?await L.sb.from("chat_muted").delete().eq("email", em):await L.sb.from("chat_muted").insert({ email:em }); if (r.error) return fail(r.error);
      if (window.__DEMO) LG.muted=on?LG.muted.filter(x=>x.email!==em):[...LG.muted,{ email:em }]; else await window.loungeLoad();
      toast(on?"Wieder für den Chat freigeschaltet":"Für den Chat gesperrt. Die Person kann mitlesen, aber nichts schreiben."); return window.LDA_APP.render(true); }
    if (t.dataset.cmimg) return imgSheet(t.dataset.cmimg);
    if (t.dataset.cmava) return personSheet(t.dataset.cmava);
    if (t.id==="ch-filter") return filterSheet();
    if (t.id==="cf-save"){ const v=[...new Set(($("#cf-words")?.value||"").split(/[,\n]/).map(s=>s.trim().toLowerCase()).filter(s=>s.length>=3))];
      if (!window.__DEMO){ const r=await L.sb.from("settings").upsert({ key:"chatfilter", value:v }, { onConflict:"key" }); if (r.error) return fail(r.error); }
      S.settings.chatfilter=v; closeSheet(); toast("Wortfilter gespeichert ✓"); return window.LDA_APP.render(true); }
    /* Malen */
    if (t.dataset.ptcol){ P.col=t.dataset.ptcol; if (P.tool!=="pen") P.tool="pen"; document.querySelectorAll(".ptc").forEach(b=>b.classList.toggle("on", b===t)); document.querySelectorAll("[data-pttool],[data-ptstamp],[data-ptbrand]").forEach(b=>b.classList.remove("on")); return; }
    if (t.dataset.ptsz){ P.size=+t.dataset.ptsz; document.querySelectorAll("[data-ptsz]").forEach(b=>b.classList.toggle("on", b===t)); return; }
    if (t.dataset.pttool==="eraser"){ P.tool=P.tool==="eraser"?"pen":"eraser"; t.classList.toggle("on", P.tool==="eraser"); document.querySelectorAll("[data-ptstamp],[data-ptbrand]").forEach(b=>b.classList.remove("on")); return; }
    if (t.dataset.pttool==="fill"){ if (!P.ctx) return; P.undo.push(P.ctx.getImageData(0,0,240,240)); P.bg=P.col; P.ctx.fillStyle=P.col; P.ctx.fillRect(0,0,240,240); return; }
    if (t.dataset.ptstamp){ const on=!(P.tool==="stamp" && P.stamp===t.dataset.ptstamp); P.tool=on?"stamp":"pen"; P.stamp=t.dataset.ptstamp;
      document.querySelectorAll("[data-ptstamp],[data-ptbrand]").forEach(b=>b.classList.toggle("on", on && b===t)); document.querySelector('[data-pttool="eraser"]')?.classList.remove("on"); return; }
    if (t.dataset.ptbrand){ const on=!(P.tool==="brand" && P.brand===t.dataset.ptbrand); P.tool=on?"brand":"pen"; P.brand=t.dataset.ptbrand;
      document.querySelectorAll("[data-ptstamp],[data-ptbrand]").forEach(b=>b.classList.toggle("on", on && b===t)); document.querySelector('[data-pttool="eraser"]')?.classList.remove("on"); return; }
    if (t.id==="pnt-avatar"){ if (!P.ctx) return; t.disabled=true; const im=await avatarImg(); t.disabled=false; if (!im) return toast("Dein Profilbild konnte nicht geladen werden.");
      P.undo.push(P.ctx.getImageData(0,0,240,240)); const s0=Math.min(im.naturalWidth, im.naturalHeight);
      P.ctx.save(); P.ctx.globalAlpha=.4; P.ctx.drawImage(im, (im.naturalWidth-s0)/2, (im.naturalHeight-s0)/2, s0, s0, 0, 0, 240, 240); P.ctx.restore();
      return toast("Vorlage eingefügt. Jetzt nachmalen! ✏️"); }
    if (t.id==="pnt-undo"){ const u=P.undo.pop(); if (u) P.ctx.putImageData(u,0,0); return; }
    if (t.id==="pnt-clear"){ if (!P.ctx) return; P.undo.push(P.ctx.getImageData(0,0,240,240)); P.bg="#ffffff"; P.ctx.fillStyle=P.bg; P.ctx.fillRect(0,0,240,240); return; }
    if (t.id==="pnt-nbtg"){ const on=$("#pnt-wrap").classList.toggle("nbon"); t.setAttribute("aria-pressed", String(on)); t.classList.toggle("on", on); t.textContent=on?"Nachbar-Kacheln ausblenden":"Nachbar-Kacheln zeigen"; return; }
    if (t.id==="pnt-save"){ if (blankPainter()) return toast("Mal erst etwas 🎨"); t.disabled=true; const img=exportPainter(); await P.onSave?.(img); t.disabled=false; return; }
    /* Traumwand */
    if (t.dataset.wkoff){ LG.wk=Math.min(0, Math.max(-12, LG.wk + +t.dataset.wkoff)); return window.LDA_APP.render(true); }
    if (t.dataset.wtnew){ const slot=+t.dataset.wtnew; P.bg="#ffffff";
      return openPainter({ title:"Deine Kachel", sub:"Traumwand · Platz "+(slot+1), btn:"An die Wand hängen", nb:nbOf(slot), onSave:img=>saveTile(slot, img, false) }); }
    if (t.dataset.wt) return tileSheet(+t.dataset.wt);
    if (t.dataset.wtedit){ const slot=+t.dataset.wtedit, cur=(LG.wall[wkOf(0)]||[]).find(x=>x.slot===slot); P.bg="#ffffff";
      return openPainter({ title:"Deine Kachel neu malen", sub:"Traumwand", btn:"Speichern", init:cur?.img, nb:nbOf(slot), onSave:img=>saveTile(slot, img, true) }); }
    if (t.dataset.wtdel){ const slot=+t.dataset.wtdel, key=wkOf(LG.wk);
      if (LG._wdel!==key+slot){ LG._wdel=key+slot; t.textContent="Wirklich löschen?"; return; }
      const r=await L.sb.from("wall_tiles").delete().eq("week", key).eq("slot", slot); if (r.error) return fail(r.error);
      closeSheet(); delete LG.wall[key]; return window.LDA_APP.render(true); }
  } catch(err){ fail(err); }
});
/* Enter schickt ab, Umschalt+Enter macht eine neue Zeile */
document.addEventListener("keydown", e => { if (e.target?.id==="ch-in" && e.key==="Enter" && !e.shiftKey){ e.preventDefault(); send(); } });
/* Nach dem Rendern: Chat nach unten scrollen und als gelesen merken */
const mo=new MutationObserver(()=>{ const el=document.getElementById("chatlist"); if (el && !el.dataset.done && LG.full){ el.dataset.done="1"; el.scrollTop=el.scrollHeight; if (!S.viewAs) storeSet(seenKey(), Date.now()); } });
document.addEventListener("DOMContentLoaded", ()=>{ const v=document.getElementById("view"); if (v) mo.observe(v,{ childList:true }); });
/* War die App schon fertig geladen, bevor diese Datei kam (z. B. Demo), jetzt nachladen */
if (S.real) window.loungeLoad().then(()=>{ if (S.me && !document.querySelector("#sheet.show")) window.LDA_APP.render(true); }).catch(console.warn);
})();
