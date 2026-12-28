/* LIVEdream Creator Bootcamp – App (ohne Build-Schritt, läuft als statische Seite) */
(() => {
"use strict";
const CFG = window.BOOTCAMP_CONFIG || {};
const MAX_FILE = 50 * 1024 * 1024;
const DAY = 864e5;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Text sicher anzeigen, Links (http/https/www.) werden anklickbar und öffnen in neuem Tab (Zofy 8.12.) */
const linkText = s => { const t=String(s ?? ""); let out="", i=0;
  for (const m of t.matchAll(/\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi)){
    let u=m[0]; const tr=u.match(/[.,;:!?)\]}»“”]+$/); if (tr) u=u.slice(0,-tr[0].length);
    if (u.length<5) continue;
    const href=/^www\./i.test(u)?"https://"+u:u;
    if (!/^https?:\/\/[^\s]+\.[^\s]+/i.test(href)) continue;
    out+=esc(t.slice(i,m.index))+`<a class="ulink" href="${esc(href)}" target="_blank" rel="noopener noreferrer nofollow">${esc(u)}</a>`; i=m.index+u.length; }
  return out+esc(t.slice(i)); };
const view = $("#view"), who = $("#who"), bnav = $("#bnav");

let sb = null;
const S = { session:null, me:null, real:null, viewAs:"", areas:[], members:[], subs:[], progress:[], activity:[], settings:{}, roster:[], noRoster:false, rosterPreview:null, extras:[], noExtras:false, snaps:[], questions:[], survey:[], top:[], noUpd5:false, survDraft:{}, cal:[], tasks:[], noUpd7:false, qres:[], noUpd8:false, qz:null, xp:[], bs:[], bsTop:[], goals:[], noUpd9:false, refs:[], noUpd11:false, gchk:[], gnote:[], noUpd13:false, mp:[], ml:[], wins:[], wr:[], noUpd16:false, talks:[], mt:[], md:[], noUpd19:false, mpForm:false, wForm:false,  gOpen:new Set(), impAns:null,
  needsUpdate:false, tab:null, openArea:null, creator:null, pending:{}, editMember:null, editArea:1, confirmDelete:null,
  busy:false, quiz:{}, ringShown:false, localProg:{}, justUnlocked:null };

function toast(msg){ const t=$("#toast"); t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(()=>t.hidden=true,3400); }
/* Netzfehler erkennen (Offline-Hinweis, Zofy 6.12.) */
const isNet = e => !navigator.onLine || /failed to fetch|networkerror|load failed|network ?request failed|err_internet|err_network/i.test(String(e?.message||e||""));
function fail(e){ console.error(e); if (isNet(e)) { offBar(true); return toast("Kein Internet. Versuch's gleich nochmal."); } toast("Fehler: " + (e?.message || e)); }
/* Leiste oben, wenn das Netz beim Benutzen wegfällt */
function offBar(on){
  let b=document.getElementById("offbar");
  if (!on){ if (b) b.hidden=true; return; }
  if (!b){ b=document.createElement("div"); b.id="offbar"; b.className="offbar"; b.setAttribute("role","status");
    b.innerHTML=`<span class="odot"></span><span class="otx">Kein Internet · wird nicht gespeichert</span><button type="button">Neu laden</button>`;
    b.querySelector("button").addEventListener("click", ()=>netRetry(true)); document.body.appendChild(b); }
  b.hidden=false;
}
/* Karte, wenn die App ohne Netz nicht laden kann: zählt herunter und versucht es selbst nochmal (8 s, dann länger) */
let offT=null, offN=0;
function offView(){
  clearInterval(offT); let left=Math.min(8*(offN+1), 30);
  offBar(false);
  view.innerHTML=`<div class="panel offc" role="alert"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.3a9.5 9.5 0 0 1 13 0"/><path d="M8.6 15.5a5 5 0 0 1 6.8 0"/><circle class="pt" cx="12" cy="19" r=".9"/><path class="x" d="M4 4l16 16"/></svg><h2>Gerade kein Netz</h2><p>Kein Problem, deine Sachen sind sicher. Versuch's gleich nochmal.</p><button class="btn gold" id="off-again">Nochmal versuchen</button><small id="off-left"></small></div>`;
  const lt=()=>{ const el=$("#off-left"); if (!el){ clearInterval(offT); return false; } el.textContent=`Neuer Versuch in ${left} s …`; return true; };
  lt(); offT=setInterval(()=>{ left--; if (left<=0){ clearInterval(offT); offN++; if ($("#off-again")) load(); } else lt(); },1000);
  $("#off-again").addEventListener("click", ()=>{ clearInterval(offT); load(); });
}
async function netRetry(manual){
  if (!navigator.onLine){ if (manual) toast("Immer noch kein Internet."); return; }
  if (!S.me || $("#off-again")) return load();
  try { await refresh(); offBar(false); render(true); if (manual) toast("Wieder verbunden."); }
  catch(e){ if (isNet(e)) { offBar(true); if (manual) toast("Immer noch kein Internet."); } else fail(e); }
}
addEventListener("offline", ()=>offBar(true));
addEventListener("online", ()=>{ offBar(false); if ($("#off-again")) { clearInterval(offT); load(); } else if (S.me) toast("Wieder online."); });

/* ---------- Hilfen ---------- */
const lc = s => String(s||"").trim().toLowerCase();
const list = x => Array.isArray(x) ? x : [];
const member = email => S.members.find(m => m.email === email) || (S.peers||[]).find(m => m.email === email);
const addPeers = ps => { S.peers=S.peers||[]; for (const p of ps||[]) if (p?.email && !S.members.some(m=>m.email===p.email) && !S.peers.some(m=>m.email===p.email)) S.peers.push({ ...p }); };
/* voller Anmeldename + @Name, z. B. „Luna Beispiel (@luna.live)“ */
/* Klarnamen von Creatorn bleiben anonym: andere sehen nur den Rufnamen ("Wie willst du genannt werden?") + @Namen */
const nickOf = m => String(m?.nick||"").trim();
const pubName = m => nickOf(m) || (m && m.role!=="creator" ? String(m.name||"").trim() : "");
const fullLabel = m => { if (!m) return ""; const h=String(m.handle||"").replace(/^@/,""), n=pubName(m); return n&&h ? `${n} (@${h})` : n || (h?"@"+h:""); };
const realLabel = m => { if (!m) return ""; const h=String(m.handle||"").replace(/^@/,""), n=String(m.name||"").trim(), k=nickOf(m); return [n||"", k&&k!==n?`„${k}“`:"", h?`(@${h})`:""].filter(Boolean).join(" "); };
const label = m => m ? (m.handle ? "@" + m.handle.replace(/^@/,"") : m.name) : "";
const firstName = m => nickOf(m) || String(m?.name || m?.handle || "").trim().split(/\s+/)[0] || "du";
const subOf = (email, n) => S.subs.find(s => s.creator_email === email && s.area === n);
const total = email => S.subs.filter(s => s.creator_email === email).reduce((a,s)=>a+(s.points||0),0);
const allCreators = () => S.members.filter(m => m.role === "creator");
/* Bootcamp-Runden (update-39): Runde = Monat des Startdatums ("2027-01"). members.bc_round leer = laufende Runde. */
const curRound = () => { const v=S.settings?.start; return /^\d{4}-\d{2}-\d{2}$/.test(v||"") ? v.slice(0,7) : ""; };
const roundOf = m => m?.bc_round || curRound();
const inRound = (m, r=curRound()) => m && m.bootcamp !== false && (!r || roundOf(m) === r);
const creators = (r) => allCreators().filter(m => inRound(m, r));   // Bootcamp-Teilnehmer der laufenden (oder gewählten) Runde
/* Bootcamp sichtbar: laufende Runde oder eine frühere Runde bestanden */
const inBootcamp = m => m && (m.role !== "creator" || m.preview || (m.bootcamp !== false && (inRound(m) || passed(m.email))));
/* Abgeschlossene frühere Runde (bestanden): keine Wochen-Termine und Countdowns der neuen Runde zeigen */
const pastRound = m => m && m.role === "creator" && !m.preview && !!curRound() && roundOf(m) !== curRound();
const audOf = x => x.audience || "bootcamp";
/* Zum Bewerten: alle mit Bootcamp-Haken, egal welche Runde (offene Abgaben einer alten Runde bleiben bewertbar) */
const myCreators = () => { const all=allCreators().filter(m => m.bootcamp !== false); return S.me.role === "lead" ? all : all.filter(c => c.manager_email === S.me.email); };
const maxPts = () => S.areas.length * 2;
const readOnly = () => !!(S.viewAs && S.me.role === "creator");
const pad = n => String(n).padStart(2,"0");
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const WD = ["So.","Mo.","Di.","Mi.","Do.","Fr.","Sa."];
const fmtD = d => `${WD[d.getDay()]} ${d.getDate()}.${d.getMonth()+1}.`;
const fmtAgo = ts => { const h=Math.round((Date.now()-new Date(ts))/36e5); return h<1?"gerade eben":h<24?`vor ${h} Std.`:`vor ${Math.round(h/24)} Tg.`; };

/* ---------- Wochen & Freischaltung ---------- */
function startDate(){ const v=S.settings.start; if(!v||!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null; const [y,m,d]=v.split("-").map(Number); return new Date(y,m-1,d,0,0,0); }
function weekOpens(w){ const s=startDate(); if(!s) return null; const d=new Date(s); d.setDate(d.getDate()+(w-1)*7); return d; }
function weekEnds(w){ const o=weekOpens(w); if(!o) return null; const d=new Date(o); d.setDate(d.getDate()+6); return d; }
const weeks = () => [...new Set(S.areas.map(a=>a.week))].sort((a,b)=>a-b);

function areaState(email, a){
  const s = subOf(email, a.n);
  if (s && s.points != null) return "done";
  if (s) return "wait";
  if (S.me.preview) return "open";
  const o = weekOpens(a.week);
  if (o && Date.now() < o.getTime()) return "time";
  const prev = S.areas.filter(x => x.n < a.n).pop();
  if (prev && !subOf(email, prev.n)) return "lock";
  return "open";
}
const quizOf = a => list(a?.quiz).filter(x => x && x.q && list(x.a).length >= 2);
function progOf(email, n){ return S.progress.find(p => p.creator_email===email && p.area===n) || {}; }
function stepsDone(email, a){
  if (subOf(email, a.n)) return [true, true, true];
  const p = progOf(email, a.n), L = S.localProg;
  const v = !a.video_url || !!p.video_at || !!L[`video_at-${email}-${a.n}`];
  const q = !quizOf(a).length || !!p.quiz_at || !!L[`quiz_at-${email}-${a.n}`];
  const h = !a.handout_path || !!p.handout_at || !!L[`handout_at-${email}-${a.n}`];
  return [v, v && q, v && q && h];
}

/* ---------- Streak & Abzeichen ---------- */
function streakInfo(email){
  const days = new Set(S.activity.filter(x=>x.creator_email===email).map(x=>x.day));
  let cur=0; const d=new Date(); d.setHours(12,0,0,0);
  if (!days.has(isoDay(d))) d.setDate(d.getDate()-1);
  while (days.has(isoDay(d))) { cur++; d.setDate(d.getDate()-1); }
  let best=0, run=0, last=null;
  for (const x of [...days].sort()){ const t=new Date(x+"T12:00:00").getTime(); run = last && Math.round((t-last)/DAY)===1 ? run+1 : 1; best=Math.max(best,run); last=t; }
  return { cur, best };
}
const BADGES = [
  ["first","🚀","Erstes Thema abgegeben"],
  ["week1","🏅","Woche 1 geschafft"],
  ["streak","🔥","3 Tage am Stück dabei"],
  ["half","⭐","4 Themen abgegeben"],
  ["pass","👑","10 Punkte erreicht"],
  ["all","🏆","Alle Themen abgegeben"],
  ["snap","📸","Vorher-Nachher gezeigt"]
];
function badgesFor(email){
  const subs=S.subs.filter(s=>s.creator_email===email), w1=S.areas.filter(a=>a.week===1);
  const on = {
    first: subs.length>=1,
    week1: w1.length>0 && w1.every(a=>subOf(email,a.n)),
    streak: streakInfo(email).best>=3,
    half: subs.length>=4,
    pass: total(email)>=10,
    all: S.areas.length>0 && subs.length>=S.areas.length,
    snap: ["vorher","nachher"].every(k=>snapOf(email,k))
  };
  return BADGES.map(([k,ic,t]) => ({ k, ic, t, on:!!on[k] }));
}
const snapOf = (email,k) => S.snaps.find(x=>x.creator_email===email && x.kind===k);
const passed = email => total(email) >= 10;
function storeGet(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch{ return null; } }
function storeSet(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch{} }
function newBadges(email){
  if (S.viewAs) return new Set();
  const key="ldb-badges-"+email, seen=storeGet(key);
  const now=badgesFor(email).filter(b=>b.on).map(b=>b.k);
  storeSet(key, now);
  if (!seen) return new Set();           // erstes Öffnen: nichts als „neu“ feiern
  return new Set(now.filter(k=>!seen.includes(k)));
}

/* ---------- Video, Handout, Dateien ---------- */
function videoBlock(a){
  const url=a.video_url;
  if (!url) return `<div class="video empty">Das Lehrvideo kommt bald.</div>`;
  const m = url.match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
  if (m) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1&playsinline=1" title="Lehrvideo" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <button class="btn ghost" data-seen="${a.n}">Ich habe das Video angesehen</button>`;
  if (/^https:\/\//.test(url)) return `<div class="video"><video src="${esc(url)}" data-area="${a.n}" controls playsinline preload="metadata"></video></div>`;
  if (!/^https?:\/\//.test(url)) return `<div class="video"><video data-video="${esc(url)}" data-area="${a.n}" controls playsinline preload="metadata"></video></div>`;
  return `<div class="video empty">Video-Link ungültig.</div>`;
}
function fileLinks(files){
  return `<div class="files">${list(files).map(f=>`<a data-path="${esc(f.path)}" target="_blank" rel="noopener">${esc(f.name)}</a>`).join("") || '<span>Keine Dateien</span>'}</div>`;
}
async function hydrate(){
  hydrateAvatars().catch(console.error); hydrateCovers().catch(console.error); hydrateWins().catch(console.error);
  const els=[...document.querySelectorAll("a[data-path]:not([href])")];
  if (els.length){
    const paths=[...new Set(els.map(e=>e.dataset.path))];
    const { data } = await sb.storage.from("nachweise").createSignedUrls(paths, 3600);
    const map = Object.fromEntries((data||[]).filter(d=>d.signedUrl).map(d=>[d.path,d.signedUrl]));
    els.forEach(e => { if (map[e.dataset.path]) e.href = map[e.dataset.path]; });
  }
  const imgs=[...document.querySelectorAll("img[data-img]:not([src])")];
  if (imgs.length){ const { data } = await sb.storage.from("nachweise").createSignedUrls([...new Set(imgs.map(i=>i.dataset.img))], 3600);
    const map=Object.fromEntries((data||[]).filter(d=>d.signedUrl).map(d=>[d.path,d.signedUrl])); imgs.forEach(i=>{ if(map[i.dataset.img]) i.src=map[i.dataset.img]; }); }
  const vids=[...document.querySelectorAll("video[data-video]:not([src])")];
  if (vids.length){
    const ps=[...new Set(vids.map(v=>v.dataset.video))], { data } = await sb.storage.from("unterlagen").createSignedUrls([...ps, ...ps.map(posterOf)], 6*3600);
    const map=Object.fromEntries((data||[]).filter(d=>d.signedUrl).map(d=>[d.path,d.signedUrl]));
    vids.forEach(v=>{ const p=v.dataset.video, u=map[p]; if (!u) return;
      if (map[posterOf(p)]) { v.poster=map[posterOf(p)]; v.src=u; }
      else { v.src=u+"#t=0.5"; backfillPoster(p,u); } });
  }
  const vth=[...document.querySelectorAll("img[data-vposter]:not([src])")];
  if (vth.length){
    const ps=[...new Set(vth.map(i=>i.dataset.vposter))], { data } = await sb.storage.from("unterlagen").createSignedUrls([...ps, ...ps.map(posterOf)], 3600);
    const map=Object.fromEntries((data||[]).filter(d=>d.signedUrl).map(d=>[d.path,d.signedUrl]));
    vth.forEach(i=>{ const p=i.dataset.vposter; if (map[posterOf(p)]) i.src=map[posterOf(p)]; else if (map[p]) backfillPoster(p,map[p]).then(b=>{ if (b) i.src=URL.createObjectURL(b); }); });
  }
  for (const i of document.querySelectorAll("img[data-cimg]:not([src])")) {
    const { data:d } = await sb.storage.from("unterlagen").createSignedUrl(i.dataset.cimg, 3600);
    if (d?.signedUrl){ i.src = d.signedUrl; const a=i.closest("a[data-chref]"); if (a) a.href=d.signedUrl; }
  }
  for (const i of document.querySelectorAll("img[data-dlimg]:not([src])")) {
    const { data:d } = await sb.storage.from("unterlagen").createSignedUrl(i.dataset.dlimg, 3600); if (d?.signedUrl) i.src = d.signedUrl;
  }
  for (const a of document.querySelectorAll("a[data-dlfile]:not([href])")) {
    const { data:d } = await sb.storage.from("unterlagen").createSignedUrl(a.dataset.dlfile, 3600, { download: a.dataset.dlname || true }); if (d?.signedUrl) a.href = d.signedUrl;
  }
  for (const e of document.querySelectorAll("a[data-handout]:not([href])")) {
    const { data:d } = await sb.storage.from("unterlagen").createSignedUrl(e.dataset.handout, 3600);
    if (d?.signedUrl) e.href = d.signedUrl;
  }
}
function watchVideos(){
  const iv=$("video[data-intro]");
  if (iv && !iv._w){ iv._w=true;
    const ok=()=>{ if (S.introOk) return; S.introOk=true; const b=$("#intro-go"); if(b){ b.disabled=false; b.classList.add("pulse"); b.textContent="Weiter zum Bootcamp"; } const hnt=$("#intro-hint"); if(hnt) hnt.textContent="Super! Jetzt geht's los."; };
    iv.addEventListener("timeupdate",()=>{ if (iv.duration && iv.currentTime/iv.duration>=0.9) ok(); });
    iv.addEventListener("ended",ok);
    iv.addEventListener("error",ok);
  }
  /* Begrüßung als YouTube-Video: Fortschritt kommt per postMessage vom YouTube-Player (enablejsapi).
     Kommt keine Rückmeldung (Blocker o. Ä.), geht der Knopf nach 4 Minuten trotzdem auf. */
  const yv=$("#intro-yt");
  if (yv && !yv._w){ yv._w=true;
    const ok=()=>{ if (S.introOk) return; S.introOk=true; removeEventListener("message", onMsg); const b=$("#intro-go"); if(b){ b.disabled=false; b.classList.add("pulse"); b.textContent="Weiter zum Bootcamp"; } const hnt=$("#intro-hint"); if(hnt) hnt.textContent="Super! Jetzt geht's los."; };
    let dur=0;
    const onMsg=e=>{ if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin||"http://x").hostname)) return;
      let d; try { d=typeof e.data==="string"?JSON.parse(e.data):e.data; } catch(_){ return; }
      const i=d?.info; if (!i || typeof i!=="object") return;
      if (i.duration) dur=i.duration;
      if (i.playerState===0 || (dur && i.currentTime/dur>=0.9)) ok(); };
    addEventListener("message", onMsg);
    yv.addEventListener("load", ()=>{ try { yv.contentWindow.postMessage(JSON.stringify({ event:"listening", id:"intro-yt", channel:"widget" }), "*"); } catch(_){} });
    setTimeout(ok, 4*6e4);
  }
  for (const v of document.querySelectorAll("video[data-area]")){
    if (v._w) continue; v._w=true;
    const n=+v.dataset.area;
    const check=()=>{ if (v.duration && v.currentTime/v.duration>=0.9) { v.removeEventListener("timeupdate",check); markStep(n,"video_at"); } };
    v.addEventListener("timeupdate",check);
    v.addEventListener("ended",()=>markStep(n,"video_at"));
  }
}
async function markStep(n, field){
  if (S.me.role!=="creator") return;
  const a=S.areas.find(x=>x.n===n), email=S.me.email, before=stepsDone(email,a);
  const key=field+"-"+email+"-"+n;
  if (readOnly() || S.me.preview || S.needsUpdate) S.localProg[key]=true;
  else {
    const p=progOf(email,n); if (p[field]) return;
    const row={ creator_email:email, area:n, [field]:new Date().toISOString() };
    const { error } = await sb.from("progress").upsert(row, { onConflict:"creator_email,area" });
    if (error) { S.localProg[key]=true; console.warn(error); }
    else { const i=S.progress.findIndex(x=>x.creator_email===email&&x.area===n); if(i<0) S.progress.push(row); else S.progress[i]={...S.progress[i],...row}; }
  }
  const after=stepsDone(email,a);
  if (S.openArea===n){
    const k=after.findIndex((x,i)=>x&&!before[i]);
    if (k>=0){
      const nextName = k===0 ? (quizOf(a).length?"das Quiz":a.handout_path?"das Handout":"deine Aufgabe") : k===1 ? (a.handout_path?"das Handout":"deine Aufgabe") : "deine Aufgabe";
      S.justUnlocked = k===0 ? (quizOf(a).length?"quiz":a.handout_path?"handout":"task") : k===1 ? (a.handout_path?"handout":"task") : "task";
      toast((k===1?"Quiz geschafft! ":"Stark! ")+"Jetzt ist "+nextName+" frei.");
      render(true);
    }
  }
}

/* ---------- Start ---------- */
function drawWave(){
  const svg=$("#wave"); if(!svg) return; let h="";
  for (let i=0;i<12;i++){ const y=290-i*6; h+=`<path d="M-20 ${y} C 110 ${y-20}, 230 ${200-i*8}, 420 ${90-i*6}" fill="none" stroke="${i%4?'#c24fe0':'#FFB017'}" stroke-opacity="${(.06+i*.018).toFixed(3)}" stroke-width="1"/>`; }
  svg.innerHTML=h;
}
async function boot(){
  drawWave();
  if (!window.supabase || !CFG.SUPABASE_URL || CFG.SUPABASE_URL.includes("DEIN-PROJEKT")) {
    view.innerHTML = `<div class="panel stack"><h2>Fast fertig</h2><p class="muted">In <b>config.js</b> fehlen noch die Supabase-Adresse und der öffentliche Schlüssel.</p></div>`; return;
  }
  // Merkt sich fehlgeschlagene Token-Erneuerungen, damit wir ungewollte Abmeldungen nachvollziehen können
  const authFetch = async (u,o) => {
    const isTok = String(u).includes("/auth/v1/token");
    try { const r = await fetch(u,o); if (isTok && !r.ok){ const t=await r.clone().text().catch(()=>""); storeSet("ldb-authfail",{ at:new Date().toISOString(), st:r.status, msg:t.slice(0,160) }); } return r; }
    catch(e){ if (isTok) storeSet("ldb-authfail",{ at:new Date().toISOString(), st:0, msg:"Netzwerk: "+String(e?.message||e).slice(0,100) }); throw e; }
  };
  sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, flowType:"implicit" }, global:{ fetch:authFetch } });
  sb.auth.onAuthStateChange((ev, session) => {
    const changed = session?.user?.email !== S.session?.user?.email; S.session=session; if (!changed) return;
    if (!session && S.real && !S._bye){
      // Nicht selbst abgemeldet: kurz warten und nochmal nachsehen, bevor die Anmeldung erscheint
      storeSet("ldb-kicked",{ at:new Date().toISOString(), ev, fail:storeGet("ldb-authfail") });
      setTimeout(async()=>{ const { data } = await sb.auth.getSession(); if (data.session){ S.session=data.session; return; } load(); }, 1500);
      return;
    }
    load();
  });
  const { data } = await sb.auth.getSession(); S.session = data.session; load();
  setInterval(tick, 1000);
}
async function load(){
  if (!S.session) return loginView();
  const email = lc(S.session.user.email);
  view.innerHTML = `<div class="ldr" role="status" aria-label="Lädt"><img class="lc" src="logo-cloud.png" alt=""><img class="ll" src="logos/wolke-linie.png" alt=""><div class="bar"></div><div class="lt">LIVEdream <b>Academy</b></div></div>`;
  try {
    /* Schneller laden (20.12.): eigene Zeile und Rolle gleichzeitig holen statt nacheinander */
    const roleQ = sb.rpc("my_role");
    let { data: me, error } = await sb.from("members").select("*").eq("email", email).maybeSingle();
    if (error) throw error;
    const hadMe = !!me;
    $("#toplogo").hidden=false;
    const noAccess = msg => { who.innerHTML = `<button class="chip" id="logout">Abmelden</button>`; view.innerHTML = `<div class="panel stack"><h2>Kein Zugang</h2><p class="muted">${msg}</p></div>`; };
    if (!me) {
      const reg = storeGet("ldb-register") || {}, md = S.session.user.user_metadata || {};
      const handle = md.handle || (reg.email===email ? reg.handle : ""), name = md.name || reg.name || "", nick = md.nick || (reg.email===email ? reg.nick : "") || "";
      if (handle) {
        let { data: res, error: ce } = await sb.rpc("claim_member", { nm:name, h:handle, nk:nick });
        if (ce && /claim_member|function|schema/i.test(ce.message||"")) ({ data: res, error: ce } = await sb.rpc("claim_member", { nm:name, h:handle }));
        if (ce) throw ce;
        storeSet("ldb-register", null);
        const ref = md.ref || (reg.email===email ? reg.ref : "");
        if (res==="ok" && ref) { const rr=await sb.rpc("claim_referral",{ rh:ref }); if (rr.error) console.warn(rr.error); }
        if (res==="ok" || res==="exists") { ({ data: me } = await sb.from("members").select("*").eq("email", email).maybeSingle()); if (me) toast("Willkommen in der LIVEdream Academy! 💜"); }
        else return noAccess(res==="blocked" ? "Dieser Zugang ist gesperrt. Wenn das ein Fehler ist, melde dich bei der Agenturleitung." : res==="taken" ? `Der TikTok-Name @${esc(handle)} ist schon mit einer anderen E-Mail-Adresse registriert. Bitte melde dich bei deinem Manager.` : `Der TikTok-Name @${esc(handle)} steht nicht auf unserer Liste. Bitte melde dich bei deinem Manager.`);
      }
      if (!me) return noAccess(`Die Adresse ${esc(email)} ist noch nicht registriert. Melde dich ab und tippe auf „Neu hier? Registrieren“.`);
    }
    {
      const { data: role } = hadMe ? await roleQ : await sb.rpc("my_role");
      if (!role && me.role!=="creator") return noAccess("Dein Zugang zur LIVEdream Academy ist nicht mehr aktiv. Wenn das ein Fehler ist, melde dich bei der Agenturleitung.");
      if (!role) return noAccess("Dein Zugang zur LIVEdream Academy ist abgelaufen, weil du nicht mehr auf unserer Creator-Liste stehst. Wenn das ein Fehler ist, melde dich bei deinem Manager.");
    }
    /* Zwei Ansichten (Zofy 28.12.): Creator-Konto mit Häkchen "auch Manager" kann zwischen Creator- und Manager-Ansicht wechseln.
       Die Zeile bleibt Creator (Punkte, Level, Ranglisten); die Datenbank liefert in der Manager-Ansicht my_role() = 'manager'. */
    if (me.role==="creator" && me.also_manager) me = { ...me, _dual:true, role: me.view_manager ? "manager" : "creator" };
    S.real = me; S.me = me; S.noUpd27 = !window.__DEMO && !("nick" in me); S.viewAs = ""; S._bye=false; if (!window.__DEMO) storeSet("ldb-lastmail", email);
    /* Heutigen App-Tag eintragen und gleichzeitig alles laden; fehlt der Tag danach noch in der Liste, lokal ergänzen */
    const actQ = me.role==="creator" || me._dual ? sb.from("activity").upsert({ creator_email:email, day:isoDay(new Date()) }, { onConflict:"creator_email,day", ignoreDuplicates:true }) : null;
    const [actR] = await Promise.all([ actQ, refresh() ]);
    if (actR?.error) console.warn(actR.error);
    else if (actQ && S.activity && !S.activity.some(x=>x.creator_email===email && x.day===isoDay(new Date()))) S.activity.push({ creator_email:email, day:isoDay(new Date()) });
    S._useLast=null; useLog("open");
    if (me.role==="creator") S.impAns=storeGet("ldb-imp-"+me.email)||{};
    if (me.role==="creator" || me.role==="manager") setTimeout(dailyPop, 1100);
    window.ldaPush?.login?.(me);
    S.tab = S.tab || (me.role === "creator" ? "start" : "uebersicht");
    offN=0; offBar(false);
    render();
  } catch(e){ if (isNet(e)) { console.warn(e); return offView(); } fail(e); }
}
/* Datenverbrauch (8.12., Supabase-Egress über 5 GB): refresh() läuft nach fast jeder Aktion.
   1) Laufen mehrere refresh()-Aufrufe gleichzeitig, wird nur einmal geladen (plus einmal danach, falls inzwischen neu verlangt).
   2) xp_events (wächst täglich, jede Person jeden Tag) wird nur alle 10 Minuten komplett geladen, dazwischen nur neue Einträge. */
let refreshRun=null, refreshAgain=false;
function refresh(){
  if (refreshRun){ refreshAgain=true; return refreshRun; }
  refreshRun=(async()=>{ try { do { refreshAgain=false; await refreshNow(); } while (refreshAgain); } finally { refreshRun=null; } })();
  return refreshRun;
}
let xpFullAt=0, xpWho="";
async function xpLoad(){
  const who=S.real?.email||"", full=window.__DEMO || who!==xpWho || Date.now()-xpFullAt>10*6e4 || !S.xp?.length;
  if (full){ const r=await sb.from("xp_events").select("*"); if (!r.error){ xpFullAt=Date.now(); xpWho=who; } return r; }
  /* 5 Minuten Puffer: lokal eingetragene XP haben die Handy-Uhrzeit, nicht die der Datenbank */
  const since=new Date(S.xp.reduce((a,x)=>Math.max(a, +new Date(x.created_at)||0), 0)-5*6e4).toISOString();
  const r=await sb.from("xp_events").select("*").gte("created_at", since);
  if (r.error) return r;
  const k=x=>x.creator_email+"|"+x.kind+"|"+x.ref, have=new Map(S.xp.map(x=>[k(x),x]));
  (r.data||[]).forEach(x=>have.set(k(x),x));
  return { data:[...have.values()], error:null };
}
/* Schneller laden (Zofy 20.12. „die App lädt mittlerweile auch etwas lange“):
   Früher liefen hier rund 35 Abfragen nacheinander, jede wartete auf die vorige. Auf dem Handy kostet jede
   Abfrage eine Hin- und Rückfahrt zum Server in Frankfurt, zusammen mehrere Sekunden.
   Jetzt gehen alle voneinander unabhängigen Abfragen gleichzeitig los (Welle 1). Danach nur noch,
   was auf Welle 1 aufbaut: fehlende Personen (Namen, Profilbilder) und die Bereiche Lounge, Kreativ, Würfel, Betreuung, Fragen-Vorschläge (Welle 2). */
const NOQ = Promise.resolve({ data:null, error:null, skip:true });
async function refreshNow(){
  const role=S.real?.role, lead=role==="lead", staffQ=S.me?.role!=="creator", q=t=>sb.from(t).select("*"), now=Date.now();
  const J = {
    a: sb.from("areas").select("*").order("n"),
    m: sb.from("members").select("*").order("name"),
    s: sb.from("submissions").select("*").order("submitted_at",{ascending:false}),
    p: q("progress"), ac: q("activity"), st: q("settings"), ex: q("extras").order("sort").order("created_at"),
    xr: q("extra_requests").order("created_at"),
    sn: q("snapshots"), qu: q("questions").order("created_at",{ascending:false}), sv: q("survey"), tp: sb.rpc("top5"),
    ro: (lead || S.me?.role==="lead" || role==="manager") ? q("roster").order("handle") : NOQ,
    qr: q("quiz_results"),
    xe: xpLoad(), bs: q("backstage"), gl: q("goals"), bt: sb.rpc("backstage_top",{ m:null }), rf: q("referrals").order("created_at",{ ascending:false }),
    gc: staffQ ? q("guide_checks") : NOQ, gn: staffQ ? q("guide_notes") : NOQ,
    av: q("avail").order("weekday"), ao: q("avail_off"), bk: q("bookings").gte("starts_at", new Date(now-DAY).toISOString()).order("starts_at"),
    mp: q("match_posts").gte("until", new Date(now).toISOString()).order("live_at"), ml: q("match_likes").gte("created_at", new Date(now-16*DAY).toISOString()),
    wi: q("wins").order("created_at",{ ascending:false }).limit(120), wr: q("win_reacts"),
    wc: q("win_comments").order("created_at"), wcr: q("win_comment_reports"),
    ld: q("level_draws"),
    qc: lead ? sb.from("questions").select("cat").limit(1) : NOQ, us: lead ? sb.rpc("usage_info") : NOQ,
    fo: q("follows"), gi: q("gifts").order("created_at",{ ascending:false }), al: sb.rpc("my_album"),
    rs: lead ? q("rw_sent") : NOQ,
    tk: q("talks").order("day",{ ascending:false }), mt: q("mtasks").order("week",{ ascending:false }), md: q("mtask_done"),
    af: q("auftraege").order("start",{ ascending:false }), an: q("auftrag_nachweise"),
    ch: q("cheers").order("created_at",{ ascending:false }).limit(400),
    rp: q("app_reports").order("created_at",{ ascending:false }),
    ba: q("boot_apps").order("created_at",{ ascending:false }),
    tm: q("team").order("sort"), tm2: sb.from("team").select("email").limit(1), bl: lead ? q("blocked").order("created_at") : NOQ,
    br: q("booking_requests").gte("created_at", new Date(now-30*DAY).toISOString()).order("created_at",{ ascending:false }),
    bz: role==="creator" ? sb.rpc("busy_times") : NOQ,
    cl: q("calendar").order("starts"),
    c62: lead && S.noUpd62===undefined ? sb.from("calendar").select("images").limit(1) : NOQ, e62: lead && S.noUpd62===undefined ? sb.from("extras").select("images").limit(1) : NOQ,
    ta: lead ? q("tasks").order("created_at") : NOQ,
  };
  const ks=Object.keys(J), vs=await Promise.all(ks.map(k=>J[k])), R={}; ks.forEach((k,i)=>R[k]=vs[i]);
  for (const k of ["a","m","s"]) if (R[k].error) throw R[k].error;
  const { a,m,s,p,ac,st,ex,xr,sn,qu,sv,tp,ro,qr,xe,bs,gl,bt,rf,gc,gn,av,ao,bk,mp,ml,wi,wr,wc,wcr,ld,qc,us,fo,gi,al,rs,tk,mt,md,af,an,ch,rp,ba,tm,tm2,bl,br,bz,cl,c62,e62,ta } = R;
  S.areas=a.data||[]; S.members=m.data||[]; S.subs=s.data||[];
  S.noExtras = !!ex.error; S.extras = ex.data || [];
  /* Unterlagen nur auf Anfrage (Update 66, Zofy 15.12.): eigene Anfragen bzw. für die Leitung alle */
  S.noUpd66=!!xr.error; S.xreqs=xr.data||[];
  S.noUpd5 = !!(sn.error || qu.error || sv.error);
  if (!ro.skip){ S.noRoster=!!ro.error; S.roster=ro.data||[]; }
  S.noUpd8=!!qr.error; S.qres=qr.data||[];
  if (staffQ){ S.noUpd13=!!(gc.error||gn.error); S.gchk=gc.data||[]; S.gnote=gn.data||[]; }
  S.noUpd11=!!rf.error; S.refs=rf.data||[];
  S.noUpd9=!!(xe.error||bs.error||gl.error); S.xp=xe.data||[]; S.bs=bs.data||[]; S.goals=gl.data||[]; S.bsTop=bt.error?[]:(bt.data||[]);
  S.noUpd16=!!(mp.error||ml.error||wi.error||wr.error); S.mp=mp.data||[]; S.ml=ml.data||[]; S.wins=wi.data||[]; S.wr=wr.data||[];
  /* Kommentare: Manager-Wand für Staff, Erfolge-Wand für alle (update-55: Wortfilter, Sperre, Melden) */
  S.wc=wc.error?[]:(wc.data||[]); S.noUpd55=!!wcr.error; S.wcr=wcr.data||[];
  if (S.noUpd55 && S.me?.role==="creator") S.wc=[];
  S.noUpd28=!!ld.error; S.draws=ld.data||[];
  if (lead){ S.noUpd29=!!qc.error; S.usage=us.error?null:us.data; }
  S.noUpd24=!!(fo.error||gi.error); S.follows=fo.data||[]; S.gifts=gi.data||[];
  if (lead){ S.noUpd37=!!rs.error; S.rwSent=rs.data||[]; } else S.rwSent=[];
  S.noUpd19=!!(tk.error||mt.error||md.error); S.talks=tk.data||[]; S.mt=mt.data||[]; S.md=md.data||[];
  S.noUpd38=!!(af.error||an.error); S.af=af.data||[]; S.an=an.data||[];
  S.noUpd41=!!ch.error; S.cheers=ch.data||[];
  S.noUpd40=!!rp.error; S.rep=rp.data||[];
  S.noUpd21=!!ba.error; S.bapps=ba.data||[];
  S.noUpd22=!!tm.error; S.team=tm.data||[]; S.noUpd23=S.noUpd22 || !!tm2.error;
  S.blocked = !S.noUpd22 && lead ? (bl.data||[]) : [];
  S.noUpd14=!!(av.error||ao.error||bk.error); S.av=av.data||[]; S.avOff=ao.data||[]; S.bk=bk.data||[];
  /* update-67: einmalige Zeiten (avail.day) + Wunschzeit-Anfragen außerhalb der festen Zeiten */
  if (!S.noUpd14){ S.noUpd67=!!br.error; S.breq=br.data||[]; } else { S.noUpd67=true; S.breq=[]; }
  if (!S.noUpd14 && role==="creator") S.busy=new Set(Array.isArray(bz.data)?bz.data.map(x=>+new Date(x)):[]);
  S.noUpd7=!!cl.error; S.cal=cl.data||[];
  /* update-62 (mehrere Fotos bei Kampagnen + Akademie-Inhalten): nur die Leitung prüft einmal, ob die Spalten da sind */
  if (!c62.skip) S.noUpd62=!!(c62.error||e62.error);
  if (!S.noUpd7 && lead) S.tasks=ta.data||[];
  S.snaps = sn.data||[]; S.questions = qu.data||[]; S.survey = sv.data||[]; S.top = tp.error ? [] : (tp.data||[]);
  S.needsUpdate = !!(p.error || ac.error || st.error);
  S.progress = p.data||[]; S.activity = ac.data||[];
  S.settings = Object.fromEntries((st.data||[]).map(r=>[r.key,r.value]));
  /* Welle 2: Personen nachladen + Bereiche aus den anderen Dateien, alles gleichzeitig */
  const people = async () => {
    if (S.noUpd24) return;
    S.album=al.error?[]:(al.data||[]);
    /* Creator sehen in members nur sich und ihren Manager: Namen der übrigen Kontakte per RPC nachladen */
    const want=new Set(); S.follows.forEach(f=>{ want.add(f.follower); want.add(f.followee); }); S.gifts.forEach(g=>{ want.add(g.from_email); want.add(g.to_email); });
    (S.wins||[]).forEach(w=>want.add(w.author_email)); (S.mp||[]).forEach(x=>want.add(x.author_email)); (S.wc||[]).forEach(c=>want.add(c.email));
    const miss=[...want].filter(e=>e && !S.members.some(m=>m.email===e));
    /* Ranglisten und Empfehlung der Woche zeigen Profilbild + Rahmen: fehlende Personen per @Handle nachladen (update-33) */
    const known=h=>S.members.some(m=>hnorm(m.handle)===hnorm(h)) || (S.me && hnorm(S.me.handle)===hnorm(h));
    let hs=[]; try { hs=[...new Set([...lvRankTop().map(r=>r.h), eowPick()?.h].filter(h=>h && !known(h)))]; } catch(e){ console.warn(e); }
    const [pp,ph]=await Promise.all([ miss.length ? sb.rpc("peer_people",{ emails:miss }) : NOQ, hs.length ? sb.rpc("peer_people_h",{ handles:hs }) : NOQ ]);
    S.peers=[];
    if (!pp.skip && !pp.error) addPeers(pp.data);
    addPeers(S.album);
    if (!ph.skip && !ph.error) addPeers(ph.data);
  };
  const w=f=>Promise.resolve().then(()=>f?.()).catch(console.warn);
  await Promise.all([ w(people), w(window.loungeLoad), w(window.krLoad), w(window.wfLoad), w(window.btLoad), w(window.fvLoad) ]);
}

/* ---------- Login ---------- */
function loginView(email="", sent=false, err="", mode){
  mode = mode || S._loginMode || "login"; S._loginMode = mode;
  if (!email && mode==="login") email = storeGet("ldb-lastmail") || "";
  const kick = storeGet("ldb-kicked"), kickNote = kick && !sent && Date.now()-new Date(kick.at) < 864e5
    ? `<p class="muted" style="font-size:13px;margin:0">Du wurdest um ${new Date(kick.at).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})} Uhr automatisch abgemeldet. Bitte einfach neu anmelden.${kick.fail?` <span style="opacity:.6">(Code ${esc(String(kick.fail.st))}: ${esc(String(kick.fail.msg||"").replace(/[{}"]/g,"").slice(0,80))})</span>`:""}</p>` : "";
  bnav.hidden = true; who.innerHTML = ""; $("#switch").hidden=true; $("#toplogo").hidden=true;
  document.querySelector(".wrap").classList.remove("wide");
  const reg = mode==="register", r = S._reg || {};
  if (!S._lway) S._lway = storeGet("ldb-haspw") ? "pw" : "code";
  const lway = `<div class="seg seg3 lway" role="group" aria-label="Wie willst du dich anmelden?"><button data-lway="code" aria-pressed="${S._lway==="code"}">Erstes Mal / ohne Passwort</button><button data-lway="pw" aria-pressed="${S._lway==="pw"}">Mit Passwort</button></div>`;
  view.innerHTML = `<div class="login">
    <img class="logo" src="logo.png" alt="LIVEdream Agency">
    <div class="stack" style="text-align:center"><span class="eyebrow">LIVEdream Academy</span>
    <h1>${sent ? "Schau in dein <em>Postfach</em>" : reg ? "Neu in der <em>Academy</em>" : "Willkommen in der <em>Academy</em>"}</h1></div>
    <div class="panel stack">
    ${sent ? `<p class="soft">Wir haben dir eine E-Mail an <b>${esc(email)}</b> geschickt. Tippe auf den Link darin oder gib den Code hier ein.</p>
      <p class="muted"><b style="color:var(--gold);font-weight:600">Keine Mail da?</b> Schau bitte im Spam-Ordner nach und markiere die Mail als „Kein Spam“. Dann kommt sie beim nächsten Mal normal an.</p>
      <label class="f" for="code">Code aus der E-Mail<input id="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label>
      <button class="btn" id="verify">${reg?"Registrierung abschließen":"Anmelden"}</button><button class="btn ghost" id="restart">Andere E-Mail-Adresse</button>`
    : reg ? `<p class="soft">Für Creator der LIVEdream Agency. Gib deinen Namen, deinen TikTok-Namen und deine E-Mail-Adresse ein. Steht dein TikTok-Name auf unserer Liste, bist du sofort drin.</p>
      <label class="f" for="rg-name">Dein echter Name (Vor- und Nachname)<input id="rg-name" type="text" autocomplete="name" value="${esc(r.name||"")}"></label>
      <p class="anonote">${ic("i-lock")}<span><b>Bleibt anonym.</b> Deinen echten Namen sehen nur die Agenturleitung und dein Manager. Andere Creator sehen ihn nie.</span></p>
      <label class="f" for="rg-nick">Wie willst du genannt werden?<input id="rg-nick" type="text" maxlength="40" autocomplete="nickname" placeholder="z. B. Lena oder Lenchen" value="${esc(r.nick||"")}"></label>
      <p class="muted anohint">Diesen Namen sehen die anderen in der App, zusammen mit deinem TikTok-Namen.</p>
      <label class="f" for="rg-handle">Dein TikTok-Name<input id="rg-handle" type="text" autocapitalize="none" autocomplete="off" placeholder="@deinname" value="${esc(r.handle||"")}"></label>
      <label class="f" for="email">E-Mail-Adresse<input id="email" type="email" autocomplete="email" value="${esc(email)}"></label>
      <button class="btn" id="register">Registrieren</button>
      <button class="btn ghost" id="to-login">Ich habe schon ein Konto</button>`
    : S._lway==="pw" ? `${kickNote}${lway}
      <p class="soft">Du hast in der App schon ein <b>eigenes Passwort festgelegt</b>? Dann melde dich hier damit an.</p>
      <form class="stack" id="pw-form" onsubmit="return false">
      <label class="f" for="email">E-Mail-Adresse<input id="email" name="username" type="email" autocomplete="username" value="${esc(email)}"></label>
      <label class="f" for="pw">Passwort<input id="pw" name="password" type="password" autocomplete="current-password"></label>
      <button class="btn" id="pw-login" type="submit">Mit Passwort anmelden</button></form>
      <button class="btn ghost" data-lway="code">Kein Passwort oder vergessen? Code per E-Mail</button>
      <button class="btn ghost" id="to-register">Noch kein Konto? Registrieren</button>`
    : `${kickNote}${lway}
      <ol class="lsteps"><li><span>1</span>E-Mail-Adresse eingeben</li><li><span>2</span>Code aus der E-Mail eintippen</li><li><span>3</span>In der App ein eigenes Passwort festlegen (für nächstes Mal)</li></ol>
      <p class="muted" style="margin:0">Erste Anmeldung oder noch kein Passwort? Dann bist du hier richtig. <b style="color:var(--gold);font-weight:600">Ein Passwort brauchst du dafür nicht.</b></p>
      <label class="f" for="email">E-Mail-Adresse<input id="email" type="email" autocomplete="email" value="${esc(email)}"></label>
      <button class="btn" id="send-link">Code per E-Mail schicken</button>
      <button class="btn ghost" id="to-register">Noch kein Konto? Registrieren</button>`}
    ${err ? `<p class="err">${err}</p>` : ""}</div>
  </div>`;
  S._loginEmail = email;
}
async function otp(email, data){
  const { error } = await sb.auth.signInWithOtp({ email, options:{ emailRedirectTo: location.origin + location.pathname, shouldCreateUser:true, data } });
  if (error) return error.status===429 ? "Zu viele Versuche. Bitte in ein paar Minuten nochmal." : esc(error.message);
  return null;
}
async function sendLink(){
  const email = lc($("#email").value);
  if (!/^\S+@\S+\.\S+$/.test(email)) return loginView(email,false,"Bitte eine gültige E-Mail-Adresse eingeben.");
  $("#send-link").disabled = true;
  const { data: ok, error: e1 } = await sb.rpc("is_member", { e: email });
  if (e1) return loginView(email,false,esc(e1.message));
  if (!ok) return loginView(email,false,"Diese Adresse ist nicht freigeschaltet. Bist du neu? Dann tippe unten auf „Noch kein Konto? Registrieren“.");
  const er = await otp(email); if (er) return loginView(email,false,er);
  if (!storeGet("ldb-haspw")) storeSet("ldb-askpw",1);
  loginView(email,true);
}
async function register(){
  const name=$("#rg-name").value.trim(), nick=($("#rg-nick")?.value||"").trim().slice(0,40), handle=$("#rg-handle").value.trim().replace(/^@/,"").toLowerCase(), email=lc($("#email").value), ref=($("#rg-ref")?.value||"").trim().replace(/^@/,"").toLowerCase();
  S._reg={ name, nick, handle, ref };
  if (!name || !nick || !handle) return loginView(email,false,"Bitte deinen echten Namen, wie du genannt werden willst, und deinen TikTok-Namen eingeben.");
  if (!/^\S+@\S+\.\S+$/.test(email)) return loginView(email,false,"Bitte eine gültige E-Mail-Adresse eingeben.");
  $("#register").disabled = true;
  const { data: res, error } = await sb.rpc("register_check", { h:handle, e:email });
  if (error) return loginView(email,false,esc(error.message));
  if (res==="login"){ const er=await otp(email); if (er) return loginView(email,false,er); toast("Du hast schon ein Konto. Wir haben dir einen Anmelde-Code geschickt."); S._loginMode="login"; return loginView(email,true); }
  const msg = { not_on_list:`Der TikTok-Name <b>@${esc(handle)}</b> steht nicht auf unserer Liste. Prüf die Schreibweise oder melde dich bei deinem Manager.`,
    taken:`Der TikTok-Name <b>@${esc(handle)}</b> ist schon registriert. Wenn das nicht du warst, melde dich bitte bei deinem Manager.`,
    inactive:"Diese E-Mail-Adresse hat gerade keinen Zugang. Bitte melde dich bei deinem Manager.", missing:"Bitte alles ausfüllen." }[res];
  if (msg) return loginView(email,false,msg);
  storeSet("ldb-register", { name, nick, handle, email, ref });
  const er = await otp(email, ref ? { name, nick, handle, ref } : { name, nick, handle }); if (er) return loginView(email,false,er);
  storeSet("ldb-askpw",1); loginView(email,true);
}
async function pwLogin(){
  const email=lc($("#email").value), password=$("#pw").value;
  if (!/^\S+@\S+\.\S+$/.test(email)) return loginView(email,false,"Bitte eine gültige E-Mail-Adresse eingeben.");
  if (!password){ S._lway="code"; return loginView(email,false,"Noch kein eigenes Passwort? Kein Problem: Tippe auf „Code per E-Mail schicken“. Ein Passwort legst du danach in der App fest."); }
  $("#pw-login").disabled=true;
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return loginView(email,false,"E-Mail oder Passwort stimmt nicht. Noch kein eigenes Passwort festgelegt oder vergessen? Dann tippe auf „Kein Passwort oder vergessen? Code per E-Mail“.");
  storeSet("ldb-kicked",null); storeSet("ldb-haspw",1); storeSet("ldb-askpw",null);
}
function openPw(ask){
  const staff=!ask && S.real?.role!=="creator" && !S.viewAs;
  sheet(`${ask?`<div class="sh"><span class="eyebrow">Letzter Schritt</span><h2>Leg dein <em>Passwort</em> fest</h2></div>
    <p class="soft" style="margin:0">Du bist mit dem Code aus der E-Mail reingekommen. Leg jetzt ein eigenes Passwort fest, dann brauchst du beim nächsten Mal keinen Code mehr.</p>`:""}${staff?`<div class="sh"><span class="eyebrow">${esc(S.real.name||"")}</span><h2>Dein <em>Konto</em></h2></div>
    <div class="acct"><span class="avabtn hav big">${avaInner(S.real)}</span><label class="btn ghost small" for="av-file">${ic("i-cam")} Profilbild ${S.real.avatar?"ändern":"hochladen"}<input id="av-file" type="file" accept="image/*" hidden></label></div>
    ${S.me.role==="manager"?`<button class="btn ghost small" id="tour-open">${ic("i-compass")} App-Tour starten</button>`:""}
    ${S.real.role==="lead"?`<div class="actions"><button class="btn ghost small" data-tourprev="creator">${ic("i-compass")} Creator-Tour ansehen</button><button class="btn ghost small" data-tourprev="manager">${ic("i-compass")} Manager-Tour ansehen</button>${window.adventActive?.()?`<button class="btn ghost small" data-advdl="15">🎬 Overlay quer</button><button class="btn ghost small" data-advdl="15" data-advv="hoch">🎬 Overlay hoch</button>`:""}</div>`:""}
    <h3 style="margin:6px 0 0">Passwort festlegen</h3>`:ask?"":`<div class="sh"><span class="eyebrow">Schneller anmelden</span><h2>Passwort <em>festlegen</em></h2></div>`}
    <p class="muted" style="margin:0">Danach meldest du dich mit E-Mail und Passwort an, ohne Code. Dein Handy oder Browser kann sich das Passwort merken.</p>
    <form class="stack" id="pw-set-form" onsubmit="return false">
      <input type="email" name="username" autocomplete="username" value="${esc(S.real?.email||"")}" hidden>
      <label class="f" for="pw-new">Neues Passwort (mind. 8 Zeichen)<input id="pw-new" type="password" autocomplete="new-password" minlength="8"></label>
      <label class="f" for="pw-new2">Nochmal eingeben<input id="pw-new2" type="password" autocomplete="new-password" minlength="8"></label>
      <button class="btn" id="pw-save" type="submit">Passwort speichern</button></form>
    ${ask?`<button class="btn ghost" id="pw-later">Später</button>`:""}`);
}
/* Nach einer Anmeldung per Code einmal nach einem Passwort fragen, sobald keine Tour und kein anderes Fenster offen ist (Zofy 2.12.) */
let pwAskTried=false;
function pwAsk(){
  if (pwAskTried || !S.me || S.viewAs || window.__DEMO || !storeGet("ldb-askpw") || storeGet("ldb-haspw")) return;
  pwAskTried=true;
  const tryIt=n=>{ if (!S.me || !storeGet("ldb-askpw")) return; if (document.querySelector(".tour,#sheet.show") || S.openArea || S.qz){ if (n<200) setTimeout(()=>tryIt(n+1),1500); return; } storeSet("ldb-askpw",null); openPw(true); };
  setTimeout(()=>tryIt(0),2500);
}
/* Profil bearbeiten (Creator): echter Name + Rufname, TikTok-Name bleibt fest */
function openNames(){
  const m=S.me;
  sheet(`<div class="sh"><span class="eyebrow">Dein Profil</span><h2>Profil <em>bearbeiten</em></h2></div>
    <label class="f" for="nm-nick">Wie willst du genannt werden?<input id="nm-nick" type="text" maxlength="40" autocomplete="nickname" placeholder="z. B. Lena oder Lenchen" value="${esc(nickOf(m))}"></label>
    <p class="muted anohint">Diesen Namen sehen die anderen in der App, zusammen mit deinem TikTok-Namen.</p>
    <label class="f" for="nm-name">Dein echter Name<input id="nm-name" type="text" maxlength="80" autocomplete="name" value="${esc(m.name||"")}"></label>
    <p class="anonote">${ic("i-lock")}<span><b>Bleibt anonym.</b> Deinen echten Namen sehen nur die Agenturleitung und dein Manager. Andere Creator sehen ihn nie.</span></p>
    <label class="f" for="nm-handle">Dein TikTok-Name<input id="nm-handle" type="text" value="@${esc(String(m.handle||"").replace(/^@/,""))}" disabled></label>
    <p class="muted anohint">Der TikTok-Name kann nicht geändert werden, weil dein Zugang daran hängt. Hat er sich geändert? Sag deinem Manager Bescheid.</p>
    <button class="btn" id="names-save">Speichern</button>`);
}
async function saveNames(){
  const nm=$("#nm-name").value.trim().slice(0,80), nk=$("#nm-nick").value.trim().slice(0,40);
  if (!nm) return toast("Bitte deinen echten Namen eingeben. Er bleibt anonym.");
  if (!nk) return toast("Bitte eingeben, wie du genannt werden willst.");
  if (window.__DEMO) { closeSheet(); return toast("In der Demo wird nichts gespeichert."); }
  if (S.viewAs) { closeSheet(); return toast("In der Creator-Ansicht wird nichts gespeichert. Das kann nur der Creator selbst."); }
  $("#names-save").disabled=true;
  const { data, error } = await sb.rpc("save_my_names", { nm, nk });
  if (error || data!=="ok"){ $("#names-save").disabled=false; return toast(error?.message||"Das hat nicht geklappt."); }
  Object.assign(S.real, { name:nm, nick:nk }); const row=S.members.find(x=>x.email===S.real.email); if (row) Object.assign(row, { name:nm, nick:nk });
  closeSheet(); render(true); toast("Gespeichert ✓");
}
async function pwSave(){
  const a=$("#pw-new").value, b=$("#pw-new2").value;
  if (a.length<8) return toast("Bitte mindestens 8 Zeichen.");
  if (a!==b) return toast("Die beiden Passwörter sind nicht gleich.");
  if (window.__DEMO) { closeSheet(); return toast("In der Demo wird nichts gespeichert."); }
  $("#pw-save").disabled=true;
  const { error } = await sb.auth.updateUser({ password:a });
  if (error){ $("#pw-save").disabled=false; return toast(/weak|short|pwned|leak/i.test(error.message)?"Dieses Passwort ist zu leicht zu erraten. Bitte ein anderes wählen.":error.message); }
  storeSet("ldb-haspw",1); storeSet("ldb-askpw",null);
  closeSheet(); toast("Passwort gespeichert ✓ Ab jetzt kannst du dich damit anmelden.");
}
async function verifyCode(){
  const token = $("#code").value.replace(/\s/g,"");
  const { error } = await sb.auth.verifyOtp({ email:S._loginEmail, token, type:"email" });
  if (error) loginView(S._loginEmail,true,"Der Code stimmt nicht oder ist abgelaufen.");
}

/* ---------- Rahmen ---------- */
const ic = (n, cls="") => `<svg class="ico ${cls}" aria-hidden="true"><use href="#${n}"/></svg>`;
const LEAD_MORE = ["meldungen","bericht","auftraege","advent","lounge","wand","faq","nutzung","memory","geschenke","mwand","lvrank","team","fragen","personen","themenedit","akademie","recruit","anim","match","erfolge","mteam","rw","reg","bapps"];
function navItems(){
  const me=S.me;
  if (me.role==="creator") return [["start","i-home","Start"],["lernen","i-learn","Lernen"],["kalender","i-cal","Kalender"],["anim","i-spark","Animation"],...(S.noUpd5?[]:[["@kk","i-mail","Sag's uns"]]),["profil","i-user","Profil"]];
  const mine=new Set(myCreators().map(c=>c.email)), open=S.subs.filter(s=>s.points==null && mine.has(s.creator_email)).length;
  if (me.role==="manager") return [["uebersicht","i-home","Start"],["creator","i-people","Betreuung"],["bewerten","i-check","Bewerten",open],["kalender","i-cal","Kalender",bkNew()],["akademie","i-learn","Lernen"]];
  return [["uebersicht","i-home","Start"],["bewerten","i-check","Bewerten",open],["kalender","i-cal","Kalender"],...(S.real.role==="lead"?[["fuehrung","i-list","Führung"]]:[]),["bootcamp","i-learn","Bootcamp"]];
}
function navHtml(){
  const items=navItems(), cur = S.tab==="termine" ? "kalender" : S.me.role!=="creator" && LEAD_MORE.includes(S.tab) && items.some(x=>x[0]==="uebersicht") ? "uebersicht" : S.tab;
  return `<div class="bn" style="--n:${items.length}">${items.map(([k,i,l,n])=>`<button ${k==="@kk"?'id="kk-open"':`data-tab="${k}"`} aria-current="${cur===k?"page":"false"}"><span class="bi">${ic(i)}${n?`<i class="dot">${n}</i>`:""}</span>${l}</button>`).join("")}</div>`;
}
const ROLE_NAME = { lead:"Agenturleitung", manager:"Manager", creator:"Creator" };
function applyView(){
  const v=S.viewAs;
  if (!v) S.me = S.real;
  else if (v==="__preview") S.me = { email:"__preview", role:"creator", name:"Vorschau", handle:"creator-vorschau", preview:true, frame:S.previewFrame };
  else if (v.startsWith("mgr:")){ const m=member(v.slice(4)); S.me = m ? { ...m, role:"manager", _dual:true } : S.real; }
  else S.me = member(v) || S.real;
}
/* Zwei Ansichten (Zofy 28.12.): Streifen oben für Creator, die auch Manager sind (Häkchen "auch Manager").
   Leitung sieht ihn in der Vorschau ("Ansicht" > Creator oder Manager dieser Person) und kann dort ohne Speichern umschalten. */
function dualWho(){
  if (!S.viewAs) return S.real?._dual ? S.real : null;
  if (S.viewAs.startsWith("mgr:")) return S.me;
  return S.me?.role==="creator" && S.me.also_manager ? S.me : null;
}
function dualBar(){
  const d=dualWho(); if (!d) return "";
  const mgr=d.role==="manager";
  return `<div class="dualbar" role="group" aria-label="Ansicht wechseln"><span class="dl">Ansicht</span><div class="seg"><button data-dual="creator" aria-pressed="${!mgr}">${ic("i-user")} Creator</button><button data-dual="manager" aria-pressed="${mgr}">${ic("i-people")} Manager</button></div></div>`;
}
async function dualSwitch(v){
  const d=dualWho(), mgr=v==="manager"; if (!d || (d.role==="manager")===mgr) return;
  const reset=()=>Object.assign(S, { tab:null, creator:null, openArea:null, pend:null, qz:null, aDay:null });
  if (S.viewAs){ S.viewAs = mgr ? "mgr:"+d.email : d.email; reset(); S.tab = mgr ? "uebersicht" : "start"; return render(); }
  const btns=[...document.querySelectorAll("[data-dual]")]; btns.forEach(b=>b.disabled=true);
  const { error } = await sb.rpc("set_my_view", { mgr });
  if (error){ console.warn(error); btns.forEach(b=>b.disabled=false); return toast(/set_my_view|function|schema/i.test(error.message||"") ? "Das Umschalten braucht noch ein Datenbank-Update." : "Wechseln hat gerade nicht geklappt. Versuch's gleich nochmal."); }
  reset(); window.scrollTo(0,0);
  await load();
  toast(mgr ? "Du bist jetzt in der Manager-Ansicht." : "Du bist jetzt in der Creator-Ansicht.");
}
function switcher(){
  if (S.real?.role!=="lead") return "";
  const ms=S.members.filter(m=>m.role==="manager"||m.also_manager||(m.role==="lead"&&m.email!==S.real.email&&creators().some(c=>c.manager_email===m.email)));
  const opt=(v,l)=>`<option value="${esc(v)}" ${S.viewAs===v?"selected":""}>${esc(l)}</option>`;
  return `<label class="f" for="viewas">Ansicht<select id="viewas">
    ${opt("","Agenturleitung (alles)")}
    ${ms.length?`<optgroup label="Manager">${ms.map(m=>m.role==="creator"?opt("mgr:"+m.email,"Manager: "+label(m)+" (auch Creator)"):opt(m.email,"Manager: "+m.name)).join("")}</optgroup>`:""}
    <optgroup label="Creator">${opt("__preview","Creator: Vorschau (alle Themen offen)")}${allCreators().map(c=>opt(c.email,"Creator: "+label(c)+(c.bootcamp===false?" (nur Akademie)":""))).join("")}</optgroup>
  </select></label>
  ${S.viewAs?`<p class="viewnote">Du siehst die App gerade so wie ${S.viewAs==="__preview"?"ein Creator":esc(S.me.role==="creator"?label(S.me):S.me._dual?label(S.me)+" als Manager":S.me.name)}.${S.me.role==="creator"?" Abgeben ist hier gesperrt, Video und Handout kannst du durchklicken.":""}</p>`:""}
  ${S.needsUpdate?`<p class="err">Die Datenbank braucht noch das Update (update-2.sql). Bis dahin fehlen Startdatum, Fortschritt und Streak.</p>`:""}
  ${!S.needsUpdate&&(S.noExtras||S.noUpd5)?`<p class="err">Noch ein Datenbank-Update fehlt (${[S.noExtras&&"update-4.sql",S.noUpd5&&"update-5.sql"].filter(Boolean).join(", ")}).</p>`:""}`;
}
/* Zofy 2.12.: Nach "Zurück" wieder dorthin scrollen, wo man vorher war (für alle Rollen) */
const SCROLL_AT={}; let lastVK=null, restoreNext=false;
const viewKey = () => [S.me?.role, S.tab, S.openArea||"", S.creator||"", S.pend||"", S.qz?"qz":""].join("|");
document.addEventListener("click", e=>{ if (e.target.closest?.(".back")) restoreNext=true; }, true);
function render(keepScroll){
  if (lastVK) SCROLL_AT[lastVK]=window.scrollY;
  applyView();
  const me=S.me;
  const sw=$("#switch"); sw.innerHTML = dualBar() + switcher(); sw.hidden = !sw.innerHTML.trim();
  const st = me.role==="creator" && !me.preview ? streakInfo(me.email).cur : 0;
  who.innerHTML = me.role==="creator"
    ? `<button class="chip invchip" id="inv-open" aria-label="Streamer einladen">${ic("i-rocket")}<span>Einladen</span></button>${waBtn()}${rpBtn()}<button class="hbtn helpbtn" id="bot-open" aria-label="Fragen & Antworten" title="Fragen & Antworten">?</button>${S.noUpd9?`<button class="avabtn" data-tab="profil" aria-label="Mein Profil">${esc(initialOf(me))}</button>`:`<button class="avabtn rg" data-tab="profil" aria-label="Mein Profil">${hdrAva(me)}</button>`}`
    : `${waBtn()}${rpBtn()}<button class="hbtn helpbtn" id="bot-open" aria-label="Fragen & Antworten" title="Fragen & Antworten">?</button><button class="hbtn share" id="share-app" aria-label="App teilen" title="App teilen">${ic("i-share")}</button>${isTeamRole(S.real.role) && frameOf(S.real.email) ? `<button class="avabtn rg" id="pw-open" aria-label="Mein Konto" title="${esc(S.real.name)} · Passwort">${hdrAva(S.real)}</button>` : `<button class="avabtn hav" id="pw-open" aria-label="Mein Konto" title="${esc(S.real.name)} · Passwort">${avaInner(S.real)}</button>`}<button class="hbtn" id="logout" aria-label="Abmelden" title="Abmelden">${ic("i-power")}</button>`;
  if (me.role==="creator"){
    if (S.tab==="themen"){ S.tab="lernen"; S.learn="bootcamp"; }
    if (S.tab==="akademie"){ S.tab="lernen"; S.learn=S.learn==="quiz"?"quiz":"akademie"; }
    if (!["start","lernen","kalender","profil","anim","termine","match","erfolge","team","geschenke","memory","folgen","lounge","wand","advent","kr"].includes(S.tab)) S.tab="start";
  } else if (["start","lernen","profil","themen"].includes(S.tab) || (S.tab==="fuehrung" && S.real.role!=="lead") || S.tab==="mehr") S.tab = "uebersicht";
  if (me.role==="lead" && S.tab==="mehr") S.tab="uebersicht";
  { const tmp=document.createElement("div"); tmp.innerHTML=navHtml(); const old=bnav.querySelector(".bn"); if (old) old.replaceWith(tmp.firstElementChild); else bnav.appendChild(tmp.firstElementChild); }
  bnav.hidden = !!S.openArea || !!(S.qz && !S.qz.done);
  document.querySelector(".wrap").classList.toggle("wide", me.role !== "creator");
  let html;
  if (S.qz && !S.creator) html = quizView();
  else if (me.role==="creator") html = S.openArea ? topicView(S.areas.find(a=>a.n===S.openArea)) : ({ lernen:learnView, kalender:calendarView, profil:()=>profileView(me.email), anim:animView, termine:termView, match:matchView, erfolge:()=>winsView(false), team:teamView, geschenke:giftsView, memory:memoryView, folgen:followView, lounge:()=>loungeView(), wand:()=>wallView(), advent:()=>window.adventView?.()||"", kr:()=>window.krView?.()||"" }[S.tab] || startView)();
  else if (S.creator) html = creatorDetail(S.creator);
  else if (S.pend) html = pendingDetail(S.pend);
  else if (S.tab==="akademie") html = academyView();
  else if (S.tab==="kalender") html = calendarView();
  else if (S.tab==="termine") html = termView();
  else if (S.tab==="fuehrung" && S.real.role==="lead") html = leadView();
  else html = ({ bewerten:pendingView, auftraege:auftraegeView, creator:managerList, uebersicht:leadStart, bootcamp:leadOverview, fragen:()=>S.me.role==="lead"?feedbackView():pendingView(), personen:peopleView, themenedit:areaEditor, bapps:bappsView, recruit:recruitView, anim:animView, match:matchView, erfolge:()=>winsView(false), mwand:mwandView, geschenke:giftsView, memory:memoryView, mteam:mteamView, rw:rwView, reg:regView, team:teamView, lvrank:lvRankView, nutzung:nutzungView, bericht:berichtView,meldungen:reportsView, faq:faqView, stufen:stufenView, lounge:()=>loungeView(), wand:()=>wallView(), advent:()=>window.adventView?.()||"", kr:()=>window.krView?.()||"", bt:()=>window.btView?.()||"", fv:()=>window.fvView?.()||"" }[S.tab] || pendingView)();
  if (!S.openArea && !S.creator && !S.pend && !S.qz && !navItems().some(x=>x[0]===S.tab))
    html = `<button class="btn ghost small back" data-tab="${me.role==="creator"?"start":"uebersicht"}">← Zurück</button>`+html;
  view.innerHTML = html;
  const vk=viewKey();
  if (!keepScroll){ const y=restoreNext && vk!==lastVK ? SCROLL_AT[vk] : null; window.scrollTo(0, y||0); if (y) requestAnimationFrame(()=>window.scrollTo(0, y)); }
  restoreNext=false; lastVK=vk;
  afterRender(); watchAni(); fab(); useTrackView();
  hydrate().catch(console.error);
  window.tourAuto?.(); pwAsk();
  autoDraw(); frameNews(); bootNews(); bcRemind(); dualNews(); rpNews(); lookNews(); window.updNews?.(); frameVids(); window.adventIntro?.(); setTimeout(()=>window.ldaBrief?.(), 1200); fitNames(); reqPops();
  if (me.role!=="creator" && !S.noUpd67) setTimeout(reqPopup, 700);
}
/* Stufen-Titel (Newcomer, Rising Star …) neben dem Profilbild: Schrift so groß wie möglich, aber immer ganz lesbar (Zofy 2.12.) */
function fitNames(){
  document.querySelectorAll(".lvname").forEach(n=>{ n.style.fontSize=""; let f=parseFloat(getComputedStyle(n).fontSize)||23;
    while (n.scrollWidth>n.clientWidth+1 && f>10){ f-=1; n.style.fontSize=f+"px"; } });
}
addEventListener("resize", ()=>fitNames());
/* Neue Stufe mit Rahmen (Zofy 2.12.): die Belohnung wird beim Öffnen automatisch gezogen und der Rahmen sofort getragen,
   damit niemand erst den Knopf suchen muss. Wartet, bis kein anderes Fenster offen ist. */
let autoDrawT=null, autoDrawDone=false;
function autoDraw(){
  if (autoDrawDone || autoDrawT || S.noUpd28 || !S.me || S.me.role!=="creator" || S.viewAs || S.me.preview || S.real?.email!==S.me.email) return;
  const lv=drawsOpen(S.me.email).find(l=>lvVariants(l).some(v=>isFrame(v.path)));
  if (!lv){ autoDrawDone=true; return; }
  autoDrawT=setTimeout(()=>{ autoDrawT=null;
    if (document.querySelector("#sheet.show, .tour, #win.show") || S.openArea || S.qz) return autoDraw();
    autoDrawDone=true;
    if (needsQz(lv)) return rookieQzSheet(lv);
    drawReward(lv).catch(console.error); }, 3200);
}
/* Rookie-Aufstieg ohne Streamer-Typ-Quiz (Zofy 8.12.): erst zum Quiz auffordern, weil das Quiz den Rahmen-Weg festlegt.
   Das Fenster geht erst weg, wenn sich die Person entscheidet: Quiz starten oder zufällig ziehen lassen.
   Bricht sie das Quiz ab, kommt das Fenster sofort wieder. */
const needsQz = lv => !S.noUpd8 && lvVariants(lv).some(v=>isFrame(v.path)) && !qzRes(S.me.email,"streamer");
function rookieQzSheet(lv){
  const name=esc(LEVELS[lv-1]?.[1]||"");
  sheet(`<div class="drawsheet rkqz" style="${lvVars(lv-1)}"><span class="eyebrow">Stufe ${lv} erreicht 🎉</span><h2>Du bist jetzt <em>${name}</em>!</h2>
    <div class="drawbox"><div class="rkqz-els"><span>Feuer</span><span>Eis</span><span>Schatten</span><span>Natur</span></div><b>Welcher Weg ist deiner?</b></div>
    <p>Dein Profilrahmen und dein Weg durch die nächsten Stufen richten sich nach deinem <b>Streamer-Typ</b>. Mach jetzt das Quiz, dann passt alles zu dir. Dauert ca. 3 Minuten.</p>
    <button class="btn gold" data-rkqz-go="${lv}">Streamer-Typ-Quiz starten</button>
    <button class="btn ghost" data-lvdraw-now="${lv}">Ohne Quiz: zufällig ziehen lassen</button>
    <p class="muted rkqz-note">Ohne Quiz wird dein Weg zufällig gezogen und bleibt dann fest.</p></div>`, true, true);
}
/* Kling-Rahmen in großen Ansichten: eine Endlosschleife (leerer Ring -> Tier -> leerer Ring) als gestapeltes Alpha-Video.
   Sie startet an der Stelle des Standbilds (#t=…), deshalb springt nichts. Höchstens 2 Rahmen-Videos gleichzeitig. */
function frameVids(){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("svg[data-frvid]:not([data-frvon])").forEach(s=>{ s.dataset.frvon="1";
    if (document.querySelectorAll("canvas.frvcv").length>=2) return;
    const c=document.createElement("canvas"); c.className="frvcv"; c.setAttribute("aria-hidden","true"); s.after(c);
    if (s.dataset.froy) c.style.top=((-150+ +s.dataset.froy+30)/260*100).toFixed(3)+"%";   /* Rahmen mit oy sitzt tiefer (frames.js) */
    let ck=null;
    const back=()=>{ s.style.visibility=""; c.remove(); ck?.remove(); };
    const pl=playAlphaVideo(c, s.dataset.frvid, back, ()=>{ s.style.visibility="hidden"; }, true); if (!pl) return back();
    if (s.dataset.frclock) ck=frameClock(c, pl.v);
    /* data-fronce: genau eine Runde (10 s), dann steht wieder das Standbild an derselben Stelle */
    if (s.dataset.fronce) setTimeout(()=>{ pl.stop(); back(); }, 10000); });
}
/* Silvesterrahmen (Zofy 8.12.): goldene Art-déco-Uhrzeiger in der Mitte über dem Profilbild. Sie hängen an der Zeit des
   Rahmen-Videos: kurz vor 12 einblenden, der Minutenzeiger tickt in 5 Schritten auf 12, während im Clip die Stundenstriche
   aufleuchten, kurz halten, dann ausblenden, bevor die Party losgeht. Die Spitze des Minutenzeigers liegt am äußeren Rand
   des schwarzen Rings. Maße in % der Videofläche (Loch-Mitte 50 % / 57,5 %), Drehpunkt = Mitte der runden Kappe. */
function frameClock(cv, v){
  const el=document.createElement("div"); el.className="frvcv frclk"; el.setAttribute("aria-hidden","true");
  if (cv.style.top) el.style.top=cv.style.top;
  el.innerHTML=`<img src="frames/silvester-zeiger-h.webp" alt="" style="left:46.918%;top:39.846%;width:6.163%;height:19.786%;transform-origin:50% 89.23%">`+
    `<img src="frames/silvester-zeiger-m.webp" alt="" style="left:47.955%;top:31.926%;width:4.118%;height:27.648%;transform-origin:49.65% 92.5%">`;
  cv.after(el);
  const [h,m]=el.children, ease=x=>x<0?0:x>1?1:1-Math.pow(1-x,3);
  const tick=()=>{ if (!el.isConnected) return;
    const t=v.currentTime||0;
    const op=t<1||t>4.4?0:t<1.5?(t-1)/.5:t>3.7?(4.4-t)/.7:1;
    /* Minutenzeiger: von -30° (fünf Minuten vor) in 5 Ticks zu je 6°, jeder Tick schnappt kurz weiter */
    let mDeg=-30; if (t>1.5){ const k=Math.min(5,(t-1.5)/.16); const n=Math.floor(k), f=k-n; mDeg=-30+6*n+(n<5?6*ease(f*1.6):0); if (n>=5) mDeg=0; }
    const hDeg=t<1.5?-2.5:t>2.3?0:-2.5+2.5*ease((t-1.5)/.8);
    el.style.opacity=op.toFixed(3);
    h.style.transform=`rotate(${hDeg.toFixed(2)}deg)`; m.style.transform=`rotate(${mDeg.toFixed(2)}deg)`;
    requestAnimationFrame(tick); };
  tick(); return el;
}
/* Einmaliger Hinweis beim Öffnen: neuer Rahmen (Stufe, Abzeichen, Quiz, Bootcamp, Advent …). Neue Rahmen haben immer Vorrang
   und werden sofort getragen (Zofy 2.12.), zurückwechseln geht jederzeit im Rucksack. Gemerkt pro Gerät; auf einem neuen Gerät
   (noch nichts gemerkt) wird nur getragen, wenn gerade gar kein Rahmen an ist, damit eine bewusste Wahl nicht überschrieben wird. */
let frNewsDone=false, frNewsWait=null;
function frameNews(){
  if (frNewsDone || frNewsWait || !window.FRAMES || !S.me || !["creator","manager","lead"].includes(S.me.role) || S.viewAs || S.me.preview || S.real?.email!==S.me.email) return;
  const key="ldb-frseen-"+S.me.email, known=Array.isArray(storeGet(key)), seen=storeGet(key)||[], neu=myFrames(S.me.email).filter(f=>!seen.includes(f.k));
  if (!neu.length){ frNewsDone=true; return; }
  if (document.querySelector("#sheet.show, .tour") || S.openArea || S.qz){ frNewsWait=setTimeout(()=>{ frNewsWait=null; frameNews(); }, 1500); return; }
  /* Jeder neu verdiente Rahmen (Quiz, Stufe, Abzeichen, Advent …) bekommt sein eigenes Fenster, einer nach dem anderen. */
  const f=neu[0], typ=/^typ-/.test(f.k);
  storeSet(key, [...seen, f.k]); frNewsDone=neu.length<2;
  const bc=f.k==="bootcamp-ruine", mgr=isTeamRole(S.me.role);
  if (frameOf(S.me.email)!==f.k && FRAMES[f.k]?.wear!==false && (known || !S.me.frame) && !readOnly()){ [S.me, S.real, member(S.me.email)].forEach(m=>{ if (m && m.email===S.me.email) m.frame=f.k; }); MF.clear(); sb.rpc("set_frame",{ k:f.k }).then(r=>{ if (r.error) console.warn(r.error); }); }
  const cur=frameOf(S.me.email);
  const why=typ ? `Weil du das <b>Streamer-Typ-Quiz</b> gemacht hast, bekommst du den Rahmen <b>„${esc(FRAMES[f.k].name)}“</b>, passend zu deinem Ergebnis.`
                : bc ? `Glückwunsch, du hast das <b>Bootcamp bestanden</b>! Dafür bekommst du den Rahmen <b>„Schatzkammer“</b>, nur für Bootcamp-Absolventen. Deinen Bronze-Rahmen für TikTok und deine Urkunde findest du, wenn du auf dein Abzeichen <b>„Bestanden“</b> tippst.`
                : mgr ? `Diesen Rahmen gibt es <b>nur für unser Team</b>, also für Manager und Agenturleitung. Creator können ihn nicht bekommen. Damit sieht jeder sofort, wer zum Team gehört.`
                : `Du hast dir den Rahmen <b>„${esc(FRAMES[f.k].name)}“</b> verdient${f.from?` (${esc(f.from)})`:""}.`;
  const wear=cur===f.k ? (mgr ? `Du trägst ihn ab jetzt automatisch um dein Profilbild. Auch die anderen sehen ihn, zum Beispiel in der Lounge und in den Ranglisten.`
                              : `Du trägst ihn ab jetzt automatisch um dein Profilbild. Auch die anderen sehen ihn, zum Beispiel bei Geschenken, Followern und auf der Erfolge-Wand.`)
                       : `Du kannst ihn jederzeit statt deines jetzigen Rahmens tragen.`;
  sheet(`<div class="frnews"><span class="frprev big"><span class="lava">${avaInner(S.me)}</span>${frameSvg(f.k,150)}</span>
    <h2>Neuer Profilrahmen für dich!</h2><p>${why}</p><p>${wear}</p>
    <p class="muted">Alle deine Rahmen findest du ${mgr?`oben beim <b>Werkzeug</b> unter <b>Einstellungen</b> im <b>🎒 Rucksack</b>`:`in deinem <b>Profil</b> unter <b>🎒 Rucksack</b>`}. Dort tippst du an, welchen du trägst, oder gehst ohne Rahmen.</p>
    <div class="frnbtns"><button class="btn" data-frnews="bag">Zum Rucksack</button><button class="btn ghost" data-frnews="ok">Super!</button></div></div>`, true);
}
/* Bootcamp-Bewerbung (Zofy 2.12.): Pop-up höchstens einmal pro Woche bis zum Bewerbungsschluss, nur für Creator, die sich bewerben können.
   Wartet, bis andere Fenster (Rahmen, Tour, Ziehung) zu sind. Gemerkt pro Gerät und Woche. */
let bcNewsDone=false, bcNewsWait=null;
/* Info-Fenster (Zofy 28.12.): einmal erklären, dass Creator mit Häkchen "auch Manager" oben umschalten können */
let dualNewsDone=false, dualNewsWait=null;
function dualNews(){
  if (dualNewsDone || dualNewsWait || !S.real?._dual || S.viewAs) return;
  const key="ldb-dualnews-"+S.real.email;
  if (storeGet(key)){ dualNewsDone=true; return; }
  dualNewsWait=setTimeout(()=>{ dualNewsWait=null;
    if (autoDrawT || document.querySelector("#sheet.show, .tour, #win.show") || S.openArea || S.qz) return dualNews();
    dualNewsDone=true; storeSet(key, 1);
    sheet(`<div class="bcpop"><span class="bcic">${ic("i-people")}</span>
      <span class="eyebrow">Neu für dich</span><h2>Creator <em>und</em> Manager</h2>
      <p>Du bist bei uns beides. Ganz oben unter dem Logo schaltest du jetzt mit einem Tipp zwischen <b>Creator</b> und <b>Manager</b> um.</p>
      <p class="muted">Deine Punkte, dein Level und dein Fortschritt als Creator bleiben immer erhalten. Die App merkt sich deine letzte Ansicht.</p>
      <div class="frnbtns"><button class="btn gold" data-dualnews="ok">Alles klar</button></div></div>`, true);
  }, 1800);
}
/* Info-Fenster (Zofy 3.12.): einmal pro Person erklären, dass Probleme und Wünsche jetzt übers Werkzeug oben gehen */
let rpNewsDone=false, rpNewsWait=null;
function rpNews(){
  if (rpNewsDone || rpNewsWait || !S.me || S.noUpd40 || S.viewAs || S.me.preview || S.real?.email!==S.me.email || S.real?.role==="lead") return;
  const key="ldb-rpnews-"+S.me.email;
  if (storeGet(key)){ rpNewsDone=true; return; }
  rpNewsWait=setTimeout(()=>{ rpNewsWait=null;
    if ((!frNewsDone && window.FRAMES) || autoDrawT || bcNewsWait || document.querySelector("#sheet.show, .tour, #win.show") || S.openArea || S.qz) return rpNews();
    rpNewsDone=true; storeSet(key, 1);
    sheet(`<div class="bcpop"><span class="bcic">${ic("i-tool")}</span>
      <span class="eyebrow">Neu in der App</span><h2>Problem mit der App? <em>Sag es uns!</em></h2>
      <p>Oben neben dem Fragezeichen gibt es jetzt das <b>Werkzeug</b>. Darüber meldest du Probleme mit der App oder schickst uns Wünsche, mit Text und bis zu 3 Screenshots. Die Agenturleitung antwortet dir direkt dort.</p>
      <p class="muted">Dort findest du jetzt auch alle Einstellungen, zum Beispiel App installieren, App-Tour, Passwort und Abmelden.</p>
      <div class="frnbtns"><button class="btn gold" data-rpnews="go">Ansehen</button><button class="btn ghost" data-rpnews="ok">Alles klar</button></div></div>`, true);
  }, 2500);
}
/* Info-Fenster (Zofy 4.12.): einmal für alle erklären, dass es jetzt zwei Optiken gibt (Klassisch = Standard, Dunkel zum Ausprobieren) */
let lkNewsDone=false, lkNewsWait=null;
function lookNews(){
  if (lkNewsDone || lkNewsWait || !S.me || S.viewAs || S.me.preview || S.real?.email!==S.me.email) return;
  const key="ldb-looknews-"+S.me.email;
  if (storeGet(key)){ lkNewsDone=true; return; }
  lkNewsWait=setTimeout(()=>{ lkNewsWait=null;
    if ((!frNewsDone && window.FRAMES && S.me.role==="creator") || autoDrawT || bcNewsWait || rpNewsWait || document.querySelector("#sheet.show, .tour, #win.show") || S.openArea || S.qz) return lookNews();
    lkNewsDone=true; storeSet(key, 1);
    sheet(`<div class="bcpop"><span class="bcic">${ic("i-star")}</span>
      <span class="eyebrow">Neu in der App</span><h2>Wähl deinen <em>Look</em></h2>
      <p>Die App gibt es jetzt in zwei Optiken: <b>Klassisch</b> mit Funkeln, so wie du sie kennst, und neu <b>Dunkel</b>, schlicht und edel im Stil unseres Logos.</p>
      <p class="muted">Wechseln kannst du jederzeit oben beim Werkzeug unter „Einstellungen &amp; Hilfe“ → Optik. Die Wahl gilt auf diesem Gerät.</p>
      <div class="frnbtns"><button class="btn gold" data-looknews="mn">Dunkel ausprobieren</button><button class="btn ghost" data-looknews="classic">Klassisch behalten</button></div></div>`, true);
  }, 2500);
}
function bootNews(){
  if (bcNewsDone || bcNewsWait || !S.me || S.viewAs || S.real?.email!==S.me.email || !mayApply() || !applyUntil() || !startDate()) return;
  const key="ldb-bcpop-"+S.me.email+"-"+curRound();
  const last=applyLastDays(), val=last?"last-"+isoDay(new Date()):weekKey();
  if (storeGet(key)===val){ bcNewsDone=true; return; }
  bcNewsWait=setTimeout(()=>{ bcNewsWait=null;
    if ((!frNewsDone && window.FRAMES) || autoDrawT || document.querySelector("#sheet.show, .tour, #win.show, .brf") || S.openArea || S.qz) return bootNews();
    if (!mayApply()) { bcNewsDone=true; return; }
    bcNewsDone=true; storeSet(key, val);
    sheet(bcApplyHtml(last), true);
  }, 2500);
}
/* Letzte Chance (Zofy 28.12.): am Tag vor dem Bewerbungsschluss (2) und am Schlusstag (1) jeden Tag einmal,
   zusätzlich zum wöchentlichen Pop-up. Nur für Creator, die sich noch bewerben können. */
function applyLastDays(now=new Date()){
  const u=applyUntil(); if (!u) return 0;
  const d=Math.round((new Date(u.getFullYear(),u.getMonth(),u.getDate())-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/DAY);
  return d===0?1:d===1?2:0;
}
/* Vorschau für die Leitung (Einstellungen), speichert nichts */
function bcApplyPreview(k){
  if (!startDate() || !applyUntil()) return toast("Erst Startdatum und Bewerbungsschluss unter „Themen & Start“ setzen.");
  sheet(bcApplyHtml(k==="week"?0:k==="last1"?1:2), true);
}
function bcApplyHtml(last){
  const u=applyUntil(), days=Math.max(0, Math.ceil((u.getTime()-Date.now())/DAY));
  if (last){ const today=last===1;
    return `<div class="bcpop"><span class="bcic">${ic("i-learn")}</span>
      <span class="eyebrow">Letzte Chance · Bewerbung bis ${today?"heute":"morgen"}</span><h2>Hast du schon am <em>Bootcamp</em> teilgenommen?</h2>
      ${curRound()==="2027-01"?`<p>Wegen der vielen Neuzugänge haben wir den Bewerbungsschluss bis <b>${esc(fmtLong(u))}</b> verlängert.</p>`:""}
      <p>Das Bootcamp ist unser 4-Wochen-Programm für Creator: 8 Themen rund um deine Lives und Videos, und dein Manager gibt dir Feedback zu jeder Aufgabe.</p>
      <p>Wir empfehlen es dir wirklich. Es ist nicht zeitaufwendig: pro Woche 2 Themen mit kurzem Video, Quiz und einer Aufgabe, die du gut neben deinen Lives schaffst. Der perfekte Start ins neue Jahr!</p>
      ${bcExpect()}
      <div class="bcwhen"><span>📅 <b>${esc(roundText())}</b></span><span>⏳ Bewerben bis <b>${today?"heute":"morgen"}, 24 Uhr</b></span></div>
      <div class="frnbtns"><button class="btn gold" data-bcpop="go">Jetzt bewerben</button><button class="btn ghost" data-bcpop="later">Später</button></div></div>`; }
  return `<div class="bcpop"><span class="bcic">${ic("i-learn")}</span>
      <span class="eyebrow">Neu: Bewerbung offen</span><h2>${MONTHS[startDate().getMonth()]}-Bootcamp: <em>bist du dabei?</em></h2>
      <p>4 Wochen, 8 Themen, dein Manager gibt dir Feedback zu jeder Aufgabe.</p>
      ${bcExpect()}
      <div class="bcwhen"><span>📅 <b>${esc(roundText())}</b></span><span>⏳ Bewerben bis <b>${esc(fmtLong(u))}</b>${days<=7?` (noch ${days===0?"heute":days===1?"1 Tag":days+" Tage"})`:""}</span></div>
      <p class="muted">Erzähl uns kurz, wo du stehst und warum du mitmachen willst. Wir lesen jede Bewerbung persönlich.</p>
      <div class="frnbtns"><button class="btn gold" data-bcpop="go">Jetzt bewerben</button><button class="btn ghost" data-bcpop="later">Später</button></div></div>`;
}
/* Bootcamp-Erinnerungen als Pop-up (Zofy 20.12.): nur für angenommene Teilnehmer der laufenden Runde.
   Tag vor dem Start + Starttag, außerdem Samstag (Tag vor Abgabe) + Sonntag (Abgabetag) jeder Woche.
   Abgabe-Pop-ups nur, wenn in der Woche noch etwas offen ist. Einmal pro Tag und Gerät. */
let bcRemDone=false, bcRemWait=null;
function bcRemKind(now=new Date()){
  const s=startDate(); if (!s) return null;
  const day=isoDay(now), dayBefore=d=>{ const x=new Date(d); x.setDate(x.getDate()-1); return isoDay(x); };
  if (day===dayBefore(s)) return { k:"vorstart" };
  if (day===isoDay(s)) return { k:"start" };
  for (const w of weeks()){ const en=weekEnds(w); if (day===isoDay(en)) return { k:"heute", w }; if (day===dayBefore(en)) return { k:"morgen", w }; }
  return null;
}
function bcRemHtml(r, e){
  const wkAreas=w=>S.areas.filter(a=>a.week===w), names=as=>as.map(a=>`Thema ${a.n} „${esc(a.title)}“`).join(" und ");
  const box=(icon,eye,h,body,go)=>`<div class="bcpop"><span class="bcic">${ic(icon)}</span><span class="eyebrow">${eye}</span><h2>${h}</h2>${body}
    <div class="frnbtns"><button class="btn gold" data-bcpop="go">${go}</button><button class="btn ghost" data-bcpop="later">Später</button></div></div>`;
  const s=startDate(), w1=wkAreas(weeks()[0]), end1=weekEnds(weeks()[0]);
  if (r.k==="vorstart") return box("i-learn","Morgen geht's los","Dein Bootcamp startet <em>morgen</em>",
    `<p>Ab ${esc(fmtLong(s))} um 0 Uhr ist Woche 1 offen: ${names(w1)}.</p><p class="muted">Pro Thema: Video ansehen, kurzes Quiz, Handout, dann deine Aufgabe abgeben. Abgabe ist immer sonntags bis 24 Uhr.</p>${!snapOf(e,"vorher")?`<p class="muted">Tipp: Lade heute schon dein Vorher-Bild hoch, einen Screenshot von deinem kompletten TikTok-Profil.</p>`:""}`,
    !snapOf(e,"vorher")?"Vorher-Bild hochladen":"Zum Bootcamp");
  if (r.k==="start") return box("i-learn","Heute geht's los","Dein Bootcamp <em>startet heute</em>",
    `<p>Woche 1 ist jetzt offen: ${names(w1)}.</p><p class="muted">Abgabe für beide Themen ist ${esc(fmtLong(end1))} bis 24 Uhr. Dein Manager gibt dir Feedback zu jeder Aufgabe.</p>`,"Thema 1 starten");
  const open=wkAreas(r.w).filter(a=>!subOf(e,a.n)), en=weekEnds(r.w);
  return box("i-cal","Erinnerung · Woche "+r.w, r.k==="heute"?"Heute ist <em>Abgabe</em>":"Morgen ist <em>Abgabe</em>",
    `<p>${r.k==="heute"?"Bis heute":"Bis morgen, "+esc(fmtLong(en))+","} 24 Uhr: ${names(open.length?open:wkAreas(r.w))}.</p><p class="muted">${r.k==="heute"?"Auch wenn noch nicht alles perfekt ist: gib ab, was du hast. Dein Manager hilft dir weiter.":"Noch ein Tag Zeit. Plan dir heute oder morgen kurz Zeit für deine Abgabe ein."}</p>`,"Zur Abgabe");
}
function bcRemind(){
  if (bcRemDone || bcRemWait || !S.me || S.viewAs || S.me.preview || S.real?.email!==S.me.email || S.me.role!=="creator" || !inRound(S.me) || pastRound(S.me) || !S.areas.length) return;
  const r=bcRemKind(); if (!r){ bcRemDone=true; return; }
  if (r.w && !S.areas.some(a=>a.week===r.w && !subOf(S.me.email,a.n))){ bcRemDone=true; return; }
  const key="ldb-bcrem-"+S.me.email+"-"+isoDay(new Date());
  if (storeGet(key)){ bcRemDone=true; return; }
  bcRemWait=setTimeout(()=>{ bcRemWait=null;
    if ((!frNewsDone && window.FRAMES) || autoDrawT || bcNewsWait || document.querySelector("#sheet.show, .tour, #win.show, .brf") || S.openArea || S.qz) return bcRemind();
    bcRemDone=true; storeSet(key, 1);
    sheet(bcRemHtml(r, S.me.email), true);
  }, 2500);
}
/* Vorschau für die Leitung (Einstellungen), speichert nichts */
function bcRemPreview(k){
  const s=startDate(), w=weeks()[0]; if (!s || !w) return toast("Erst ein Startdatum unter „Themen & Start“ setzen.");
  sheet(bcRemHtml({ k, w }, "__preview__"), true);
}
function initSortables(){
  if (!window.Sortable || S.viewAs || S.me?.role!=="lead") return;
  document.querySelectorAll("[data-sortable]").forEach(el=>{
    if (el._sortable) return;
    el._sortable=Sortable.create(el,{ handle:".drag", animation:150, ghostClass:"sghost", chosenClass:"schosen", delay:0,
      onEnd:()=>saveOrder([...el.children].map(c=>c.dataset.sid).filter(Boolean)) });
  });
}
async function saveOrder(ids){
  if (ids.length<2) return;
  const cur=ids.map(id=>S.extras.find(x=>x.id===id)?.sort??0), base=Math.min(...cur);
  const ch=ids.map((id,i)=>[id,base+i]).filter(([id,v])=>(S.extras.find(x=>x.id===id)?.sort??0)!==v || new Set(cur).size<cur.length);
  if (!ch.length) return;
  const rs=await Promise.all(ch.map(([id,v])=>sb.from("extras").update({ sort:v }).eq("id",id)));
  const bad=rs.find(r=>r.error); if (bad) { fail(bad.error); await refresh(); return render(true); }
  ch.forEach(([id,v])=>{ const x=S.extras.find(y=>y.id===id); if (x) x.sort=v; });
  S.extras.sort((a,b)=>(a.sort??0)-(b.sort??0) || String(a.created_at||"").localeCompare(String(b.created_at||"")));
  render(true); toast("Reihenfolge gespeichert.");
}
function afterRender(){
  initSortables();
  watchVideos();
  const ring=$(".ring .arc");
  if (ring){
    const target=+ring.dataset.off, full=+ring.dataset.full, val=$(".ring b"), pts=+val.dataset.v;
    if (!S.ringShown){
      S.ringShown=true; ring.style.strokeDashoffset=full; val.textContent="0";
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ ring.style.strokeDashoffset=target; }));
      const t0=performance.now(); const step=t=>{ const k=Math.min(1,(t-t0)/1400); val.textContent=Math.round(pts*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(step); }; requestAnimationFrame(step);
    }
  }
  S.justUnlocked=null;
  const pr=$(".path.prereveal");
  if (pr){
    const io=new IntersectionObserver(es=>{ if (es.some(x=>x.isIntersecting)){ io.disconnect(); pr.classList.add("reveal"); setTimeout(confetti, 500); } },{ threshold:.15 });
    io.observe(pr);
    setTimeout(()=>{ const r=pr.getBoundingClientRect(); if (r.top>innerHeight*.6) window.scrollTo({ top:scrollY+r.top-90, behavior:"smooth" }); }, 1300);
  }
}

/* ---------- Creator: Start ---------- */
function ringSvg(pts, max){
  const r=44, C=2*Math.PI*r, off=C*(1-Math.min(1,pts/(max||16)));
  const ang=(10/(max||16))*2*Math.PI, mx=50+r*Math.cos(ang), my=50+r*Math.sin(ang);
  return `<div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6a8f7"/><stop offset=".5" stop-color="#d6409f"/><stop offset="1" stop-color="#9b2fc9"/></linearGradient></defs>
    <circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="8"/>
    <circle class="arc" cx="50" cy="50" r="${r}" fill="none" stroke="url(#rg)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" style="stroke-dashoffset:${off.toFixed(2)}" data-off="${off.toFixed(2)}" data-full="${C.toFixed(2)}"/>
    ${max>=10?`<circle cx="${mx.toFixed(2)}" cy="${my.toFixed(2)}" r="3.4" fill="#FFB017" stroke="#060208" stroke-width="1.5"/>`:""}
  </svg><div class="val"><div><b data-v="${pts}">${pts}</b><small>von ${max}</small></div></div></div>`;
}
function flipHtml(ms){
  ms=Math.max(0,ms); const d=Math.floor(ms/DAY), h=Math.floor(ms%DAY/36e5), m=Math.floor(ms%36e5/6e4), s=Math.floor(ms%6e4/1e3);
  return [[d,"Tage"],[h,"Std"],[m,"Min"],[s,"Sek"]].map(([v,l])=>`<span data-u="${l}">${pad(v)}<small>${l}</small></span>`).join("");
}
function tick(){
  for (const el of document.querySelectorAll("[data-flip]")){
    const ms=+el.dataset.flip-Date.now();
    if (ms<=0){ el.removeAttribute("data-flip"); render(true); return; }
    const vals=flipHtml(ms).match(/<span[^>]*>(\d+)/g).map(x=>x.replace(/.*>/,""));
    el.querySelectorAll("span").forEach((sp,i)=>{ const node=sp.firstChild; if(node && node.nodeValue!==vals[i]){ node.nodeValue=vals[i]; sp.classList.remove("tick"); void sp.offsetWidth; sp.classList.add("tick"); } });
  }
}
function heroText(e, pts, done){
  const n=S.areas.length;
  if (done>=n && n) return pts>=10 ? ["Bootcamp bestanden!","Du hast es geschafft. Wir sind mega stolz auf dich."] : ["Alles abgegeben!","Dein Manager vergibt noch die letzten Punkte."];
  if (pts>=10) return ["10 Punkte geknackt!","Du hast bestanden. Hol dir jetzt noch den Rest."];
  if (!done) return ["Los geht's!","Starte mit Thema 1. Jedes Thema bringt bis zu 2 Punkte."];
  return [`${done} von ${n} Themen erledigt`,`Ab 10 Punkten hast du bestanden. Noch ${Math.max(0,10-pts)} bis zum Ziel.`];
}
function creatorHome(){
  const e=S.me.email, pts=total(e), done=S.subs.filter(s=>s.creator_email===e).length;
  const fresh=newBadges(e), bs=badgesFor(e);
  if (fresh.size) setTimeout(()=>toast("Neues Abzeichen: "+bs.filter(b=>fresh.has(b.k)).map(b=>b.ic+" "+b.t).join(", ")),600);
  const [ht, hp]=heroText(e, pts, done), hello=new Date().getHours()<11?"Guten Morgen":new Date().getHours()<18?"Hey":"Guten Abend";
  let h = `<div class="panel"><div class="hero">${ringSvg(pts, maxPts())}<div><p><b>${esc(ht)}</b>${esc(hp)}</p>
    <button class="chip" data-tab="profil">${ic("i-star")} ${bs.filter(b=>b.on).length} von ${bs.length} Abzeichen</button></div></div></div>`;
  h += reminderBlock(e);
  if (!snapOf(e,"vorher") && !S.noUpd5) h += snapBlock(e);
  // Weg
  const states=S.areas.map(a=>areaState(e,a));
  const curIdx=states.findIndex(s=>s==="open");
  const doneCount=states.filter(s=>s==="done"||s==="wait").length;
  const fill=S.areas.length ? Math.round(doneCount/S.areas.length*100) : 0;
  let flipDone=false;
  const rv=S.revealPath; S.revealPath=false; let ri=0;
  h += `<div class="path ${rv?"prereveal":""}" style="--fill:${fill}%">`;
  for (const w of weeks()){
    const old=pastRound(S.me), o=old?null:weekOpens(w), en=old?null:weekEnds(w), later=o && Date.now()<o.getTime();
    h += `<div class="wkh" style="--i:${ri++}"><span>WOCHE ${w}</span>${o?`<small class="muted">${fmtD(o)} bis ${fmtD(en)}</small>`:""}</div>`;
    if (later && !flipDone && !S.me.preview){ flipDone=true;
      h += `<div class="panel flipbox"><small class="muted">Woche ${w} öffnet in</small><div class="flip" data-flip="${o.getTime()}">${flipHtml(o.getTime()-Date.now())}</div></div>`; }
    for (const a of S.areas.filter(x=>x.week===w)){
      const i=S.areas.indexOf(a), st=states[i], s=subOf(e,a.n);
      const cls = st==="done"?"done":st==="wait"?"wait":i===curIdx?"cur":st==="open"?"":"lock";
      const right = st==="done" ? `<span class="pts">${s.points} P</span>` : st==="wait" ? `<span class="waitlbl">wird geprüft</span>`
        : st==="open" ? `<span class="go">${i===curIdx?"Jetzt starten":"Öffnen"}</span>` : `<span class="muted" aria-hidden="true">🔒</span>`;
      const sub = st==="time" ? `Öffnet ${fmtD(weekOpens(a.week))} um 0 Uhr` : st==="lock" ? `Nach Thema ${S.areas[i-1]?.n}` : st==="wait" ? `Abgegeben ${fmtAgo(s.submitted_at)}` : st==="done" ? (s.points===2?"Volle Punktzahl":"Bewertet") : "Video, Handout, Aufgabe";
      h += `<button class="stop ${cls}" style="--i:${ri++}" data-area="${a.n}" data-state="${st}" ${st==="lock"||st==="time"?'aria-disabled="true"':""}>
        <span class="node">${st==="done"||st==="wait"?"✓":a.n}</span>
        <span class="t"><b>${esc(a.title)}</b><small>${esc(sub)}</small></span>${right}</button>`;
    }
  }
  h += `</div>`;
  if (!S.areas.length) h += `<p class="muted">Noch keine Themen angelegt.</p>`;
  h += surveyBlock(e) + (snapOf(e,"vorher")||S.noUpd5 ? snapBlock(e) : "") + extrasBlock(e);
  return h;
}

/* ---------- Begrüßung beim ersten Öffnen ---------- */
function welcomeExtra(){
  /* hochgeladenes Video ODER YouTube-Link (9.12.: Lehrvideos ziehen nach YouTube um, spart Supabase-Datenvolumen) */
  const vs=S.extras.filter(x=>x.kind!=="reward" && audOf(x)==="bootcamp" && x.area==null && (isVid(x.path) || (x.path==="youtube" || !x.path) && !!ytId(x.link)));
  return vs.find(x=>/begr/i.test(x.title)) || vs[0];
}
function introKey(){ return "ldb-intro-"+S.me.email; }
function needIntro(){
  return S.tab==="lernen" && S.learn==="bootcamp" && introPending();
}
function introPending(){
  if (!welcomeExtra()) return false;
  if (S.showIntro) return true;
  const e=S.me.email;
  if (S.viewAs ? S.introSeenView?.[e] : storeGet(introKey())) return false;
  return !S.progress.some(p=>p.creator_email===e) && !S.subs.some(s=>s.creator_email===e);
}
function introView(){
  const w=welcomeExtra(), e=S.me.email;
  const more=S.extras.filter(x=>x.kind!=="reward" && !x.variant && x.level==null && !x.on_request && x.id!==w.id &&((audOf(x)==="bootcamp") || (audOf(x)==="all" && x.area==null)));
  const seen=storeGet("ldb-extras-"+e)||[], ok=S.introOk || S.showIntro || S.me.preview || !!S.viewAs;
  return `<div class="intro">
  <div class="stack"><span class="eyebrow">Willkommen im LIVEdream Creator Bootcamp</span><h1>Schön, dass du da bist, <em>${esc(firstName(S.me))}</em></h1>
    <p class="muted">Bevor dein Weg startet: Schau dir kurz die Begrüßung an. Da erfährst du, wie das Bootcamp abläuft.</p></div>
  <div class="panel stack"><div class="video">${isVid(w.path) ? `<video data-video="${esc(w.path)}" data-intro="1" controls playsinline preload="metadata"></video>`
    : `<iframe id="intro-yt" data-intro="1" src="https://www.youtube-nocookie.com/embed/${esc(ytId(w.link))}?rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="Begrüßung" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`}</div>
    <ol class="introsteps"><li><b>8 Themen in 4 Wochen</b><small class="muted">Jeden Montag um 0 Uhr öffnen 2 neue Themen.</small></li>
      <li><b>Video, Quiz, Handout, Aufgabe</b><small class="muted">So läuft jedes Thema ab.</small></li>
      <li><b>Bis Sonntag 24 Uhr abgeben</b><small class="muted">Bis zu 2 Punkte pro Thema, ab 10 Punkten bestanden.</small></li></ol></div>
  ${more.length?`<div class="stack"><div class="wkh"><span>EXTRAS</span><small class="muted">Gut zu wissen, ohne Punkte</small></div><div class="extras">${more.map(x=>extraCard(x,seen)).join("")}</div></div>`:""}
  <div class="introgo"><button class="btn ${ok?"pulse":""}" id="intro-go" ${ok?"":"disabled"}>${ok?"Weiter zum Bootcamp":"Erst das Video ansehen"}</button>
    <small class="muted" id="intro-hint">${ok?"":"Der Knopf geht auf, sobald du das Video fast ganz gesehen hast."}</small></div></div>`;
}
function introFinish(){
  if (S.viewAs) (S.introSeenView ||= {})[S.me.email]=true; else storeSet(introKey(), new Date().toISOString());
  const again=S.showIntro; S.showIntro=false;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (again || reduce){ S.ringShown=false; render(); return; }
  const fx=document.createElement("div"); fx.className="introfx";
  fx.innerHTML=`<div class="fxin"><span class="eyebrow">Dein Weg beginnt</span><b>Woche <em>1</em></b><i></i></div>`;
  document.body.appendChild(fx);
  requestAnimationFrame(()=>fx.classList.add("on"));
  setTimeout(()=>{ S.revealPath=true; S.ringShown=false; render(); fx.classList.add("out"); }, 1500);
  setTimeout(()=>fx.remove(), 2200);
}

const fileKind = p => isVid(p)?"Video":/\.pdf$/i.test(p||"")?"PDF":/\.(png|jpe?g|webp|gif)$/i.test(p||"")?"Bild":/\.zip$/i.test(p||"")?"Paket (ZIP)":"Datei";
const isVid = p => /\.(mp4|mov|webm|m4v)$/i.test(p||"");
/* Vorschaubild für hochgeladene Videos: Bild aus dem Video (bei 1 Sek.) wird als <video>.jpg daneben gespeichert */
const posterOf = p => p+".jpg";
function grabFrame(src){
  return new Promise((res,rej)=>{
    const v=document.createElement("video"), done=(f,x)=>{ clearTimeout(t); v.removeAttribute("src"); v.load(); f(x); };
    const t=setTimeout(()=>done(rej,new Error("timeout")),20000);
    v.crossOrigin="anonymous"; v.muted=true; v.playsInline=true; v.preload="auto";
    v.onloadedmetadata=()=>{ v.currentTime=Math.min(1, (v.duration||2)*0.1); };
    v.onseeked=()=>{ try{ const w=Math.min(720,v.videoWidth||720), h=Math.round(w*(v.videoHeight||1280)/(v.videoWidth||720)), c=document.createElement("canvas"); c.width=w; c.height=h;
      c.getContext("2d").drawImage(v,0,0,w,h); c.toBlob(b=>b?done(res,b):done(rej,new Error("leer")),"image/jpeg",.8); } catch(e){ done(rej,e); } };
    v.onerror=()=>done(rej,new Error("video"));
    v.src=src;
  });
}
async function savePoster(path, src){
  try{ const b=await grabFrame(src); const r=await sb.storage.from("unterlagen").upload(posterOf(path), b, { contentType:"image/jpeg", upsert:true }); if (r.error) throw r.error; return b; }
  catch(e){ console.warn("Vorschaubild", path, e); return null; }
}
/* Vorschaubild eines hochgeladenen Videos selbst austauschen (Leitung) */
let vcSeq=0;
const vCoverBtn = path => { const id="vc-"+(++vcSeq); return `<label class="chip" for="${id}" style="cursor:pointer">${ic("i-cam")} Vorschaubild<input id="${id}" data-vcover="${esc(path)}" type="file" accept="image/*" hidden></label>`; };
async function setVideoCover(path, f){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (!f) return;
  try{
    toast("Vorschaubild wird hochgeladen …");
    const url=URL.createObjectURL(f), img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error("Bild konnte nicht gelesen werden.")); i.src=url; });
    const sc=Math.min(1, 720/Math.max(img.naturalWidth,img.naturalHeight)), c=document.createElement("canvas");
    c.width=Math.round(img.naturalWidth*sc); c.height=Math.round(img.naturalHeight*sc); c.getContext("2d").drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url);
    const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.85));
    const u=await sb.storage.from("unterlagen").upload(posterOf(path), blob, { contentType:"image/jpeg", upsert:true }); if (u.error) throw u.error;
    navigator.serviceWorker?.controller?.postMessage({ type:"lda-media-drop", paths:["unterlagen/"+posterOf(path)] });
    render(true); toast("Vorschaubild gespeichert ✓ (kann ein paar Minuten zwischengespeichert sein)");
  } catch(e){ fail(e); }
}
const posterTried=new Set();
function backfillPoster(path, url){
  if (S.me?.role!=="lead" || S.viewAs || window.__DEMO || posterTried.has(path)) return Promise.resolve(null);
  posterTried.add(path); return savePoster(path, url);
}
const ytId = u => (String(u||"").match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)||[])[1];
/* Akademie-Inhalte, die ein Creator wirklich sehen und antippen kann (zählen für EP und den Punkt auf der Kachel):
   ohne Belohnungen, Varianten, Stufen-Freischaltungen und Bootcamp-/Team-Inhalte; TikTok-Videos nur mit Link */
const akItems = () => S.extras.filter(x=>x.kind!=="reward" && !x.variant && x.level==null && audOf(x)==="all" && !x.on_request
  && !(isLgCat(x.category) && x.path && x.path!=="youtube")
  && (x.kind==="tiktok" ? !!x.link : !!(ytId(x.link) || (x.path && x.path!=="youtube"))));
function akSeen(id){
  /* Stufen-Freischaltungen, Rahmen-Varianten und Belohnungen bringen nie EP und zählen nicht als „neu“ (Zofy 9.12.) */
  const xx=S.extras.find(x=>String(x.id)===String(id)); if (xx && (xx.level!=null || xx.variant || xx.kind==="reward" || xx.on_request)) return; /* auch „nur auf Anfrage“: nie EP, nie „neu“ (Zofy 15.12.) */
  award("extra", String(id)).then(n=>{ if (n) render(true); });
  if (S.viewAs || !S.me) return;
  const k="ldb-extras-"+S.me.email, seen=storeGet(k)||[]; if (!seen.includes(id)){ seen.push(id); storeSet(k,seen); setTimeout(()=>render(true),400); }
}
/* ---------- Unterlagen nur auf Anfrage (Zofy 15.12.: Setup-Anleitung GoXLR + LIVE Studio) ----------
   Gesperrt mit Schloss, Anfrage geht nur an die Leitungsperson, die sie hochgeladen hat. Freigabe bleibt dauerhaft.
   Keine EP, kein „Neu“, zählt nicht für den Punkt auf der Kachel. */
/* In „Creator: Vorschau“ läuft alles nur lokal (S.prevReqs / S.prevAsk), damit die Leitung den Ablauf ansehen kann */
const myReqs = () => S.me?.preview ? (S.prevReqs ||= []) : (S.xreqs||[]).filter(r=>r.email===S.me?.email);
const myReq = id => myReqs().find(r=>String(r.extra_id)===String(id));
const prvGet = k => S.me?.preview ? (S.prevAsk ||= {})[k] : storeGet(k);
const prvSet = (k, v) => { if (S.me?.preview) (S.prevAsk ||= {})[k]=v; else storeSet(k, v); };
const reqOwner = x => !!(x?.on_request && S.real?.role==="lead" && S.real.email && String(x.owner_email||"").toLowerCase()===S.real.email.toLowerCase());
const openReqs = () => (S.xreqs||[]).filter(r=>r.status==="offen" && reqOwner(S.extras.find(x=>String(x.id)===String(r.extra_id))));
function reqCard(x){
  /* Manager haben immer Zugang (Zofy 15.12.: um es ihren Creatorn zu erklären) */
  if (S.me?.role==="manager") return `<button type="button" class="doc" data-view="${esc(x.path)}" data-vt="${esc(x.title)}" data-vmark="1"><span class="paper"></span><span><b>${esc(x.title)} <span class="tag">Für Manager offen</span></b><small class="muted">${fileKind(x.path)} · ansehen · Creator bekommen sie nur auf Anfrage${x.note?" · "+esc(x.note):""}</small></span></button>`;
  const r=myReq(x.id), st=r?.status;
  if (st==="frei") return `<button type="button" class="doc" data-view="${esc(x.path)}" data-vt="${esc(x.title)}" data-vmark="1"><span class="paper"></span><span><b>${esc(x.title)} <span class="tag">Freigeschaltet</span></b><small class="muted">${fileKind(x.path)} · ansehen · nur für dich${x.note?" · "+esc(x.note):""}</small></span></button>`;
  const sub = st==="offen" ? "Angefragt · die Leitung prüft deine Anfrage" : st==="abgelehnt" ? "Nicht freigegeben · tippen, um neu anzufragen" : "Nur auf Anfrage · tippen, um Zugang anzufragen";
  return `<button type="button" class="doc reqdoc" data-xreq="${esc(x.id)}"><span class="paper lock">${ic("i-lock")}</span><span><b>${esc(x.title)}</b><small class="muted">${sub}${x.note?" · "+esc(x.note):""}</small></span></button>`;
}
const REQ_HINT = `<p>Diese Unterlage ist, genau wie alle anderen Unterlagen der LIVEdream Academy, <b>nicht zur Weitergabe bestimmt</b>. Bitte nicht abfotografieren, nicht teilen und nicht weiterschicken.</p>
  <p>Zugang bekommen nur diejenigen, die <b>wirklich mit diesem Setup streamen</b>. Nach der Freigabe kannst du sie jederzeit in der Akademie ansehen.</p>`;
function reqSheet(id, fromAsk){
  const x=S.extras.find(e=>String(e.id)===String(id)); if (!x) return;
  const st=myReq(id)?.status;
  if (st==="offen") return sheet(`<div class="bcpop"><span class="bcic">${ic("i-lock")}</span><span class="eyebrow">Nur auf Anfrage</span><h2>${esc(x.title)}</h2>
    <p>Deine Anfrage ist angekommen. Sobald sie freigegeben ist, bekommst du hier in der App Bescheid.</p>
    <div class="frnbtns"><button class="btn ghost" data-xreqx="1">Alles klar</button>${S.me.preview?`<button class="btn small" data-xsim="${esc(x.id)}">Vorschau: Freigabe simulieren</button>`:""}</div></div>`, true);
  sheet(`<div class="bcpop"><span class="bcic">${ic("i-lock")}</span><span class="eyebrow">Nur auf Anfrage</span><h2>${esc(x.title)}</h2>
    ${REQ_HINT}
    <label class="chk"><input type="checkbox" id="xreq-ok"> Ich streame mit diesem Setup und gebe die Unterlage nicht weiter.</label>
    <div class="frnbtns"><button class="btn gold" data-xreqgo="${esc(x.id)}">Zugang anfragen</button><button class="btn ghost" data-xreqx="1">${fromAsk?"Doch nicht":"Abbrechen"}</button></div></div>`, true);
}
async function reqSend(id){
  if (!$("#xreq-ok")?.checked) return toast("Bitte erst das Häkchen setzen.");
  const done = () => sheet(`<div class="bcpop"><span class="bcic">${ic("i-check")}</span><span class="eyebrow">Anfrage gesendet</span><h2>Danke!</h2>
    <p>Deine Anfrage ist bei der Leitung. Sobald sie freigegeben ist, bekommst du hier in der App Bescheid und findest die Unterlage in der Akademie.</p>
    <div class="frnbtns"><button class="btn ghost" data-xreqx="1">Alles klar</button>${S.me.preview?`<button class="btn small" data-xsim="${esc(id)}">Vorschau: Freigabe simulieren</button>`:""}</div></div>`, true);
  if (S.me.preview){ S.prevReqs=(S.prevReqs||[]).filter(r=>String(r.extra_id)!==String(id)).concat({ extra_id:id, email:S.me.email, status:"offen", created_at:new Date().toISOString() });
    closeSheet(true); render(true); toast("Vorschau: nichts gespeichert."); return done(); }
  if (S.viewAs || readOnly()) { closeSheet(true); return toast("In der Ansicht wird nichts gespeichert."); }
  const old=myReq(id);
  if (old && old.status==="abgelehnt"){ const d=await sb.from("extra_requests").delete().eq("extra_id",id).eq("email",S.me.email); if (d.error) return fail(d.error); }
  const r=await sb.from("extra_requests").insert({ extra_id:id, email:S.me.email });
  if (r.error && !/duplicate/i.test(r.error.message||"")) return fail(r.error);
  closeSheet(true); await refresh(); render(true); done();
}
async function reqDecide(id, email, status){
  if (S.viewAs) return toast("In der Ansicht wird nichts gespeichert.");
  const r = status==="weg" ? await sb.from("extra_requests").delete().eq("extra_id",id).eq("email",email)
                           : await sb.from("extra_requests").update({ status }).eq("extra_id",id).eq("email",email);
  if (r.error) return fail(r.error);
  await refresh(); render(true); toast(status==="frei"?"Freigegeben.":status==="weg"?"Zugang entzogen.":"Abgelehnt.");
}
/* Wasserzeichen im Betrachter: @Name der Person, damit weitergegebene Fotos zuzuordnen sind */
const reqMark = () => { const h=String(S.me?.handle||"").replace(/^@/,""); return (h?"@"+h:"LIVEdream")+" · nur für dich"; };
/* Einmal-Frage an alle (Zofy 15.12.): Ja / Nein / Vielleicht später (kommt nach 7 Tagen einmal wieder) */
const askKey = id => "ldb-xask-"+id+"-"+S.me.email;
function reqAskAnswer(id, a){
  const k=askKey(id), o=prvGet(k)||{};
  prvSet(k, { a, t:Date.now(), again:o.again || (o.a==="spaeter" ? 1 : 0) });
  if (a==="ja") return reqSheet(id, true);
  closeSheet(true);
  toast(a==="spaeter" ? "Okay, wir fragen dich später nochmal. Du findest sie auch in der Akademie." : "Alles klar. Falls du es dir anders überlegst: Du kannst sie jederzeit in der Akademie anfragen.");
}
const popBusy = () => !!(document.querySelector("#sheet.show, .tour, #win.show, #viewer") || S.openArea || S.qz);
let reqPopWait=null;
function reqPops(){
  /* Besitzerin (Zofy): neue Anfragen einmal als Pop-up, danach Punkt an „Akademie & Inhalte“ */
  if (!reqPopWait && S.me && !S.viewAs && S.real?.role==="lead" && S.me.role==="lead"){
    const k="ldb-xreqnew-"+S.real.email, told=storeGet(k)||[], nu=openReqs().filter(r=>!told.includes(r.extra_id+"|"+r.email));
    if (!nu.length) return;
    reqPopWait=setTimeout(()=>{ reqPopWait=null;
      if (popBusy()) return setTimeout(reqPops, 2500);
      storeSet(k, told.concat(nu.map(r=>r.extra_id+"|"+r.email)));
      const names=nu.map(r=>{ const m=member(r.email); return m?.handle?"@"+String(m.handle).replace(/^@/,""):(m?.nick||"jemand"); });
      sheet(`<div class="bcpop"><span class="bcic">${ic("i-lock")}</span><span class="eyebrow">Neue Anfrage${nu.length>1?"n":""}</span>
        <h2>${nu.length} ${nu.length>1?"Personen möchten":"Person möchte"} Zugang</h2>
        <p>${names.map(esc).join(", ")}</p><p class="muted">Freigeben oder ablehnen kannst nur du, unter Akademie &amp; Inhalte.</p>
        <div class="frnbtns"><button class="btn gold" data-tab="akademie">Ansehen</button><button class="btn ghost" data-xreqx="1">Später</button></div></div>`, true);
    }, 3000);
    return;
  }
  /* Creator (Frage + Freigeschaltet) und Manager (Info); Leitung sieht es unter Ansicht „Creator: Vorschau“ (nur lokal) */
  if (reqPopWait || !S.me || S.noUpd66 || (S.me.role!=="creator" && S.me.role!=="manager") || (!S.me.preview && (S.viewAs || S.real?.email!==S.me.email))) return;
  const me=S.me.email, freeKey="ldb-xfree-"+me, told=prvGet(freeKey)||[];
  /* Manager: einmal Info-Pop-up, dass es die Anleitung gibt (kein Anfragen nötig) */
  if (S.me.role==="manager"){
    const mx=S.extras.find(x=>x.on_request && !storeGet("ldb-xmgr-"+x.id+"-"+me)); if (!mx) return;
    reqPopWait=setTimeout(()=>{ reqPopWait=null;
      if (popBusy() || rpNewsWait || autoDrawT) return setTimeout(reqPops, 2500);
      storeSet("ldb-xmgr-"+mx.id+"-"+me, 1);
      sheet(`<div class="bcpop"><span class="bcic">${ic("i-learn")}</span><span class="eyebrow">Neu für Manager</span><h2>${esc(mx.title)}</h2>
        <p>In der Akademie gibt es jetzt diese Anleitung. Schau sie dir gerne an, damit du deinen Creatorn das Setup erklären kannst.</p>
        <p class="muted">Für dich ist sie immer offen. Creator bekommen sie nur auf Anfrage, und auch für dich gilt: bitte nicht weitergeben.</p>
        <div class="frnbtns"><button class="btn gold" data-xfree="${esc(mx.id)}">Jetzt ansehen</button><button class="btn ghost" data-xreqx="1">Später</button></div></div>`, true, true);
    }, 3500);
    return;
  }
  const free=myReqs().find(r=>r.status==="frei" && !told.includes(String(r.extra_id)) && S.extras.some(x=>String(x.id)===String(r.extra_id)));
  const ask=free ? null : S.extras.find(x=>{ if (!x.on_request || !x.ask_text || myReq(x.id)) return false;
    const o=prvGet(askKey(x.id)); return !o || (o.a==="spaeter" && !o.again && Date.now()-o.t >= 7*864e5); });
  if (!free && !ask) return;
  reqPopWait=setTimeout(()=>{ reqPopWait=null;
    if (popBusy() || rpNewsWait || autoDrawT) return setTimeout(reqPops, 2500);
    if (free){
      const x=S.extras.find(y=>String(y.id)===String(free.extra_id)); told.push(String(free.extra_id)); prvSet(freeKey, told);
      return sheet(`<div class="bcpop"><span class="bcic">${ic("i-check")}</span><span class="eyebrow">Freigeschaltet</span><h2>${esc(x.title)}</h2>
        <p>Deine Anfrage wurde freigegeben. Du kannst dir die Unterlage jetzt ansehen, und zwar jederzeit wieder in der Akademie.</p>
        <p class="muted">Denk dran: nur für dich, bitte nicht weitergeben.</p>
        <div class="frnbtns"><button class="btn gold" data-xfree="${esc(x.id)}">Jetzt ansehen</button><button class="btn ghost" data-xreqx="1">Später</button></div></div>`, true, true);
    }
    const o=prvGet(askKey(ask.id));
    if (o && o.a==="spaeter") prvSet(askKey(ask.id), Object.assign(o, { again:1 }));
    sheet(`<div class="bcpop reqask"><span class="bcic">${ic("i-mic")}</span><span class="eyebrow">Kurze Frage</span><h2>${esc(ask.ask_text)}</h2>
      <p>Dafür gibt es die Anleitung <b>„${esc(ask.title)}“</b>. Sie ist nur auf Anfrage erhältlich.</p>
      <p class="muted">Du kannst sie auch später jederzeit in der Akademie anfragen.</p>
      <div class="frnbtns"><button class="btn gold" data-xask="ja" data-xid="${esc(ask.id)}">Ja</button><button class="btn ghost" data-xask="nein" data-xid="${esc(ask.id)}">Nein</button><button class="btn ghost" data-xask="spaeter" data-xid="${esc(ask.id)}">Vielleicht später</button></div></div>`, true, true);
  }, 3500);
}
/* Freigabe-Liste: sieht NUR die Leitungsperson, die die Unterlage hochgeladen hat */
function reqAdmin(){
  const mine=S.extras.filter(reqOwner); if (!mine.length || S.viewAs) return "";
  const who=e=>{ const m=member(e); return esc(m?.handle?("@"+String(m.handle).replace(/^@/,"")):(m?.nick||"ohne Namen")); };
  return mine.map(x=>{
    const rs=(S.xreqs||[]).filter(r=>String(r.extra_id)===String(x.id)), op=rs.filter(r=>r.status==="offen"), fr=rs.filter(r=>r.status==="frei"), ab=rs.filter(r=>r.status==="abgelehnt");
    const row=(r,btns)=>`<div class="row"><span><b>${who(r.email)}</b><small class="muted">${ROLE_NAME[member(r.email)?.role]||""}${r.decided_at?" · "+new Date(r.decided_at).toLocaleDateString("de-DE"):" · angefragt "+new Date(r.created_at).toLocaleDateString("de-DE")}</small></span><span class="rowbtns">${btns}</span></div>`;
    return `<div class="panel stack"><div class="wkh"><span>ANFRAGEN · ${esc(x.title.toUpperCase())}</span><small class="muted">nur du gibst frei</small></div>
      ${op.length?op.map(r=>row(r,`<button class="btn small gold" data-xdec="frei" data-xid="${esc(x.id)}" data-xem="${esc(r.email)}">Freigeben</button><button class="btn small ghost" data-xdec="abgelehnt" data-xid="${esc(x.id)}" data-xem="${esc(r.email)}">Ablehnen</button>`)).join(""):`<p class="muted">Keine offenen Anfragen.</p>`}
      ${fr.length?`<details><summary class="muted">Freigeschaltet (${fr.length})</summary>${fr.map(r=>row(r,`<button class="btn small ghost" data-xdec="weg" data-xid="${esc(x.id)}" data-xem="${esc(r.email)}">Entziehen</button>`)).join("")}</details>`:""}
      ${ab.length?`<details><summary class="muted">Abgelehnt (${ab.length})</summary>${ab.map(r=>row(r,`<button class="btn small ghost" data-xdec="frei" data-xid="${esc(x.id)}" data-xem="${esc(r.email)}">Doch freigeben</button>`)).join("")}</details>`:""}
    </div>`; }).join("");
}
function extraCard(x, seen){
  if (x.on_request && S.me?.role!=="lead") return reqCard(x);
  const yt=ytId(x.link);
  if (yt) return `<button class="doc ytdoc" data-yt="${esc(yt)}" data-ytx="${esc(x.id)}"><span class="paper vid yt"><img src="https://i.ytimg.com/vi/${esc(yt)}/mqdefault.jpg" alt="" loading="lazy">${ic("i-play")}</span><span><b>${esc(x.title)}${seen && !seen.includes(x.id)?' <span class="tag gold">Neu</span>':""}</b><small class="muted">Video${x.path && x.path!=="youtube"?" + Präsentation":""}${x.note?" · "+esc(x.note):""}</small></span></button>`;
  const ims=list(x.images).filter(Boolean);
  if (ims.length>1) return `<button type="button" class="doc" data-viewset="${esc(ims.join("\n"))}" data-vi="0" data-vt="${esc(x.title)}" data-extra="${esc(x.id)}"><span class="paper pics"><img class="vth" data-cimg="${esc(ims[0])}" alt=""></span><span><b>${esc(x.title)}${seen && !seen.includes(x.id)?' <span class="tag gold">Neu</span>':""}</b><small class="muted">${ims.length} Fotos · ansehen${x.note?" · "+esc(x.note):""}</small></span></button>`;
  return `<button type="button" class="doc" data-view="${esc(x.path)}" data-vt="${esc(x.title)}" data-extra="${esc(x.id)}"><span class="paper ${isVid(x.path)?"vid":""}">${isVid(x.path)?`<img class="vth" data-vposter="${esc(x.path)}" alt="">`:""}</span><span><b>${esc(x.title)}${seen && !seen.includes(x.id)?' <span class="tag gold">Neu</span>':""}</b><small class="muted">${fileKind(x.path)} · ansehen${x.note?" · "+esc(x.note):""}</small></span></button>`;
}
function extrasBlock(e){
  const xs=S.extras.filter(x=>x.kind!=="reward" && audOf(x)==="bootcamp"); if (!xs.length) return "";
  const seen = storeGet("ldb-extras-"+e) || [];
  return `<div class="stack"><div class="wkh"><span>EXTRAS</span><small class="muted">Zusatz-Infos, ohne Punkte</small></div>
    <div class="extras">${xs.map(x=>extraCard(x,seen)).join("")}</div>
    ${welcomeExtra()?`<button class="btn ghost small" id="intro-again">Begrüßung nochmal ansehen</button>`:""}</div>`;
}

/* ---------- Erinnerung, Belohnungen, Vorher-Nachher, Top 5, Fragen, Umfrage ---------- */
function currentWeek(){ const now=Date.now(); return weeks().find(w=>{ const o=weekOpens(w); return o && now>=o.getTime() && now<o.getTime()+7*DAY; }); }
function reminderBlock(e){
  const w=currentWeek(); if (!w || S.me.preview) return "";
  const day=new Date().getDay(); if (![5,6,0].includes(day)) return "";
  const open=S.areas.filter(a=>a.week===w && !subOf(e,a.n)); if (!open.length) return "";
  const end=weekOpens(w).getTime()+7*DAY;
  return `<div class="panel remind"><div><b>⏰ ${day===0?"Heute ist Abgabe!":"Bald ist Abgabe"}</b><small class="muted">${open.map(a=>"Thema "+a.n).join(" und ")} bis Sonntag 24 Uhr</small></div><div class="flip" data-flip="${end}">${flipHtml(end-Date.now())}</div></div>`;
}
/* Bootcamp-Paket: nur Zahlen nennen, nicht aufzählen, was es ist (Zofy 3.12.) */
const BC_PAKET="Dein Bootcamp-Paket: 11 Overlay-Teile, 15 Sticker und Fotos zum Herunterladen.";
const BC_PAKET_LOCKED="Deine Urkunde, dein Bootcamp-Rahmen und ein Paket mit 11 Overlay-Teilen, 15 Stickern und Fotos. Die Besten bekommen zusätzlich eine Belohnung von der Agentur.";
/* „Was dich erwartet“ beim Bestehen (Bewerbungs-Pop-up + Bootcamp-Seite, Zofy 8.12.). Kein TikTok-Merch nennen, nur „Belohnung von der Agentur“ für die Besten. */
const BC_ERWARTET=[["i-trophy","Urkunde","mit deinem TikTok-Namen, als Bild oder PDF"],["i-gem","Zwei Rahmen","animierter App-Rahmen „Schatzkammer“ und ein Bootcamp-Rahmen in Bronze für dein TikTok-Profilbild"],["i-gift","Download-Paket","11 Overlay-Teile, 15 Sticker und Fotos für deine Lives"],["i-crown","Extra für die Besten","Die Besten bekommen zusätzlich eine Belohnung von der Agentur"]];
const bcExpect = () => `<div class="bcexp"><span class="eyebrow">Was dich erwartet</span><small class="muted">Ab 10 Punkten hast du bestanden und bekommst:</small>
  <ul>${BC_ERWARTET.map(([i,t,d])=>`<li><span class="tic">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span></li>`).join("")}</ul></div>`;
function rewardsBlock(e){
  const all=S.extras.filter(x=>x.kind==="reward"), ok=passed(e)||S.me.preview;
  if (!ok) return `<div class="panel rewards locked"><b>🎁 Ab 10 Punkten freischalten</b><small class="muted">${BC_PAKET_LOCKED}</small></div>`;
  /* Handy/PC (Zofy 10.12./12.12.): Greenscreen nur für PC, Handy bekommt freigestellte Bilder und Videos. Leitung (ohne Vorschau) sieht alles mit Kennzeichnung. */
  const lead=S.real?.role==="lead"&&!S.viewAs&&!S.me.preview, needs=all.some(x=>x.device), dev=myDevice();
  const rw=lead ? all.map(x=>x.device?Object.assign({}, x, { note:["nur "+DEV_TXT[x.device], x.note||""].filter(Boolean).join(" · ") }):x)
    : all.filter(x=>!x.device || x.device===dev);
  const pick=!lead && needs && !dev;
  return `<div class="panel rewards stack"><div class="sh"><span class="eyebrow">Bestanden</span><h2>Deine <em>Belohnungen</em></h2></div>
    <p class="muted">${BC_PAKET}</p>
    ${pick ? devPickHtml() : ""}
    <div class="extras"><button class="doc" id="cert"><span class="paper cert"></span><span><b>Deine Urkunde</b><small class="muted">Als Bild oder PDF herunterladen</small></span></button>
    ${rw.map(x=>extraCard(x,null)).join("")}</div>
    ${S.me.preview && needs && dev ? devPreviewSwitch(dev) : ""}
    ${window.FRAMES?.bootcamp ? `<div class="bcfr"><span class="frprev"><span class="lava">${avaInner(S.me)}</span>${frameSvg("bootcamp",80)}</span><span><b>Dein Bootcamp-Rahmen für TikTok</b><small class="muted">Zum Herunterladen, mit oder ohne dein Profilbild</small></span></div>
    <div class="frbtns"><button class="chip" data-frdl="bootcamp" data-frmode="pic">${ic("i-cam")} TikTok-Profilbild mit Rahmen</button><button class="chip" data-frdl="bootcamp" data-frmode="frame">Nur TikTok-Rahmen (PNG)</button></div>` : ""}
    ${!rw.length?`<p class="muted">Dein Paket kommt hier bald dazu.</p>`:""}</div>`;
}
function snapBlock(e){
  const ro=readOnly()||S.me.preview, v=snapOf(e,"vorher"), n=snapOf(e,"nachher");
  const lastOpen = S.areas.length && (S.subs.filter(s=>s.creator_email===e).length>=S.areas.length || currentWeek()===weeks().at(-1));
  const slot=(k,x,lock)=>`<div class="snap">${x?`<a data-path="${esc(x.path)}" target="_blank" rel="noopener"><img data-img="${esc(x.path)}" alt="${k}"></a>`:(!ro&&!lock?`<label class="ph" for="snap-${k}" role="button" aria-label="${k==="vorher"?"Vorher":"Nachher"}-Bild hochladen">＋</label>`:`<div class="ph">${lock?"🔒":"＋"}</div>`)}
    <small>${k==="vorher"?"Vorher":"Nachher"}</small>
    ${!ro&&!lock?`<label class="btn ghost small" for="snap-${k}">${x?"Ersetzen":"Hochladen"}<input id="snap-${k}" data-snap="${k}" type="file" accept="image/*" hidden></label>`:""}</div>`;
  return `<div class="panel stack"><div class="sh"><span class="eyebrow">Extra-Abzeichen 📸</span><h2>Vorher-<em>Nachher</em></h2></div>
    <p class="muted">${!v?"Mach jetzt einen Screenshot von deinem kompletten Profil und lade ihn hoch. Am Ende vom Bootcamp kommt das Nachher-Bild dazu.":!n?"Am Ende vom Bootcamp lädst du hier deinen Profil-Screenshot von danach hoch.":"Schau, wie viel sich getan hat!"}</p>
    <div class="snaps">${slot("vorher",v,false)}${slot("nachher",n,!lastOpen&&!n)}</div></div>`;
}
async function uploadSnap(kind, f){
  if (!f) return; if (f.size>MAX_FILE) return toast("Das Bild ist größer als 50 MB.");
  try{
    toast("Wird hochgeladen …");
    const s=await slimUpload(f);
    const e=S.me.email, safe=s.name.normalize("NFKD").replace(/[^\w.\-]+/g,"_").slice(-60), path=`${e}/snap/${kind}-${Date.now()}-${safe}`;
    let r=await sb.storage.from("nachweise").upload(path,s.blob,{contentType:s.type||undefined}); if(r.error) throw r.error;
    r=await sb.from("snapshots").upsert({ creator_email:e, kind, path, created_at:new Date().toISOString() },{ onConflict:"creator_email,kind" }); if(r.error) throw r.error;
    await refresh(); render(true); toast(kind==="vorher"?"Vorher-Bild gespeichert.":"Nachher-Bild gespeichert. 📸");
  } catch(err){ fail(err); }
}
function topBlock(){
  if (!S.top.length) return "";
  const medal=["🥇","🥈","🥉","4","5"];
  return `<div class="panel stack"><div class="sh"><span class="eyebrow">Bestenliste</span><h2>Top <em>5</em></h2></div>
    <ol class="toplist">${S.top.map(t=>`<li><span class="pl">${medal[t.place-1]||t.place}</span><b>@${esc(String(t.handle).replace(/^@/,""))}</b></li>`).join("")}</ol>
    <small class="muted">Ohne Punkte, nur die Reihenfolge. Wird mit jeder Bewertung neu berechnet.</small></div>`;
}
function questionBlock(){
  if (S.noUpd5) return "";
  return `<button class="panel kkcard" id="kk-open"><span class="ic"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg></span><span><b>Sag's uns</b><small class="muted">Frage, Kritik oder Wunsch. Anonym, ohne Namen.</small></span><span class="go">Schreiben</span></button>`;
}
function surveyBlock(e){
  if (S.noUpd5 || S.me.role!=="creator") return "";
  const all=S.areas.length && S.subs.filter(s=>s.creator_email===e).length>=S.areas.length;
  if (!all && !S.me.preview) return "";
  if (S.survey.find(x=>x.creator_email===e)) return `<div class="panel"><b>💜 Danke für dein Feedback!</b><small class="muted" style="display:block">Damit machen wir das nächste Bootcamp noch besser.</small></div>`;
  const d=S.survDraft;
  return `<div class="panel stack"><div class="sh"><span class="eyebrow">Bootcamp geschafft 🎉</span><h2>Dein <em>Feedback</em></h2></div>
    <p class="muted" style="margin:0">Wie hat dir das Bootcamp gefallen? Mit deinen Antworten machen wir das nächste noch besser.</p>
    <div class="stars" role="group" aria-label="Bewertung">${[1,2,3,4,5].map(i=>`<button data-star="${i}" class="${(d.rating||0)>=i?"on":""}" aria-label="${i} Sterne">★</button>`).join("")}</div>
    <label class="f" for="sv-helped">Welches Thema hat dir am meisten geholfen?<select id="sv-helped"><option value="">–</option>${S.areas.map(a=>`<option value="${a.n}" ${+d.helped===a.n?"selected":""}>${a.n} · ${esc(a.title)}</option>`).join("")}</select></label>
    <label class="f" for="sv-missing">Was hat dir gefehlt?<textarea id="sv-missing" maxlength="1000">${esc(d.missing||"")}</textarea></label>
    <label class="f" for="sv-wish">Was wünschst du dir als nächste Schulung?<textarea id="sv-wish" maxlength="1000">${esc(d.wish||"")}</textarea></label>
    <button class="btn gold" id="sv-send" ${readOnly()||S.me.preview?"disabled":""}>Abschicken</button></div>`;
}
function keepSurveyDraft(){ const d=S.survDraft; if($("#sv-helped")){ d.helped=$("#sv-helped").value; d.missing=$("#sv-missing").value; d.wish=$("#sv-wish").value; } }
async function sendSurvey(){
  keepSurveyDraft(); const d=S.survDraft;
  if (!d.rating) return toast("Bitte gib zuerst Sterne.");
  const r=await sb.from("survey").insert({ creator_email:S.me.email, rating:d.rating, helped:+d.helped||null, missing:(d.missing||"").trim()||null, wish:(d.wish||"").trim()||null });
  if (r.error) return fail(r.error);
  await refresh(); render(true); toast("Danke! 💜");
}

/* ---------- Urkunde ---------- */
async function certificate(){
  const me=S.me, pts=total(me.email), s0=startDate()||new Date();
  const month=ymLabel(roundOf(me)) || s0.toLocaleDateString("de-DE",{month:"long",year:"numeric"});
  toast("Urkunde wird erstellt …");
  try{ await Promise.all([document.fonts.load('800 120px Unbounded'),document.fonts.load('600 40px Poppins'),document.fonts.load('400 40px Poppins')]); }catch{}
  const W=2480, H=1754, c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
  x.fillStyle="#060208"; x.fillRect(0,0,W,H);
  const glow=(gx,gy,r,col)=>{ const g=x.createRadialGradient(gx,gy,0,gx,gy,r); g.addColorStop(0,col); g.addColorStop(1,"rgba(6,2,8,0)"); x.fillStyle=g; x.fillRect(0,0,W,H); };
  glow(W*.88,H*.05,1100,"rgba(138,31,184,.55)"); glow(W*.05,H*.98,950,"rgba(184,40,127,.35)");
  for(let i=0;i<14;i++){ x.beginPath(); const y=H-120-i*14; x.moveTo(-40,y); x.bezierCurveTo(W*.3,y-60,W*.6,H*.55-i*20,W+40,H*.25-i*16); x.strokeStyle=i%4?`rgba(194,79,224,${.05+i*.012})`:`rgba(255,176,23,${.08+i*.012})`; x.lineWidth=2; x.stroke(); }
  x.strokeStyle="rgba(255,176,23,.55)"; x.lineWidth=4; x.strokeRect(70,70,W-140,H-140);
  x.strokeStyle="rgba(230,168,247,.25)"; x.lineWidth=2; x.strokeRect(92,92,W-184,H-184);
  const logo=await new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src="logo.png"; });
  if (logo){ const lw=300, lh=lw*logo.height/logo.width; x.drawImage(logo,(W-lw)/2,150,lw,lh); }
  x.textAlign="center"; x.fillStyle="#c24fe0"; x.font="600 40px Poppins"; x.fillText("L I V E D R E A M   C R E A T O R   B O O T C A M P", W/2, 590);
  x.fillStyle="#ffffff"; x.font="800 150px Unbounded"; x.fillText("URKUNDE", W/2, 770);
  x.fillStyle="#eadcf0"; x.font="400 46px Poppins"; x.fillText("Hiermit bestätigen wir, dass", W/2, 880);
  const name=me.handle ? "@"+me.handle.replace(/^@/,"") : "Creator"; let fs=130; x.font=`800 ${fs}px Unbounded`; while(x.measureText(name).width>W-500 && fs>60){ fs-=6; x.font=`800 ${fs}px Unbounded`; }
  const gg=x.createLinearGradient(W/2-700,0,W/2+700,0); gg.addColorStop(0,"#e6a8f7"); gg.addColorStop(1,"#d6409f"); x.fillStyle=gg; x.fillText(name, W/2, 1075);
  x.fillStyle="#eadcf0"; x.font="400 46px Poppins"; x.fillText(`das LIVEdream Creator Bootcamp (${month}) erfolgreich bestanden hat`, W/2, 1220);
  x.fillStyle="#FFB017"; x.font="700 46px Unbounded"; x.fillText(`${pts} von ${maxPts()} Punkten`, W/2, 1310);
  const today=new Date().toLocaleDateString("de-DE");
  x.strokeStyle="rgba(255,255,255,.35)"; x.lineWidth=2;
  [[W*.3,today,"Datum"],[W*.7,"LIVEdream Agency","Agenturleitung"]].forEach(([cx,t,l])=>{ x.beginPath(); x.moveTo(cx-260,1500); x.lineTo(cx+260,1500); x.stroke(); x.fillStyle="#fff"; x.font="600 42px Poppins"; x.fillText(t,cx,1475); x.fillStyle="#9d8aa8"; x.font="400 32px Poppins"; x.fillText(l,cx,1550); });
  const url=c.toDataURL("image/png"), base=`Urkunde-${(me.handle||"Creator").replace(/[^\w-]+/g,"_")}`;
  S._cert={ url, base, W, H };
  const w=$("#win"); $("#win-t").textContent="Deine Urkunde 🎉"; $("#win-p").innerHTML=`<img src="${url}" alt="Urkunde" style="width:100%;max-width:520px;border-radius:10px;margin:12px 0"><span class="actions" style="justify-content:center"><button class="btn small gold" id="cert-png">Als Bild speichern</button><button class="btn small" id="cert-pdf">Als PDF speichern</button></span>`;
  w.classList.add("show","keep"); confetti();
}
function dl(href, name){ const a=document.createElement("a"); a.href=href; a.download=name; document.body.appendChild(a); a.click(); a.remove(); }
async function certPdf(){
  const C=S._cert; if(!C) return;
  if (!window.jspdf){ await new Promise((res,rej)=>{ const sc=document.createElement("script"); sc.src="vendor/jspdf.umd.min.js"; sc.onload=res; sc.onerror=rej; document.head.appendChild(sc); }).catch(()=>toast("PDF konnte nicht geladen werden. Nimm das Bild.")); }
  if (!window.jspdf) return;
  const doc=new window.jspdf.jsPDF({ orientation:"landscape", unit:"mm", format:"a4" }); doc.addImage(C.url,"PNG",0,0,297,210); doc.save(C.base+".pdf");
}

/* ---------- Creator: Thema ---------- */
function quizBlock(a, done){
  const qs=quizOf(a), n=a.n;
  if (done) return `<p class="muted">Alle ${qs.length} Fragen richtig beantwortet. 💜</p>`;
  const st=S.quiz[n] || (S.quiz[n]={i:0,wrong:null,ok:null});
  const q=qs[Math.min(st.i,qs.length-1)];
  return `<div class="quiz"><div class="qbar">${qs.map((_,i)=>`<i class="${i<st.i?"on":i===st.i?"cur":""}"></i>`).join("")}</div>
    <small class="muted">Frage ${st.i+1} von ${qs.length}</small>
    <p class="qq">${esc(q.q)}</p>
    <div class="qa">${list(q.a).map((x,j)=>`<button data-quiz="${n}" data-j="${j}" class="${st.ok===j?"right":st.wrong===j?"wrong":""}" ${st.ok!=null?"disabled":""}>${esc(x)}</button>`).join("")}</div>
    ${st.wrong!=null?`<p class="qhint">Nicht ganz. ${esc(q.h||"Versuch es nochmal.")}</p>`:""}</div>`;
}
function answerQuiz(n, j){
  const a=S.areas.find(x=>x.n===n), qs=quizOf(a), st=S.quiz[n]; if(!st||st.ok!=null) return;
  const q=qs[st.i];
  if (j!==+q.c){ st.wrong=j; return render(true); }
  st.ok=j; st.wrong=null; render(true);
  setTimeout(()=>{ st.i++; st.ok=null; if (st.i>=qs.length){ delete S.quiz[n]; markStep(n,"quiz_at"); } else render(true); }, 750);
}
function topicView(a){
  if (!a) { S.openArea=null; return creatorHome(); }
  const e=S.me.email, s=subOf(e,a.n), [vOk,qOk,hOk]=stepsDone(e,a), ju=S.justUnlocked, hasQ=quizOf(a).length>0;
  const steps=[["Video",vOk]]; if (hasQ) steps.push(["Quiz",qOk]); steps.push(["Handout",hOk],["Aufgabe",!!s]);
  const cur=steps.findIndex(x=>!x[1]);
  const dot=i=>`<span class="sdot ${steps[i][1]?"on":i===cur?"cur":""}">${steps[i][1]?"✓":i+1}</span>`;
  let h = `<button class="btn ghost small back" id="home">← Alle Themen</button>
  <div class="stack"><span class="eyebrow">Thema ${a.n} · Woche ${a.week}</span><h1>${esc(a.title)}</h1>${a.intro?`<p class="soft">${esc(a.intro)}</p>`:""}</div>
  <div><div class="stepper">${steps.map((_,i)=>(i?`<span class="sline ${steps[i-1][1]?"on":""}"></span>`:"")+dot(i)).join("")}</div>
  <div class="slabels">${steps.map(x=>`<span>${x[0]}</span>`).join("")}</div></div>`;
  let no=1;
  const after = hasQ ? "Danach kommt ein kurzes Quiz." : "Danach öffnet sich das Handout.";
  h += `<section class="panel step"><div class="sh"><span class="eyebrow">Schritt ${no++}</span><h2>Lehrvideo</h2>${vOk&&a.video_url?`<span class="lk tag ok">angesehen</span>`:""}</div>
    ${videoBlock(a)}${!vOk?`<p class="muted">Schau das Video bis zum Ende. ${after}</p>`:""}</section>`;
  if (hasQ){
    const lq=!vOk;
    h += `<section class="panel step ${lq?"locked":""} ${ju==="quiz"?"unlocked":""}"><div class="sh"><span class="eyebrow">Schritt ${no++}</span><h2>Quiz</h2>${lq?`<span class="lk">🔒 nach dem Video</span>`:qOk?`<span class="lk tag ok">geschafft</span>`:""}</div>
      ${lq?`<p class="muted">${quizOf(a).length} kurze Fragen zum Video. Zählt nicht für die Punkte.</p>`:quizBlock(a,qOk)}</section>`;
  }
  const l2=!qOk, l2txt=hasQ?"nach dem Quiz":"nach dem Video";
  h += `<section class="panel step ${l2?"locked":""} ${ju==="handout"?"unlocked":""}"><div class="sh"><span class="eyebrow">Schritt ${no++}</span><h2>Handout</h2>${l2?`<span class="lk">🔒 ${l2txt}</span>`:hOk&&a.handout_path?`<span class="lk tag ok">gelesen</span>`:""}</div>
    ${a.handout_path ? (l2 ? `<div class="doc" aria-disabled="true"><span class="paper"></span><span><b>Handout Thema ${a.n}</b><small class="muted">PDF zum Nachlesen</small></span></div>`
      : `<button type="button" class="doc" data-view="${esc(a.handout_path)}" data-vt="Handout Thema ${a.n}" data-n="${a.n}"><span class="paper"></span><span><b>Handout Thema ${a.n} öffnen</b><small class="muted">PDF zum Nachlesen in der App${!hOk?", danach ist deine Aufgabe frei":""}</small></span></button>`)
      : `<p class="muted">Für dieses Thema gibt es kein Handout.</p>`}
    ${!l2 && S.extras.some(x=>x.area===a.n&&x.kind!=="reward"&&audOf(x)!=="team") ? `<small class="muted">Zusätzlich zu diesem Thema</small><div class="extras">${S.extras.filter(x=>x.area===a.n&&x.kind!=="reward"&&audOf(x)!=="team").map(x=>extraCard(x,storeGet("ldb-extras-"+e)||[])).join("")}</div>`:""}</section>`;
  const l3=!hOk;
  h += `<section class="panel step ${l3?"locked":""} ${ju==="task"?"unlocked":""}"><div class="sh"><span class="eyebrow">Schritt ${no}</span><h2>Deine Aufgabe</h2>${l3?`<span class="lk">🔒 nach dem Handout</span>`:""}</div>`;
  if (l3) h += `<p class="muted">Hier siehst du gleich, was du für 1 und 2 Punkte machst, und gibst deinen Nachweis ab.</p>`;
  else h += taskBlock(a) + handIn(a, s);
  return h + `</section>`;
}
function taskBlock(a){
  return `${list(a.pre).length?`<h3>Zuerst</h3><ul class="task">${list(a.pre).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
    <div class="tix"><div><b>1<small>Punkt</small></b><ul>${list(a.p1).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
    <div><b>2<small>Punkte</small></b><ul>${list(a.p2).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></div>
    ${a.proof?`<p class="muted"><b style="color:var(--fg);font-weight:600">Nachweis:</b> ${esc(a.proof)}</p>`:""}`;
}
function pendList(n){ const pend=S.pending[n]||[]; return pend.map((f,i)=>`<span>${esc(f.name)} <button class="chip" data-unpend="${n}" data-i="${i}" aria-label="Entfernen" style="padding:0 6px;margin-left:4px">×</button></span>`).join(""); }
function handIn(a, s){
  const n=a.n;
  if (s && s.points!=null){
    return `<div class="feedback gold"><b style="font-family:var(--head);color:var(--gold)">${s.points} von 2 Punkten</b>${s.feedback?`<br>${esc(s.feedback)}`:""}</div>
      ${s.note?`<h3>Deine Nachricht</h3><p class="feedback">${esc(s.note)}</p>`:""}<h3>Deine Dateien</h3>${fileLinks(s.files)}`;
  }
  const ro=readOnly();
  return `${s?`<div class="feedback">Abgegeben ${fmtAgo(s.submitted_at)}. Dein Manager vergibt die Punkte. Bis dahin kannst du noch etwas ergänzen.</div>${fileLinks(s.files)}`:""}
    <label class="drop" for="up-${n}"><span class="ic">🖼️🎬📄</span><strong>${s?"Weitere Datei hinzufügen":"Nachweis hochladen"}</strong><small>Fotos, Videos oder PDF, je max. 50 MB</small>
      <input id="up-${n}" data-up="${n}" type="file" accept="image/*,video/*,application/pdf" multiple></label>
    <div class="files" id="pend">${pendList(n)}</div>
    <label class="f" for="note"><span class="row2"><span>Nachricht an deinen Manager</span><span id="cnt" class="muted">${(s?.note||"").length} / 1000</span></span>
      <textarea id="note" maxlength="1000" placeholder="Was hast du gemacht? Was lief gut, wo hängst du? Links zu Videos gern hier rein.">${esc(s?.note||"")}</textarea></label>
    <button class="btn gold" id="submit" data-n="${n}" ${ro||S.busy?"disabled":""}>${S.busy?"Wird hochgeladen …":s?"Änderungen speichern":"Abgeben"}</button>
    ${ro?`<p class="viewnote">In dieser Ansicht ist Abgeben gesperrt.</p>`:""}`;
}
async function submitArea(n){
  if (readOnly() || S.busy) return;
  const files=S.pending[n]||[], e=S.me.email, existing=subOf(e,n), note=($("#note")?.value||"").trim();
  if (!existing && !files.length && !note) return toast("Lade einen Nachweis hoch oder schreib deinem Manager eine Nachricht.");
  if (existing && !files.length && note===(existing.note||"")) return toast("Es gibt nichts Neues zu speichern.");
  S.busy=true; S._draft=note; render(true); const nb=$("#note"); if(nb) nb.value=note;
  try{
    const up=[];
    for (const f0 of files){
      const s=await slimUpload(f0);
      const safe = s.name.normalize("NFKD").replace(/[^\w.\-]+/g,"_").slice(-80);
      const path = `${e}/${n}/${Date.now()}-${safe}`;
      const { error } = await sb.storage.from("nachweise").upload(path, s.blob, { contentType:s.type||undefined });
      if (error) throw error;
      up.push({ path, name:s.name, type:s.type, size:s.blob.size });
    }
    const res = existing
      ? await sb.from("submissions").update({ files:[...list(existing.files), ...up], note:note||null }).eq("id", existing.id)
      : await sb.from("submissions").insert({ creator_email:e, area:n, note:note||null, files:up });
    if (res.error) throw res.error;
    S.pending[n]=[]; await refresh(); S.busy=false;
    if (!existing) { S.openArea=null; render(); celebrate(n); }
    else { render(true); toast("Gespeichert."); }
  } catch(err){ S.busy=false; render(true); const nb2=$("#note"); if(nb2) nb2.value=note; fail(err); }
}
function celebrate(n){
  const nx=S.areas.find(a=>a.n>n), e=S.me.email;
  $("#win-t").textContent=`Thema ${n} abgegeben!`;
  $("#win-p").textContent = !nx ? "Das war das letzte Thema. Mega stark!" : areaState(e,nx)==="open" ? `Thema ${nx.n} ist jetzt frei.` : `Thema ${nx.n} öffnet am ${fmtD(weekOpens(nx.week))} um 0 Uhr.`;
  const w=$("#win"); w.classList.remove("keep"); w.classList.add("show"); confetti();
  clearTimeout(celebrate._t); celebrate._t=setTimeout(()=>{ if(!w.classList.contains("keep")) w.classList.remove("show"); },3600);
}
function confetti(){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c=$("#conf"), x=c.getContext("2d"), W=c.width=innerWidth*devicePixelRatio, H=c.height=innerHeight*devicePixelRatio;
  const cols=["#FFB017","#d6409f","#c24fe0","#e6a8f7","#ffffff"];
  const ps=Array.from({length:140},()=>({x:W/2,y:H*.45,vx:(Math.random()-.5)*26*devicePixelRatio,vy:(-Math.random()*22-6)*devicePixelRatio,r:(Math.random()*5+3)*devicePixelRatio,c:cols[Math.random()*cols.length|0],a:Math.random()*6,s:Math.random()*.3-.15}));
  const t0=performance.now();
  (function fr(t){ x.clearRect(0,0,W,H); const k=(t-t0)/1000;
    for (const p of ps){ p.vy+=.9*devicePixelRatio; p.vx*=.985; p.x+=p.vx; p.y+=p.vy; p.a+=p.s; x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.globalAlpha=Math.max(0,1-k/3); x.fillStyle=p.c; x.fillRect(-p.r,-p.r/2,p.r*2,p.r); x.restore(); }
    if (k<3.2) requestAnimationFrame(fr); else x.clearRect(0,0,W,H); })(t0);
}

/* ---------- Manager / Agenturleitung ---------- */
function dots(email){
  return '<div class="dots">' + S.areas.map(a => { const s=subOf(email,a.n);
    const c = !s ? "" : s.points==null ? "w" : "p"+s.points; return `<i class="${c}" title="Thema ${a.n}"></i>`; }).join("") + "</div>";
}
const LEGEND = `<div class="legend"><span><i style="background:var(--gold)"></i>2 Punkte</span><span><i style="background:var(--orchid)"></i>1 Punkt</span><span><i style="background:rgba(255,255,255,.25)"></i>0 Punkte</span><span><i style="background:repeating-linear-gradient(45deg,var(--rose) 0 3px,transparent 3px 6px)"></i>wartet</span></div>`;
function rateBlock(s){
  return `<div class="rate" role="group" aria-label="Punkte">${[0,1,2].map(p=>`<button data-rate="${s.id}" data-p="${p}" aria-pressed="${s.points===p}">${p} ${p===1?"Punkt":"Punkte"}</button>`).join("")}</div>
    <label class="f" for="fb-${s.id}">Rückmeldung an den Creator (optional)<textarea id="fb-${s.id}">${esc(s.feedback||"")}</textarea></label>`;
}
function subCard(s, showCreator=true){
  const a=S.areas.find(x=>x.n===s.area), c=member(s.creator_email);
  return `<div class="row"><div class="head"><b>${showCreator?esc(label(c))+" · ":""}${a?"Thema "+a.n+" · "+esc(a.title):""}</b><span class="tag ${s.points==null?"wait":s.points===2?"gold":"ok"}">${s.points==null?"Offen":s.points+" P"}</span></div>
    <div class="muted">Abgegeben ${fmtAgo(s.submitted_at)}${s.rated_at?` · bewertet von ${esc(member(s.rated_by)?.name||s.rated_by)}`:""}</div>
    ${s.note?`<div><span class="eyebrow">Nachricht vom Creator</span><p class="feedback" style="margin-top:6px">${esc(s.note)}</p></div>`:""}${fileLinks(s.files)}${rateBlock(s)}</div>`;
}
function pendingView(){
  const mine = new Set(myCreators().map(c=>c.email));
  const open = S.subs.filter(s=>s.points==null && mine.has(s.creator_email)).sort((a,b)=>new Date(a.submitted_at)-new Date(b.submitted_at));
  const rv=aToReview().length;
  return `<div class="stack"><span class="eyebrow">${S.me.role==="lead"?"Agenturleitung":"Manager"}</span><h1>Zu <em>bewerten</em></h1></div>
    ${rv?`<button class="drow panel" data-tab="auftraege"><b>${rv}</b><span>Aufgaben-Nachweise prüfen</span>${ic("i-chev")}</button>`:""}
    ${open.length ? `<div class="list">${open.map(s=>subCard(s)).join("")}</div>` : `<div class="panel"><p class="muted">Gerade ist nichts offen. 🎉</p></div>`}`;
}
function creatorRow(c, amp){
  const t=total(c.email), st=streakInfo(c.email).cur, b=badgesFor(c.email).filter(x=>x.on), qr=qzRes(c.email,"streamer"), qt=qr&&qzType("streamer",qr.result);
  const L=S.noUpd9?null:levelOf(xpOf(c.email));
  return `<button class="row" data-creator="${esc(c.email)}"><div class="head">${L?`<span class="rwho">${frameOf(c.email)?rankAva(member(c.email)||c,L.i,42):lvRing(c.email,40,{badge:false})}<span><b>${esc(label(c))}</b><small class="lvt" style="${lvVars(L.i)}">Stufe ${L.n} · ${esc(L.name)}</small></span></span>`:`<b>${esc(label(c))}</b>`}<span class="tag ${t>=10?"gold":""}">${t} / ${maxPts()}</span></div>${dots(c.email)}
    ${st||b.length||qt?`<div class="mini">${qt?`<span class="chip gold">${ic(TYPE_IC[qt.key]||"i-star")} ${esc(qt.name)}</span>`:""}${st?`<span class="chip">${ic("i-fire")} ${st}</span>`:""}${b.length?`<span class="chip">${ic("i-star")} ${b.length} Abzeichen</span>`:""}${guideChip(c.email)}</div>`:`<div class="mini">${guideChip(c.email)}</div>`}${amp&&teamOn()?`<div class="amprow">${ampRow(c.email)}</div>`:""}</button>`;
}
/* Alle Creator eines Managers: registrierte (auch ohne Bootcamp) + auf der Liste, aber noch nicht registriert */
const myPeople = () => allCreators().filter(c => c.manager_email === S.me.email);
const myPending = () => { const reg=new Set(allCreators().map(c=>normH(c.handle))); return (S.roster||[]).filter(r => r.manager_email === S.me.email && !reg.has(normH(r.handle))); };
function managerList(){
  const all=myPeople(), pend=myPending(), f=S.ampF||"", cs=f && teamOn() ? all.filter(c=>ampel(c.email)?.c===f) : all;
  return `<div class="stack"><span class="eyebrow">Betreuung</span><h1>Meine <em>Creator</em></h1>
    <p class="muted">${all.length} in der App${pend.length?` · ${pend.length} noch nicht registriert`:""}</p></div>${all.length?ampFilterBar(all):""}${all.length?LEGEND:""}
    ${cs.length?`<div class="list">${cs.map(c=>creatorRow(c,true)).join("")}</div>`:all.length?`<div class="panel"><p class="muted" style="margin:0">Gerade niemand in dieser Auswahl.</p></div>`:""}
    ${pend.length?`<div class="sec"><span>Noch nicht in der App</span><small>${pend.length}</small></div>
      <p class="muted" style="margin:0 0 8px">Stehen auf der Liste, haben sich aber noch nicht registriert. Den Betreuungsleitfaden kannst du trotzdem schon führen. Schick ihnen den Link zur App.</p>
      <div class="list">${pend.map(r=>`<button class="row" data-pend="${esc(normH(r.handle))}"><div class="head"><b>@${esc(normH(r.handle))}</b><span class="tag">nicht in der App</span></div>${r.name||(!S.noUpd13&&GUIDE().length)?`<div class="mini">${r.name?`<span class="chip">${esc(r.name)}</span>`:""}${guideChip("h:"+normH(r.handle))}</div>`:""}</button>`).join("")}</div>`:""}
    ${!cs.length&&!pend.length?`<div class="panel"><p class="muted" style="margin:0">Dir sind noch keine Creator zugeordnet.</p></div>`:""}`;
}
function pendingDetail(h){
  const r=(S.roster||[]).find(x=>normH(x.handle)===h); if (!r){ S.pend=null; return managerList(); }
  return `<button class="btn ghost small back" id="back">← Zurück</button>
    <div class="stack"><span class="eyebrow">${esc(member(r.manager_email)?.name?"Manager: "+member(r.manager_email).name:"ohne Manager")}</span><h1>@${esc(h)}</h1>
    <p class="muted">${r.name?esc(r.name)+" · ":""}Steht auf der Liste, ist aber noch nicht in der App. Alles, was du hier abhakst und notierst, wird übernommen, sobald sich der Creator registriert.</p></div>
    ${talkPanel("h:"+h)}${guideBlock("h:"+h)}`;
}
function creatorDetail(email){
  const c=member(email); if(!c){ S.creator=null; return ""; }
  let h=`<button class="btn ghost small back" id="back">← Zurück</button>
    <div class="stack"><span class="eyebrow">${esc(member(c.manager_email)?.name?"Manager: "+member(c.manager_email).name:"ohne Manager")}</span><h1>${esc(label(c))}</h1>
    <p class="muted">${esc(c.name)}${nickOf(c)&&nickOf(c)!==c.name?` („${esc(nickOf(c))}“)`:""} · ${esc(c.email)} · ${total(email)} von ${maxPts()} Punkten · 🔥 ${streakInfo(email).cur} Tage</p><div class="titles">${titleChips(email,false)}</div></div>
    ${S.noUpd9?"":lvHero(email,false)}${ampDetail(email)}${liveStand(email)}${rewardCard(email,false)}${recCard(email,false)}${goalAdmin(email)}${talkPanel(email)}${guideBlock(email)}
    <div class="hexes">${allBadges(email).map(hexBadge).join("")}</div>
    ${snapOf(email,"vorher")||snapOf(email,"nachher")?`<div class="panel stack"><h2>Vorher-Nachher</h2><div class="snaps">${["vorher","nachher"].map(k=>{const x=snapOf(email,k); return `<div class="snap">${x?`<a data-path="${esc(x.path)}" target="_blank" rel="noopener"><img data-img="${esc(x.path)}" alt="${k}"></a>`:`<div class="ph">–</div>`}<small>${k==="vorher"?"Vorher":"Nachher"}</small></div>`;}).join("")}</div></div>`:""}
    <div class="list">`;
  for (const a of S.areas){
    const s=subOf(email,a.n), p=progOf(email,a.n);
    if (s) { h += subCard(s,false); continue; }
    h += `<div class="row"><div class="head"><b>Thema ${a.n} · ${esc(a.title)}</b><span class="tag">Nicht abgegeben</span></div>
      <div class="mini">${a.video_url?`<span class="chip">${p.video_at?"✓":"○"} Video</span>`:""}${quizOf(a).length?`<span class="chip">${p.quiz_at?"✓":"○"} Quiz</span>`:""}${a.handout_path?`<span class="chip">${p.handout_at?"✓":"○"} Handout</span>`:""}</div></div>`;
  }
  return h+`</div>`;
}
function leadOverview(){
  const cur=curRound(), rounds=[...new Set([cur,...allCreators().filter(m=>m.bootcamp!==false||m.bc_round).map(m=>m.bc_round).filter(Boolean)].filter(Boolean))].sort().reverse();
  const r=rounds.includes(S.ovRound)?S.ovRound:cur, past=r&&r!==cur;
  const cs=past?allCreators().filter(m=>m.bc_round===r):creators(), mine=new Set(cs.map(c=>c.email));
  const pass=cs.filter(c=>total(c.email)>=10).length, open=S.subs.filter(s=>s.points==null&&mine.has(s.creator_email)).length, s0=startDate();
  let h=`<div class="stack"><span class="eyebrow">Bootcamp</span><h1>Bootcamp <em>Übersicht</em></h1>
    ${rounds.length>1?`<div class="seg" role="group" aria-label="Runde">${rounds.map(x=>`<button data-ovround="${esc(x)}" aria-pressed="${x===r}">${esc(ymLabel(x))}${x===cur?" · aktuell":""}</button>`).join("")}</div>`:""}
    <p class="muted">${past?`Abgeschlossene Runde ${esc(ymLabel(r))}. Wer damals nicht bestanden hat und für eine neue Runde angenommen wurde, steht jetzt in der neuen Runde.`:s0?`Start: ${fmtD(s0)}${s0.getFullYear()}. Woche 1 bis ${weeks().length}.`:`Noch kein Startdatum. Lege es unter „Themen & Start“ fest, dann öffnen sich die Wochen automatisch.`}</p></div>
    <div class="score"><div class="panel stat"><b>${cs.length}</b><small>Creator</small></div><div class="panel stat"><b>${pass}</b><small>ab 10 Punkten</small></div><div class="panel stat"><b>${open}</b><small>warten auf Bewertung</small></div></div>${LEGEND}`;
  const groups = {};
  for (const c of cs){ const k=c.manager_email||""; (groups[k] ||= []).push(c); }
  for (const [k,l] of Object.entries(groups).sort((a,b)=>(member(a[0])?.name||"~").localeCompare(member(b[0])?.name||"~"))){
    h += `<div class="grp">${esc(member(k)?.name || "Ohne Manager")}</div><div class="list">${l.map(creatorRow).join("")}</div>`;
  }
  if (!cs.length) h += `<div class="panel"><p class="muted">Noch keine Creator eingetragen.</p></div>`;
  return h + `<button class="btn ghost" id="csv">Punkte als Excel-Datei (CSV) herunterladen</button>`;
}
function exportCsv(){
  const rows=[["Creator","Name","E-Mail","Manager",...S.areas.map(a=>"T"+a.n+" "+a.title),"Summe","Bestanden"]];
  const r=S.ovRound&&S.ovRound!==curRound()?S.ovRound:"", list=r?allCreators().filter(m=>m.bc_round===r):creators();
  for (const c of list){
    const pts=S.areas.map(a=>{const s=subOf(c.email,a.n); return !s?"":s.points==null?"offen":s.points;});
    const t=total(c.email); rows.push([label(c),c.name,c.email,member(c.manager_email)?.name||"",...pts,t,t>=10?"ja":"nein"]);
  }
  const csv="﻿"+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";")).join("\r\n");
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download=`Bootcamp-Punkte-${r||curRound()||isoDay(new Date())}.csv`; a.click();
}

const qNew = q => !q.answer && !q.published && !q.answered_at;
const QCATS = [["schulung","Schulungen","i-learn"],["handout","Handouts","i-list"],["frage","Frage","i-chat"],["kritik","Kritik","i-bell"],["erledigt","Erledigt","i-check"]];
function feedbackView(){
  const lead=S.me.role==="lead", f=S.qFilter||"offen", cats=lead && !S.noUpd29;
  if (S.noUpd5) return `<div class="panel"><p class="err">Zuerst update-5.sql in Supabase ausführen.</p></div>`;
  let h=`<div class="stack"><span class="eyebrow">Anonym</span><h1>Sag's <em>uns</em></h1><p class="muted">${lead?"Mit „Gelesen“ hakst du eine Nachricht ab, sie zählt dann nicht mehr als neu. Unter „Offen“ stehen alle Nachrichten ohne Kategorie. Sobald du eine Kategorie antippst, wandert die Nachricht dorthin. Du findest sie dann über die Kategorie oben. „Veröffentlichen“ nur, wenn alle Creator Frage und Antwort sehen sollen.":"Die anonymen Nachrichten der Creator: Fragen, Kritik und Wünsche. Antworten veröffentlicht die Agenturleitung."}</p></div>`;
  if (lead && S.noUpd29) h += `<div class="panel"><p class="err">Für die Kategorien zuerst update-29-sag-kategorien.sql in Supabase ausführen.</p></div>`;
  let qs=[...S.questions];
  if (cats){
    const n=k=>S.questions.filter(q=>k==="offen"?!q.cat:q.cat===k).length;
    h += `<div class="qfilter">${[["offen","Offen"],...QCATS.map(([k,l])=>[k,l]),["alle","Alle"]].map(([k,l])=>`<button class="chip" data-qf="${k}" aria-pressed="${f===k}">${l} <b>${k==="alle"?S.questions.length:n(k)}</b></button>`).join("")}</div>`;
    if (f!=="alle") qs=qs.filter(q=>f==="offen"?!q.cat:q.cat===f);
  }
  h += qs.length ? `<div class="list">${qs.sort((a,b)=>(lead?qNew(b)-qNew(a):0)).map(q=>`<div class="row qrow ${q.cat==="erledigt"?"qdone":""}"><div class="qtags"><span class="tag ${q.kind==="kritik"?"err":q.kind==="wunsch"?"gold":""}">${kkLabel(q.kind)}</span><span class="tag ${q.published?"ok":qNew(q)?"gold":""}">${q.published?"veröffentlicht":qNew(q)?"neu":"gelesen"}</span>${q.cat?`<span class="tag">${esc(QCATS.find(c=>c[0]===q.cat)?.[1]||"")}</span>`:""}</div><b class="qbody">${esc(q.body)}</b>
      <small class="muted">${fmtAgo(q.created_at)}</small>
      ${cats?`<div class="qcats" role="group" aria-label="Kategorie">${QCATS.map(([k,l,i])=>`<button class="chip qcat k-${k}" data-qcat="${q.id}|${k}" aria-pressed="${q.cat===k}">${ic(i)} ${l}</button>`).join("")}</div>`:""}
      ${lead?`<textarea id="qa-${q.id}" placeholder="Antwort (optional)">${esc(q.answer||"")}</textarea>
      <div class="actions">${q.published?"":`<button class="btn small ${qNew(q)?"":"ghost"}" data-qseen="${q.id}">${qNew(q)?ic("i-check")+" Gelesen":"Wieder als neu"}</button>`}<button class="btn small ${q.published?"":"ghost"}" data-qpub="${q.id}">${q.published?"Antwort speichern":"Veröffentlichen"}</button>${q.published?`<button class="btn small ghost" data-qsave="${q.id}">Verstecken</button>`:""}${S.real?.role==="lead"?`<button class="btn small ghost" data-qtofaq="${q.id}">${ic("i-chat")} In den Bot</button>`:""}<button class="btn small danger" data-qdel="${q.id}">${S.confirmDelete===q.id?"Wirklich löschen?":"Löschen"}</button></div>`
      : q.answer?`<p class="feedback">${esc(q.answer)}</p>`:""}</div>`).join("")}</div>` : `<div class="panel"><p class="muted">${S.questions.length?"In dieser Kategorie gibt es gerade keine Nachrichten.":"Noch keine Nachrichten."}</p></div>`;
  if (lead){
    const sv=S.survey, n=sv.length, avg=n?(sv.reduce((a,x)=>a+x.rating,0)/n).toFixed(1):"–";
    const cnt={}; sv.forEach(x=>{ if(x.helped) cnt[x.helped]=(cnt[x.helped]||0)+1; });
    h += `<div class="stack"><span class="eyebrow">Am Ende</span><h1><em>Umfrage</em></h1></div>
    <div class="score"><div class="panel stat"><b>${n}</b><small>Antworten</small></div><div class="panel stat"><b>${avg}</b><small>Sterne im Schnitt</small></div><div class="panel stat"><b>${Object.keys(cnt).length?Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0]:"–"}</b><small>hilfreichstes Thema</small></div></div>
    ${n?`<div class="list">${sv.map(x=>{ const c=member(x.creator_email); return `<div class="row"><div class="head"><b>${esc(label(c)||x.creator_email)}</b><span class="tag gold">${"★".repeat(x.rating)}</span></div>
      ${x.helped?`<small class="muted">Am meisten geholfen: Thema ${x.helped} · ${esc(S.areas.find(a=>a.n===x.helped)?.title||"")}</small>`:""}
      ${x.missing?`<p class="feedback"><b>Gefehlt:</b> ${esc(x.missing)}</p>`:""}${x.wish?`<p class="feedback gold"><b>Wunsch:</b> ${esc(x.wish)}</p>`:""}</div>`; }).join("")}</div>`:`<div class="panel"><p class="muted">Die Umfrage erscheint bei den Creatorn, sobald sie alle Themen abgegeben haben.</p></div>`}`;
  }
  return h;
}
async function catQ(v){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const [id,k]=v.split("|"), q=S.questions.find(x=>String(x.id)===id); if (!q) return;
  const cat=q.cat===k?null:k, row={ cat };
  if (cat && qNew(q)) row.answered_at=new Date().toISOString();
  const r=await sb.from("questions").update(row).eq("id",q.id); if (r.error) return fail(r.error);
  q.cat=cat; if (row.answered_at) q.answered_at=row.answered_at; render(true);
  toast(cat?`Verschoben nach „${QCATS.find(c=>c[0]===cat)[1]}“`:"Wieder unter „Offen“.");
}
async function seenQ(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const q=S.questions.find(x=>String(x.id)===String(id)), mark=q&&qNew(q);
  const r=await sb.from("questions").update({ answered_at: mark?new Date().toISOString():null }).eq("id",id); if(r.error) return fail(r.error);
  await refresh(); render(true); toast(mark?"Abgehakt. Zählt nicht mehr als neu.":"Wieder als neu markiert.");
}
async function answerQ(id, publish){
  const ans=($(`#qa-${id}`)?.value||"").trim()||null, q=S.questions.find(x=>x.id===id);
  const row = publish===null ? { published:false, answered_at:q?.answered_at||new Date().toISOString() } : { answer:ans, answered_at:new Date().toISOString(), published:true };
  const r=await sb.from("questions").update(row).eq("id",id); if(r.error) return fail(r.error);
  await refresh(); render(true); toast(publish===null?"Versteckt.":q?.published?"Gespeichert.":"Veröffentlicht.");
}
async function delQ(id){
  if (S.confirmDelete!==id){ S.confirmDelete=id; return render(true); }
  S.confirmDelete=null; const r=await sb.from("questions").delete().eq("id",id); if(r.error) return fail(r.error);
  await refresh(); render(true); toast("Gelöscht.");
}

/* ---------- Akademie ---------- */
/* ---------- Logos zum Herunterladen (Dateien liegen im Ordner logos/) ---------- */
const LOGOS = [["LIVEdream-Logo.png","Logo mit Schriftzug","PNG, transparent"],["LIVEdream-Logo-Hexagon.png","Logo im Sechseck","PNG, transparent, groß"],["LIVEdream-Wolke.png","Nur die Wolke","PNG, transparent"],["LIVEdream-Schriftzug.png","Nur der Schriftzug","PNG, transparent, weiße Schrift"]];
const LG_CAT = "Logos & Overlays";
const isLgCat = c => /^(logos?|overlays?|logos?\s*(&|und)\s*overlays?)$/i.test(String(c||"").trim());
function logosBlock(ups, lead){
  const fixed=LOGOS.map(([f,t,k])=>`<a class="logo-dl" href="logos/${f}" download="${f}"><span class="lgimg"><img src="logos/${f}" alt="${esc(t)}" loading="lazy"></span><b>${esc(t)}</b><small class="muted">${esc(k)}</small><span class="chip">Herunterladen</span></a>`);
  const more=ups.map(x=>{ const img=/\.(png|webp|gif|jpe?g|svg)$/i.test(x.path||""), name=(String(x.title||"LIVEdream").replace(/[^\wäöüÄÖÜß -]+/g,"").trim().replace(/\s+/g,"-")||"LIVEdream")+"."+(String(x.path).match(/\.([a-z0-9]{2,5})$/i)?.[1]||"png").toLowerCase();
    return `<div class="logo-dl"><span class="lgimg">${img?`<img data-dlimg="${esc(x.path)}" alt="${esc(x.title)}">`:`<span class="lgfile">${ic(isVid(x.path)?"i-play":"i-list")}<small>${esc(fileKind(x.path))}</small></span>`}</span><b>${esc(x.title)}</b><small class="muted">${esc(x.note||fileKind(x.path))}</small>
      <a class="chip" data-dlfile="${esc(x.path)}" data-dlname="${esc(name)}" download="${esc(name)}">Herunterladen</a>${lead?`<button class="chip" data-delextra="${esc(x.id)}">${S.confirmDelete===x.id?"Wirklich löschen?":"Löschen"}</button>`:""}</div>`; });
  return `<div class="wkh"><span>LOGOS UND OVERLAYS ZUM HERUNTERLADEN</span><small class="muted">Für Profil, Live und Videos</small></div>
    <div class="logos">${fixed.concat(more).join("")}</div>
    <p class="muted lgnote">Die Dateien laden mit transparentem Hintergrund herunter (PNG). Auf dem iPhone findest du sie danach in der App „Dateien“ unter Downloads. Bitte nur für LIVEdream verwenden und nicht verändern.${lead?` Neue Logos oder Overlays lädst du oben unter „Inhalt hinzufügen“ mit der Rubrik „${LG_CAT}“ hoch, am besten als PNG mit transparentem Hintergrund.`:""}</p>`;
}
function academyView(){
  const me=S.me, staff=me.role!=="creator", lead=me.role==="lead";
  const xs=S.extras.filter(x=>x.kind!=="reward" && x.kind!=="tiktok" && !x.variant && (x.level==null || lead) && (audOf(x)==="all" || (audOf(x)==="team" && staff)));
  const seen=storeGet("ldb-extras-"+me.email)||[];
  const lgUps=xs.filter(x=>isLgCat(x.category) && x.path && x.path!=="youtube"), groups={};
  xs.filter(x=>!lgUps.includes(x)).forEach(x=>{ (groups[x.category||"Allgemein"] ||= []).push(x); });
  let h=`<div class="stack"><span class="eyebrow">LIVEdream Academy</span><h1>Die <em>Akademie</em></h1>
    <p class="muted">Schulungen, Videos und Infos. Immer offen.${staff?"":" Für jeden Inhalt, den du zum ersten Mal öffnest, gibt es einmal 15 EP. Logos und Overlays zählen nicht dazu."}</p></div>` + ttStrip(0) + (lead && !S.noUpd11 ? ttAdmin() : "") + (staff ? quizCards() : "");
  if (lead) h += S.noRoster ? `<div class="panel"><p class="err">Zuerst update-6.sql in Supabase ausführen, dann kannst du hier Inhalte hochladen.</p></div>` : `<div class="panel stack"><h2>Inhalt hinzufügen</h2>
    <div class="grid2"><label class="f" for="ak-title">Titel<input id="ak-title" type="text" placeholder="z. B. Schulung Videoproduktion"></label>
    <label class="f" for="ak-cat">Rubrik<input id="ak-cat" type="text" list="ak-cats" placeholder="z. B. Schulungen"><datalist id="ak-cats">${[...new Set(S.extras.map(x=>x.category).filter(Boolean).concat(["Schulungen","Infos","Videos",LG_CAT]))].map(c=>`<option value="${esc(c)}">`).join("")}</datalist></label>
    <label class="f" for="ak-note">Kurzbeschreibung (optional)<input id="ak-note" type="text"></label>
    <label class="f" for="ak-aud">Wer sieht es?<select id="ak-aud"><option value="all">Alle Creator der Agentur</option><option value="team">Nur Manager und Leitung</option></select></label>
    <label class="f" for="ak-level">Freischaltung (Overlay, Animation …)<select id="ak-level"><option value="">Nein, normaler Inhalt</option>${LEVELS.slice(1).map(([,n],i)=>`<option value="${i+2}">Ab Stufe ${i+2} · ${n}</option>`).join("")}</select></label>
    <label class="f" for="ak-dev">Nur bei Freischaltung: für wen?<select id="ak-dev"><option value="">Für alle</option><option value="pc">Nur PC-Streamer (Greenscreen)</option><option value="handy">Nur Handy-Streamer (freigestellt, kein Greenscreen)</option></select></label></div>
    <label class="f" for="ak-yt">YouTube-Link (optional, Video auf „Nicht gelistet“ stellen)<input id="ak-yt" type="url" placeholder="https://youtu.be/…"></label>
    <label class="f" for="ak-file">Datei, z. B. Präsentation als PDF (max. 50 MB, optional, wenn ein YouTube-Link da ist). Mehrere Fotos auf einmal = ein Inhalt zum Durchblättern<input id="ak-file" type="file" multiple></label>
    ${S.noUpd66?"":`<label class="chk"><input type="checkbox" id="ak-req"> Nur auf Anfrage: für Creator gesperrt, sie fragen Zugang an, nur du gibst frei (keine EP). Manager haben immer Zugang</label>
    <label class="f" for="ak-ask">Nur bei „auf Anfrage“: Frage, die allen Creatorn einmal als Pop-up gestellt wird (optional; Manager bekommen automatisch ein Info-Pop-up)<input id="ak-ask" type="text" maxlength="300" placeholder="z. B. Hast du ein GoXLR und möchtest wissen, wie man das Setup mit LIVE Studio aufbaut?"></label>`}
    <button class="btn small" id="ak-add">Hinzufügen</button></div>` + reqAdmin();
  const cats=Object.keys(groups).sort((a,b)=>a.localeCompare(b));
  if (!cats.length) h += `<div class="panel"><p class="muted">Hier kommen bald Schulungen und Infos rein.</p></div>`;
  for (const c of cats){
    h += `<div class="wkh"><span>${esc(c.toUpperCase())}</span>${lead&&groups[c].length>1?`<small class="muted">Zum Sortieren am ⠿ ziehen</small>`:""}</div><div class="extras" ${lead&&!S.viewAs?"data-sortable":""}>${groups[c].map(x=> lead
      ? `<div class="row" data-sid="${esc(x.id)}"><div class="head"><span class="drag" aria-label="Ziehen zum Sortieren">⠿</span>${extraCard(x,seen)}</div><div class="actions"><span class="tag">${x.level!=null?"Freischaltung ab Stufe "+x.level:x.on_request?"nur auf Anfrage"+(reqOwner(x)?"":" · gibt frei, wer es hochgeladen hat"):audOf(x)==="team"?"nur Team":"alle Creator"}</span>${isVid(x.path)?vCoverBtn(x.path):""}<button class="chip" data-delextra="${esc(x.id)}">${S.confirmDelete===x.id?"Wirklich löschen?":"Löschen"}</button></div></div>`
      : extraCard(x,seen)).join("")}</div>`;
  }
  h += logosBlock(lgUps, lead && !S.viewAs);
  if (S.me.role==="creator" && !S.noUpd5) h += `<div class="panel stack akwish"><div class="sh"><span class="eyebrow">Dein Wunsch</span><h2>Welche Schulung <em>wünschst du dir?</em></h2></div>
    <p class="muted" style="margin:0">Sag uns, zu welchem Thema du als Nächstes etwas lernen willst. Anonym.</p>
    <textarea id="ak-wish" maxlength="500" placeholder="z. B. Mehr Geschenke im Match, Licht am Handy, …"></textarea>
    <button class="btn gold" id="ak-wish-send" ${readOnly()||S.me.preview?"disabled":""}>Wunsch abschicken</button></div>`;
  return h;
}

/* ---------- Persönlichkeits-Quizze ---------- */
const QZ = () => window.LDA_QUIZZES || [];
const qzRes = (email, id) => S.qres.find(r=>r.creator_email===email && r.quiz===id);
const qzType = (id, key) => QZ().find(q=>q.id===id)?.types.find(t=>t.key===key);
function quizCards(){
  if (!QZ().length) return "";
  const me=S.me.email, canPlay=S.me.role==="creator";
  return `<div class="wkh"><span>QUIZZE</span><small class="muted">Finde heraus, was zu dir passt</small></div>
  <div class="qzcards">${QZ().map(q=>{ const r=canPlay&&qzRes(me,q.id), t=r&&qzType(q.id,r.result);
    return `<button class="panel qzcard" data-qz="${q.id}"><span class="qzic">${t?t.emoji:q.icon}</span><span><b>${esc(q.title)}</b>
      <small class="muted">${t?`Dein Ergebnis: <b class="gold">${esc(t.name)}</b>`:esc(q.teaser)}</small></span><span class="go">${t?"Ansehen":"Los"}</span></button>`; }).join("")}</div>`;
}
function shuffle(a){ const x=a.slice(); for(let i=x.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [x[i],x[j]]=[x[j],x[i]]; } return x; }
function quizStart(id){
  const q=QZ().find(x=>x.id===id); if (!q) return;
  S.qz={ id, i:0, picks:[], order:q.questions.map(x=>shuffle(x.a.map((_,j)=>j))) }; render();
}
function quizView(){
  const R=S.qz, q=QZ().find(x=>x.id===R.id);
  if (R.done) return quizResult(q, R.result, true, R.second);
  const Q=q.questions[R.i], n=q.questions.length;
  return `<button class="btn ghost small back" id="qz-quit">← Abbrechen</button>
  <div class="qzrun"><span class="eyebrow">${esc(q.title)}</span>
    <div class="qzbar"><i style="width:${Math.round(R.i/n*100)}%"></i></div><small class="muted">Frage ${R.i+1} von ${n}</small>
    <h2 class="qzq">${esc(Q.q)}</h2>
    <div class="qzans">${R.order[R.i].map((j,k)=>`<button class="qzopt" style="--i:${k}" data-qza="${j}">${esc(Q.a[j].t)}</button>`).join("")}</div></div>`;
}
function quizScore(q, picks){
  const keys=q.types.map(t=>t.key), max={}, sc={}, last={};
  keys.forEach(k=>{ sc[k]=0; max[k]=q.questions.reduce((a,x)=>a+Math.max(0,...x.a.map(o=>o.w[k]||0)),0)||1; });
  const sm=q.smooth||0;
  picks.forEach((a,i)=>{ for (const k in a.w){ sc[k]+=a.w[k]; if (a.w[k]>=2) last[k]=i; } });
  const rank=keys.slice().sort((a,b)=> (sc[b]/(max[b]+sm)-sc[a]/(max[a]+sm)) || ((last[b]??-1)-(last[a]??-1)));
  return { rank, pct:Object.fromEntries(keys.map(k=>[k,Math.round(sc[k]/max[k]*100)])) };
}
function quizResult(q, key, fresh, second){
  const t=q.types.find(x=>x.key===key); if (!t) return "";
  const t2=second && q.types.find(x=>x.key===second);
  const nische=q.id==="nische";
  return `${fresh?`<button class="btn ghost small back" id="qz-quit">← Zurück</button>`:""}
  <div class="panel stack qzresult ${fresh?"fresh":""}"><span class="eyebrow">${fresh?"Dein Ergebnis":esc(q.title)}</span>
    <div class="qzbig">${t.emoji}</div><h1>${esc(t.name)}</h1><p class="lead"><b>${esc(t.short)}</b></p><p class="soft">${esc(t.text)}</p>
    ${t2?`<div class="qzsecond"><span>${t2.emoji}</span><span><small class="muted">Dein Zweittyp</small><b>${esc(t2.name)}</b></span></div>`:""}
    <div class="wkh"><span>${nische?"DEINE 3 THEMEN":"DAS PASST ZU DIR"}</span></div>
    <ul class="qzlist">${t.mech.map(m=>`<li>${esc(m)}</li>`).join("")}</ul>
    ${t.ideas?`<div class="wkh"><span>5 VIDEOIDEEN</span></div><ol class="qzlist">${t.ideas.map(m=>`<li>${esc(m)}</li>`).join("")}</ol>`:""}
    <p class="feedback gold"><b>${nische?"Live-Idee:":"Tipp:"}</b> ${esc(t.tip)}</p>
    ${S.me.role!=="creator"?"":q.id==="streamer"
      ? (S.me.quiz_retakes>0?`<button class="btn ghost small" data-qz-again="${q.id}">Quiz nochmal machen (freigeschaltet)</button>`:`<p class="muted qzonce">Das Streamer-Typ-Quiz machst du nur einmal, dein Ergebnis bleibt. Dein Rahmen-Thema bleibt ebenfalls fest.</p>`)
      : `<button class="btn ghost small" data-qz-again="${q.id}">Quiz nochmal machen</button>`}</div>`;
}
async function quizAnswer(j){
  const R=S.qz, q=QZ().find(x=>x.id===R.id); if (!R || R.done || R.busy) return;
  R.busy=true; const b=document.querySelector(`[data-qza="${j}"]`); if (b) b.classList.add("picked");
  await new Promise(r=>setTimeout(r,320)); R.busy=false;
  R.picks.push(q.questions[R.i].a[j]);
  if (R.i < q.questions.length-1){ R.i++; return render(true); }
  const { rank, pct }=quizScore(q, R.picks);
  R.result=rank[0]; R.second=rank[1]; R.done=true;
  const row={ creator_email:S.me.email, quiz:q.id, result:R.result, scores:{ ...pct, _second:R.second }, created_at:new Date().toISOString() };
  if (!readOnly() && !S.me.preview && !S.noUpd8){
    const r=await sb.from("quiz_results").upsert(row,{ onConflict:"creator_email,quiz" });
    if (r.error) console.warn(r.error);
  }
  S.qres=S.qres.filter(x=>!(x.creator_email===row.creator_email&&x.quiz===row.quiz)); S.qres.push(row);
  if (q.id==="streamer"){ autoDrawDone=false; autoDraw(); }   /* offener Rookie-Rahmen wird jetzt passend zum Typ gezogen, sobald das Ergebnis zu ist */
  render(); setTimeout(confetti, 350);
}
function quizBadges(email){
  const xs=QZ().map(q=>{ const r=qzRes(email,q.id), t=r&&qzType(q.id,r.result); return t?`<span class="chip">${t.emoji} ${esc(t.name)}</span>`:""; }).filter(Boolean);
  return xs.length?`<div class="mini">${xs.join("")}</div>`:"";
}

/* ---------- Neuer Aufbau: Start, Lernen, Profil, Mehr ---------- */
const initialOf = m => (String(nickOf(m) || m?.name || String(m?.handle||"").replace(/^@/,"") || "?").trim()[0] || "?").toUpperCase();
const TYPE_IC = { matcher:"i-sword", gastgeber:"i-heart", entertainer:"i-spark", gamer:"i-game", kuenstler:"i-palette", begleiter:"i-cup", ruhepol:"i-moon", experte:"i-bulb", talkmaster:"i-mic", abenteurer:"i-compass",
  alltag:"i-home", humor:"i-smile", beauty:"i-gem", kreativ:"i-palette", gaming:"i-game", wissen:"i-bulb", fitness:"i-dumbbell", liebe:"i-heart", tiere:"i-paw", reisen:"i-plane",
  erzaehler:"i-learn", sketch:"i-smile", erklaerer:"i-bulb", remix:"i-fire", verwandler:"i-spark", filmer:"i-cam", reagierer:"i-chat", unsichtbar:"i-moon", werbe:"i-gift", ki:"i-rocket", clipper:"i-play", selbstversuch:"i-compass", interviewer:"i-mic", performer:"i-star", mutmacher:"i-heart", aesthet:"i-gem" };
const BADGE_IC = { first:"i-rocket", week1:"i-star", streak:"i-fire", half:"i-learn", pass:"i-crown", all:"i-trophy", snap:"i-cam" };
const BADGE_HOW = { first:"Gib die Aufgabe zu deinem ersten Bootcamp-Thema ab.", week1:"Gib alle Themen aus Woche 1 ab.", streak:"Sei an 3 Tagen hintereinander in der App aktiv.", half:"Gib 4 Bootcamp-Themen ab.", pass:"Sammle im Bootcamp mindestens 10 Punkte. Damit hast du bestanden.", all:"Gib zu allen Bootcamp-Themen deine Aufgabe ab.", snap:"Lade dein Vorher- und dein Nachher-Bild im Bootcamp hoch." };
const BADGE_SHORT = { first:"Erste Abgabe", week1:"Woche 1", streak:"3 Tage am Stück", half:"Halbzeit", pass:"Bestanden", all:"Alles abgegeben", snap:"Vorher-Nachher" };
function titleChips(email, own){
  return QZ().map(q=>{ const r=qzRes(email,q.id), t=r&&qzType(q.id,r.result);
    if (t) return `<button class="title ${q.id==="streamer"?"":"alt"}" data-qzshow="${q.id}" data-who="${esc(email)}"><i>${ic(TYPE_IC[t.key]||"i-star")}</i>${esc(t.name)}</button>`;
    return own ? `<button class="title off" data-qz="${q.id}"><i>${ic("i-quiz")}</i>${esc(q.title)}</button>` : "";
  }).join("");
}
function allBadges(email){
  const m=member(email)||S.me, out=[];
  for (const q of QZ()){ const r=qzRes(email,q.id), t=r&&qzType(q.id,r.result);
    out.push(t ? { ic:TYPE_IC[t.key]||"i-star", t:t.name, on:true, p:true, qz:q.id, who:email, fr:q.id==="streamer"?TYPE_FRAME[t.key]||null:null } : { ic:"i-quiz", t:q.title, on:false, qz:q.id, play:true, fr:q.id==="streamer"?"typ":null, how:`Mach das Quiz „${q.title}“. Dein Ergebnis wird dann zu deinem Abzeichen.` }); }
  if (inBootcamp(m)) for (const b of badgesFor(email)) out.push({ ic:BADGE_IC[b.k]||"i-star", t:BADGE_SHORT[b.k]||b.t, on:b.on, k:b.k, how:BADGE_HOW[b.k]||b.t, fr:BADGE_FRAME[b.k]||null });
  out.push(...[...giftBadges(email), ...memBadges(email)].map(b=>({ ...b, fr:BADGE_FRAME["g:"+b.t]||null })));
  out.push(...(window.krBadges?.(email)||[]));
  return out;
}
/* Abzeichen mit Profilrahmen (nur App, kein TikTok-Rahmen). Streamer-Typ-Quiz: Thema je nach Ergebnis */
const TYPE_FRAME = Object.fromEntries(["matcher","gastgeber","entertainer","gamer","kuenstler","begleiter","ruhepol","experte","talkmaster","abenteurer"].map(k=>[k,"typ-"+k]));
const BADGE_FRAME = { pass:"bootcamp-ruine", "g:Großes Herz":"abz-herz", "g:Wunderkammer":"abz-regal", "g:Herz der Agentur":"abz-agentur" };
const FRAME_LABEL = { "abz-bestanden":"Bootcamp-Held", "abz-herz":"Großes Herz", "abz-regal":"Wunderkammer", "abz-agentur":"Herz der Agentur" };
function frameNote(fr){
  if (!fr) return "";
  const nm=fr==="typ" ? "" : (window.FRAMES?.[fr]?.name || FRAME_LABEL[fr] || "");
  return `Mit diesem Abzeichen bekommst du ${fr==="typ"?"einen Basic-Profilrahmen in den Farben deines Streamer-Typs":nm?`den Profilrahmen „${nm}“`:"einen Profilrahmen"}. Er landet in deinem Rucksack im Profil und gilt nur in der App, nicht als TikTok-Rahmen.${fr!=="typ"&&!window.FRAMES?.[fr]?" Der Rahmen kommt in Kürze.":""}`;
}
const bInfo = b => `data-bd="${esc(JSON.stringify({ ic:b.ic, t:b.t, how:b.how||"", on:!!b.on, fr:b.fr||null, other:!!b.other, k:b.k||null }))}"`;
function badgeInfo(b){
  return `<div class="bdinfo"><span class="bd big ${b.on?"":"off"}${b.fr?" fr":""}"><span class="hx">${ic(b.ic)}</span>${b.fr?`<i class="bdfr" aria-hidden="true"></i>`:""}</span><span class="eyebrow">${b.on?"Abzeichen erreicht":"Noch offen · so bekommst du es"}</span><h2>${esc(b.t)}</h2>
    <p>${esc(b.how||"")}</p>${b.fr?`<p class="bdfrnote">🖼️ ${esc(frameNote(b.fr))}</p>`:""}${b.on?`<span class="bdst on">✓ ${b.other?"Erreicht":"Hast du schon"}</span>`:""}
    ${b.k==="pass" && (b.on || S.me?.preview) && !b.other && S.me?.role==="creator" ? `<button class="btn gold" id="cert" style="margin-top:12px">🎓 Urkunde herunterladen</button><p class="muted" style="margin:6px 0 0;font-size:12.5px">Als Bild oder PDF, zum Ausdrucken. Sie bleibt hier, du kannst sie jederzeit neu laden.</p>${window.FRAMES?.bootcamp ? `<p style="margin:14px 0 6px"><b>Dein Bootcamp-Rahmen für TikTok</b></p><div class="frbtns" style="justify-content:center"><button class="chip" data-frdl="bootcamp" data-frmode="pic">${ic("i-cam")} TikTok-Profilbild mit Rahmen</button><button class="chip" data-frdl="bootcamp" data-frmode="frame">Nur TikTok-Rahmen (PNG)</button></div>` : ""}` : ""}</div>`;
}
function hexBadge(b){
  const attr = b.qz ? (b.on ? `data-qzshow="${b.qz}" data-who="${esc(b.who||"")}"` : (S.me.role==="creator" ? `data-qz="${b.qz}"` : bInfo(b))) : bInfo(b);
  return `<button class="bd ${b.p?"p":""} ${b.on?"":"off"}${b.fr?" fr":""}" ${attr} title="${esc(b.t)}${b.fr?" · mit Profilrahmen":""}${b.on?"":" (noch offen)"}"><span class="hx">${ic(b.on?b.ic:(b.play?"i-quiz":b.ic))}</span>${b.fr?`<i class="bdfr" aria-hidden="true"></i>`:""}<small>${esc(b.t)}</small></button>`;
}
function nextCard(e){
  const card=(i,t,sub,attr)=>`<button class="next" ${attr}><span class="nic">${ic(i)}</span><span class="nt"><b>${esc(t)}</b><small>${esc(sub)}</small></span><span class="ngo">${ic("i-chev")}</span></button>`;
  if (inBootcamp(S.me) && S.areas.length){
    if (introPending()) return card("i-play","Dein Bootcamp startet","Erst die Begrüßung ansehen",'data-tab="lernen" data-learn="bootcamp"');
    const states=S.areas.map(a=>areaState(e,a)), i=states.findIndex(x=>x==="open");
    if (i>=0){ const a=S.areas[i], p=progOf(e,a.n), go=p.video_at||p.quiz_at||p.handout_at||S.localProg?.[a.n];
      return card("i-play",`Thema ${a.n} · ${a.title}`, go?"Weiter, wo du warst":"Jetzt starten", `data-area="${a.n}" data-state="open"`); }
    const w=weeks().find(w=>{ const o=weekOpens(w); return o && Date.now()<o.getTime(); });
    if (w && states.includes("time")) return card("i-lock",`Woche ${w} öffnet ${fmtD(weekOpens(w))}`,"Bis dahin: Akademie und Quizze",'data-tab="lernen" data-learn="akademie"');
  }
  if (mayApply()) return card("i-learn","Bewirb dich fürs Bootcamp",roundText()?`Nächste Runde: ${roundText()}`:"4 Wochen intensive Betreuung, nur kleine Gruppe",'data-tab="lernen" data-learn="bootcamp"');
  const q=QZ().find(q=>!qzRes(e,q.id));
  if (q) return card("i-quiz", q.title, "Finde heraus, was zu dir passt", `data-qz="${q.id}"`);
  return card("i-learn","Akademie","Schulungen und Infos ansehen",'data-tab="lernen" data-learn="akademie"');
}
/* Creator: „Heute Erfahrungspunkte sammeln“ – was heute noch Punkte bringt */
function xpTodayBlock(e){
  const me=S.me; if (!me || me.preview || S.noUpd9) return "";
  const has=(k,r)=>S.xp.some(x=>x.creator_email===e && x.kind===k && x.ref===r), rows=[];
  if (hookToday() && !has("hook",todayKey())) rows.push(['id="hook-open"',"Hook des Tages ansehen",10]);
  const im=impulsNow(), wk=weekKey();
  if (im){ const got=["impuls","iq1","iq2","iq3"].filter(k=>has(k,wk)).length; if (got<4) rows.push(['id="imp-open"',got?"Impuls der Woche: Fragen beantworten":"Impuls der Woche ansehen",(has("impuls",wk)?0:20)+["iq1","iq2","iq3"].filter(k=>!has(k,wk)).length*10]); }
  const t=me.manager_email && !S.noUpd19 ? weekTask(me.manager_email) : null;
  if (t && !S.md.some(d=>d.task_id===t.id && d.creator_email===e)) rows.push(['data-goto=".mtask"',"Wochenaufgabe von deinem Manager",MXP.cdone]);
  myAuftraege(e).filter((a,i,all)=>(!aProof(a.id,e) || aProof(a.id,e).status==="nein") && !aXpHas(e,a) && all.findIndex(b=>aPk(b)===aPk(a) && (!aProof(b.id,e) || aProof(b.id,e).status==="nein"))===i).forEach(a=>rows.push([`data-goto="#at-${esc(a.id)}"`,`${AP[a.period][0]}: Nachweis anhängen`,a.xp]));
  if (inBootcamp(me) && S.areas.length){ const i=S.areas.findIndex(a=>areaState(e,a)==="open"); if (i>=0) rows.push([`data-area="${S.areas[i].n}" data-state="open"`,`Bootcamp: Thema ${S.areas[i].n} abgeben`,50]); }
  const qz=QZ().filter(q=>!qzRes(e,q.id)).length; if (qz) rows.push(['data-tab="lernen" data-learn="quiz"',qz===1?"1 Quiz machen":`${qz} Quizze machen`,qz*50]);
  const camps=calItems("all").filter(c=>!c.app && !has("camp",String(c.id))).length; if (camps) rows.push(['data-tab="kalender"',camps===1?"1 Kampagne lesen":`${camps} Kampagnen lesen`,camps*15]);
  const ak=akItems().filter(x=>!has("extra",String(x.id))).length; if (ak) rows.push(['data-tab="lernen" data-learn="akademie"',ak===1?"1 Akademie-Inhalt ansehen":`${ak} Akademie-Inhalte ansehen`,ak*15]);
  rows.push(['id="inv-open"',"Streamer einladen (jederzeit)",REC_XP]);
  const sum=rows.slice(0,-1).reduce((s,r)=>s+r[2],0);
  return `<details class="dcat xpday ${sum?"hot":""}" ${storeGet("ldb-xpday-closed")?"":"open"}><summary><span class="kic">${ic("i-star")}</span><span class="dt"><b>Heute Erfahrungspunkte sammeln</b><small>${sum?`${rows.length-1} Möglichkeiten für dich`:"Für heute alles geholt 🎉"}</small></span><span class="dn">${sum?"+"+fmtN(sum):"✓"}</span></summary>
    <div class="drows">${rows.map(([go,l,n])=>`<button class="drow" ${go}><b>+${fmtN(n)}</b><span>${l}</span>${ic("i-chev")}</button>`).join("")}</div></details>`;
}
/* Startliste für Creator (Zofy 6.12.): 8 Schritte als Weg, am Ende Rahmen „Neu dabei“ für 14 Tage + Eintrag auf der Erfolge-Wand.
   Fertig = members.start_done (update-48-startliste.sql, RPC finish_start). Schritte, die nur das Gerät kennt (Tour, App installiert, Hallo im Chat),
   merken wir uns lokal in ldb-start-<email>, damit sie abgehakt bleiben. */
const START_DAYS=14, START_FRAME="neu-dabei";
const inApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
function startSteps(e){
  const xpAny=k=>S.xp.some(x=>x.creator_email===e && x.kind===k), m=member(e)||S.me, kept=storeGet("ldb-start-"+e)||[];
  const L=[
    { k:"bild",  l:"Bild",     t:"Profilbild hochladen",          s:"Damit dich alle sofort erkennen",                 i:"i-cam",     ok:!!m.avatar },
    { k:"tour",  l:"Tour",     t:"App-Tour ansehen",              s:"Eine Minute, zeigt dir alles Wichtige",           i:"i-compass", ok:!!storeGet("ldb-tour-creator-"+e) },
    { k:"app",   l:"App",      t:"App auf den Startbildschirm",   s:"Dann bist du mit einem Tipp drin",                i:"i-home",    ok:inApp() },
    { k:"bonus", l:"Bonus",    t:"Ersten Tagesbonus abholen",     s:"Jeden Tag Punkte fürs Reinschauen",               i:"i-gift",    ok:xpAny("login") },
    { k:"hook",  l:"Hook",     t:"Hook des Tages ansehen",        s:"Jeden Tag eine neue Idee für deine Videos",       i:"i-spark",   ok:xpAny("hook") },
    { k:"akad",  l:"Akademie", t:"Einen Akademie-Inhalt ansehen", s:"Schulungen und Tipps der Agentur",                i:"i-play",    ok:xpAny("extra") },
    { k:"quiz",  l:"Quiz",     t:"Streamer-Typ-Quiz machen",      s:"Zeigt dir, welche Live-Mechaniken zu dir passen", i:"i-quiz",    ok:!!qzRes(e,"streamer") },
    { k:"hallo", l:"Hallo",    t:"Im Lounge-Chat Hallo sagen",    s:"Sag kurz, wer du bist",                           i:"i-chat",    ok:!!storeGet("ldb-sl-hallo-"+e) || !!window.chatSaid?.(e) }
  ];
  L.forEach(x=>{ if (kept.includes(x.k)) x.ok=true; });
  if (!S.viewAs && e===S.me?.email){ const now=L.filter(x=>x.ok).map(x=>x.k); if (now.some(k=>!kept.includes(k))) storeSet("ldb-start-"+e, now); }
  return L;
}
const startDone = m => !!m?.start_done;
const startOn = m => !!m?.start_done && Date.now()-new Date(m.start_done) < START_DAYS*DAY;
function startCard(e){
  const me=S.me;
  if (!me || me.role!=="creator" || me.preview || !("start_done" in me) || startDone(me)) return "";
  const st=startSteps(e), n=st.filter(x=>x.ok).length, cur=st.find(x=>!x.ok);
  if (!cur){ startFinish(); return ""; }
  const dot=(x,i)=>`<span class="sls ${x.ok?"slok":x===cur?"slnw":""}">${x.ok?ic("i-check"):i+1}</span>`;
  const go = cur.k==="bild" ? `<label class="btn gold small" for="av-file">Los<input id="av-file" type="file" accept="image/*" hidden></label>` : cur.k==="quiz" ? `<button class="btn gold small" data-qz="streamer">Los</button>` : `<button class="btn gold small" data-sl="${cur.k}">Los</button>`;
  return `<div class="slp"><div class="slt"><b>Dein Start in ${st.length} Schritten</b><small>${n?`${n} von ${st.length} geschafft · `:""}Am Ende wartet ein Startbonus</small></div>
    <div class="slpath">${st.map((x,i)=>dot(x,i)+`<i class="sll ${x.ok?"slok":""}"></i>`).join("")}<span class="sls slgift">${ic("i-gift")}</span></div>
    <div class="slnow"><span class="slgi">${ic(cur.i)}</span><div><b>${esc(cur.t)}</b><small>${esc(cur.s)}</small></div>${go}</div>
    <button class="lnk slbon" data-sl="info">Was ist der Startbonus?</button></div>`;
}
function startGo(k){
  if (k==="info") return sheet(`<div class="sh"><span class="eyebrow">Startliste</span><h2>Dein <em>Startbonus</em></h2></div>
    <p class="muted">Wenn du alle Schritte geschafft hast, bekommst du den Profilrahmen „Neu dabei“. Du trägst ihn ${START_DAYS} Tage lang, so sehen alle, dass du neu in der Academy bist. Dazu kommt ein Eintrag auf der Erfolge-Wand, damit dich alle begrüßen können.</p>`);
  if (k==="tour") return window.tourStart?.();
  if (k==="app"){ if (inApp()){ storeSet("ldb-start-"+S.me.email,[...(storeGet("ldb-start-"+S.me.email)||[]),"app"]); return render(true); } return window.ldaInstall?.(); }
  if (k==="bonus"){ try{ localStorage.removeItem("ldb-daily-"+S.me.email); }catch(_){} return dailyPop(); }
  if (k==="hook") return openHook();
  if (k==="akad"){ S.tab="lernen"; S.learn="akademie"; return render(); }
  if (k==="hallo"){ S.tab="lounge"; return render(); }
}
let startBusy=false;
async function startFinish(){
  if (startBusy || S.viewAs || S.me.preview || startDone(S.me)) return; startBusy=true;
  try{
    let at=new Date().toISOString();
    if (!window.__DEMO){ const r=await sb.rpc("finish_start"); if (r.error){ console.warn(r.error); return; } at=r.data||at; }
    [S.me, S.real, member(S.me.email)].forEach(x=>{ if (x && x.email===S.me.email) x.start_done=at; }); MF.clear();
    setTimeout(()=>{ win("Startklar! 🎉", FRAMES?.[START_FRAME] ? `Dein Rahmen „${FRAMES[START_FRAME].name}“ ist jetzt ${START_DAYS} Tage um dein Profilbild, und alle sehen dich auf der Erfolge-Wand.` : "Du hast alle Schritte geschafft. Alle sehen dich jetzt auf der Erfolge-Wand."); confetti(); }, 300);
    refresh().then(()=>render(true)).catch(()=>{});
  } finally { startBusy=false; }
}
function startView(){
  const e=S.me.email, me=S.me, boot=inBootcamp(me);
  const fresh=newBadges(e); if (fresh.size){ const bs=badgesFor(e); setTimeout(()=>toast("Neues Abzeichen: "+bs.filter(b=>fresh.has(b.k)).map(b=>b.ic+" "+b.t).join(", ")),600); }
  const hello=new Date().getHours()<11?"Guten Morgen":new Date().getHours()<18?"Hey":"Guten Abend";
  const main=QZ()[0] && qzRes(e,QZ()[0].id), mt=main && qzType(main.quiz, main.result);
  const done=S.areas.filter(a=>["done","wait"].includes(areaState(e,a))).length, fill=S.areas.length?Math.round(done/S.areas.length*100):0;
  const seen=storeGet("ldb-extras-"+e)||[], newAk=akItems().filter(x=>!seen.includes(x.id) && !S.xp.some(y=>y.creator_email===e && y.kind==="extra" && y.ref===String(x.id))).length;
  const openQz=QZ().filter(q=>!qzRes(e,q.id)).length, t=isoDay(new Date()), now=calItems("all").filter(c=>c.starts<=t && c.ends>=t);
  const soon=calItems("all").filter(c=>c.starts>t).sort((a,b)=>a.starts.localeCompare(b.starts));
  const ok=passed(e)||me.preview;
  const tile=(i,l,attr,extra="")=>{ const sub=(extra.match(/<small class="tl">[\s\S]*?<\/small>/)||[""])[0];
    return `<button class="tile" ${attr}><span class="tic">${ic(i)}</span>${sub?`<span class="tlw">${l}${sub}</span>`:l}${extra.replace(sub,"")}</button>`; };
  const dot=n=>n?`<i class="dot">${n>9?"9+":n}</i>`:"";
  const camps=[...now,...soon].slice(0,4);
  checkLevelUp(e);
  const hk=hookToday(), im=impulsNow(), hkDone=S.xp.some(x=>x.creator_email===e&&x.kind==="hook"&&x.ref===todayKey()), imDone=S.xp.some(x=>x.creator_email===e&&x.kind==="impuls"&&x.ref===weekKey());
  return `<div class="hi"><h1>${hello}, <em>${esc(firstName(me))}</em></h1><div class="hirow">${mt?`<button class="title" data-qzshow="${main.quiz}" data-who="${esc(e)}"><i>${ic(TYPE_IC[mt.key]||"i-star")}</i>${esc(mt.name)}</button>`:""}</div></div>
  ${startCard(e)}
  ${window.silvesterCard?.()||""}
  ${remindRows(myReminders())}
  ${cheerInCards(e)}
  ${window.btCreatorStart?.()||""}
  ${termStartCard()}
  ${myWeekCard(e)}
  ${window.krStart?.()||""}
  ${xpTodayBlock(e)}
  ${S.noUpd9?"":lvHero(e,true)}
  ${window.adventCard?.()||""}
  ${giftCard()}
  ${eowCard()}
  ${S.noUpd9?"":rewardCard(e,true)}
  ${inviteBar()}
  ${nextCard(e)}
  ${hk||im?`<div class="daily">${hk?`<button class="dcard ${hkDone?"done":""}" id="hook-open"><span class="dic">${ic("i-spark")}</span><b>Hook des Tages</b><small>${hkDone?"Erledigt ✓":"+10 EP"}</small></button>`:""}${im?`<button class="dcard ${imDone?"done":""}" id="imp-open"><span class="dic">${ic("i-bulb")}</span><b>Impuls der Woche</b><small>${imDone?"Angesehen ✓":"bis +50 EP"}</small></button>`:""}</div>`:""}
  ${auftragCards(e)}
  ${creatorMgrCards(e)}
  ${goalCard(e,true)}
  <div class="tiles">
    ${boot?tile("i-learn","Bootcamp",'data-tab="lernen" data-learn="bootcamp"',`<span class="tbar"><i style="width:${fill}%"></i></span>`):S.noUpd21?"":tile("i-learn","Bootcamp",'data-tab="lernen" data-learn="bootcamp"',`<small class="tl">${bootApp()?.status==="offen"?"beworben ✓":"bewerben"}</small>`)}
    ${tile("i-play","Akademie",'data-tab="lernen" data-learn="akademie"',dot(newAk))}
    ${tile("i-quiz","Quizze",'data-tab="lernen" data-learn="quiz"',dot(qzNew().length)+(openQz?`<small class="tl">${openQz} offen</small>`:""))}
    ${tile("i-cal","Kalender",'data-tab="kalender"',dot(calNew([...now,...soon]).length)+(now.length?`<small class="tl">${now.length} ${pl(now.length,"Kampagne läuft","Kampagnen laufen")}</small>`:soon.length?`<small class="tl">${soon.length} ${pl(soon.length,"kommt","kommen")} bald</small>`:""))}
    ${S.noUpd16?"":tile("i-sword","Match-Börse",'data-tab="match"',dot(matchDot()))+tile("i-trophy","Erfolge-Wand",'data-tab="erfolge"',dot(winDot()))}
    ${window.chatReady?.()?tile("i-chat","Lounge-Chat",'data-tab="lounge"',dot(window.chatDot()))+tile("i-palette","Traumwand",'data-tab="wand"'):""}
    ${S.noUpd24||S.me.preview?"":tile("i-game","Memory",'data-tab="memory"')}
    ${S.noUpd14||S.me.preview?"":tile("i-clock","1:1-Termin",'data-tab="termine"',myBooking()?`<small class="tl">${dayWord(bkAt(myBooking()))}, ${fmtTime(bkAt(myBooking()))}</small>`:"")}
    ${boot?tile("i-gift","Belohnungen",'id="rw-open"',ok?(storeGet(myKey("ldb-rwseen"))?"":`<i class="dot">!</i>`):`<small class="tl">ab 10 P</small>`):""}
    ${tile("i-user","Profil",'data-tab="profil"')}
    ${tile("i-spark","Animationen",'data-tab="anim"')}
    ${S.noUpd22?"":tile("i-team","Unser Team",'data-tab="team"')}
    <a class="tile" href="${esc(MERCH_URL())}" target="_blank" rel="noopener"><span class="tic">${ic("i-heart")}</span>Merch-Shop</a>${waTile()}${partnerTiles()}
  </div>
  ${ttStrip(6)}
  ${boot?reminderBlock(e):""}
  ${camps.length?`<div class="sec"><span>${now.length?"Läuft gerade":"Kommt bald"}</span><button class="lnk" data-tab="kalender">Alle ansehen</button></div>
    <div class="camps">${camps.map(c=>`<button class="camp k-${c.kind}" data-cal="${esc(c.id)}"><b>${esc(c.title)}</b><small>${c.starts>t?"ab "+fmtDate(c.starts).replace(/\.\d{4}$/,"."):"bis "+fmtDate(c.ends).replace(/\.\d{4}$/,".")}</small></button>`).join("")}</div>`:""}
  ${recCard(e,true)}
  <div class="ranks">${topLists()}${lvRankBlock()}${boot?topBlock():""}</div>`;
}
function learnView(){
  const canApply=S.me.role==="creator" && !inBootcamp(S.me) && !S.noUpd21;
  const segs=[...(inBootcamp(S.me)||canApply?[["bootcamp","Bootcamp"]]:[]),["akademie","Akademie"],["quiz","Quizze"]];
  if (!segs.some(x=>x[0]===S.learn)) S.learn=segs[0][0];
  const top=`<div class="seg seg3" role="group" aria-label="Bereich">${segs.map(([k,l])=>`<button data-learn="${k}" aria-pressed="${S.learn===k}">${l}</button>`).join("")}</div>`;
  const body = S.learn==="bootcamp" ? (canApply?bootApplyView():needIntro()?introView():creatorHome()) : S.learn==="akademie" ? academyView() : quizPage();
  return top + body;
}
function quizPage(){
  qzMarkSeen();
  return `<div class="stack"><span class="eyebrow">Quizze</span><h1>Wer bist <em>du live?</em></h1><p class="muted">Dein Ergebnis wird dein Titel im Profil.</p></div>` + quizCards().replace(/^<div class="wkh">.*?<\/div>/s,"");
}
function profileView(email){
  const m=member(email)||S.me, mg=member(m.manager_email), boot=inBootcamp(m), own=email===S.me.email;
  const bs=allBadges(email), on=bs.filter(b=>b.on).length;
  const me2=own && S.me.role==="creator";
  return `<div class="prof">${S.noUpd9?`<span class="ava">${esc(initialOf(m))}</span>`:`<button class="ringbtn" data-lvsheet="${esc(email)}" aria-label="Level-Details">${lvRing(email,170)}</button>`}
    ${me2&&(!S.viewAs||S.tourPrev)?`<label class="avup" for="av-file">${ic("i-cam")} Profilbild ${m.avatar?"ändern":"hochladen"}<input id="av-file" type="file" accept="image/*" hidden></label>`:""}<b>${esc(own ? (nickOf(m)||m.name||label(m)) : (m.name||pubName(m)||label(m)))}</b>
    <small class="muted">${m.handle?"@"+esc(String(m.handle).replace(/^@/,"")):""}${!own&&m.name&&nickOf(m)&&nickOf(m)!==m.name?` · nennt sich „${esc(nickOf(m))}“`:""}${mg?` · Manager: ${esc(pubName(mg)||mg.name)}`:""}</small>
    ${me2&&!S.noUpd27?`<button class="btn ghost small" id="names-open">${ic("i-user")} Profil bearbeiten</button>`:""}
    ${S.noUpd9?"":lvPill(email)}<div class="titles">${titleChips(email, own && S.me.role==="creator")}</div></div>
  ${S.noUpd9?"":mixRow(xpParts(email), me2)}
  <div class="facts">${boot?`<span><b>${total(email)}</b>Bootcamp-Punkte</span>`:""}<span><b>${on}</b>Abzeichen</span><button data-streak="${esc(email)}"><b>🔥 ${streakInfo(email).cur}</b><span>Tage am Stück <i>ⓘ</i></span></button></div>
  ${goalCard(email, own)}
  ${liveStand(email)}
  ${recCard(email, own && S.me.role==="creator")}
  ${bagBlock(email)}
  ${window.wfGlas?.(email)||""}
  <div class="sec"><span>Abzeichen</span><small>${on} von ${bs.length}</small></div>
  <div class="hexes">${bs.map(hexBadge).join("")}</div>
  ${bs.some(b=>b.fr)?`<p class="muted bdleg"><i class="bdfr" aria-hidden="true"></i> Abzeichen mit goldenem Ring schenken dir einen Profilrahmen für die App.</p>`:""}
  ${unlocksBlock(email)}
  ${own ? `<button class="setcard" data-rpopen="1"><span class="kic">${ic("i-tool")}</span><span><b>Einstellungen & Hilfe</b><small class="muted">App-Tour, Passwort, Abmelden und mehr findest du jetzt oben beim Werkzeug.</small></span>${ic("i-chev")}</button>` : ""}
  ${own && !(matchMedia("(display-mode: standalone)").matches || navigator.standalone===true) ? `<button class="instcard" data-install><img src="icons/icon-192.png" alt=""><span><b>App installieren</b><small>LIVEdream Academy mit Logo auf dein Handy, ganz ohne Browserleiste</small></span><i class="btn gold small">Installieren</i></button>` : ""}`;
}
function moreTiles(){
  const qn=S.questions.filter(qNew).length;
  const it=[...(S.real?.role==="lead"&&!S.noUpd40?[["meldungen","i-tool","App-Meldungen",(S.rep||[]).filter(r=>r.status==="neu").length]]:[]),...(S.noUpd38?[]:[["auftraege","i-list","Aufgaben für Creator",aToReview().length]]),...(S.real?.role==="lead" && window.adventActive?.()?[["advent","i-gift","Adventskalender"]]:[]),...(S.real?.role==="lead"?[["nutzung","i-list","App-Nutzung"],["bericht","i-gem","Monatsbericht"],["faq","i-chat","Fragen-Bot",window.fvOpen?.()||0]]:[]),...(S.real?.role==="lead"?[["fragen","i-mail","Sag's uns & Umfrage",qn]]:[]),["personen","i-people","Teilnehmer"],...(S.noUpd22?[]:[["team","i-team","Unser Team"]]),...(S.real?.role==="lead"?[["reg","i-user","Registrierungen"],...(S.noUpd21?[]:[["bapps","i-learn","Bootcamp-Bewerbungen",S.bapps.filter(a=>a.status==="offen").length]])]:[]),["recruit","i-rocket","Recruiting",S.refs.filter(r=>r.status==="offen").length],["themenedit","i-grid","Themen & Start"],["akademie","i-learn","Akademie & Inhalte",openReqs().length],["anim","i-spark","Animationen"],...(S.noUpd16?[]:[["match","i-sword","Match-Börse",matchDot()],["erfolge","i-trophy","Erfolge-Wand",winDot()],["mwand","i-trophy","Manager-Wand",mwDot()]]),...(window.chatReady?.()?[["lounge","i-chat","Lounge-Chat",window.chatDot()],["wand","i-palette","Traumwand"]]:[]),...(S.noUpd24?[]:[["memory","i-game","Memory"]]),...(S.noUpd19?[]:[["mteam","i-crown","Manager-Rangliste"]]),...(S.noUpd9?[]:[["lvrank","i-trophy","App-Rangliste"]]),...(S.noUpd9?[]:[["rw","i-gift","Live-Belohnungen"]]),...(S.real?.role==="lead"&&!S.noUpd9?[["stufen","i-gift","Stufen-Belohnungen"]]:[]),...(S.noUpd14?[]:[["termine","i-clock","1:1-Termine",bkNew()]])];
  return `<div class="tiles">${it.map(([k,i,l,n])=>`<button class="tile" data-tab="${k}"><span class="tic">${ic(i)}</span>${l}${n?`<i class="dot">${n}</i>`:""}</button>`).join("")}<a class="tile" href="${esc(MERCH_URL())}" target="_blank" rel="noopener"><span class="tic">${ic("i-heart")}</span>Merch-Shop</a>${waTile()}${partnerTiles()}</div>`;
}
function leadStart(){ if (S.me.role==="manager") return mgrStart(); const own=S.me.role==="lead" && !S.viewAs;
  return teamNudge() + leadDash() + todayCard() +(own ? riserBlock(S.real.email) : "") + giftCard() + (S.me.role==="lead" ? aTile(S.me.email) + (window.krLeadCard?.()||"") : "") + eowCard() + lpCard() + (own ? mBadgeBlock(S.real.email) : "") + (S.me.role==="lead" ? `<div class="sec"><span>Bereiche</span></div>${moreTiles()}${tourCards()}` : ""); }
function tourCards(){
  if (S.real?.role!=="lead" || S.viewAs) return "";
  const c=(r,t,x)=>`<button class="tcard" data-tourprev="${r}"><span class="tci">${ic("i-compass")}</span><span><b>${t}</b><small>${x}</small></span><span class="tplay">${ic("i-play")}</span></button>`;
  return `<div class="sec"><span>App-Touren ansehen</span></div><div class="tcards">${c("creator","Creator-Tour","So führt die App neue Creator herum")}${c("manager","Manager-Tour","So sehen deine Agenten die Einführung")}</div>`;
}



/* ---------- Animationen von Zofy: Beispiele, Preise, Anfrage (nur die Verantwortliche sieht alle Anfragen) ---------- */
const ANI = [
  ["gs-thankyou","Thank you","gs"],["quer-falke","Falke","q"],["bg-loop","Dornen-Kreis","bg"],["quer-phoenix","Phönix","q"],["gs-levelup","Level Up","gs"],
  ["quer-nuri","Nuri","q"],["quer-drache","Drache","q"],["gs-x2","x2 im Match","gs"],["quer-loewen","Löwenfamilie","q"],["loop-game","Dornen dunkel","bg"],
  ["quer-pyramide","Pyramide","q"],["gs-logo","Logo","gs"],["quer-zeus","Zeus","q"],["quer-weltraumkatze","Weltraum-Katze","q"],["quer-gorilla","Gorilla","q"]
];
const ANI_KIND = { gs:"Greenscreen", bg:"Loop", q:"Animation" };
/* Preise aus Zofys Preisliste vom 14.12.2026, brutto inkl. 19 % MwSt.
   Zeile: [id, Name, Agenturpreis, Normalpreis, Korrektur, nurZusatz (nicht im Anfrage-Menü)] */
const ANI_GROUPS = [
  ["Overlay-Animationen (Greenscreen)","Loops auf Greenscreen, die du frei im Bild platzierst, zum Beispiel dein Logo, ein Wort oder ein Objekt. Immer ohne Sound.",[
    ["logo16","Logo-Animation, ca. 16 Sek.","71,40","89,25","1 Korrekturrunde"],
    ["logo3","3 Logo-Animationen (Paket)","196,35","249,90","1 Korrekturrunde"],
    ["gsloop30","Greenscreen-Loop (Objekt oder Wort), ca. 30 Sek.","142,80","178,50","1 Korrekturrunde"]]],
  ["Aktions-Animationen (Greenscreen)","Werden durch eine Aktion im Live ausgelöst, zum Beispiel Follow, Geschenk, X2 / X3 / X5, Danke oder Level-up. Längere auf Anfrage.",[
    ["akt15","Aktions-Animation, 15 Sek.","71,40","89,25","1 Korrekturrunde"],
    ["akt20","Aktions-Animation, 20 Sek.","107,10","130,90","1 Korrekturrunde"],
    ["akt30","Aktions-Animation, 30 Sek.","142,80","178,50","1 Korrekturrunde"]]],
  ["Hintergrund-Animationen","Animierte Hintergründe als nahtloser Loop, ohne Sound. Story: eine Handlung mit wechselnden Szenen. Raum: ein hochwertiger Raum mit Atmosphäre und Bewegung. Wir empfehlen mehr als 1 Minute, sonst wirkt der Hintergrund schnell repetitiv.",[
    ["story60","Story-Animation, 1 Min.","499,80","624,75","keine Korrektur"],
    ["raum60","Raum-Animation, 1 Min.","392,70","487,90","keine Korrektur"],
    ["story30plus","Story-Animation, je weitere 30 Sek.","+ 89,25","+ 107,10","",true],
    ["raum30plus","Raum-Animation, je weitere 30 Sek.","+ 65,45","+ 77,35","",true]]],
  ["Sticker-Pakete (Live und Chat)","Eigene Sticker für dein Live und den Chat, zum Beispiel Abo, Danke, Like, Booster oder x2. Als PNG mit transparentem Hintergrund.",[
    ["sticker3","Sticker-Paket, 3 Sticker","59,50","77,35","1 Korrekturrunde"],
    ["sticker6","Sticker-Paket, 6 Sticker","119,00","148,75","1 Korrekturrunde"],
    ["stickerplus","Jeder weitere Sticker","17,85","23,80","1 Korrekturrunde",true]]],
  ["Zusatzleistungen","Alle Preise gelten ohne Text in der Animation. Sound gibt es nur bei Aktions-Animationen auf Anfrage: bei 15 und 20 Sek. inklusive, ab 30 Sek. mit Aufpreis. Diese Preise gelten für alle gleich.",[
    ["text","Textelement (Wort oder kurze Textzeile)","23,80","","pro Textelement",true],
    ["sound30","Sound ab 30 Sek. (erste 30 Sek.)","35,70","","nur Aktions-Animationen",true],
    ["soundplus","Sound, je weitere 30 Sek.","+ 11,90","","mehr Effekte und Übergänge",true]]]
];
const ANI_PRICES = ANI_GROUPS.flatMap(g=>g[2]);
const waNum = () => { let d=String(S.settings.anim_whatsapp||"").replace(/\D/g,""); if (d.startsWith("00")) d=d.slice(2); else if (d.startsWith("0")) d="49"+d.slice(1); return d.length>=8?d:""; };
function aniPhone([f,t,k]){
  const live = k==="gs" ? `<div class="aui"><span class="anm"><i></i>deinname</span><span class="alive">LIVE</span></div>` : "";
  return `<figure class="aph"><div class="aphone"><div class="ascr" style="background-image:url(ani/${f}.jpg)"><video data-ani="ani/${f}.mp4" poster="ani/${f}.jpg" muted loop playsinline preload="none"></video>${live}</div></div>
    <figcaption><small>${ANI_KIND[k]}</small><b>${esc(t)}</b></figcaption></figure>`;
}
function animView(){
  const lead=S.real?.role==="lead" && !S.viewAs, has=!!waNum();
  const btn=n=>has||lead?`<button class="btn" id="an-new${n}">${ic("i-spark")} Animation anfragen</button>`:`<p class="muted" style="margin:0">Anfragen sind bald hier möglich.</p>`;
  return `<div class="stack"><span class="eyebrow">Von Zofy für dich</span><h1>Deine eigene <em>Animation</em></h1>
    <p class="muted">Overlays, Aktions-Animationen, Hintergründe und Sticker für dein Live. Alles individuell für dich gemacht.</p></div>
    ${lead?`<div class="panel stack"><b>WhatsApp-Nummer für Anfragen</b><p class="muted" style="margin:0">Nur du als Leitung siehst dieses Feld. Creator landen mit ihrer Anfrage direkt in deinem WhatsApp-Chat.</p>
      <div class="actions"><input id="an-wa" type="tel" inputmode="tel" placeholder="z. B. 0170 1234567" value="${esc(S.settings.anim_whatsapp||"")}" style="flex:1;min-width:0"><button class="btn small" id="an-wa-save">Speichern</button></div></div>`:""}
    ${btn("")}
    <div class="sec"><span>Beispiele</span></div>
    <div class="agrid">${ANI.map(aniPhone).join("")}</div>
    <div class="sec"><span>Preise für Agenturmitglieder</span></div>
    <p class="muted" style="margin:0">Alle Preise brutto inkl. 19 % MwSt. Der Normalpreis ist durchgestrichen. Konzept und Referenzbild sind immer inklusive.</p>
    ${ANI_GROUPS.map(([t,x,l])=>`<div class="agroup"><b>${t}</b><small>${x}</small></div>
    <div class="aprices">${l.map(([k,n,p,o,c])=>`<div class="panel aprice"><b>${n}</b><span class="ap">${p} <i class="eur">€</i></span><small>${[o?`<s>${o} €</s>`:"",c].filter(Boolean).join(" · ")}</small></div>`).join("")}</div>`).join("")}
    <div class="achips"><span>${ic("i-palette")} Referenzbild vorab</span><span>${ic("i-play")} erste Version mit Wasserzeichen (wenn Korrektur inklusive)</span><span>${ic("i-gem")} Bezahlung per Vorkasse</span><span>${ic("i-star")} 10 % Kombirabatt ab 3 Animationen in einer Bestellung</span><span>${ic("i-mic")} Sound bei Aktions-Animationen auf Anfrage</span><span>${ic("i-check")} lebenslange Nutzungsrechte</span></div>
    ${btn("2")}`;
}
function openAniForm(){
  if (!waNum()) return toast("Bitte zuerst oben die WhatsApp-Nummer speichern.");
  AQ={};
  sheet(`<div class="sh"><span class="eyebrow">Animation anfragen</span><h2>Was wünschst du dir?</h2></div>
    <p class="muted" style="margin:0">Tippe auf + bei allem, was du möchtest. Die Anfrage setzt sich daraus von selbst zusammen.</p>
    ${ANI_GROUPS.map(([t,,l])=>`<div class="aqgrp"><b>${t}</b>${l.map(([k,n,p])=>`<div class="aqrow" data-aqrow="${k}"><span><b>${n}</b><small>${p} €</small></span>
      <span class="aqstep"><button type="button" class="aqb" data-aq="${k}" data-aqd="-1" aria-label="weniger">−</button><i data-aqn="${k}">0</i><button type="button" class="aqb" data-aq="${k}" data-aqd="1" aria-label="mehr">+</button></span></div>`).join("")}</div>`).join("")}
    <label class="chk"><input type="checkbox" id="an-sound"> Sound für 15- oder 20-Sek.-Aktions-Animationen (inklusive)</label>
    <div class="panel aqsum" id="an-sum"></div>
    <label class="f" for="an-wish">Deine Idee (Motiv, Farben, Text, wofür im Live)<textarea id="an-wish" maxlength="1500" placeholder="Zum Beispiel: Ein Drache mit meinem Namen, wenn jemand eine Galaxy schickt"></textarea></label>
    <p class="muted" style="margin:0">Deine Anfrage öffnet sich in WhatsApp an Zofy. Dort schickst du sie ab, und dort laufen auch Referenzbild, Freigabe und Rechnung.</p>
    <button class="btn" id="an-send">${ic("i-mail")} Per WhatsApp anfragen</button>`);
  aqRender();
}
/* Anfrage-Auswahl mit Stückzahl (Zofy 14.12.): AQ = { id: Anzahl } */
let AQ={};
const aqNum = p => parseFloat(String(p).replace(/[^\d,]/g,"").replace(",","."))||0;
const aqEur = v => v.toLocaleString("de-DE",{ minimumFractionDigits:2, maximumFractionDigits:2 })+" €";
const ANI_MAIN = new Set(ANI_GROUPS.slice(0,3).flatMap(g=>g[2].filter(x=>!x[5]).map(x=>x[0])));
function aqCalc(){
  const items=ANI_PRICES.filter(x=>AQ[x[0]]>0).map(x=>({ x, n:AQ[x[0]], sum:AQ[x[0]]*aqNum(x[2]) }));
  const sub=items.reduce((s,i)=>s+i.sum,0), anis=items.filter(i=>ANI_MAIN.has(i.x[0])).reduce((s,i)=>s+i.n,0);
  const disc=anis>=3 ? Math.round(sub*10)/100 : 0;
  return { items, sub, disc, total:sub-disc, anis };
}
function aqRender(){
  ANI_PRICES.forEach(([k])=>{ const el=document.querySelector(`[data-aqn="${k}"]`); if (el){ el.textContent=AQ[k]||0; el.closest(".aqrow").classList.toggle("on",(AQ[k]||0)>0); } });
  const box=$("#an-sum"); if (!box) return; const c=aqCalc();
  box.innerHTML = c.items.length ? `<b>Deine Auswahl</b>${c.items.map(i=>`<div class="aqline"><span>${i.n}× ${esc(i.x[1])}</span><span>${aqEur(i.sum)}</span></div>`).join("")}
    ${c.disc?`<div class="aqline"><span>Zwischensumme</span><span>${aqEur(c.sub)}</span></div><div class="aqline"><span>Kombirabatt 10 %</span><span>− ${aqEur(c.disc)}</span></div>`:""}
    <div class="aqline aqtot"><span>Summe brutto (Agenturpreis)</span><span>${aqEur(c.total)}</span></div>
    <small>Richtwert laut Preisliste. Den genauen Preis bestätigt dir Zofy.</small>`
    : `<small>Noch nichts ausgewählt. Du kannst auch ohne Auswahl anfragen und dich beraten lassen.</small>`;
}
document.addEventListener("click", e=>{ const b=e.target.closest?.("[data-aq]"); if (!b) return;
  const k=b.dataset.aq; AQ[k]=Math.max(0,Math.min(20,(AQ[k]||0)+Number(b.dataset.aqd))); aqRender(); });
function aniSend(){
  const wish=$("#an-wish").value.trim(), sound=$("#an-sound").checked, m=S.me, c=aqCalc();
  const list=c.items.length ? [`Meine Auswahl:`,...c.items.map(i=>`- ${i.n}× ${i.x[1]} (je ${i.x[2].replace(/^\+ /,"")} €)`),...(c.disc?[`Kombirabatt 10 %: − ${aqEur(c.disc)}`]:[]),`Summe laut Preisliste: ${aqEur(c.total)} brutto`] : [`Auswahl: Weiß ich noch nicht, bitte berate mich.`];
  const txt=[`Hi Zofy, ich möchte eine Animation anfragen (über die LIVEdream Academy).`,``,`Name: ${m.name||""}`,`TikTok: @${String(m.handle||"").replace(/^@/,"")}`,``,...list,...(sound?[`Sound bei 15/20-Sek.-Aktions-Animation: ja`]:[]),...(wish?[``,`Idee: ${wish}`]:[])].join("\n");
  const url=`https://wa.me/${waNum()}?text=${encodeURIComponent(txt)}`;
  closeSheet(); window.open(url,"_blank","noopener") || (location.href=url);
}
async function aniWaSave(){
  const v=$("#an-wa").value.trim(), btn=$("#an-wa-save");
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (v && v.replace(/\D/g,"").length<8) return toast("Bitte die ganze Handynummer eingeben, z. B. 0170 1234567.");
  btn.disabled=true; btn.textContent="Speichert …";
  try{
    const res=await Promise.race([ sb.from("settings").upsert({ key:"anim_whatsapp", value:v||null }, { onConflict:"key" }), new Promise(r=>setTimeout(()=>r({ error:{ message:"Keine Antwort vom Server. Bitte die Seite neu laden und nochmal versuchen." } }),12000)) ]);
    if (res.error) throw res.error;
    S.settings.anim_whatsapp=v; render(true); toast(v?"Nummer gespeichert ✓":"Nummer entfernt.");
  } catch(e){ fail(e); btn.disabled=false; btn.textContent="Speichern"; }
}
let aniIO=null;
function watchAni(){
  aniIO?.disconnect(); const vs=document.querySelectorAll("video[data-ani]"); if (!vs.length) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  aniIO=new IntersectionObserver(es=>es.forEach(x=>{ const v=x.target;
    if (x.isIntersecting){ if (!v.src) v.src=v.dataset.ani; v.play().catch(()=>{}); } else v.pause(); }),{ threshold:.35 });
  vs.forEach(v=>aniIO.observe(v));
}

/* ---------- Leitung: Übersicht mit Monats-Erinnerungen ---------- */
/* Speicher-Warnung für die Leitung. Seit 8.12. Supabase Pro: 8 GB Datenbank, 100 GB Dateien inklusive
   (vorher kostenlos: 500 MB / 1 GB, daher kam am 9.12. noch die alte 75-%-Warnung). */
const USAGE_URL="https://supabase.com/dashboard/project/pvdzircodmfojbhwimoc/settings/usage";
const GB=1073741824, DB_MAX=8*GB, FILES_MAX=100*GB;
function usageReminders(){
  const u=S.usage; if (!u || S.viewAs) return [];
  const sz=b=>b>=GB?`${(b/GB).toFixed(1).replace(".",",")} GB`:`${Math.round(b/1048576)} MB`, out=[], db=u.db/DB_MAX, fi=u.files/FILES_MAX;
  if (db>=.7) out.push({ id:"usedb", hot:true, t:`Speicher wird knapp: Datenbank ${Math.round(db*100)} % voll`, s:`${sz(u.db)} von 8 GB belegt. Sag Claude Bescheid, dann räumen wir auf.`, go:`data-ext="${USAGE_URL}"` });
  if (fi>=.7) out.push({ id:"usefiles", hot:true, t:`Speicher wird knapp: Dateien ${Math.round(fi*100)} % voll`, s:`${sz(u.files)} von 100 GB belegt, meist durch Videos. Große Videos besser auf YouTube legen und hier löschen.`, go:`data-ext="${USAGE_URL}"` });
  return out.map(x=>({ ...x, key:"ldb-usage-"+isoDay(new Date()) })).filter(x=>!(storeGet(x.key)||[]).includes(x.id));
}
function monthReminders(){
  const d=new Date(), day=d.getDate(), last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  if (!(day>=Math.min(30,last) || day<=2)) return [];
  const from=new Date(d); if (day<=2) from.setDate(0); from.setDate(Math.min(30,new Date(from.getFullYear(),from.getMonth()+1,0).getDate())); from.setHours(0,0,0,0);
  const key="ldb-rem-"+isoDay(from), hidden=storeGet(key)||[];
  const bsDone=S.bs.some(b=>new Date(b.uploaded_at)>=from), roDone=(S.roster||[]).some(r=>new Date(r.added_at)>=from);
  return [
    ["bs","Backstage-Export hochladen","Top 5, Live-Tage und Erfahrungspunkte","personen",bsDone],
    ["ro","Zugangsliste aktualisieren","Neue rein, Abgänge raus","personen",roDone]
  ].filter(r=>!r[4] && !hidden.includes(r[0])).map(r=>({ id:r[0], t:r[1], s:r[2], tab:r[3], key }));
}

function dashCounts(){
  const t=isoDay(new Date()), lead=S.real?.role==="lead";
  return { lead, t,
    qn:S.questions.filter(qNew).length, open:S.subs.filter(s=>s.points==null).length,
    rf:S.refs.filter(r=>r.status==="offen").length, drafts:(S.cal||[]).filter(c=>c.status==="draft").length,
    regs:allCreators().length, list:(S.roster||[]).length, live:(S.cal||[]).filter(c=>c.status!=="draft" && c.starts<=t && c.ends>=t).length, soon:(S.cal||[]).filter(c=>c.status!=="draft" && c.starts>t).length,
    tasks:(S.tasks||[]).filter(x=>!x.done_at && x.due && x.due<=isoDay(new Date(Date.now()+3*DAY))).length,
    bapps:lead&&!S.noUpd21?S.bapps.filter(a=>a.status==="offen").length:0,
    bk:S.noUpd14?0:upBk().filter(b=>b.owner_email===S.me.email).length };
}
/* nw gesetzt = Info-Bereich: die Zahl rechts zählt nur Neues (verschwindet nach dem Ansehen), die Zeilen sagen klein, was läuft/ansteht. Zeile [go,label,n,zählt?,neu] */
function dCat(id,i,title,rows,emptyTxt,openIt,nw){
  rows=rows.filter(r=>r && r[2]); const info=nw!=null, sum=info?nw:rows.reduce((s,r)=>s+(r[3]===false?0:r[2]),0);
  return `<details class="dcat ${sum?"hot":""}" data-dcat="${id}" ${openIt&&sum?"open":""}><summary><span class="kic">${ic(i)}</span><span class="dt"><b>${title}</b><small>${rows.length?rows.map(r=>r[2]+" "+r[1]).slice(0,info?3:2).join(" · "):emptyTxt}</small></span>${info&&!sum?"":`<span class="dn">${info&&sum>9?"9+":sum||"✓"}</span>`}</summary>
    <div class="drows">${rows.length?rows.map(([go,l,n,,nn])=>`<button class="drow" ${go}><b>${n}</b><span>${l}${nn?` <i class="dnew">${nn} neu</i>`:""}</span>${ic("i-chev")}</button>`).join(""):`<p class="muted">${emptyTxt}</p>`}</div></details>`;
}
function dCatSeen(d){
  const id=d.dataset.dcat;
  if (id==="cal"){ bkMarkSeen(); calMarkSeen(); }
  else if (id==="news" && !S.viewAs && S.me) storeSet(myKey("ldb-newsseen"), Date.now());  else return;
  d.classList.remove("hot"); d.querySelector("summary .dn")?.remove(); d.querySelectorAll(".dnew").forEach(x=>x.remove());
}
document.addEventListener("toggle", e=>{ const d=e.target; if (d.open && d.matches?.("details.dcat[data-dcat]")) dCatSeen(d); }, true);
function leadDash(){
  setTimeout(()=>{ lvRankSave(); eowSave(); }, 500);
  const c=dashCounts(), lead=c.lead, rem=[...(lead?usageReminders():[]), ...myReminders(), ...(lead?monthReminders():[])], T=x=>`data-tab="${x}"`;
  return `<div class="stack"><span class="eyebrow">Agenturleitung</span><h1>Hallo, <em>${esc(firstName(S.real))}</em></h1></div>
    ${remindRows(rem)}
    ${lvUpCards()}${S.viewAs?"":jubileeCards(S.real.email)+recapCard(S.real.email)}
    <div class="dcats">
    ${dCat("todo","i-check","Zu erledigen",[[T("bewerten"),"Abgaben bewerten",c.open],[T("fragen"),"Nachrichten bei Sag's uns",c.qn],[T("recruit"),"Recruiting bestätigen",c.rf],[T("bapps"),"Bootcamp-Bewerbungen",c.bapps],[T("kalender"),"Kampagnen freigeben",c.drafts],[T("auftraege"),"Aufgaben-Nachweise prüfen",aToReview().length],...(window.krTodo?.()||[]),[T("meldungen"),"Neue App-Meldungen",lead&&!S.noUpd40?(S.rep||[]).filter(r=>r.status==="neu").length:0],[T("fuehrung"),"Aufgaben fällig",c.tasks]],"Alles erledigt",true)}
    ${(()=>{ const nb=bkNew(), up=calNew(leadCalUp()), nl=up.filter(x=>x.starts<=c.t).length;
      return dCat("cal","i-cal","Termine & Kampagnen",[[T("termine"),pl(c.bk,"Termin steht an","Termine stehen an"),c.bk,false,nb],[T("kalender"),pl(c.live,"Kampagne läuft gerade","Kampagnen laufen gerade"),c.live,false,nl],[T("kalender"),pl(c.soon,"Kampagne kommt bald","Kampagnen kommen bald"),c.soon,false,up.length-nl]],"Gerade nichts geplant",false,nb+up.length); })()}
    ${dCat("cr","i-people","Creator",[[T("personen"),"Creator registriert",c.regs,false],[T("personen"),"auf der Liste, noch nicht in der App",Math.max(0,c.list-c.regs),false],[T("match"),"neue Match-Anfragen",matchDot()],[T("erfolge"),"neue Erfolge",winDot()],[T("mwand"),"neu auf der Manager-Wand",mwDot()],...(S.real?.role==="lead"&&window.chatReady?.()?[[T("lounge"),"gemeldete Chat-Nachrichten",window.chatRepDot?.()||0]]:[])],"Noch keine Creator")}
    </div>`;
}
/* ---------- 1:1-Termine: feste Wochenzeiten (Leitung + Manager), Creator buchen im Kalender beim eigenen Manager ---------- */
const HOW = ["WhatsApp-Anruf","Videoanruf","Telefon"];
const WDL = ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
const hm = t => String(t||"").slice(0,5);
const toMin = t => { const [h,m]=String(t).split(":").map(Number); return h*60+(m||0); };
const isoDow = d => (d.getDay()+6)%7+1;
const fmtDay = d => d.toLocaleDateString("de-DE",{ weekday:"long", day:"numeric", month:"long" });
const fmtDayS = d => d.toLocaleDateString("de-DE",{ weekday:"short", day:"numeric", month:"numeric" });
const fmtTime = d => d.toLocaleTimeString("de-DE",{ hour:"2-digit", minute:"2-digit" });
const bkAt = b => new Date(b.starts_at);
const upBk = () => (S.bk||[]).filter(b=>+bkAt(b)+b.minutes*6e4 > Date.now()).sort((a,b)=>bkAt(a)-bkAt(b));
const myBooking = () => S.me?.role==="creator" ? upBk().find(b=>b.creator_email===S.me.email) : null;
const soonBooked = () => S.noUpd14 ? 0 : upBk().filter(b=>b.owner_email===S.me.email && +bkAt(b) < Date.now()+7*DAY).length;
const myBkReq = () => S.me?.role==="creator" ? (S.breq||[]).find(r=>r.creator_email===S.me.email && r.status==="offen" && +new Date(r.starts_at)>Date.now()) : null;
const myReqNo = () => S.me?.role==="creator" ? (S.breq||[]).filter(r=>r.creator_email===S.me.email && r.status==="nein" && r.decided_at && +new Date(r.decided_at)>Date.now()-7*DAY) : [];
const reqOpenFor = owner => (S.breq||[]).filter(r=>r.owner_email===owner && r.status==="offen" && +new Date(r.starts_at)>Date.now()).sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at));
const liveRules = owner => (S.av||[]).filter(a=>a.owner_email===owner && (!a.day || a.day>=isoDay(new Date())));
const ruleDay = a => a.day ? `${fmtDayS(new Date(a.day+"T12:00"))} (einmalig)` : WDL[a.weekday-1];
const termOwner = () => S.me.role==="creator" ? S.me.manager_email : S.me.email;
/* Zahlen auf Kacheln zeigen nur Neues, das man noch nicht angesehen hat (4.12.). Laufendes/Anstehendes steht klein darunter. */
const pl = (n,a,b) => n===1 ? a : b;
const myKey = k => k+"-"+S.me.email;
function seenTs(k){ let v=storeGet(k); if (v==null){ v=Date.now(); storeSet(k,v); } return v; }
function bkNew(){ if (S.noUpd14 || S.viewAs || !S.me) return 0; const seen=seenTs(myKey("ldb-bkseen"));
  return upBk().filter(b=>b.owner_email===S.me.email && b.created_at && +new Date(b.created_at)>seen).length + (S.noUpd67?0:reqOpenFor(S.me.email).length); }
function bkMarkSeen(){ if (!S.viewAs && S.me) storeSet(myKey("ldb-bkseen"), Date.now()); }
function calNew(list){ if (S.noUpd7 || S.viewAs || !S.me) return []; const k=myKey("ldb-calseen"); let seen=storeGet(k);
  if (!Array.isArray(seen)){ seen=(S.cal||[]).filter(c=>!isDraft(c)).map(c=>String(c.id)); storeSet(k,seen); }
  return list.filter(c=>!seen.includes(String(c.id))); }
function calMarkSeen(){ if (!S.viewAs && S.me) storeSet(myKey("ldb-calseen"), (S.cal||[]).filter(c=>!isDraft(c)).map(c=>String(c.id))); }
const leadCalUp = () => { const t=isoDay(new Date()); return (S.cal||[]).filter(c=>!isDraft(c) && c.ends>=t && (c.audience==="all" || S.real?.role==="lead")); };
function qzNew(){ if (S.viewAs || !S.me) return []; const k=myKey("ldb-qzseen"); let seen=storeGet(k);
  if (!Array.isArray(seen)){ seen=QZ().map(q=>q.id); storeSet(k,seen); }
  return QZ().filter(q=>!seen.includes(q.id) && !qzRes(S.me.email,q.id)); }
function qzMarkSeen(){ if (!S.viewAs && S.me) storeSet(myKey("ldb-qzseen"), QZ().map(q=>q.id)); }
function busySet(owner){
  if (S.real?.role==="creator") return S.busy || new Set();
  return new Set((S.bk||[]).filter(b=>b.owner_email===owner).map(b=>+bkAt(b)));
}
const bookable = x => !x.busy && +x.at > Date.now()+36e5 && +x.at < Date.now()+56*DAY;
function daySlots(owner, d){
  const key=isoDay(d), off=(S.avOff||[]).some(o=>o.owner_email===owner && o.day===key), busy=busySet(owner), seen=new Set(), list=[];
  if (!off) (S.av||[]).filter(a=>a.owner_email===owner && (a.day ? a.day===key : +a.weekday===isoDow(d))).forEach(a=>{
    for (let m=toMin(a.t_from); m+a.minutes<=toMin(a.t_to); m+=a.minutes){
      const at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),Math.floor(m/60),m%60);
      if (!seen.has(+at)){ seen.add(+at); list.push({ at, minutes:a.minutes, how:a.how }); } } });
  const bks=(S.bk||[]).filter(b=>b.owner_email===owner && isoDay(bkAt(b))===key);
  bks.forEach(b=>{ if (!seen.has(+bkAt(b))){ seen.add(+bkAt(b)); list.push({ at:bkAt(b), minutes:b.minutes, how:b.how }); } });
  list.forEach(x=>{ x.booking=bks.find(b=>+bkAt(b)===+x.at)||null; x.busy=!!x.booking || busy.has(+x.at); });
  return { off, list:list.sort((a,b)=>a.at-b.at) };
}
function tMonth(){ if (!S.tMonth){ const n=new Date(); S.tMonth=new Date(n.getFullYear(), n.getMonth(), 1); } return S.tMonth; }
function termCal(owner, staff){
  const m0=tMonth(), y=m0.getFullYear(), mo=m0.getMonth(), first=new Date(y,mo,1), start=new Date(first); start.setDate(1-((first.getDay()+6)%7));
  const today=isoDay(new Date()), t0=new Date(); t0.setHours(0,0,0,0);
  let h=`<div class="cal tcal"><div class="calhead"><button class="chip" data-tnav="-1" aria-label="Vorheriger Monat">‹</button><b>${MONTHS[mo]} ${y}</b><button class="chip" data-tnav="1" aria-label="Nächster Monat">›</button></div>
    <div class="caldow">${["Mo","Di","Mi","Do","Fr","Sa","So"].map(d=>`<span>${d}</span>`).join("")}</div><div class="tgrid">`;
  for (let i=0;i<42;i++){
    const d=new Date(start); d.setDate(start.getDate()+i); if (i>=35 && d.getMonth()!==mo) break;
    const k=isoDay(d), past=d<t0, ds=daySlots(owner,d);
    const n = staff ? ds.list.filter(x=>x.booking).length : ds.list.filter(bookable).length, has = staff ? ds.list.length>0 : n>0;
    h+=`<button class="tcd ${d.getMonth()!==mo?"out":""} ${k===today?"today":""} ${past?"past":""} ${has&&!past?"has":""} ${ds.off?"off":""} ${S.tDay===k?"sel":""}" data-tday="${k}">
      <span>${d.getDate()}</span>${staff ? (n?`<i class="tn">${n}</i>`:"") : (has&&!past?`<i class="tdot"></i>`:"")}</button>`;
  }
  return h+`</div><div class="tleg">${staff?`<span><i class="tl has"></i>Deine Zeiten</span><span><i class="tn">1</i>Gebucht</span><span><i class="tl off"></i>Gesperrt</span>`:`<span><i class="tl has"></i>Freie Termine</span>`}</div></div>`;
}
/* Creator-Start: große 1:1-Karte (Zofy 16.12., Entwurf A). Gebucht oder angefragt: nur eine schmale Zeile. Leitungs-Vorschau zeigt ein Beispiel. */
function termStartCard(){
  if (S.noUpd14) return "";
  const me=S.me, prev=!!me.preview, mg=prev?null:member(me.manager_email);
  if (!prev && !mg) return "";
  const n=prev?"deinem Manager":esc(firstName(mg)), b=prev?null:myBooking(), rq=prev?null:myBkReq();
  const line=(t,s)=>`<button class="remind tteaser" data-tab="termine"><span class="kic">${ic("i-clock")}</span><div><b>${t}</b><small>${s}</small></div><span class="rgo">${ic("i-chev")}</span></button>`;
  if (b){ const d=bkAt(b), k=isoDay(d); if ([isoDay(new Date()), isoDay(new Date(Date.now()+DAY))].includes(k)) return "";
    return line(`Dein 1:1 mit ${n}`, `${fmtDayS(d)}, ${fmtTime(d)} Uhr · ${esc(b.how)}`); }
  if (rq){ const d=new Date(rq.starts_at); return line(`Deine Anfrage bei ${n}`, `${fmtDayS(d)}, ${fmtTime(d)} Uhr · wartet auf Bestätigung`); }
  let next=null;
  if (!prev){ const d0=new Date(); d0.setHours(0,0,0,0);
    for (let i=0;i<56 && !next;i++){ const d=new Date(d0); d.setDate(d0.getDate()+i); next=daySlots(mg.email,d).list.find(bookable)||null; } }
  const sub = prev ? "Hier steht die nächste freie Zeit des Managers" : next ? `Nächste freie Zeit: ${fmtDayS(next.at)}, ${fmtTime(next.at)} Uhr` : S.noUpd67 ? "Gerade keine freien Zeiten" : "Gerade keine festen Zeiten, frag einfach an";
  return `<div class="tcard"><span class="tcava">${prev?`<span class="tcph">${ic("i-user")}</span>`:lvRing(mg.email,58,{badge:false})}</span>
    <div><span class="tcey">Dein Manager</span><h3>1:1-Gespräch mit ${prev?"deinem Manager":n}</h3><p>Fragen, Probleme oder neue Ideen? Buch dir jederzeit ein Gespräch.</p></div>
    <div class="tcbt"><small>${sub}</small><button class="btn small gold" data-tab="termine">${ic("i-clock")} Termin buchen</button></div>
    ${S.noUpd67?"":`<small class="tcq">Keine Zeit passt? <button type="button" ${prev?'data-tab="termine"':'id="rq-open"'}>Wunschzeit anfragen</button></small>`}</div>`;
}
function termTeaser(){
  if (S.noUpd14 || S.me.preview) return "";
  const me=S.me;
  if (me.role==="creator"){
    const mg=member(me.manager_email), b=myBooking(); if (!mg) return "";
    return `<button class="remind tteaser" data-tab="termine"><span class="kic">${ic("i-clock")}</span><div><b>1:1-Termin mit ${esc(firstName(mg))}</b><small>${b?`Gebucht: ${fmtDayS(bkAt(b))}, ${fmtTime(bkAt(b))} Uhr`:"Tag aussuchen und Termin buchen"}</small></div><span class="rgo">${ic("i-chev")}</span></button>`;
  }
  const bk=upBk().filter(b=>b.owner_email===me.email).length, rules=(S.av||[]).filter(a=>a.owner_email===me.email).length;
  return `<button class="remind tteaser" data-tab="termine"><span class="kic">${ic("i-clock")}</span><div><b>Meine 1:1-Termine</b><small>${rules?`${bk} gebucht`:"Noch keine festen Zeiten eingestellt"}</small></div><span class="rgo">${ic("i-chev")}</span></button>`;
}
function termView(){
  bkMarkSeen();
  if (S.noUpd14) return `<div class="stack"><span class="eyebrow">1:1-Termine</span><h1>Termin <em>buchen</em></h1></div><div class="panel"><p class="${S.real.role==="lead"?"err":"muted"}" style="margin:0">${S.real.role==="lead"?"Zuerst update-14-termine.sql in Supabase ausführen.":"Die Terminbuchung kommt bald."}</p></div>`;
  return S.me.role==="creator" ? termCreator() : termStaff();
}
function termCreator(){
  const me=S.me, mg=member(me.manager_email), mine=myBooking(), rq=myBkReq();
  let h=`<div class="stack"><span class="eyebrow">1:1-Termin</span><h1>Termin mit <em>${esc(mg?firstName(mg):"deinem Manager")}</em></h1>
    <p class="muted">Tipp auf einen markierten Tag und such dir eine freie Zeit aus.</p></div>`;
  if (!mg) return h+`<div class="panel"><p class="muted" style="margin:0">Dir ist gerade noch kein Manager zugeordnet. Möchtest du trotzdem sprechen? Schreib uns einfach bei WhatsApp.</p></div>`;
  if (mine){ const d=bkAt(mine);
    h+=`<div class="panel stack tmine"><span class="eyebrow">Dein Termin</span><b class="tbig">${fmtDay(d)}, ${fmtTime(d)} Uhr</b>
      <small class="muted">${mine.minutes} Min. · ${esc(mine.how)} mit ${esc(firstName(mg))}</small>${mine.topic?`<p class="soft" style="margin:0">„${esc(mine.topic)}“</p>`:""}
      <div class="actions"><button class="btn small ghost" data-bkcancel="${esc(mine.id)}">${S.confirmDelete==="bk"+mine.id?"Wirklich absagen?":"Termin absagen"}</button></div>
      <small class="muted">Ist der Termin vorbei oder abgesagt, kannst du den nächsten buchen.</small></div>`; }
  h+=reqStatusCreator(mg);
  if (!liveRules(mg.email).length) return h+`<div class="panel stack"><p class="muted" style="margin:0">${esc(firstName(mg))} hat gerade keine festen Zeiten eingetragen.${S.noUpd67?" Schau bald wieder rein.":" Du kannst trotzdem eine Wunschzeit anfragen."}</p>${reqButton(mine,rq)}</div>`;
  h+=termCal(mg.email,false);
  if (S.tDay){ const d=new Date(S.tDay+"T00:00"), ds=daySlots(mg.email,d), vis=ds.list.filter(x=>+x.at>Date.now());
    h+=`<div class="panel stack tdayv"><b class="tbig">${fmtDay(d)}</b>
      ${ds.off?`<p class="muted" style="margin:0">An diesem Tag ist ${esc(firstName(mg))} nicht verfügbar.</p>`:!vis.length?`<p class="muted" style="margin:0">An diesem Tag gibt es keine freien Zeiten.</p>`
      :`<div class="tslots">${vis.map(x=>bookable(x)&&!mine?`<button class="tslot" data-tbook="${+x.at}">${fmtTime(x.at)}<small>${x.minutes} Min.</small></button>`:`<span class="tslot gone">${fmtTime(x.at)}<small>${x.busy?"vergeben":mine?"–":"zu kurzfristig"}</small></span>`).join("")}</div>
       <small class="muted">${esc(vis[0].how)} mit ${esc(firstName(mg))}${mine?" · Du hast schon einen Termin.":""}</small>`}</div>`; }
  if (!S.noUpd67) h+=`<div class="panel stack treqbox"><b>Keine Zeit passt?</b><small class="muted">Frag ${esc(firstName(mg))} eine Wunschzeit außerhalb der festen Zeiten an. ${esc(firstName(mg))} muss sie erst bestätigen.</small>${reqButton(mine,rq)}</div>`;
  return h;
}
/* Wunschzeit-Anfrage (update-67): Creator fragt außerhalb der festen Zeiten an, Manager bestätigt oder lehnt ab. Nicht an gesperrten Tagen. */
function reqButton(mine, rq){
  if (S.noUpd67) return "";
  if (mine) return `<small class="muted">Du hast schon einen Termin. Danach kannst du wieder anfragen.</small>`;
  if (rq) return `<small class="muted">Du hast schon eine offene Anfrage (siehe oben).</small>`;
  return `<button class="btn small ghost" id="rq-open">${ic("i-clock")} Wunschzeit anfragen</button>`;
}
function reqStatusCreator(mg){
  if (S.noUpd67) return "";
  const rq=myBkReq(), no=myReqNo();
  let h="";
  if (rq){ const d=new Date(rq.starts_at);
    h+=`<div class="panel stack treq"><span class="eyebrow">Deine Anfrage</span><b class="tbig">${fmtDay(d)}, ${fmtTime(d)} Uhr</b>
      <small class="muted">${rq.minutes} Min. · ${esc(rq.how)} · wartet auf Bestätigung von ${esc(firstName(mg))}</small>${rq.topic?`<p class="soft" style="margin:0">„${esc(rq.topic)}“</p>`:""}
      <div class="actions"><button class="btn small ghost" data-rqcancel="${esc(rq.id)}">${S.confirmDelete==="rq"+rq.id?"Wirklich zurückziehen?":"Anfrage zurückziehen"}</button></div></div>`; }
  no.forEach(r=>{ const d=new Date(r.starts_at); h+=`<div class="panel"><small class="muted">${esc(firstName(mg))} kann ${fmtDayS(d)}, ${fmtTime(d)} Uhr leider nicht. Such dir gern eine andere Zeit aus.</small></div>`; });
  return h;
}
function openReq(){
  const mg=member(S.me.manager_email); if (!mg) return;
  const n=esc(firstName(mg)), minD=isoDay(new Date()), maxD=isoDay(new Date(Date.now()+56*DAY));
  const offs=(S.avOff||[]).filter(o=>o.owner_email===mg.email && o.day>=minD).map(o=>o.day).sort();
  sheet(`<div class="sh"><span class="eyebrow">Wunschzeit anfragen</span><h2>Termin bei ${n} anfragen</h2></div>
    <p class="muted" style="margin:0">Diese Zeit liegt außerhalb der festen Zeiten von ${n}. ${n} muss die Anfrage erst bestätigen. Erst dann steht der Termin.</p>
    ${offs.length?`<small class="muted">Nicht verfügbar: ${offs.slice(0,12).map(d=>fmtDayS(new Date(d+"T12:00"))).join(", ")}${offs.length>12?" …":""}</small>`:""}
    <div class="grid2"><label class="f" for="rq-day">Tag<input id="rq-day" type="date" min="${minD}" max="${maxD}" value="${isoDay(new Date(Date.now()+DAY))}"></label>
    <label class="f" for="rq-time">Uhrzeit<input id="rq-time" type="time" step="900" value="18:00"></label>
    <label class="f" for="rq-min">Länge<select id="rq-min">${[15,30,45,60].map(m=>`<option value="${m}" ${m===30?"selected":""}>${m} Min.</option>`).join("")}</select></label>
    <label class="f" for="rq-how">Wie<select id="rq-how">${HOW.map(x=>`<option>${x}</option>`).join("")}</select></label></div>
    <label class="f" for="rq-topic">Worüber möchtest du sprechen?<textarea id="rq-topic" maxlength="500" placeholder="Zum Beispiel: Ich brauche Hilfe bei meinem Live-Plan"></textarea></label>
    <button class="btn" id="rq-send">${ic("i-check")} Anfrage schicken</button>`);
}
const REQ_MSG = { ok:"Anfrage geschickt. Du siehst hier, sobald sie bestätigt ist.", off:"An diesem Tag ist dein Manager nicht verfügbar. Bitte wähl einen anderen Tag.", late:"Zu kurzfristig: bitte mindestens 1 Stunde vorher anfragen.", far:"Bitte höchstens 8 Wochen im Voraus anfragen.", has:"Du hast schon einen offenen Termin.", open:"Du hast schon eine offene Anfrage.", missing:"Dir ist noch kein Manager zugeordnet.", role:"Anfragen geht nur als Creator." };
async function sendReq(){
  if (S.viewAs || S.me.preview) return toast("In der Vorschau wird nichts angefragt.");
  const day=$("#rq-day").value, tm=$("#rq-time").value; if (!day || !tm) return toast("Bitte Tag und Uhrzeit eintragen.");
  if ((S.avOff||[]).some(o=>o.owner_email===S.me.manager_email && o.day===day)) return toast(REQ_MSG.off);
  const st=new Date(day+"T"+tm); if (isNaN(+st)) return toast("Bitte Tag und Uhrzeit prüfen.");
  const btn=$("#rq-send"); btn.disabled=true;
  const r=await sb.rpc("request_slot",{ st:st.toISOString(), mins:+$("#rq-min").value, h:$("#rq-how").value, t:$("#rq-topic").value.trim() }); if (r.error){ btn.disabled=false; return fail(r.error); }
  if (r.data!=="ok"){ btn.disabled=false; return toast(REQ_MSG[r.data]||"Das hat nicht geklappt."); }
  closeSheet(); toast(REQ_MSG.ok); await refresh(); render(true);
}
async function cancelReq(id){
  if (S.viewAs || S.me.preview) return toast("In der Vorschau wird nichts geändert.");
  if (S.confirmDelete!=="rq"+id){ S.confirmDelete="rq"+id; return render(true); }
  S.confirmDelete=null; const r=await sb.rpc("cancel_request",{ rid:id }); if (r.error) return fail(r.error);
  toast(r.data==="ok"?"Anfrage zurückgezogen.":"Die Anfrage wurde schon beantwortet."); await refresh(); render(true);
}
async function decideReq(id, ok){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const r=await sb.rpc("decide_request",{ rid:id, ok }); if (r.error) return fail(r.error);
  closeSheet();
  toast(r.data==="ok"?(ok?"Bestätigt. Der Termin steht jetzt im Kalender.":"Abgelehnt. Der Creator sieht das in der App."):r.data==="taken"?"Zu dieser Zeit hast du schon einen Termin.":r.data==="late"?"Die Zeit ist schon vorbei.":"Die Anfrage gibt es nicht mehr.");
  await refresh(); render(true);
}
/* Manager/Leitung: Pop-up bei neuen Anfragen (einmal pro Anfrage) */
function reqPopup(){
  if (S.noUpd67 || S.viewAs || !S.me || S.me.role==="creator" || document.querySelector("#sheet.show")) return;
  const k=myKey("ldb-rqseen"), seen=storeGet(k)||[], fresh=reqOpenFor(S.me.email).filter(r=>!seen.includes(r.id));
  if (!fresh.length) return;
  storeSet(k, [...seen, ...fresh.map(r=>r.id)].slice(-200));
  const r=fresh[0], c=member(r.creator_email), d=new Date(r.starts_at);
  sheet(`<div class="sh"><span class="eyebrow">Neue Terminanfrage</span><h2>${esc(c?label(c):"Ein Creator")} fragt ein 1:1 an</h2></div>
    <p style="margin:0"><b>${fmtDay(d)}, ${fmtTime(d)} Uhr</b> · ${r.minutes} Min. · ${esc(r.how)}</p>
    <p class="muted" style="margin:0">Die Zeit liegt außerhalb deiner festen Zeiten. Bestätigst du, steht der Termin fest im Kalender.</p>
    ${r.topic?`<p class="soft" style="margin:0">„${esc(r.topic)}“</p>`:""}
    ${fresh.length>1?`<small class="muted">Dazu ${fresh.length-1} weitere ${pl(fresh.length-1,"Anfrage","Anfragen")} unter 1:1-Termine.</small>`:""}
    <div class="actions"><button class="btn small gold" data-rqok="${esc(r.id)}">${ic("i-check")} Bestätigen</button><button class="btn small ghost" data-rqno="${esc(r.id)}">Ablehnen</button><button class="btn small ghost" data-rqlater="1">Später</button></div>`);
}
function openBook(ms){
  const mg=member(S.me.manager_email), d=new Date(+ms), x=daySlots(mg?.email, new Date(d.getFullYear(),d.getMonth(),d.getDate())).list.find(s=>+s.at===+ms); if (!x) return;
  S._book=+ms;
  sheet(`<div class="sh"><span class="eyebrow">1:1-Termin buchen</span><h2>${fmtDay(d)}, ${fmtTime(d)} Uhr</h2></div>
    <p class="muted" style="margin:0">${x.minutes} Min. · ${esc(x.how)} mit ${esc(mg?firstName(mg):"deinem Manager")}</p>
    <label class="f" for="sl-topic">Worüber möchtest du sprechen?<textarea id="sl-topic" maxlength="500" placeholder="Zum Beispiel: Meine Lives laufen gerade schlecht, ich brauche Ideen"></textarea></label>
    <button class="btn" id="sl-book">${ic("i-check")} Termin buchen</button>`);
}
const BOOK_MSG = { ok:"Termin gebucht!", taken:"Die Zeit ist leider gerade weggegangen.", late:"Zu kurzfristig: bitte mindestens 1 Stunde vorher buchen.", has:"Du hast schon einen offenen Termin.", missing:"Diese Zeit gibt es nicht mehr.", role:"Buchen geht nur als Creator." };
async function bookSlot(){
  if (S.viewAs || S.me.preview) return toast("In der Vorschau wird nichts gebucht.");
  const btn=$("#sl-book"); btn.disabled=true;
  const r=await sb.rpc("book_slot",{ st:new Date(S._book).toISOString(), t:$("#sl-topic").value.trim() }); if (r.error){ btn.disabled=false; return fail(r.error); }
  closeSheet(); toast(BOOK_MSG[r.data]||"Gespeichert."); await refresh(); render(true);
}
async function cancelMine(id){
  if (S.viewAs || S.me.preview) return toast("In der Vorschau wird nichts geändert.");
  if (S.confirmDelete!=="bk"+id){ S.confirmDelete="bk"+id; return render(true); }
  S.confirmDelete=null; const r=await sb.rpc("cancel_booking",{ bid:id }); if (r.error) return fail(r.error);
  toast(r.data==="ok"?"Termin abgesagt.":"Der Termin konnte nicht mehr abgesagt werden."); await refresh(); render(true);
}
function termStaff(){
  const me=S.me, lead=S.real.role==="lead" && !S.viewAs, rules=liveRules(me.email).sort((a,b)=>(a.day?1:0)-(b.day?1:0)||(a.day||"").localeCompare(b.day||"")||a.weekday-b.weekday||toMin(a.t_from)-toMin(b.t_from));
  const opt=(v,l,sel)=>`<option value="${v}" ${sel?"selected":""}>${l}</option>`;
  const ed=S.avEdit?rules.find(a=>String(a.id)===String(S.avEdit)):null; if (!ed) S.avEdit=null;
  const once=!S.noUpd67 && (S.avRep ? S.avRep==="einmal" : !!ed?.day);
  const rulesPanel=`<div class="panel stack"><h2>Meine freien Zeiten</h2>
    <p class="muted" style="margin:0">Zum Beispiel jeden Montag 11 bis 13 Uhr, oder nur einmal an einem bestimmten Tag. Daraus macht die App Termine im Kalender, die deine Creator buchen können.</p>
    ${rules.length?`<div class="trules">${rules.map(a=>`<div class="trule"><b>${ruleDay(a)}</b><span>${hm(a.t_from)}–${hm(a.t_to)} Uhr · ${a.minutes} Min. · ${esc(a.how)}</span><span class="tbtns"><button class="tx" data-avedit="${esc(a.id)}" aria-label="Zeit bearbeiten">✎</button><button class="tx" data-avdel="${esc(a.id)}" aria-label="Zeit löschen">×</button></span></div>`).join("")}</div>`:""}
    ${ed?`<p class="tedit">Du bearbeitest: <b>${ruleDay(ed)} ${hm(ed.t_from)}–${hm(ed.t_to)} Uhr</b>. Bereits gebuchte Termine bleiben bestehen.</p>`:""}
    <div class="tform" id="av-form">
      ${S.noUpd67?"":`<label class="f" for="av-rep">Wie oft<select id="av-rep">${opt("woche","Jede Woche",!once)}${opt("einmal","Nur einmal",once)}</select></label>`}
      ${once?`<label class="f" for="av-day">Datum<input id="av-day" type="date" min="${isoDay(new Date())}" value="${esc(ed?.day||isoDay(new Date(Date.now()+DAY)))}"></label>`
        :`<label class="f" for="av-wd">Wochentag<select id="av-wd">${WDL.map((w,i)=>opt(i+1,w,ed?+ed.weekday===i+1:i===0)).join("")}</select></label>`}
      <label class="f" for="av-from">Von<input id="av-from" type="time" value="${ed?hm(ed.t_from):"11:00"}" step="900"></label>
      <label class="f" for="av-to">Bis<input id="av-to" type="time" value="${ed?hm(ed.t_to):"13:00"}" step="900"></label>
      <label class="f" for="av-min">Termin-Länge<select id="av-min">${[15,20,30,45,60].map(m=>opt(m,m+" Min.",ed?+ed.minutes===m:m===30)).join("")}</select></label>
      <label class="f" for="av-how">Wie<select id="av-how">${HOW.map(x=>opt(x,x,ed&&ed.how===x)).join("")}</select></label>
    </div>
    ${ed?`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small" id="av-add">${ic("i-check")} Änderung speichern</button><button class="btn small ghost" id="av-cancel">Abbrechen</button></div>`
      :`<button class="btn small" id="av-add">${ic("i-clock")} Zeit hinzufügen</button>`}</div>`;
  let h=`<div class="stack"><span class="eyebrow">1:1-Termine</span><h1>Meine <em>Termine</em></h1>
    <p class="muted">Tipp auf einen Tag, um deine Termine zu sehen. Einzelne Tage kannst du sperren, zum Beispiel im Urlaub.</p></div>`;
  const reqs=reqOpenFor(me.email);
  if (reqs.length) h+=`<div class="panel stack treqs"><span class="eyebrow">Anfragen außerhalb deiner Zeiten</span>
    <small class="muted">Diese Creator möchten zu einer Wunschzeit sprechen. Bestätigst du, steht der Termin fest.</small>
    ${reqs.map(r=>{ const c=member(r.creator_email), d=new Date(r.starts_at); return `<div class="titem bk"><b>${fmtDayS(d)}<br>${fmtTime(d)}</b><div><span>${esc(c?label(c):"Creator")}</span>${r.topic?`<small>„${esc(r.topic)}“</small>`:""}<small>${r.minutes} Min. · ${esc(r.how)}</small>
      <div class="actions" style="margin-top:6px"><button class="btn small gold" data-rqok="${esc(r.id)}">Bestätigen</button><button class="btn small ghost" data-rqno="${esc(r.id)}">Ablehnen</button></div></div></div>`; }).join("")}</div>`;
  if (!rules.length) h+=rulesPanel;
  h+=termCal(me.email,true);
  if (S.tDay){ const d=new Date(S.tDay+"T00:00"), ds=daySlots(me.email,d), past=S.tDay<isoDay(new Date());
    h+=`<div class="panel stack tdayv"><div class="tdhead"><b class="tbig">${fmtDay(d)}</b>${past?"":`<button class="btn small ghost" data-avoff="${S.tDay}">${ds.off?"Tag wieder freigeben":"Tag sperren"}</button>`}</div>
      ${ds.off?`<p class="muted" style="margin:0">Dieser Tag ist gesperrt. Creator können hier nichts buchen und nichts anfragen.</p>`:""}
      ${!ds.list.length&&!ds.off?`<p class="muted" style="margin:0">An diesem Tag hast du keine freien Zeiten.</p>`:""}
      ${ds.list.length?`<div class="tlist">${ds.list.map(x=>{ const b=x.booking, c=b&&member(b.creator_email);
        return `<div class="titem ${b?"bk":""}"><b>${fmtTime(x.at)}</b><div>${b?`<span>${esc(c?label(c):"Creator")}${c&&c.handle&&c.name?" · "+esc(c.name):""}</span>${b.topic?`<small>„${esc(b.topic)}“</small>`:""}<small>${b.minutes} Min. · ${esc(b.how)}</small>`:`<small>frei · ${x.minutes} Min.</small>`}</div>
          ${b?`<button class="chip" data-bkfree="${esc(b.id)}">${S.confirmDelete==="bf"+b.id?"Wirklich absagen?":"Absagen"}</button>`:""}</div>`; }).join("")}</div>`:""}</div>`; }
  const next=upBk().filter(b=>b.owner_email===me.email);
  h+=`<div class="sec"><span>Nächste Termine</span><small>${next.length}</small></div>
    ${next.length?`<div class="list">${next.slice(0,8).map(b=>{ const c=member(b.creator_email); return `<button class="row tnext" data-tday="${isoDay(bkAt(b))}"><b>${fmtDayS(bkAt(b))}, ${fmtTime(bkAt(b))} Uhr</b><small class="muted">${esc(c?label(c):"Creator")}${b.topic?" · „"+esc(b.topic)+"“":""}</small></button>`; }).join("")}</div>`:`<p class="muted">Noch keine Buchungen.</p>`}`;
  if (rules.length) h+=rulesPanel;
  { const t0=isoDay(new Date()), offs=(S.avOff||[]).filter(o=>o.owner_email===me.email && o.day>=t0).map(o=>o.day).sort();
    h+=`<div class="panel stack"><h2>Zeitraum sperren</h2>
      <p class="muted" style="margin:0">Zum Beispiel Urlaub oder Feiertage. In dieser Zeit können Creator nichts buchen und keine Wunschzeit anfragen. Schon gebuchte Termine bleiben bestehen.</p>
      ${offs.length?`<small class="muted">Gesperrt: ${offRanges(offs)}</small>`:""}
      <div class="grid2"><label class="f" for="off-from">Von<input id="off-from" type="date" min="${t0}"></label><label class="f" for="off-to">Bis<input id="off-to" type="date" min="${t0}"></label></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small" id="off-range">Sperren</button>${offs.length?`<button class="btn small ghost" id="off-range-free">Zeitraum wieder freigeben</button>`:""}</div></div>`; }
  if (lead){
    const others=upBk().filter(b=>b.owner_email!==me.email), owners=[...new Set([...others.map(b=>b.owner_email), ...(S.av||[]).filter(a=>a.owner_email!==me.email).map(a=>a.owner_email)])];
    h+=`<div class="sec"><span>Ganzes Team</span><small>nur Leitung</small></div>
      ${owners.length?`<div class="list">${owners.map(o=>{ const xs=others.filter(b=>b.owner_email===o), rs=(S.av||[]).filter(a=>a.owner_email===o);
        return `<div class="row"><div class="head"><b>${esc(member(o)?.name||o)}</b><small class="muted">${xs.length} gebucht · ${rs.filter(a=>!a.day||a.day>=isoDay(new Date())).map(a=>`${a.day?fmtDayS(new Date(a.day+"T12:00")):WDL[a.weekday-1].slice(0,2)} ${hm(a.t_from)}–${hm(a.t_to)}`).join(", ")||"keine festen Zeiten"}${reqOpenFor(o).length?` · ${reqOpenFor(o).length} offene ${pl(reqOpenFor(o).length,"Anfrage","Anfragen")}`:""}</small></div>
          ${xs.map(b=>{ const c=member(b.creator_email); return `<div class="tsub"><b>${fmtDayS(bkAt(b))}, ${fmtTime(bkAt(b))} Uhr</b> <small class="muted">${esc(c?label(c):"Creator")}${b.topic?" · „"+esc(b.topic)+"“":""}</small></div>`; }).join("")}</div>`; }).join("")}</div>`
      :`<p class="muted">Die anderen haben noch keine Zeiten eingestellt.</p>`}`;
  }
  return h;
}
async function addRule(){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const day=$("#av-day")?.value||null; if ($("#av-day") && !day) return toast("Bitte ein Datum auswählen.");
  if (day && day<isoDay(new Date())) return toast("Das Datum liegt in der Vergangenheit.");
  const weekday=day?isoDow(new Date(day+"T12:00")):+$("#av-wd").value, t_from=$("#av-from").value, t_to=$("#av-to").value, minutes=+$("#av-min").value, how=$("#av-how").value;
  if (!t_from || !t_to) return toast("Bitte Von und Bis eintragen.");
  if (toMin(t_to)-toMin(t_from) < minutes) return toast("Bis muss mindestens eine Termin-Länge nach Von liegen.");
  $("#av-add").disabled=true;
  const eid=S.avEdit, row={ weekday, t_from, t_to, minutes, how, ...(S.noUpd67?{}:{ day }) };
  const r=eid?await sb.from("avail").update(row).eq("id",eid):await sb.from("avail").insert({ owner_email:S.real.email, ...row }); if (r.error){ fail(r.error); return render(true); }
  S.avEdit=null; S.avRep=null; toast(`${day?fmtDayS(new Date(day+"T12:00"))+" (einmalig)":WDL[weekday-1]} ${t_from}–${t_to} Uhr ${eid?"geändert":"gespeichert"}.`); await refresh(); render(true);
}
async function delRule(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.confirmDelete!=="av"+id){ S.confirmDelete="av"+id; toast("Nochmal tippen zum Löschen. Gebuchte Termine bleiben bestehen."); return; }
  S.confirmDelete=null; const r=await sb.from("avail").delete().eq("id",id); if (r.error) return fail(r.error);
  await refresh(); render(true);
}
async function toggleOff(day){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const off=(S.avOff||[]).some(o=>o.owner_email===S.real.email && o.day===day);
  const r = off ? await sb.from("avail_off").delete().eq("owner_email",S.real.email).eq("day",day) : await sb.from("avail_off").insert({ owner_email:S.real.email, day });
  if (r.error) return fail(r.error);
  toast(off?"Tag wieder freigegeben.":"Tag gesperrt. Schon gebuchte Termine bleiben bestehen."); await refresh(); render(true);
}
/* Gesperrte Tage als Zeiträume anzeigen: "21.12.–01.01., 05.01." */
function offRanges(days){
  const out=[]; let a=null, b=null; const nx=d=>isoDay(new Date(new Date(d+"T12:00").getTime()+DAY)), f=d=>new Date(d+"T12:00").toLocaleDateString("de-DE",{ day:"2-digit", month:"2-digit" });
  days.forEach(d=>{ if (b && nx(b)===d) b=d; else { if (a) out.push(a===b?f(a):f(a)+"–"+f(b)); a=b=d; } }); if (a) out.push(a===b?f(a):f(a)+"–"+f(b));
  return out.join(", ");
}
function rangeDays(){
  const a=$("#off-from").value, b=$("#off-to").value||a; if (!a) return toast("Bitte Von auswählen."), null;
  if (b<a) return toast("Bis liegt vor Von."), null;
  const out=[]; for (let d=new Date(a+"T12:00"); isoDay(d)<=b && out.length<93; d.setDate(d.getDate()+1)) out.push(isoDay(d));
  return out;
}
async function offRange(free){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const days=rangeDays(); if (!days) return;
  const have=new Set((S.avOff||[]).filter(o=>o.owner_email===S.real.email).map(o=>o.day));
  const r = free ? await sb.from("avail_off").delete().eq("owner_email",S.real.email).in("day",days)
    : (days.filter(d=>!have.has(d)).length ? await sb.from("avail_off").insert(days.filter(d=>!have.has(d)).map(day=>({ owner_email:S.real.email, day }))) : { error:null });
  if (r.error) return fail(r.error);
  toast(free?`${days.length} ${pl(days.length,"Tag","Tage")} wieder freigegeben.`:`${days.length} ${pl(days.length,"Tag","Tage")} gesperrt. Schon gebuchte Termine bleiben bestehen.`); await refresh(); render(true);
}
async function freeBooking(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.confirmDelete!=="bf"+id){ S.confirmDelete="bf"+id; return render(true); }
  S.confirmDelete=null; const r=await sb.from("bookings").delete().eq("id",id); if (r.error) return fail(r.error);
  toast("Abgesagt. Sag dem Creator bitte kurz Bescheid."); await refresh(); render(true);
}

/* Erinnerungen: 1:1-Termine, eigene Kampagnen und Termine/Meetings heute und morgen (nicht TikTok-Kampagnen) */
function myReminders(){
  if (!S.me || S.me.preview) return [];
  const t=isoDay(new Date()), tm=isoDay(new Date(Date.now()+DAY)), when=d=>d===t?"Heute":"Morgen", out=[], me=S.me;
  const hidden=storeGet("ldb-crem-"+me.email)||[];
  if (!S.noUpd14){
    const bks = me.role==="creator" ? [myBooking()].filter(Boolean) : upBk().filter(b=>b.owner_email===me.email);
    bks.filter(b=>[t,tm].includes(isoDay(bkAt(b)))).forEach(b=>{ const o=member(me.role==="creator"?b.owner_email:b.creator_email);
      out.push({ id:"bk"+b.id, t:`${when(isoDay(bkAt(b)))}, ${fmtTime(bkAt(b))} Uhr: 1:1 mit ${esc(o?(me.role==="creator"?firstName(o):label(o)):"")}`, s:esc(b.how)+(me.role!=="creator"&&b.topic?" · „"+esc(b.topic)+"“":""), go:`data-tab="termine"` }); });
  }
  if (me.role==="creator") drawsOpen(me.email).forEach(lv=>out.unshift({ id:"lvdraw"+lv, hot:true, t:`Stufe ${lv} erreicht: Deine Belohnung wartet 🎁`, s:"Antippen und eine von mehreren Varianten ziehen", go:`data-lvdraw="${lv}"` }));
  if (!S.noUpd24) giftNew().forEach(g=>out.unshift({ id:"gift"+g.id, t:`Du hast ein Geschenk von ${esc(fullLabel(member(g.from_email))||"jemandem")} 🎁`, s:"Antippen zum Auspacken", go:`data-gopen="${esc(g.id)}"` }));
  if (me.role==="manager") (window.adventNudge?.()||[]).forEach(x=>out.unshift(x));
  if (!S.noUpd67){
    if (me.role!=="creator"){ const rq=reqOpenFor(me.email);
      if (rq.length) out.unshift({ id:"rq"+rq.map(r=>r.id).join("").slice(-40), hot:true, t:rq.length===1?`${esc(label(member(rq[0].creator_email))||"Ein Creator")} fragt ein 1:1 außerhalb deiner Zeiten an`:`${rq.length} Terminanfragen außerhalb deiner Zeiten`, s:rq.length===1?`${fmtDayS(new Date(rq[0].starts_at))}, ${fmtTime(new Date(rq[0].starts_at))} Uhr · bestätigen oder ablehnen`:"Bitte bestätigen oder ablehnen", go:`data-tab="termine"` }); }
    else (S.breq||[]).filter(r=>r.creator_email===me.email && r.status!=="offen" && r.decided_at && +new Date(r.decided_at)>Date.now()-3*DAY).forEach(r=>{ const d=new Date(r.starts_at), n=esc(firstName(member(r.owner_email))||"Dein Manager");
      out.unshift(r.status==="ok" ? { id:"rqd"+r.id, t:`${n} hat deine Wunschzeit bestätigt`, s:`${fmtDayS(d)}, ${fmtTime(d)} Uhr · ${esc(r.how)}`, go:`data-tab="termine"` }
        : { id:"rqd"+r.id, t:`${n} kann zu deiner Wunschzeit leider nicht`, s:`${fmtDayS(d)}, ${fmtTime(d)} Uhr · such dir eine andere Zeit aus`, go:`data-tab="termine"` }); });
  }
  if (!S.noUpd14 && me.role==="manager" && !(S.av||[]).some(a=>a.owner_email===me.email))
    out.unshift({ id:"avset"+t, hot:true, t:"Trag deine festen Zeiten für 1:1-Termine ein", s:"Erst dann können deine Creator ein Gespräch bei dir buchen.", go:`data-tab="termine"` });
  if (!S.noUpd7){
    const items = me.role==="creator" ? calItems("all") : (S.cal||[]).filter(c=>!isDraft(c) && (c.audience==="all" || S.real?.role==="lead"));
    items.filter(c=>c.kind!=="tiktok" && (c.starts===t || c.starts===tm)).forEach(c=>
      out.push({ id:"cal"+c.id, t:`${when(c.starts)}${c.at_time?", "+esc(c.at_time)+" Uhr":""}: ${esc(c.title)}`, s:c.kind==="termin"?(c.audience==="lead"?"Termin der Leitung":"Termin"):"LIVEdream-Kampagne startet", go:`data-cal="${esc(c.id)}"` }));
  }
  return out.filter(x=>!hidden.includes(x.id)).map(x=>({ ...x, key:"ldb-crem-"+me.email }));
}
function remindRows(list){
  return list.map(r=>`<div class="remind${r.hot?" hot":""}">${r.hot?`<span class="rhot">Wichtig</span>`:""}${`<span class="kic">${ic(r.go?.includes("termine")?"i-clock":"i-bell")}</span>`}<div><b>${r.t}</b><small>${r.s}</small></div><button class="rgo" ${r.go||`data-tab="${r.tab}"`} aria-label="Öffnen">${ic("i-chev")}</button><button class="rx" data-remhide="${r.id}" data-remkey="${r.key}" aria-label="Ausblenden">${ic("i-check")}</button></div>`).join("");
}

/* ---------- Manager-Startseite: Übersicht, Erinnerungen, Neuigkeiten der eigenen Creator ---------- */
function mgrNews(){
  const mine=new Set(myPeople().map(c=>c.email)), since=Date.now()-7*DAY, out=[], who=e=>esc(label(member(e)));
  allCreators().filter(c=>mine.has(c.email) && c.created_at && +new Date(c.created_at)>since).forEach(c=>out.push({ at:c.created_at, ic:"i-people", t:`${who(c.email)} ist jetzt in der App`, go:`data-creator="${esc(c.email)}"` }));
  S.subs.filter(x=>mine.has(x.creator_email) && +new Date(x.submitted_at)>since).forEach(x=>out.push({ at:x.submitted_at, ic:"i-check", t:`${who(x.creator_email)} hat Thema ${x.area} abgegeben${x.points==null?" · wartet auf Bewertung":""}`, go:x.points==null?`data-tab="bewerten"`:`data-creator="${esc(x.creator_email)}"` }));
  if (!S.noUpd14) (S.bk||[]).filter(b=>b.owner_email===S.me.email && b.created_at && +new Date(b.created_at)>since).forEach(b=>out.push({ at:b.created_at, ic:"i-clock", t:`${who(b.creator_email)} hat ein 1:1 gebucht: ${fmtDayS(bkAt(b))}, ${fmtTime(bkAt(b))} Uhr`, go:`data-tday="${isoDay(bkAt(b))}" data-tab2="termine"` }));
  if (!S.noUpd67) (S.breq||[]).filter(r=>r.owner_email===S.me.email && +new Date(r.created_at)>since).forEach(r=>out.push({ at:r.created_at, ic:"i-clock", t:`${who(r.creator_email)} fragt ein 1:1 außerhalb deiner Zeiten an: ${fmtDayS(new Date(r.starts_at))}, ${fmtTime(new Date(r.starts_at))} Uhr${r.status==="offen"?" · wartet auf dich":r.status==="ok"?" · bestätigt":" · abgelehnt"}`, go:`data-tab="termine"` }));
  (S.qres||[]).filter(q=>mine.has(q.creator_email) && q.created_at && +new Date(q.created_at)>since).forEach(q=>{ const t=qzType(q.quiz,q.result); out.push({ at:q.created_at, ic:"i-quiz", t:`${who(q.creator_email)} hat ein Quiz gemacht${t?": "+esc(t.name):""}`, go:`data-creator="${esc(q.creator_email)}"` }); });
  (S.goals||[]).filter(g=>mine.has(g.creator_email) && g.done && g.month===ymNow()).forEach(g=>out.push({ at:g.updated_at||g.created_at||0, ic:"i-trophy", t:`${who(g.creator_email)} hat das Monatsziel erreicht: ${esc(g.title)}`, go:`data-creator="${esc(g.creator_email)}"` }));
  wallOf(true).filter(w=>w.author_email!==S.me.email && +new Date(w.created_at)>since).forEach(w=>out.push({ at:w.created_at, ic:"i-trophy", t:`${esc(firstName(member(w.author_email))||w.name||"")} auf der Manager-Wand: ${esc(String(w.body).slice(0,60))}${String(w.body).length>60?"…":""}`, go:`data-tab="mwand"` }));
  return out.sort((a,b)=>new Date(b.at)-new Date(a.at)).slice(0,12);
}
function mgrStart(){
  vpopCheck();
  const me=S.me, people=myPeople(), pend=myPending(), mine=new Set(myCreators().map(c=>c.email)), T=x=>`data-tab="${x}"`;
  const open=S.subs.filter(x=>x.points==null && mine.has(x.creator_email)).length, bk=S.noUpd14?0:upBk().filter(b=>b.owner_email===me.email).length;
  const untouched=S.noUpd13?0:people.filter(c=>guideCount(c.email)[0]===0).length, news=mgrNews();
  const tile=(tab,i,l)=>`<button class="tile" data-tab="${tab}"><span class="tic">${ic(i)}</span>${l}</button>`;
  return `<div class="stack"><span class="eyebrow">Manager</span><h1>Hallo, <em>${esc(firstName(me))}</em></h1></div>
    ${remindRows(myReminders())}
    ${window.btStart?.()||""}
    ${mgrBlock(me.email)}
    ${weekRecap()}${recapCard(me.email)}
    ${teamNudge()}
    ${cheerBlock()}
    <div class="dcats">
    ${dCat("todo","i-check","Zu erledigen",[[T("bewerten"),"Abgaben bewerten",open],[T("auftraege"),"Aufgaben-Nachweise prüfen",aToReview().length],...(window.krTodo?.()||[]),[T("creator"),"Creator noch nicht betreut",untouched],[T("creator"),"Creator noch nicht in der App",pend.length],[T("termine"),"Feste Zeiten für 1:1 eintragen",S.noUpd14||(S.av||[]).some(a=>a.owner_email===me.email)?0:1]],"Alles erledigt",true)}
    ${dCat("news","i-bell","Neuigkeiten",news.map(n=>[n.go,n.t.replace(/<[^>]+>/g,""),1]),"Gerade nichts Neues von deinen Creatorn",false,S.viewAs?0:news.filter(n=>+new Date(n.at)>seenTs(myKey("ldb-newsseen"))).length)}
    ${(()=>{ const nb=bkNew(); return dCat("cal","i-cal","Termine",[[T("termine"),pl(bk,"Termin steht an","Termine stehen an"),bk,false,nb]],"Keine Termine gebucht",false,nb); })()}
    </div>
    ${creatorSeeRow()}
    ${teamFeed()}
    ${giftCard()}
    ${eowCard()}
    ${riserBlock(me.email)}
    ${mBadgeBlock(me.email)}
    <div class="sec"><span>Bereiche</span></div>
    <div class="tiles">${tile("creator","i-people","Meine Creator")}${tile("bt\" data-btv=\"","i-cal","Betreuungsplan")}${tile("fv","i-chat","Fragen-Bot")}${tile("bewerten","i-check","Bewerten")}${S.noUpd38?"":tile("auftraege","i-list","Aufgaben"+(aToReview().length?` <i class="dot">${aToReview().length}</i>`:""))}${S.noUpd14?"":tile("termine","i-clock","1:1-Termine"+(bkNew()?` <i class="dot">${bkNew()}</i>`:""))}${tile("kalender","i-cal","Kalender")}${tile("akademie","i-learn","Akademie")}${S.noUpd22?"":tile("team","i-team","Unser Team")}${tile("kr\" data-krv=\"mfb","i-play","Video-Feedback"+(window.krMgrOpen?.()?` <i class="dot">${window.krMgrOpen()}</i>`:""))}${S.noUpd16?"":tile("mwand","i-trophy","Manager-Wand"+(mwDot()?` <i class="dot">${mwDot()}</i>`:""))}${S.noUpd24?"":tile("memory","i-game","Memory")}</div>`;
}

/* ---------- Unser Team: Manager + Agenturleitung mit Bild, Name, @TikTok (Tippen öffnet das Profil). Leitung pflegt alles. ---------- */
const tmHandle = x => String(x?.handle||"").trim().replace(/^@/,"").replace(/^https?:\/\/(www\.)?tiktok\.com\/@?/i,"").replace(/[/?#].*$/,"");
const tmGroups = () => [["lead","Agenturleitung","i-crown"],["manager","Manager","i-people"]];
const tmList = g => S.team.filter(x=>x.grp===g).sort((a,b)=>(a.sort??0)-(b.sort??0) || String(a.name).localeCompare(String(b.name)));
function tmPhoto(x, big){
  const own = x.email ? S.members.find(y=>y.email===x.email && y.avatar) : null;
  const m = own || (x.photo ? null : S.members.find(y=>y.role!=="creator" && y.avatar && lc(y.name||"")===lc(x.name||"")));
  const img = m ? `<img class="avimg" data-avatar="${esc(m.avatar)}" ${AVURL[m.avatar]?`src="${esc(AVURL[m.avatar])}"`:""} alt="">` : x.photo ? `<img data-tcover="${esc(x.photo)}" alt="">` : "";
  return `<span class="tmav${big?"":" sm"}"><span class="tml">${esc(String(x.name||"?").trim().charAt(0).toUpperCase())}</span>${img}</span>`;
}
function teamCard(x){
  const h=tmHandle(x), url=h?`https://www.tiktok.com/@${encodeURIComponent(h)}`:"";
  const inner=`${tmPhoto(x,true)}<b>${esc(x.name)}</b><small>${h?"@"+esc(h):"&nbsp;"}</small>${x.title?`<em>${esc(x.title)}</em>`:""}<span class="tmgo">${ic("i-tiktok")}${h?"Profil öffnen":"bald hier"}</span>`;
  return url ? `<a class="tmc" href="${esc(url)}" target="_blank" rel="noopener" aria-label="TikTok-Profil von ${esc(x.name)} öffnen">${inner}</a>` : `<div class="tmc off">${inner}</div>`;
}
function teamView(){
  const lead=S.me.role==="lead" && !S.viewAs;
  let h=`<div class="stack"><span class="eyebrow">LIVEdream Agency</span><h1>Unser <em>Team</em></h1><p class="muted" style="margin:0">Tippe auf eine Person, um ihr TikTok-Profil zu öffnen. Folgen ausdrücklich erwünscht 💜</p></div>`;
  if (S.noUpd22) return h+`<p class="err">Zuerst update-22-team-sperre.sql in Supabase ausführen.</p>`;
  for (const [g,l,i] of tmGroups()){
    const xs=tmList(g); if (!xs.length) continue;
    h+=`<div class="sec"><span>${ic(i)} ${l}</span><small>${xs.length}</small></div><div class="team">${xs.map(teamCard).join("")}</div>`;
  }
  if (!S.team.length) h+=`<p class="muted">Hier stellt sich bald unser Team vor.</p>`;
  if (canSelfTeam()) h=h.replace(/(<\/div>)/,"$1"+myTeamPanel());
  if (lead) h+=`<div class="actions"><button class="btn small ${S.teamEdit?"":"ghost"}" id="tm-edit">${ic("i-grid")} ${S.teamEdit?"Fertig":"Team bearbeiten"}</button></div>${S.teamEdit?teamEditor():""}`;
  return h;
}
function teamEditor(){
  const row=(x,first,last)=>{ const id=x?.id||"new";
    return `<div class="panel tmed">
      <div class="tmedh">${x?tmPhoto(x,false):`<span class="tmav sm"><span class="tml">+</span></span>`}<b>${x?esc(x.name):"Neue Person"}</b>
        ${x?`<span class="actions"><button class="chip" data-tmmove="${esc(id)}" data-dir="-1" ${first?"disabled":""} aria-label="Nach vorne">▲</button><button class="chip" data-tmmove="${esc(id)}" data-dir="1" ${last?"disabled":""} aria-label="Nach hinten">▼</button></span>`:""}</div>
      <div class="grid2">
        <label class="f" for="tm-name-${id}">Name<input id="tm-name-${id}" type="text" value="${esc(x?.name||"")}" placeholder="z. B. Parec"></label>
        <label class="f" for="tm-handle-${id}">TikTok-Name<input id="tm-handle-${id}" type="text" value="${esc(tmHandle(x)?"@"+tmHandle(x):"")}" placeholder="@name oder Profil-Link"></label>
        <label class="f" for="tm-title-${id}">Aufgabe (optional)<input id="tm-title-${id}" type="text" value="${esc(x?.title||"")}" placeholder="z. B. Manager"></label>
        <label class="f" for="tm-grp-${id}">Bereich<select id="tm-grp-${id}">${tmGroups().map(([g,l])=>`<option value="${g}" ${(x?.grp||"manager")===g?"selected":""}>${l}</option>`).join("")}</select></label>
        ${S.noUpd23?"":`<label class="f" for="tm-email-${id}">Konto (füllt das Profil dann selbst aus)<select id="tm-email-${id}"><option value="">– kein Konto –</option>${S.members.filter(isStaff).map(m=>`<option value="${esc(m.email)}" ${x?.email===m.email?"selected":""} ${S.team.some(y=>y!==x&&y.email===m.email)?"disabled":""}>${esc(m.name)}</option>`).join("")}</select></label>`}
      </div>
      <div class="actions"><button class="btn small" data-tmsave="${esc(id)}">${x?"Speichern":"Hinzufügen"}</button>
        ${x?`<label class="chip" for="tm-ph-${id}">${ic("i-cam")} Profilbild ${x.photo?"ändern":"hochladen"}<input id="tm-ph-${id}" data-tmphoto="${esc(id)}" type="file" accept="image/*" hidden></label>
        <button class="chip" data-tmdel="${esc(id)}">${S.confirmDelete==="tm"+id?"Wirklich entfernen?":"Entfernen"}</button>`:""}</div></div>`; };
  let h=`<div class="panel stack"><h2>Team bearbeiten</h2><p class="muted" style="margin:0">Profilbild: am besten ein Screenshot vom TikTok-Profilbild. Die App schneidet es rund zu.</p></div>`;
  for (const [g,l] of tmGroups()){ const xs=tmList(g); if (!xs.length) continue; h+=`<div class="grp">${l}</div>`+xs.map((x,i)=>row(x,i===0,i===xs.length-1)).join(""); }
  return h+`<div class="grp">Person hinzufügen</div>`+row(null);
}
const canSelfTeam = () => !S.noUpd23 && !S.viewAs && ["lead","manager"].includes(S.real?.role);
const myTeam = () => S.team.find(x=>x.email && x.email===S.real?.email);
const teamNudge = () => myTeamOpen() && S.me===S.real ? `<button class="next" data-tab="team"><span class="nic">${ic("i-team")}</span><span class="nt"><b>Füll dein Team-Profil aus</b><small>Profilbild und TikTok-Name, damit Creator dich finden</small></span><span class="ngo">${ic("i-chev")}</span></button>` : "";
const myTeamOpen = () => { if (!canSelfTeam()) return false; const x=myTeam(); return !x || !tmHandle(x) || !S.real.avatar; };
function myTeamPanel(){
  const x=myTeam()||{ name:S.real.name, email:S.real.email }, me=S.real;
  return `<div class="panel stack" id="myteam"><h2>${ic("i-user")} Dein Team-Profil</h2>
    <p class="muted" style="margin:0">So sehen dich alle Creator unter „Unser Team“. Tippen auf deine Karte öffnet dein TikTok-Profil.</p>
    <div class="tmedh">${tmPhoto({ ...x, email:me.email },false)}<label class="chip" for="av-file" style="cursor:pointer">${ic("i-cam")} Profilbild ${me.avatar?"ändern":"hochladen"}<input id="av-file" type="file" accept="image/*" hidden></label></div>
    <div class="grid2">
      <label class="f" for="mt-name">Name<input id="mt-name" type="text" value="${esc(x.name||me.name||"")}"></label>
      <label class="f" for="mt-handle">Dein TikTok-Name<input id="mt-handle" type="text" value="${esc(tmHandle(x)?"@"+tmHandle(x):"")}" placeholder="@deinname oder Profil-Link"></label>
      <label class="f" for="mt-title">Aufgabe (optional)<input id="mt-title" type="text" value="${esc(x.title||"")}" placeholder="${me.role==="lead"?"z. B. Agenturleitung":"z. B. Manager"}"></label>
    </div>
    <div class="actions"><button class="btn small" id="mt-save">Speichern</button></div></div>`;
}
async function myTeamSave(){
  const { data, error }=await sb.rpc("my_team_save",{ nm:$("#mt-name").value, h:$("#mt-handle").value, t:$("#mt-title").value });
  if (error) return fail(error);
  if (data==="name") return toast("Bitte deinen Namen eingeben.");
  await refresh(); render(true); toast("Dein Team-Profil ist gespeichert ✓");
}
async function teamSave(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const v=k=>($(`#tm-${k}-${id}`)?.value||"").trim();
  const row={ name:v("name"), handle:tmHandle({ handle:v("handle") })||null, title:v("title")||null, grp:v("grp")||"manager" };
  if (!S.noUpd23) row.email=v("email")||null;
  if (!row.name) return toast("Bitte einen Namen eingeben.");
  let r;
  if (id==="new"){ row.sort=Math.max(0,...tmList(row.grp).map(x=>x.sort??0))+1; r=await sb.from("team").insert(row); }
  else { const old=S.team.find(x=>x.id===id); if (old && old.grp!==row.grp) row.sort=Math.max(0,...tmList(row.grp).map(x=>x.sort??0))+1; r=await sb.from("team").update(row).eq("id",id); }
  if (r.error) return fail(r.error);
  await refresh(); render(true); toast(id==="new"?"Person hinzugefügt ✓":"Gespeichert ✓");
}
async function teamDelete(id){
  if (S.confirmDelete!=="tm"+id){ S.confirmDelete="tm"+id; return render(true); }
  S.confirmDelete=null; const x=S.team.find(y=>y.id===id);
  const r=await sb.from("team").delete().eq("id",id); if (r.error) return fail(r.error);
  if (x?.photo) sb.storage.from("unterlagen").remove([x.photo]).catch(()=>{});
  await refresh(); render(true); toast("Entfernt.");
}
async function teamMove(id, dir){
  const x=S.team.find(y=>y.id===id); if (!x) return;
  const xs=tmList(x.grp), i=xs.indexOf(x), j=i+dir; if (j<0 || j>=xs.length) return;
  [xs[i],xs[j]]=[xs[j],xs[i]];
  const rs=await Promise.all(xs.map((y,k)=>(y.sort??0)!==k+1 ? sb.from("team").update({ sort:k+1 }).eq("id",y.id) : null).filter(Boolean));
  const bad=rs.find(r=>r.error); if (bad) return fail(bad.error);
  await refresh(); render(true);
}
async function teamPhoto(id, f){
  if (!f) return; if (!/^image\//.test(f.type)) return toast("Bitte ein Bild auswählen.");
  const x=S.team.find(y=>y.id===id); if (!x) return;
  try{
    toast("Profilbild wird hochgeladen …");
    const blob=await shrinkImage(f, 400), path=`team-${Date.now()}.jpg`;
    const u=await sb.storage.from("unterlagen").upload(path, blob, { contentType:"image/jpeg" }); if (u.error) throw u.error;
    const r=await sb.from("team").update({ photo:path }).eq("id",id); if (r.error) throw r.error;
    if (x.photo) sb.storage.from("unterlagen").remove([x.photo]).catch(()=>{});
    await refresh(); render(true); toast("Profilbild gespeichert ✓");
  } catch(e){ fail(e); }
}

/* ---------- Sperrliste (nur Agenturleitung): kein Login, keine Registrierung; Daten bleiben ---------- */
const isBlocked = m => (S.blocked||[]).some(b=>b.value===lc(m.email||"") || (m.handle && b.value===lc(String(m.handle).replace(/^@/,""))));
function blockPanel(){
  if (S.noUpd22 || S.real?.role!=="lead") return "";
  const by={}; (S.blocked||[]).forEach(b=>{ const k=b.name||b.value; (by[k]=by[k]||[]).push(b); });
  return `<div class="panel stack"><h2>${ic("i-lock")} Gesperrt</h2>
    <p class="muted" style="margin:0">Wer hier steht, kommt nicht mehr in die App: kein Login, keine Registrierung, auch nicht mit neuer Liste. Abgaben und Creator-Zuordnungen bleiben gespeichert.</p>
    ${Object.keys(by).length?`<div class="list">${Object.entries(by).map(([k,bs])=>`<div class="row"><div class="head"><b>${esc(k)}</b><button class="chip" data-unblock="${esc(bs[0].value)}">Entsperren</button></div><span class="muted">${bs.map(b=>esc(b.value.includes("@")?b.value:"@"+b.value)).join(" · ")}</span></div>`).join("")}</div>`:`<p class="muted" style="margin:0">Niemand gesperrt.</p>`}
    <div class="grid2"><label class="f" for="bl-val">E-Mail oder TikTok-Name<input id="bl-val" type="text" placeholder="@name oder name@mail.de"></label>
    <label class="f" for="bl-name">Name (zum Wiederfinden)<input id="bl-name" type="text" placeholder="z. B. Booster"></label></div>
    <div class="actions"><button class="btn small danger" id="bl-add">Sperren</button></div></div>`;
}
async function blockAdd(){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const v=$("#bl-val").value.trim(), nm=$("#bl-name").value.trim();
  if (!v) return toast("Bitte E-Mail oder TikTok-Namen eingeben.");
  const { data, error }=await sb.rpc("block_person",{ v, nm }); if (error) return fail(error);
  if (data==="leitung") return toast("Die Agenturleitung kann nicht gesperrt werden.");
  await refresh(); render(true); toast("Gesperrt. Diese Person kommt nicht mehr in die App.");
}
async function blockRemove(v){
  if (S.confirmDelete!=="bl"+v){ S.confirmDelete="bl"+v; toast("Nochmal tippen zum Entsperren."); return; }
  S.confirmDelete=null; const { error }=await sb.rpc("unblock_person",{ v }); if (error) return fail(error);
  await refresh(); render(true); toast("Entsperrt.");
}

/* ---------- Partner (Kooperationen): Kachel + Infoblatt, Leitung pflegt Text und Link ---------- */
const PARTNERS = [["tiktori","CastMonkey (ehemals Tiktory)","i-rocket"],["papaya","Papaya Given","i-spark"]];
const PARTNER_DEFAULT = { tiktori:{ info:"Tools für dein TikTok LIVE: Overlays, Sound-Alarme und Text-to-Speech bei Geschenken und Followern, Abläufe automatisieren, Punkte und Level für deine Zuschauer. Läuft mit TikTok LIVE Studio und OBS.\n\nStart: kostenlos registrieren und deinen TikTok-Namen eintragen. Es gibt auch Bezahl-Tarife mit mehr Funktionen.", link:"https://castmonkey.com/de", label:"Zu CastMonkey" }, papaya:{ info:"Papaya Given ist eine Marketingagentur und unser Kooperationspartner.\n\nInteresse an einer Kooperation im TikTok Shop? Den Kontakt stellen wir für dich her. Sprich einfach deinen Manager an.", link:"https://www.instagram.com/papayagiven.agency/", label:"Papaya Given auf Instagram" } };
const partnerOf = k => { try { const v=JSON.parse(S.settings["partner_"+k]||"null"); return v||PARTNER_DEFAULT[k]||{}; } catch(e){ return PARTNER_DEFAULT[k]||{}; } };
/* WhatsApp-Community: ein Link, Leitung pflegt ihn */
const waLink = () => { const v=String(S.settings.wa_community||"").trim(); return /^https:\/\/(chat\.whatsapp\.com|whatsapp\.com|www\.whatsapp\.com)\//i.test(v)?v:""; };
function waTile(){
  const lead=S.real?.role==="lead" && !S.viewAs;
  return lead ? `<button class="tile" id="wa-open"><span class="tic">${ic("i-chat")}</span>WhatsApp-Community</button>` : "";
}
const WA_PATH="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";
const waBtn = () => { const l=waLink(); return l?`<a class="wabtn" href="${esc(l)}" target="_blank" rel="noopener" aria-label="WhatsApp-Community öffnen" title="WhatsApp-Community"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${WA_PATH}"/></svg></a>`:""; };
function openWa(){
  const l=waLink();
  sheet(`<div class="sh"><span class="eyebrow">Nur die Leitung kann das ändern</span><h2>WhatsApp-<em>Community</em></h2></div>
    <p class="muted" style="margin:0">Einladungslink zur Community einfügen (WhatsApp > Community > Einladen > Link kopieren). Sobald ein Link gespeichert ist, sehen alle oben neben „Einladen“ den grünen WhatsApp-Knopf.</p>
    <label class="f" for="wa-link">Link<input id="wa-link" type="url" placeholder="https://chat.whatsapp.com/…" value="${esc(S.settings.wa_community||"")}"></label>
    <div class="actions"><button class="btn small" id="wa-save">Speichern</button>${l?`<a class="btn small ghost" href="${esc(l)}" target="_blank" rel="noopener">Öffnen</a>`:""}</div>`);
}
async function waSave(){
  const v=$("#wa-link").value.trim();
  if (v && !/^https:\/\/(chat\.whatsapp\.com|whatsapp\.com|www\.whatsapp\.com)\//i.test(v)) return toast("Bitte den WhatsApp-Link einfügen, er beginnt mit https://chat.whatsapp.com/");
  const r=await sb.from("settings").upsert({ key:"wa_community", value:v||null }, { onConflict:"key" }); if (r.error) return fail(r.error);
  S.settings.wa_community=v; closeSheet(); render(true); toast(v?"Link gespeichert ✓":"Link entfernt.");
}
function partnerTiles(){
  const lead=S.real?.role==="lead" && !S.viewAs;
  return PARTNERS.filter(([k])=>lead || partnerOf(k).info || partnerOf(k).link).map(([k,n,i])=>`<button class="tile" data-partner="${k}"><span class="tic">${ic(i)}</span>${n}</button>`).join("");
}
function openPartner(k){
  const [,n]=PARTNERS.find(p=>p[0]===k)||[], d=partnerOf(k), lead=S.real?.role==="lead" && !S.viewAs;
  sheet(`<div class="sh"><span class="eyebrow">Unser Partner</span><h2>${esc(n)}</h2></div>
    ${d.info?`<p class="soft" style="margin:0;white-space:pre-line">${esc(d.info)}</p>`:`<p class="muted" style="margin:0">${lead?"Noch keine Infos eingetragen.":"Infos folgen bald."}</p>`}
    ${d.link?`<a class="btn" href="${esc(d.link)}" target="_blank" rel="noopener">${ic("i-chev")} ${esc(d.label||"Mehr erfahren")}</a>`:""}
    ${lead?`<div class="panel stack" style="margin-top:6px"><b>Bearbeiten (nur Leitung)</b>
      <label class="f" for="pt-info">Infos für die Creator<textarea id="pt-info" maxlength="2000" placeholder="Was bietet ${esc(n)}? Wie läuft der Kontakt (z. B. über uns)?">${esc(d.info||"")}</textarea></label>
      <label class="f" for="pt-link">Link (Webseite oder TikTok, optional)<input id="pt-link" type="url" value="${esc(d.link||"")}" placeholder="https://"></label>
      <label class="f" for="pt-label">Text auf dem Knopf<input id="pt-label" type="text" maxlength="40" value="${esc(d.label||"")}" placeholder="Mehr erfahren"></label>
      <button class="btn small" id="pt-save" data-pk="${k}">Speichern</button></div>`:""}`);
}
async function savePartner(k){
  const link=$("#pt-link").value.trim();
  if (link && !/^https:\/\//.test(link)) return toast("Der Link muss mit https:// anfangen.");
  const v=JSON.stringify({ info:$("#pt-info").value.trim(), link, label:$("#pt-label").value.trim() });
  const r=await sb.from("settings").upsert({ key:"partner_"+k, value:v }, { onConflict:"key" }); if (r.error) return fail(r.error);
  S.settings["partner_"+k]=v; closeSheet(); render(true); toast("Gespeichert ✓");
}

/* ---------- App teilen (Leitung + Manager): Link mit Text für Creator verschicken ---------- */
const APP_URL = () => location.origin + "/";
const shareText = () => `Hey! Hier ist die LIVEdream Academy, unsere App für dich als Creator der LIVEdream Agency: Lernvideos, Kampagnen-Kalender, 1:1-Termine mit deinem Manager und mehr.

So kommst du rein: Link öffnen, auf „Neu hier? Registrieren“ tippen und Name, TikTok-Name und E-Mail eingeben.

${APP_URL()}`;
function openShare(){
  sheet(`<div class="sh"><span class="eyebrow">App teilen</span><h2>Link an Creator schicken</h2></div>
    <p class="muted" style="margin:0">Creator registrieren sich selbst mit ihrem TikTok-Namen. Reinkommen kann nur, wer auf eurer Liste steht.</p>
    <label class="f" for="sh-text">Nachricht<textarea id="sh-text" rows="7">${esc(shareText())}</textarea></label>
    <div class="actions" style="flex-wrap:wrap">
      ${navigator.share?`<button class="btn small" id="sh-native">${ic("i-rocket")} Teilen</button>`:""}
      <button class="btn small ${navigator.share?"ghost":""}" id="sh-wa">${ic("i-mail")} WhatsApp</button>
      <button class="btn small ghost" id="sh-copy">Text kopieren</button>
      <button class="btn small ghost" id="sh-link">Nur Link kopieren</button>
    </div>`);
}
async function copyTxt(t, msg){ try{ await navigator.clipboard.writeText(t); toast(msg); } catch(e){ toast("Kopieren ging nicht. Bitte den Text markieren und kopieren."); } }

/* ---------- Level-System: XP, Stufen, Hook des Tages, Impuls der Woche, Backstage, Monatsziel ---------- */
const LEVELS = [[0,"Newcomer"],[800,"Rookie"],[2500,"Rising Star"],[5000,"Performer"],[9000,"Pro"],[15000,"Elite"],[25000,"Legend"]];
const XP_LABEL = { videoidee:"Videoidee der Woche", trend:"Trend der Woche", filter:"LIVEdream-Filter", login:"Tagesbonus", streak:"7-Tage-Bonus", hook:"Hook des Tages", impuls:"Impuls der Woche", iq1:"Impuls-Frage", iq2:"Impuls-Frage", iq3:"Impuls-Frage", camp:"Kampagne gelesen", extra:"Akademie-Inhalt", advent:"Adventskalender", auftrag:"Aufgabe erledigt", bootcamp:"Bootcamp, frühere Runde" };
const fmtN = n => Number(n||0).toLocaleString("de-DE");
const hnorm = h => lc(String(h||"").replace(/^@/,""));
const ymNow = () => { const d=new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}`; };
const ymLabel = ym => { const [y,m]=String(ym||"").split("-").map(Number); return m?`${MONTHS[m-1]} ${y}`:""; };
const todayKey = () => isoDay(new Date());
function weekKey(d=new Date()){ const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const day=t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-day);
  const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1)); return `${t.getUTCFullYear()}-W${pad(Math.ceil(((t-y0)/DAY+1)/7))}`; }
const rankBonus = r => !r ? 0 : r===1 ? 300 : r===2 ? 200 : r===3 ? 150 : r<=5 ? 100 : r<=10 ? 50 : 0;
const bsRows = email => { const h=hnorm(member(email)?.handle || (S.me?.email===email ? S.me.handle : "")); return h ? S.bs.filter(b=>hnorm(b.handle)===h).sort((a,b)=>b.month.localeCompare(a.month)) : []; };
function xpParts(email){
  const ev=S.xp.filter(x=>x.creator_email===email), m=member(email)||S.me;
  const parts={ app:ev.reduce((a,x)=>a+x.xp,0), lernen:0, live:0, ziel:0, werben:0 };
  parts.lernen += S.subs.filter(s=>s.creator_email===email).length*50 + (inBootcamp(m) && passed(email) ? 200 : 0) + S.qres.filter(r=>r.creator_email===email).length*50;
  for (const b of bsRows(email)) parts.live += (b.days||0)*10 + Math.max(rankBonus(b.rank_d), rankBonus(b.rank_t));
  parts.ziel += S.goals.filter(g=>g.creator_email===email && g.done).length*250;
  parts.werben = recOk(email)*REC_XP;
  parts.app += S.md.filter(d=>d.creator_email===email).length*MXP.cdone;
  return parts;
}
const xpOf = email => Object.values(xpParts(email)).reduce((a,b)=>a+b,0);
function levelOf(xp){
  let i=0; LEVELS.forEach(([min],k)=>{ if (xp>=min) i=k; });
  const [min,name]=LEVELS[i], next=LEVELS[i+1];
  return { i, n:i+1, name, min, next:next?.[0], nextName:next?.[1], pct: next ? Math.round((xp-min)/(next[0]-min)*100) : 100 };
}
let levelSeen=null;
function checkLevelUp(email){
  if (S.viewAs || S.me.preview || S.me.role!=="creator") return;
  const n=levelOf(xpOf(email)).n, k="ldb-level-"+email, was=storeGet(k);
  window.ldaPush?.level?.(email, n);
  if (was==null){ storeSet(k,n); return; }
  if (n>was){ storeSet(k,n); const L=levelOf(xpOf(email)); setTimeout(()=>{ win("Stufe "+n+": "+L.name, !S.noUpd28 && lvVariants(n).length ? "Neue Stufe erreicht. Auf der Startseite wartet deine Belohnung zum Ziehen." : "Neue Stufe erreicht. Schau in deinem Profil, was du freigeschaltet hast."); confetti(); }, 500); }
}
function win(t,p){ const w=$("#win"); if(!w) return toast(t); $("#win-t").textContent=t; $("#win-p").textContent=p; w.classList.add("show"); setTimeout(()=>w.classList.remove("show"),2600); }
async function award(kind, ref){
  if (S.noUpd9 || S.viewAs || !S.me || S.me.preview) return 0;
  if (S.me.role!=="creator" && !(S.me.role==="manager" && (kind==="login" || kind==="streak"))) return 0;
  if (S.xp.some(x=>x.creator_email===S.me.email && x.kind===kind && x.ref===ref)) return 0;
  const r=await sb.rpc("award_xp",{ k:kind, r:ref }); if (r.error){ console.warn(r.error); return 0; }
  const pts=r.data||0;
  S.xp.push({ creator_email:S.me.email, kind, ref, xp:pts, created_at:new Date().toISOString() });
  if (pts>0){ xpToast(pts); checkLevelUp(S.me.email); }
  return pts;
}

/* Tagesbonus: beim ersten Öffnen am Tag ein Fenster, Punkte abholen; am 7. Tag in Folge +25 extra */
const DAILY_XP=5, WEEK_XP=25;
function openStreak(email){
  const { cur, best }=streakInfo(email), own=email===S.me.email;
  sheet(`<div class="sh"><span class="eyebrow">Deine Serie</span><h2>🔥 ${cur} ${cur===1?"Tag":"Tage"} am <em>Stück</em></h2></div>
    <p class="soft">Die Flamme zählt, an wie vielen Tagen hintereinander ${own?"du":"dieser Creator"} die App geöffnet ${own?"hast":"hat"}. Lässt man einen Tag aus, beginnt die Serie wieder bei 1.</p>
    <div class="stats"><div><b>${cur}</b><small>gerade</small></div><div><b>${best}</b><small>Rekord</small></div></div>
    <p class="muted">Jeder Tag in der App bringt ${DAILY_XP} Erfahrungspunkte Tagesbonus. Am 7. Tag am Stück gibt es zusätzlich ${WEEK_XP} Erfahrungspunkte.</p>`);
}

function dailyRun(email){
  const days=new Set(S.xp.filter(x=>x.creator_email===email && x.kind==="login").map(x=>x.ref));
  let run=0; const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-1);
  while (days.has(isoDay(d))) { run++; d.setDate(d.getDate()-1); }
  return run;
}
function dailyPop(){
  const me=S.me; if (!me || S.viewAs || me.preview || S.noUpd9 || !["creator","manager"].includes(me.role)) return;
  const t=todayKey(), k="ldb-daily-"+me.email;
  if (S.xp.some(x=>x.creator_email===me.email && x.kind==="login" && x.ref===t) || storeGet(k)===t) return;
  if (me.role==="creator" && introPending()) return;
  if ($("#sheet.show")) return setTimeout(dailyPop, 4000);
  const pos=dailyRun(me.email)%7+1, wk=pos===7;
  sheet(`<div class="dpop stack"><span class="eyebrow">Tagesbonus</span><h2>Schön, dass du <em>da bist</em></h2>
    <p class="muted">Jeden Tag reinschauen und Punkte abholen. Am 7. Tag in Folge gibt es den Wochenbonus.</p>
    <div class="ddots">${[1,2,3,4,5,6,7].map(i=>`<span class="${i<pos?"on":i===pos?"now":""}${i===7?" big":""}"><b>${i===7?"🎁":i}</b><small>${i===7?"+"+(DAILY_XP+WEEK_XP):"+"+DAILY_XP}</small></span>`).join("")}</div>
    <div class="dsum"><b>+${wk?DAILY_XP+WEEK_XP:DAILY_XP} EP</b><small>${wk?"Tagesbonus und Wochenbonus":`Tag ${pos} von 7`}</small></div>
    <button class="btn gold" id="daily-get">Punkte abholen</button></div>`);
}
async function dailyGet(){
  const b=$("#daily-get"); if (b){ b.disabled=true; b.textContent="Einen Moment …"; }
  const me=S.me, t=todayKey(), wk=dailyRun(me.email)%7===6;
  storeSet("ldb-daily-"+me.email, t);
  let n=await award("login", t);
  if (n && wk) n+=await award("streak", t);
  closeSheet();
  if (n){ confetti(); render(true); } else toast("Heute schon abgeholt.");
}
function xpToast(n){ const t=document.createElement("div"); t.className="xpfly"; t.textContent="+"+n+" EP"; document.body.appendChild(t); setTimeout(()=>t.remove(),1800); }

/* Level-Ring: eigene Farbwelt je Stufe, Ring ums Profilbild, persönliches XP-Kreisdiagramm */
const LV_STYLE = [
  { c:["#c9d0dc","#6b7385"], ic:"i-spark",  rw:"Start in der Academy" },
  { c:["#ffc2ad","#d0607a"], ic:"i-rocket", rw:"Animierter Profilrahmen im Thema + TikTok-Rahmen gold" },
  { c:["#ffd0ea","#ff3fa8"], ic:"i-star",   rw:"Rahmen Stufe 2 + Stream-Einblendungen (Like, Folgen, Teamherz) als Animation, Handy: als Foto" },
  { c:["#e3b8ff","#8a2fd9"], ic:"i-mic",    rw:"Rahmen Stufe 3 + 1 von 3 Vollbild-Animationen (2 Wörter oder Babylöwe, hoch + quer), Handy: Video „Ich bin jetzt Performer“" },
  { c:["#b7c4ff","#5a3be0"], ic:"i-gem",    rw:"Rahmen Stufe 4 + kleines Agentur-Merch + 1 eigene Animation gratis (15 Sek., Greenscreen)" },
  { c:["#ffe08a","#c24fe0"], ic:"i-crown",  rw:"Rahmen Stufe 5 + Agentur-Merch-Paket" },
  { c:["#fff3c4","#FFB017"], ic:"i-trophy", rw:"Rahmen Stufe 6 + persönliches Overlay mit Namen (Handy: Amazon-Gutschein 100 €), Shoutout auf dem Agentur-TikTok, Legenden-Ecke" }
];
/* Was eine Stufe bringt, sieht NUR die Leitung (geplante Belohnung). Creator und Manager sehen nur "Überraschungs-Belohnung" (Zofy 2.12.) */
const lvRw = i => i===0 ? LV_STYLE[0].rw : (S.real?.role==="lead" && !S.me?.preview && !S.viewAs) ? LV_STYLE[i].rw : "Überraschungs-Belohnung";
const MIX = [["live","Live","#FFB017"],["lernen","Lernen","#ff5fb8"],["app","App","#c24fe0"],["ziel","Ziel","#5fe3a8"],["werben","Werben","#4fd1ff"]];
const MIX_SAY = { live:"deine Lives", lernen:"Lernen", app:"deine App-Aktivität", ziel:"deine Monatsziele", werben:"das Werben neuer Streamer" };
const AVURL = {};
let rgid = 0;
const lvVars = i => `--la:${LV_STYLE[i].c[0]};--lb:${LV_STYLE[i].c[1]}`;
function avaInner(m){
  const p=m?.avatar;
  return `<span class="avl">${esc(initialOf(m||{}))}</span>${p?`<img class="avimg" data-avatar="${esc(p)}" ${AVURL[p]?`src="${esc(AVURL[p])}"`:""} alt="">`:""}`;
}
function lvHex(i, size, locked){
  return `<span class="lvhx${locked?" off":""}" style="${lvVars(i)};--s:${size}px">${ic(LV_STYLE[i].ic)}</span>`;
}
/* Schalter im Profil (pro Gerät): Fortschrittsbalken halb durchsichtig VOR dem Profilrahmen zeigen (Zofy 2.12.) */
const ringFront = () => { try { return storeGet("ldb-ringfront")===true; } catch { return false; } };
document.addEventListener("click", e=>{ const b=e.target?.closest?.("#ring-info"); if (!b) return; const h=b.parentElement.nextElementSibling; if (h?.classList.contains("ringhint")){ h.hidden=!h.hidden; b.setAttribute("aria-expanded", String(!h.hidden)); } });
/* Optik-Schalter (Zofy 3.12.): "classic" = Klassisch (Standard, Zofy 4.12.), "mn" = Dunkel; gespeichert pro Gerät */
document.addEventListener("click", e=>{ const b=e.target?.closest?.(".lookpick [data-look]"); if (!b) return;
  const k=b.dataset.look; document.documentElement.dataset.look=k; try { localStorage.setItem("lda-look", k); } catch {}
  b.parentElement.querySelectorAll("[data-look]").forEach(x=>x.setAttribute("aria-pressed", String(x===b))); });
document.addEventListener("change", e=>{ if (e.target?.id==="ring-front"){ try { storeSet("ldb-ringfront", !!e.target.checked); } catch {} render(true); } });
/* Kopfzeile oben rechts (Zofy 4.12.): mit Profilrahmen passt der GANZE Rahmen (auch Tier/Deko) in ein festes Kästchen,
   das Bild sitzt genau im Loch. Ohne Rahmen bleibt der Stufen-Ring. Größe kommt aus dem CSS (.hfr), auch für kleine Handys. */
function hdrAva(m){
  const fk=frameOf(m.email), f=fk && window.frameFit?.(fk);
  if (!f) return lvRing(m.email,46,{badge:false});
  return `<span class="hfr" style="--cx:${f.cx}%;--cy:${f.cy}%;--d:${f.d}%;--dn:${f.d};--cyn:${f.cy}"><span class="lava">${avaInner(m)}</span>${f.svg}</span>`;
}
function lvRing(email, size, opt={}){
  const m=member(email) || (S.me?.email===email ? S.me : null);
  /* Große Ansichten mit Rahmen: Ring wird 30 % größer, damit das Bild gleich groß bleibt und der Rahmen Platz hat */
  const fk=frameOf(email), wide=!!fk && size>=90; if (wide) size=Math.round(size*1.52);
  const L=levelOf(xpOf(email)), [a,b]=LV_STYLE[L.i].c, id="lr"+(rgid++), h=size/2;
  const sw=Math.max(3, size*.06), r=h-sw-(size>=90?size*.05:1), C=2*Math.PI*r, p=L.pct/100;
  let ticks="";
  if (size>=90) for (let k=0;k<40;k++){ const an=k/40*2*Math.PI-Math.PI/2, r1=r+sw*.95, r2=r1+size*.02;
    ticks+=`<line x1="${(h+r1*Math.cos(an)).toFixed(1)}" y1="${(h+r1*Math.sin(an)).toFixed(1)}" x2="${(h+r2*Math.cos(an)).toFixed(1)}" y2="${(h+r2*Math.sin(an)).toFixed(1)}" stroke="${k/40<p?a:"rgba(255,255,255,.12)"}" stroke-width="1.4" stroke-linecap="round"/>`; }
  const circ=extra=>`<circle cx="${h}" cy="${h}" r="${r.toFixed(1)}" fill="none" stroke-width="${sw.toFixed(1)}" ${extra}/>`;
  const arc=`stroke="url(#${id})" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${h} ${h})"`;
  /* Mit Profilrahmen: Fortschrittsring bleibt außen, Bild wird kleiner, der Rahmen liegt innen am Ring an (Loch = 60 % der Rahmenfläche, Deko darf über den Ring ragen) */
  const av=fk?Math.round((2*r-sw)*(wide?.6:.78)):Math.round(2*r-sw-size*.04), fd=fk?Math.round(av/.6):0;
  return `<span class="lring${opt.cls?" "+opt.cls:""}${fk?" framed":""}" style="width:${size}px;height:${size}px;${lvVars(L.i)}">
    ${`<svg width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    ${ticks}${circ('stroke="rgba(255,255,255,.09)"')}${p>0?circ(`class="lglow" ${arc}`)+circ(arc):""}
    ${L.i===LEVELS.length-1?`<g class="lshine">${circ(`stroke="#fff" stroke-opacity=".85" stroke-linecap="round" stroke-dasharray="${(C*.035).toFixed(1)} ${C.toFixed(1)}" style="stroke-width:${(sw*.4).toFixed(1)}px"`)}</g>`:""}</svg>`}
    ${wide && p>0 && ringFront() ? `<svg class="lfront" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${circ(arc.replace(`url(#${id})`,`url(#${id}f)`))}</svg>` : ""}
    <span class="lava" style="width:${av}px;height:${av}px;font-size:${Math.round(av*.38)}px">${avaInner(m)}</span>${fk?`<span class="lframe" style="width:${fd}px;height:${fd}px">${frameSvg(fk,fd,false,false,false,!!opt.anim)}</span>`:""}
    ${opt.badge===false?"":`<span class="lnum" style="--s:${Math.max(18,Math.round(size*.24))}px">${L.n}</span>`}</span>`;
}
function donut(P, size){
  const tot=MIX.reduce((s,[k])=>s+(P[k]||0),0), h=size/2, r=h-8, C=2*Math.PI*r, n=MIX.filter(([k])=>P[k]).length;
  let off=0, seg="";
  if (tot) MIX.forEach(([k,,c])=>{ const v=P[k]||0; if (!v) return; const len=v/tot*C;
    seg+=`<circle cx="${h}" cy="${h}" r="${r.toFixed(1)}" fill="none" stroke="${c}" stroke-width="12" stroke-dasharray="${Math.max(.5,len-(n>1?3:0)).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 ${h} ${h})"/>`; off+=len; });
  return `<svg class="donut" width="${size}" height="${size}" aria-hidden="true"><circle cx="${h}" cy="${h}" r="${r.toFixed(1)}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12"/>${seg}
    <text x="50%" y="48%" text-anchor="middle" class="dn">${fmtN(tot)}</text><text x="50%" y="64%" text-anchor="middle" class="du">EP</text></svg>`;
}
function mixRow(P, mine){
  const top=MIX.filter(([k])=>P[k]).sort((x,y)=>P[y[0]]-P[x[0]])[0];
  const say=!top ? (mine?"Sammle deine ersten Erfahrungspunkte mit dem Hook des Tages.":"Noch keine Erfahrungspunkte gesammelt.")
    : `${mine?"Du wächst":"Wächst"} vor allem durch <b>${MIX_SAY[top[0]]}</b>.`;
  return `<div class="mixrow">${donut(P,96)}<div class="mixr"><div class="legend">${MIX.map(([k,l,c])=>k==="live"?`<button class="mixinfo" data-livewhy="1" aria-label="Warum Live erst am 1. zählt"><i style="background:${c}"></i>${l}&nbsp;<b>${fmtN(P[k])}</b><em>i</em></button>`:`<span><i style="background:${c}"></i>${l} <b>${fmtN(P[k])}</b></span>`).join("")}</div><div class="typeline">${say}</div></div></div>`;
}
function lvHero(email, mine){
  const xp=xpOf(email), L=levelOf(xp), nx=LV_STYLE[L.i+1];
  return `<div class="lvhero" style="${lvVars(L.i)}">
    <div class="lvtop"><button class="ringbtn" data-lvsheet="${esc(email)}" aria-label="Level-Details">${lvRing(email,frameOf(email)?100:116,{ anim:true })}</button>
      <div class="lvtxt"><span class="eyebrow">Stufe ${L.n} von ${LEVELS.length}</span><b class="lvname">${esc(L.name)}</b>
      <small><b>${fmtN(xp)}</b> EP${L.next!=null?` · noch ${fmtN(L.next-xp)} bis ${esc(L.nextName)}`:" · höchste Stufe"}</small>
      ${mine?`<button class="flame" data-streak="${esc(email)}">🔥 <b>${streakInfo(email).cur}</b> ${streakInfo(email).cur===1?"Tag":"Tage"} am Stück <i>ⓘ</i></button>`:""}</div></div>
    ${nx?`<div class="nextun">${lvHex(L.i+1,30)}<div>Als Nächstes: <b>${esc(lvRw(L.i+1))}</b><small>bei ${esc(L.nextName)}</small></div></div>`:""}
    ${mixRow(xpParts(email), mine)}
    <button class="lnk lvmore" data-lvsheet="${esc(email)}">${mine?"Wie bekomme ich mehr Erfahrungspunkte?":"Alle Stufen ansehen"} ›</button>
  </div>`;
}
function lvPill(email){
  const L=levelOf(xpOf(email));
  return `<button class="lvpill" data-lvsheet="${esc(email)}" style="${lvVars(L.i)}">${ic(LV_STYLE[L.i].ic)} Stufe ${L.n} · ${esc(L.name)}</button>`;
}
function openLvSheet(email){
  const mine=email===S.me.email && S.me.role==="creator", m=member(email)||S.me;
  const xp=xpOf(email), L=levelOf(xp);
  const ways=[["i-check","Tagesbonus abholen","5 EP pro Tag, am 7. Tag +25"],["i-spark","Hook des Tages öffnen","10 EP pro Tag"],["i-bulb","Impuls der Woche","20 EP + 10 je richtige Antwort"],
    ["i-cal","Kampagne durchlesen","15 EP je Kampagne"],["i-play","Akademie-Inhalt ansehen","15 EP je Inhalt"],["i-quiz","Quiz machen","50 EP je Quiz"],
    ["i-fire","Live gehen","10 EP je gültigem Live-Tag, gutgeschrieben am 1. für den Vormonat"],["i-trophy","Top 10 der Agentur","bis 300 EP im Monat"],["i-star","Monatsziel erreichen","250 EP"],["i-list","Aufgaben mit Nachweis","Tag 5, Woche 15, Monat 40 EP, sobald genehmigt (je eine pro Tag, Woche, Monat)"],["i-rocket","Streamer einladen","300 EP + Money Gun je neuem Streamer"]];
  if (inBootcamp(m)) ways.push(["i-learn","Bootcamp","50 EP je Abgabe, 200 EP fürs Bestehen"]);
  sheet(`<div class="sh lvsh" style="${lvVars(L.i)}">${lvRing(email,92)}<div><span class="eyebrow">Stufe ${L.n} · ${esc(L.name)}</span><h2>${fmtN(xp)} EP</h2>
      <small class="muted">${L.next!=null?`noch ${fmtN(L.next-xp)} bis ${esc(L.nextName)}`:"höchste Stufe erreicht"}</small></div></div>
    <div class="sec"><span>Woher ${mine?"deine":"die"} Erfahrungspunkte kommen</span></div>
    ${mixRow(xpParts(email), mine)}
    <div class="sec"><span>So ${mine?"bekommst du":"gibt es"} mehr Erfahrungspunkte</span></div>
    <div class="ways">${ways.map(([i,t,x])=>`<div class="way"><span class="wic">${ic(i)}</span><div><b>${t}</b><small>${x}</small></div></div>`).join("")}</div>
    <div class="sec"><span>${mine?"Dein":"Der"} Weg</span><small>${LEVELS.length} Stufen</small></div>
    <div class="lvpath">${LEVELS.map((_,i)=>i).reverse().map(i=>{ const s=i<L.i?"done":i===L.i?"now":"locked";
      return `<div class="lst ${s}" style="${lvVars(i)}">${lvHex(i,44,s==="locked")}<div><b>${esc(LEVELS[i][1])}${s==="now"?` <em>${mine?"Du bist hier":"Aktuell"}</em>`:""}</b><small>ab ${fmtN(LEVELS[i][0])} EP · ${esc(lvRw(i))}</small></div></div>`; }).join("")}</div>`);
}
async function shrinkImage(file, max=320){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error("Bild konnte nicht gelesen werden.")); i.src=url; });
    const s=Math.min(img.naturalWidth,img.naturalHeight), c=document.createElement("canvas"); c.width=c.height=Math.min(max,s);
    c.getContext("2d").drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,0,0,c.width,c.height);
    return await new Promise(r=>c.toBlob(r,"image/jpeg",.85));
  } finally { URL.revokeObjectURL(url); }
}
async function avatarUpload(f){
  if (!f) return;
  if (!/^image\//.test(f.type)) return toast("Bitte ein Bild auswählen.");
  if (S.viewAs || S.me.preview || window.__DEMO) return toast("In der Vorschau wird nichts gespeichert.");
  try{
    closeSheet(); toast("Profilbild wird gespeichert …");
    const blob=await shrinkImage(f), e=S.me.email, path=`${e}/avatar-${Date.now()}.jpg`;
    const u=await sb.storage.from("profilbilder").upload(path, blob, { contentType:"image/jpeg" }); if (u.error) throw u.error;
    const r=await sb.rpc("set_avatar",{ p:path }); if (r.error) throw r.error;
    const old=S.me.avatar; [S.me, S.real, member(e)].forEach(x=>{ if (x && x.email===e) x.avatar=path; });
    if (old && old!==path) sb.storage.from("profilbilder").remove([old]).catch(()=>{});
    render(true); toast("Profilbild gespeichert.");
  } catch(err){ fail(err); }
}
async function hydrateAvatars(){
  const imgs=[...document.querySelectorAll("img[data-avatar]:not([src])")]; if (!imgs.length) return;
  const need=[...new Set(imgs.map(i=>i.dataset.avatar))].filter(p=>!AVURL[p]);
  if (need.length){ const { data }=await sb.storage.from("profilbilder").createSignedUrls(need, 6*3600); (data||[]).forEach(d=>{ if (d.signedUrl) AVURL[d.path]=d.signedUrl; }); }
  imgs.forEach(i=>{ if (AVURL[i.dataset.avatar]) i.src=AVURL[i.dataset.avatar]; });
}

/* ---------- Streamer einladen, Recruiter-Programm, Merch ---------- */
const INVITE_URL = () => S.settings.invite_link || "https://www.tiktok.com/t/ZMh3ga66v/";
const MERCH_URL = () => S.settings.merch_link || "https://teamschlauchishapeshifter.myspreadshop.de";
const REC_LEVELS = [[1,"Talent-Scout"],[3,"Recruiter"],[6,"Headhunter"],[10,"Star-Recruiter"]];
const REC_XP = 300;
const recOf = email => S.refs.filter(r=>r.recruiter_email===email);
const recOk = email => recOf(email).filter(r=>r.status==="ok").length;
function recLevel(n){
  let cur=null, next=REC_LEVELS[0]; REC_LEVELS.forEach((l,i)=>{ if (n>=l[0]){ cur=l; next=REC_LEVELS[i+1]||null; } });
  return { cur, next, idx: cur ? REC_LEVELS.indexOf(cur)+1 : 0 };
}
function inviteBar(){
  return `<button class="invbar" id="inv-open"><span class="invic">${ic("i-rocket")}</span><span><b>Streamer einladen</b><small>Pro neuem Streamer: Money Gun + ${REC_XP} EP</small></span><span class="invgo">Link teilen</span></button>`;
}
function recCard(email, mine){
  if (S.noUpd11) return "";
  const list=recOf(email), n=recOk(email), open=list.filter(r=>r.status==="offen").length, L=recLevel(n), guns=list.filter(r=>r.status==="ok").length;
  if (!mine && !list.length) return "";
  const pct=L.next ? Math.round((n-(L.cur?.[0]||0))/(L.next[0]-(L.cur?.[0]||0))*100) : 100;
  return `<div class="panel reccard">
    <div class="rechead"><span class="rechx">${ic("i-people")}<b>${L.idx||"–"}</b></span>
      <div><span class="eyebrow">Recruiter-Stufe</span><b class="recname">${L.cur?esc(L.cur[1]):"Noch kein Recruiter"}</b>
      <small class="muted">${n} ${n===1?"Streamer":"Streamer"} geworben${open?` · ${open} wartet auf Bestätigung`:""}</small></div></div>
    <span class="lvbar"><i style="width:${pct}%"></i></span>
    <small class="muted">${L.next?`Noch ${L.next[0]-n} bis ${esc(L.next[1])}`:"Höchste Recruiter-Stufe erreicht"} · ${guns} Money ${guns===1?"Gun":"Guns"} verdient</small>
    ${list.length?`<div class="reclist">${list.map(r=>`<span class="recp ${r.status}">@${esc(r.recruit_handle)}<i>${r.status==="ok"?(r.gun_sent?"Money Gun verschickt":"bestätigt"):r.status==="nein"?"nicht bestätigt":"wartet"}</i></span>`).join("")}</div>`:""}
    ${mine?`<button class="btn small" id="inv-open2">${ic("i-rocket")} Streamer einladen</button>`:""}
  </div>`;
}
function openInvite(){
  const url=INVITE_URL(), creator=S.me.role==="creator";
  sheet(`<div class="sh"><span class="eyebrow">LIVEdream Agency</span><h2>Streamer einladen</h2></div>
    <p class="soft">Schick diesen Link an Streamer, die zu uns passen. Wer über dich zur Agentur kommt, bringt dir eine <b>Money Gun</b> und <b>${REC_XP} EP</b>, sobald wir es bestätigt haben.</p>
    <p class="livewhy">${ic("i-lock")}<span><b>Gut zu wissen:</b> Die Agenturleitung schaut sich jede Bewerbung an und darf Streamer auch ablehnen, wenn sie nicht zu unseren Standards passen. Dann gibt es leider keine Belohnung. Lade also am besten nur Streamer ein, die regelmäßig live gehen und zu uns passen.</span></p>
    <div class="invlink"><code>${esc(url)}</code></div>
    <div class="actions"><button class="btn" id="inv-share">${ic("i-rocket")} Link teilen</button><button class="btn ghost" id="inv-copy">Kopieren</button></div>
    ${creator && !S.noUpd11 && !S.viewAs ? `<div class="sec"><span>Jemand ist über dich gekommen?</span></div>
      <p class="muted" style="margin:0">Trag den TikTok-Namen ein. Die Agenturleitung bestätigt es.</p>
      <div class="actions"><input id="ref-h" type="text" autocapitalize="none" autocomplete="off" placeholder="@tiktokname" style="flex:1;min-width:0"><button class="btn small" id="ref-send">Melden</button></div>` : ""}
    ${creator?recCard(S.me.email,false):""}`);
}
async function shareInvite(){
  const url=INVITE_URL(), text="Werde Teil der LIVEdream Agency! Hier kannst du dich bewerben:";
  if (navigator.share){ try{ await navigator.share({ title:"LIVEdream Agency", text, url }); return; }catch(e){ if (e?.name==="AbortError") return; } }
  copyInvite();
}
async function copyInvite(){
  try{ await navigator.clipboard.writeText(INVITE_URL()); toast("Link kopiert."); }
  catch{ const c=$(".invlink code"); if (c){ const r=document.createRange(); r.selectNodeContents(c); const s=getSelection(); s.removeAllRanges(); s.addRange(r); } toast("Link markiert. Jetzt kopieren."); }
}
async function reportRef(){
  const h=($("#ref-h")?.value||"").trim(); if (!h) return toast("Bitte einen TikTok-Namen eintragen.");
  const { data, error }=await sb.rpc("report_referral",{ rh:h }); if (error) return fail(error);
  const msg={ ok:"Gemeldet. Die Agenturleitung bestätigt es.", exists:"Diesen Streamer hat schon jemand gemeldet.", self:"Das bist du selbst 😉", invalid:"Das ist kein gültiger TikTok-Name.", no_access:"Kein Zugang." }[data]||"Gemeldet.";
  toast(msg); if (data==="ok"){ await refresh(); openInvite(); }
}
/* Leitung: Recruiting-Übersicht */
function recruitView(){
  if (S.noUpd11) return `<div class="panel"><p class="err">Für das Recruiter-Programm zuerst update-11.sql in Supabase ausführen.</p></div>`;
  const open=S.refs.filter(r=>r.status==="offen"), ok=S.refs.filter(r=>r.status==="ok"), who=e=>{ const m=member(e); return m?esc(label(m)):esc(e); };
  const creators=S.members.filter(m=>m.role==="creator").sort((a,b)=>label(a).localeCompare(label(b)));
  const board=[...new Set(ok.map(r=>r.recruiter_email))].map(e=>[e,recOk(e)]).sort((a,b)=>b[1]-a[1]);
  return `<div class="stack"><span class="eyebrow">Agenturleitung</span><h1>Recruiting</h1><p class="muted">Gemeldete Streamer bestätigen, Money Guns abhaken. Passt jemand nicht zu unseren Standards, darfst du ablehnen. Creator sehen beim Einladen einen Hinweis dazu.</p></div>
  ${inviteBar()}
  <div class="sec"><span>Wartet auf Bestätigung</span><small>${open.length}</small></div>
  ${open.length?`<div class="list">${open.map(r=>`<div class="row"><div class="head"><b>@${esc(r.recruit_handle)}</b><span class="muted">${r.source==="registrierung"?"bei Registrierung":"gemeldet"} · ${fmtDate(r.created_at.slice(0,10))}</span></div>
    <span class="muted">geworben von ${who(r.recruiter_email)}</span>
    <div class="actions"><button class="btn small gold" data-refok="${esc(r.recruit_handle)}">Bestätigen</button><button class="btn small ghost" data-refno="${esc(r.recruit_handle)}">Ablehnen</button></div></div>`).join("")}</div>`:`<div class="panel"><p class="muted">Nichts offen.</p></div>`}
  <div class="sec"><span>Bestätigt</span><small>${ok.length}</small></div>
  ${ok.length?`<div class="list">${ok.map(r=>`<div class="row"><div class="head"><b>@${esc(r.recruit_handle)}</b><span class="muted">von ${who(r.recruiter_email)}</span></div>
    <label class="qopt" style="font-size:13px"><input type="checkbox" data-refgun="${esc(r.recruit_handle)}" ${r.gun_sent?"checked":""}> Money Gun verschickt</label></div>`).join("")}</div>`:""}
  ${board.length?`<div class="sec"><span>Recruiter-Bestenliste</span></div><div class="panel"><ol class="recboard">${board.map(([e,n],i)=>`<li><b>${i+1}. ${who(e)}</b><span>${n} · ${esc(recLevel(n).cur?.[1]||"")}</span></li>`).join("")}</ol></div>`:""}
  <div class="sec"><span>Selbst eintragen</span></div>
  <div class="panel stack"><label class="f" for="rf-rec">Geworben von<select id="rf-rec">${creators.map(c=>`<option value="${esc(c.email)}">${esc(label(c))}</option>`).join("")}</select></label>
    <label class="f" for="rf-h">Neuer Streamer (TikTok-Name)<input id="rf-h" type="text" autocapitalize="none" placeholder="@tiktokname"></label>
    <button class="btn small" id="rf-add">Als bestätigt eintragen</button></div>`;
}
async function refDecide(h, status){
  const { error }=await sb.from("referrals").update({ status, decided_at:new Date().toISOString() }).eq("recruit_handle",h); if (error) return fail(error);
  await refresh(); render(true); toast(status==="ok"?"Bestätigt. Erfahrungspunkte sind gutgeschrieben.":"Abgelehnt.");
}
async function refGun(h, v){ const { error }=await sb.from("referrals").update({ gun_sent:v }).eq("recruit_handle",h); if (error) return fail(error); const r=S.refs.find(x=>x.recruit_handle===h); if (r) r.gun_sent=v; toast(v?"Money Gun abgehakt.":"Haken entfernt."); }
async function refAdd(){
  const rec=$("#rf-rec").value, h=lc($("#rf-h").value.trim().replace(/^@/,""));
  if (!rec || !/^[a-z0-9._]{1,40}$/.test(h)) return toast("Bitte Recruiter und gültigen TikTok-Namen angeben.");
  const { error }=await sb.from("referrals").upsert({ recruit_handle:h, recruiter_email:rec, status:"ok", source:"leitung", decided_at:new Date().toISOString() }); if (error) return fail(error);
  await refresh(); render(true); toast("Eingetragen.");
}
/* ---------- Zofys TikTok-Tippvideos (Vorschau, Klick führt zu TikTok) ---------- */
const ttVideos = () => S.extras.filter(x=>x.kind==="tiktok" && x.link).sort((a,b)=>(a.sort??0)-(b.sort??0) || String(b.created_at||"").localeCompare(String(a.created_at||"")));
function ttCard(x){
  const cover=x.path && x.path!=="tiktok";
  return `<a class="ttcard" href="${esc(x.link)}" target="_blank" rel="noopener" data-tt="${esc(x.id)}">
    <span class="ttimg ${cover?"":"nocov"}" ${cover?"":`data-ttfix="${esc(x.id)}"`}>${cover?`<img data-tcover="${esc(x.path)}" alt="">`:`<em>${esc(x.title)}</em>`}<span class="ttplay">${ic("i-play")}</span></span>
    <b>${esc(x.title)}</b><small>Auf TikTok ansehen ›</small></a>`
    + (S.me?.role==="lead" && !S.viewAs ? `<div class="ttedit"><label class="chip" for="ttq-${esc(x.id)}">${ic("i-cam")} Bild<input id="ttq-${esc(x.id)}" data-ttcover="${esc(x.id)}" type="file" accept="image/*" hidden></label><button class="chip" data-ttdel="${esc(x.id)}">${S.confirmDelete==="tt"+x.id?"Sicher?":"Löschen"}</button></div>` : "");
}
function ttStrip(max, head="Tipps von uns auf TikTok"){
  const xs=ttVideos().slice(0,max||99); if (!xs.length) return "";
  return `<div class="sec"><span>${esc(head)}</span><small>+15 EP je Video</small></div><div class="ttrow">${xs.map(x=>`<div class="ttcol">${ttCard(x)}</div>`).join("")}</div>`;
}
function ttAdmin(){
  return `<div class="panel stack"><h2>TikTok-Tippvideo hinzufügen</h2>
    <p class="muted" style="margin:0">In der App erscheint nur das Vorschaubild. Wer tippt, landet beim echten Video auf TikTok.</p>
    <label class="f" for="tt-link">Link zum TikTok-Video<input id="tt-link" type="url" placeholder="https://www.tiktok.com/@zofyb/video/…"></label>
    <label class="f" for="tt-title">Titel<input id="tt-title" type="text" placeholder="z. B. 3 Fehler beim ersten Live"></label>
    <label class="f" for="tt-cover">Vorschaubild (Screenshot vom Video, optional, geht auch später)<input id="tt-cover" type="file" accept="image/*"></label>
    <button class="btn small" id="tt-add">Hinzufügen</button>
    ${ttVideos().length?`<div class="sec" style="margin-top:6px"><span>Deine TikTok-Videos</span><small>${ttVideos().length}</small></div>
    <div class="ttlist" data-sortable>${ttVideos().map(x=>{ const cover=x.path && x.path!=="tiktok";
      return `<div class="ttli" data-sid="${esc(x.id)}"><span class="drag" aria-label="Ziehen zum Sortieren">⠿</span><span class="ttmini">${cover?`<img data-tcover="${esc(x.path)}" alt="">`:""}</span><div><b>${esc(x.title)}</b><small>${cover?"Mit Vorschaubild":"Ohne Vorschaubild"}</small></div>
        <label class="chip" for="ttc-${esc(x.id)}">${ic("i-cam")} Bild<input id="ttc-${esc(x.id)}" data-ttcover="${esc(x.id)}" type="file" accept="image/*" hidden></label>
        <button class="chip" data-ttdel="${esc(x.id)}">${S.confirmDelete==="tt"+x.id?"Wirklich löschen?":"Löschen"}</button></div>`; }).join("")}</div>`:""}</div>`;
}
async function ttSetCover(id, f){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const x=S.extras.find(y=>y.id===id); if (!x || !f) return;
  try{
    toast("Bild wird hochgeladen …");
    const blob=await shrinkCover(f), path=`tiktok-${Date.now()}.jpg`;
    const u=await sb.storage.from("unterlagen").upload(path,blob,{ contentType:"image/jpeg" }); if (u.error) throw u.error;
    const r=await sb.from("extras").update({ path }).eq("id",id); if (r.error) throw r.error;
    if (x.path && x.path!=="tiktok") sb.storage.from("unterlagen").remove([x.path]).catch(()=>{});
    await refresh(); render(true); toast("Vorschaubild gespeichert ✓");
  } catch(e){ fail(e); }
}
async function ttDelete(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.confirmDelete!=="tt"+id){ S.confirmDelete="tt"+id; return render(true); }
  S.confirmDelete=null; const x=S.extras.find(y=>y.id===id);
  const r=await sb.from("extras").delete().eq("id",id); if (r.error) return fail(r.error);
  if (x?.path && x.path!=="tiktok") sb.storage.from("unterlagen").remove([x.path]).catch(()=>{});
  await refresh(); render(true); toast("Video gelöscht.");
}
async function shrinkCover(file){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error("Bild konnte nicht gelesen werden.")); i.src=url; });
    const W=360, H=640, sc=Math.max(W/img.naturalWidth, H/img.naturalHeight), w=img.naturalWidth*sc, h=img.naturalHeight*sc;
    const c=document.createElement("canvas"); c.width=W; c.height=H; c.getContext("2d").drawImage(img,(W-w)/2,(H-h)/2,w,h);
    return await new Promise(r=>c.toBlob(r,"image/jpeg",.82));
  } finally { URL.revokeObjectURL(url); }
}
async function addTikTok(){
  const link=$("#tt-link").value.trim(), title=$("#tt-title").value.trim(), f=$("#tt-cover").files[0];
  if (!/^https:\/\/(www\.|vm\.|vt\.)?tiktok\.com\//.test(link)) return toast("Bitte einen TikTok-Link einfügen (https://www.tiktok.com/…).");
  if (!title) return toast("Bitte einen Titel eingeben.");
  try{
    $("#tt-add").disabled=true; let path="tiktok";
    const src=f || await ttThumb(link);
    if (src){ const blob=await shrinkCover(src); path=`tiktok-${Date.now()}.jpg`; const u=await sb.storage.from("unterlagen").upload(path,blob,{ contentType:"image/jpeg" }); if (u.error) throw u.error; }
    const r=await sb.from("extras").insert({ title, path, link, kind:"tiktok", audience:"all", category:"TikTok-Tipps", sort:Math.min(0,...ttVideos().map(x=>x.sort??0))-1 }); if (r.error) throw r.error;
    await refresh(); render(true); toast("TikTok-Video hinzugefügt.");
  } catch(e){ fail(e); render(true); }
}
/* Vorschaubild automatisch von TikTok holen (nur im Browser der Leitung, beim Hinzufügen oder einmal nachträglich) */
async function ttThumb(link){
  try{
    const j=await (await fetch("https://www.tiktok.com/oembed?url="+encodeURIComponent(link))).json();
    if (!j?.thumbnail_url) return null;
    const r=await fetch(j.thumbnail_url); if (!r.ok) return null;
    const b=await r.blob(); return /^image\//.test(b.type) ? b : null;
  } catch(e){ console.warn("TikTok-Vorschau", e); return null; }
}
const ttTried=new Set();
async function ttBackfill(){
  if (S.me?.role!=="lead" || S.viewAs || window.__DEMO) return;
  let changed=false;
  for (const el of document.querySelectorAll("[data-ttfix]")){
    const x=S.extras.find(y=>y.id===el.dataset.ttfix); if (!x || ttTried.has(x.id)) continue; ttTried.add(x.id);
    const src=await ttThumb(x.link); if (!src) continue;
    try{ const blob=await shrinkCover(src), path=`tiktok-${Date.now()}.jpg`;
      const u=await sb.storage.from("unterlagen").upload(path,blob,{ contentType:"image/jpeg" }); if (u.error) throw u.error;
      const r=await sb.from("extras").update({ path }).eq("id",x.id); if (r.error) throw r.error; x.path=path; changed=true; }
    catch(e){ console.warn("TikTok-Vorschau", e); }
  }
  if (changed) render(true);
}
async function hydrateCovers(){
  ttBackfill().catch(console.error);
  const imgs=[...document.querySelectorAll("img[data-tcover]:not([src])")]; if (!imgs.length) return;
  const need=[...new Set(imgs.map(i=>i.dataset.tcover))].filter(p=>!AVURL["u:"+p]);
  if (need.length){ const { data }=await sb.storage.from("unterlagen").createSignedUrls(need, 6*3600); (data||[]).forEach(d=>{ if (d.signedUrl) AVURL["u:"+d.path]=d.signedUrl; }); }
  imgs.forEach(i=>{ const u=AVURL["u:"+i.dataset.tcover]; if (u) i.src=u; });
}

/* ---------- Betreuungsleitfaden (Manager/Leitung pro Creator) ---------- */
const GUIDE = () => window.LDA_GUIDE || [];
const gIds = () => GUIDE().flatMap(c=>c.items.map(x=>x[0]));
const gStat = (email,id) => S.gchk.find(x=>x.creator_email===email && x.item===id)?.status;
function guideCount(email){ const all=gIds(); return [all.filter(id=>gStat(email,id)).length, all.length]; }
function guideChip(email){ if (S.noUpd13 || !GUIDE().length) return ""; const [d,n]=guideCount(email); return `<span class="chip">${ic("i-list")} Leitfaden ${d}/${n}</span>`; }
function guideBlock(email){
  if (S.noUpd13) return S.me.role==="lead" ? `<div class="panel"><p class="err">Für den Betreuungsleitfaden zuerst update-13-leitfaden.sql in Supabase ausführen.</p></div>` : "";
  if (!GUIDE().length) return "";
  const [d,n]=guideCount(email), pct=n?Math.round(d/n*100):0;
  return `<div class="panel guide"><div class="ghead"><div><span class="eyebrow">Betreuungsleitfaden</span><h2>${d} von ${n} besprochen</h2></div><span class="gpct">${pct} %</span></div>
    <span class="lvbar"><i style="width:${pct}%"></i></span>
    <p class="muted" style="margin:0;font-size:12.5px">✓ = besprochen · ★ = wusste es schon · ${ic("i-learn")} = im Bootcamp abgegeben. Nochmal tippen nimmt den Haken weg.</p>
    ${GUIDE().map(c=>{ const ids=c.items.map(x=>x[0]), dc=ids.filter(id=>gStat(email,id)).length;
      const sub=c.area && S.subs.some(s=>s.creator_email===email && s.area===c.area);
      const note=S.gnote.find(x=>x.creator_email===email && x.chapter===c.id)?.note||"";
      return `<details class="gch" data-gch="${c.id}" ${S.gOpen.has(c.id)?"open":""}><summary><span class="gic">${ic(c.icon)}</span><b>${esc(c.title)}</b>${sub?`<span class="gbc" title="Im Bootcamp abgegeben" aria-label="Im Bootcamp abgegeben">${ic("i-learn")}</span>`:""}${note?`<span class="gnoted" title="Notiz vorhanden">✎</span>`:""}<span class="gcnt ${dc===ids.length?"full":""}">${dc}/${ids.length}</span></summary>
        <div class="gitems">${c.items.map(([id,t])=>{ const st=gStat(email,id);
          return `<div class="gi ${st||""}"><span>${esc(t)}</span><span class="gbtns"><button class="gb ${st==="done"?"on":""}" data-gset="${id}" data-gst="done" data-who="${esc(email)}" aria-label="besprochen" title="besprochen">✓</button><button class="gb k ${st==="known"?"on":""}" data-gset="${id}" data-gst="known" data-who="${esc(email)}" aria-label="wusste es schon" title="wusste es schon">★</button></span></div>`; }).join("")}</div>
        <label class="f gnote">Notiz zu diesem Kapitel<textarea data-gnote="${c.id}" data-who="${esc(email)}" rows="2" placeholder="z. B. beim nächsten Gespräch nochmal Licht anschauen">${esc(note)}</textarea></label></details>`; }).join("")}
  </div>`;
}
async function guideSet(email, id, st){
  if (S.viewAs && S.real.role!=="lead") return;
  const cur=gStat(email,id);
  if (cur===st){ const { error }=await sb.from("guide_checks").delete().eq("creator_email",email).eq("item",id); if (error) return fail(error);
    S.gchk=S.gchk.filter(x=>!(x.creator_email===email && x.item===id)); }
  else { const row={ creator_email:email, item:id, status:st, by_email:S.real.email, at:new Date().toISOString() };
    const { error }=await sb.from("guide_checks").upsert(row); if (error) return fail(error);
    S.gchk=S.gchk.filter(x=>!(x.creator_email===email && x.item===id)).concat([row]); }
  render(true);
}
async function guideNote(email, ch, text){
  const note=String(text||"").trim().slice(0,2000);
  const r = note ? await sb.from("guide_notes").upsert({ creator_email:email, chapter:ch, note, by_email:S.real.email, at:new Date().toISOString() })
                 : await sb.from("guide_notes").delete().eq("creator_email",email).eq("chapter",ch);
  if (r.error) return fail(r.error);
  S.gnote=S.gnote.filter(x=>!(x.creator_email===email && x.chapter===ch)).concat(note?[{ creator_email:email, chapter:ch, note }]:[]);
  toast("Notiz gespeichert.");
}
document.addEventListener("toggle", e=>{ const d=e.target; if (d.matches?.("details.gch")) { if (d.open) S.gOpen.add(d.dataset.gch); else S.gOpen.delete(d.dataset.gch); } }, true);

/* Hook des Tages */
const HOOKS = () => window.LDA_HOOKS || [];
const NICHE_WORD = { alltag:"deinem Alltag", humor:"deinen Sketchen", beauty:"Make-up", kreativ:"deinem Hobby", gaming:"Gaming", wissen:"deinen Tipps", fitness:"Sport", liebe:"Beziehungen", tiere:"deinem Haustier", reisen:"Reisen" };
function dayIndex(n){ const d=new Date(); return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY) % n; }
function hookToday(){ const xs=HOOKS(); return xs.length ? xs[dayIndex(xs.length)] : null; }
function hookFill(t, email){
  const r=qzRes(email,"nische"), w=r && NICHE_WORD[r.result];
  return esc(t).replace(/\{thema\}/g, w ? `<mark>${esc(w)}</mark>` : `<mark>[dein Thema]</mark>`);
}
function openHook(){
  const h=hookToday(); if (!h) return;
  const e=S.me.email, done=S.xp.some(x=>x.creator_email===e && x.kind==="hook" && x.ref===todayKey());
  sheet(`<div class="sh"><span class="eyebrow">Hook des Tages · ${esc(h.trig||"")}</span><h2>Dein Einstieg <em>für heute</em></h2></div>
    <div class="hookcard"><p class="hooktxt">„${hookFill(h.t, e)}“</p>${h.tip?`<small class="muted">${esc(h.tip)}</small>`:""}</div>
    <p class="muted">Pass das markierte Wort an dein Thema an. Der Hook gehört in die ersten 2 Sekunden, als Text oben im Bild und gesprochen.</p>
    <button class="btn" id="hook-copy" data-txt="${esc(h.t.replace(/\{thema\}/g, NICHE_WORD[qzRes(e,"nische")?.result] || "[dein Thema]"))}">${ic("i-check")} Kopieren</button>`);
  if (!done && S.me.role==="creator") award("hook", todayKey()).then(n=>{ if(n) render(true); });
}
/* Manager-Start: sehen, was die Creator heute bekommen (für Aufgaben wie „Dreh ein Video mit dem Hook des Tages“) */
function creatorSeeRow(){
  const hk=hookToday(), im=impulsNow(), tr=(()=>{ try { const t=JSON.parse(S.settings?.trend_woche||"null"); return t&&t.t&&t.wk<=berlinDay(new Date())?t:null; } catch { return null; } })();
  const b=[hk?`<div class="csee"><span class="eyebrow">${ic("i-spark")} Hook des Tages${hk.trig?` · ${esc(hk.trig)}`:""}</span><p class="hooktxt">„${esc(hk.t).replace(/\{thema\}/g,"<mark>[Thema]</mark>")}“</p>${hk.tip?`<small class="muted">${esc(hk.tip)}</small>`:""}</div>`:"",
    tr?`<div class="csee"><span class="eyebrow">${ic("i-fire")} Trend der Woche</span><b>${esc(tr.t)}</b>${tr.x?`<p class="soft" style="white-space:pre-line;margin:0">${esc(tr.x)}</p>`:""}${tr.l?`<a class="small" href="${esc(tr.l)}" target="_blank" rel="noopener">${ic("i-tiktok")} Beispielvideo</a>`:""}</div>`:"",
    im?`<div class="csee"><span class="eyebrow">${ic("i-bulb")} Impuls der Woche${im.src?` · ${esc(im.src)}`:""}</span><b>${esc(im.title)}</b>${im.text?.[0]?`<p class="soft" style="margin:0">${esc(im.text[0])}</p>`:""}</div>`:""].filter(Boolean);
  return b.length?`<div class="sec"><span>Das sehen deine Creator heute</span><small>gleich für alle</small></div><div class="panel stack csee-wrap">${b.join("")}</div>`:"";
}

/* Impuls der Woche */
const IMPULSE = () => window.LDA_IMPULSE || [];
function impulsNow(){ const xs=IMPULSE(); if (!xs.length) return null; const base=Date.UTC(2026,10,23), w=Math.max(0,Math.floor((Date.now()-base)/(7*DAY))); return xs[w % xs.length]; }
function openImpuls(){
  const im=impulsNow(); if (!im) return;
  const e=S.me.email, wk=weekKey(), A=S.impAns?.[wk]||{};
  sheet(`<div class="sh"><span class="eyebrow">Impuls der Woche${im.src?` · ${esc(im.src)}`:""}</span><h2>${esc(im.title)}</h2></div>
    <div class="impbody">${im.text.map(p=>`<p>${esc(p)}</p>`).join("")}</div>
    ${im.note?`<p class="muted small">${esc(im.note)}</p>`:""}
    <div class="wkh"><span>3 FRAGEN</span><small class="muted">je 10 EP</small></div>
    ${im.q.map((q,i)=>`<div class="impq"><b>${esc(q.q)}</b><div class="qa">${q.a.map((a,j)=>{ const st=A[i]; const cls=st==null?"":j===q.ok?"right":st===j?"wrong":"";
      return `<button class="iqopt ${cls}" data-iq="${i}" data-ia="${j}" ${st!=null?"disabled":""}>${esc(a)}</button>`; }).join("")}</div>
      ${A[i]!=null?`<small class="${A[i]===q.ok?"ok":"muted"}">${A[i]===q.ok?"Richtig!":"Leider nicht. Richtig ist: "+esc(q.a[q.ok])}</small>`:""}</div>`).join("")}`);
  award("impuls", wk).then(n=>{ if(n) render(true); });
}
function answerImpuls(i, j){
  const im=impulsNow(), wk=weekKey(); S.impAns ||= {}; const A=(S.impAns[wk] ||= {});
  if (A[i]!=null) return; A[i]=j; storeSet("ldb-imp-"+S.me.email, S.impAns);
  const y=$("#sheet .sheetwrap")?.scrollTop; openImpuls(); const sw=$("#sheet .sheetwrap"); if (sw && y!=null) sw.scrollTop=y;
  if (j===im.q[i].ok) award("iq"+(i+1), wk).then(n=>{ if(n) render(true); });
}

/* Top 5 aus der Backstage-Liste */
function topLists(){
  if (!S.bsTop.length) return "";
  const m=S.bsTop[0].month, L=k=>S.bsTop.filter(x=>x.list===k).sort((a,b)=>a.place-b.place);
  const medal=["🥇","🥈","🥉","4","5"], col=(t,i,xs)=>`<div class="tl5"><span class="tl5h">${ic(i)} ${t}</span><ol>${xs.map(x=>`<li data-profh="${esc(String(x.handle).replace(/^@/,""))}"><span class="pl">${medal[x.place-1]||x.place}</span><b>@${esc(String(x.handle).replace(/^@/,""))}</b></li>`).join("")}</ol></div>`;
  return `<div class="sec"><span>Top 5 · ${esc(ymLabel(m))}</span><small>Agentur</small></div>
    <div class="panel top2">${col("Diamanten","i-gem",L("d"))}${col("Fleißigste","i-fire",L("t"))}</div>`;
}

/* ---------- App-Rangliste nach Erfahrungspunkten der laufenden Woche: Leitung berechnet, Top 10 wird für alle in settings.lvrank gespeichert ---------- */
/* Woche = Montag 0 Uhr bis Sonntag 24 Uhr. Gezählt werden alle EP mit Datum (App, Lernen, Quizze); Live-EP kommen erst am 1. und zählen hier nicht. */
const wkStart = (n=0) => { const d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)+7*n); return +d; };
const xpBetween = (e, a, b) => xpSince(e, a-1) - xpSince(e, b-1);
function lvRankAll(){
  const t0=wkStart(0), t1=wkStart(1), p0=wkStart(-1);
  return allCreators().filter(m=>m.handle).map(m=>{ const x=xpOf(m.email); return { e:m.email, h:String(m.handle).replace(/^@/,""), x, l:levelOf(x).i, w:xpBetween(m.email,t0,t1), pw:xpBetween(m.email,p0,t0) }; })
    .sort((a,b)=>b.w-a.w || b.x-a.x || a.h.localeCompare(b.h));
}
function lvRankTop(){
  if (window.__DEMO || (S.real?.role!=="creator")) return lvRankAll().filter(r=>r.w>0).slice(0,10).map(r=>({ h:r.h, l:r.l }));
  try { const v=JSON.parse(S.settings.lvrank||"{}"); return v.at && v.at>=isoDay(new Date(wkStart(0))) ? (v.top||[]) : []; } catch { return []; }
}
let lvRankSaved=false;
function lvRankSave(){
  if (lvRankSaved || window.__DEMO || S.real?.role!=="lead" || S.viewAs) return; lvRankSaved=true;
  const top=lvRankAll().filter(r=>r.w>0).slice(0,10).map(r=>({ h:r.h, l:r.l, n:nickOf(member(r.e))||"" }));
  let old=null; try { old=JSON.parse(S.settings.lvrank||"null"); } catch {}
  if (old && JSON.stringify(old.top)===JSON.stringify(top) && old.at===isoDay(new Date())) return;
  const v=JSON.stringify({ at:isoDay(new Date()), top });
  sb.from("settings").upsert({ key:"lvrank", value:v }, { onConflict:"key" }).then(r=>{ if (!r.error) S.settings.lvrank=v; else console.warn(r.error); });
}
/* Person zu einem @Handle (eigene Kontakte, nachgeladene Peers oder man selbst) */
function personByH(h){ const k=hnorm(h); if (!k) return null;
  return [...S.members, ...(S.peers||[])].find(m=>hnorm(m.handle)===k) || (S.me && hnorm(S.me.handle)===k ? S.me : null); }
/* Profilbild mit Rahmen als Standbild für Listen und Ranglisten (ohne Video, ohne Fortschrittsring).
   Tier-Rahmen ragen weit nach oben: die Zeile bekommt dann oben mehr Platz (Klasse "tall"). */
function rankAva(p, lv, size=40){
  if (!p) return lvHex(lv,26);
  const fk=window.FRAMES && p.email ? frameOf(p.email) : null, fd=Math.round(size/.6), tall=fk && FRAMES[fk]?.file;
  return `<span class="rkava${fk?" fr":""}${tall?" tall":""}" style="--s:${size}px;--f:${fd}px"><span class="lava" style="font-size:${Math.round(size*.38)}px">${avaInner(p)}</span>${fk?`<span class="lframe">${frameSvg(fk,fd,true)}</span>`:""}</span>`;
}
function lvRankBlock(){
  if (S.noUpd9) return "";
  const top=lvRankTop(), medal=["🥇","🥈","🥉"], meH=S.me?.handle?String(S.me.handle).replace(/^@/,"").toLowerCase():"";
  return `<div class="sec"><span>App-Rangliste · diese Woche</span><small>wöchentlich</small></div>
    <div class="panel stack"><p class="lvrinfo">${ic("i-crown")}<span>Die Rangliste startet <b>jeden Montag neu</b>. Wer in der Woche die meisten Erfahrungspunkte sammelt und am Sonntag auf <b>Platz 1</b> steht, wird die ganze nächste Woche als <b>Empfehlung der Woche</b> allen in der App vorgestellt.</span></p>
    ${top.length?`<ol class="lvrank">${top.map((r,i)=>`<li class="${r.h.toLowerCase()===meH?"me":""}" data-profh="${esc(r.h)}"><span class="pl">${medal[i]||i+1}</span>${rankAva(personByH(r.h),r.l)}<span class="lvn"><b>@${esc(r.h)}</b><small>${esc(LEVELS[r.l]?.[1]||"")}</small></span></li>`).join("")}</ol>`
      :`<p class="muted" style="margin:0">Diese Woche hat noch niemand Erfahrungspunkte gesammelt. Hol dir den Tagesbonus und sei vorne mit dabei!</p>`}</div>`;
}
function lvRankView(){
  const all=lvRankAll();
  return `<div class="sh"><span class="eyebrow">Alle Creator</span><h2>App-<em>Rangliste</em></h2></div>
    <p class="muted">Sortiert nach den Erfahrungspunkten dieser Woche (Montag bis Sonntag), jeden Montag geht es von vorn los. Live-EP zählen hier nicht, weil sie erst am 1. für den ganzen Vormonat kommen. Platz 1 der Vorwoche wird die ganze Woche als Empfehlung der Woche gezeigt. Creator sehen nur die Top 10 mit Stufe, ohne Zahlen.</p>
    <div class="panel"><ol class="lvrank full">${all.map((r,i)=>`<li data-prof="${esc(r.e)}"><span class="pl">${i+1}</span>${rankAva(member(r.e),r.l)}<span class="lvn"><b>@${esc(r.h)}</b><small>${fmtN(r.w)} EP diese Woche · ${fmtN(r.x)} gesamt</small></span></li>`).join("")||`<p class="muted">Noch keine Creator registriert.</p>`}</ol></div>`;
}
/* ---------- Empfehlung der Woche: Platz 1 der App-Rangliste, fest für die ganze Woche (Leitung speichert ihn in settings.lvweek) ---------- */
function eowPick(){
  let w=null; try { w=JSON.parse(S.settings.lvweek||"null"); } catch {}
  if (w && w.wk===weekKey() && w.h) return w;
  if (!window.__DEMO && S.real?.role==="creator") return null;
  const r=[...lvRankAll()].sort((a,b)=>b.pw-a.pw || b.x-a.x)[0]; if (!r || !r.pw) return null;
  return { wk:weekKey(), h:r.h, l:r.l, n:nickOf(member(r.e))||"" };
}
let eowSaved=false;
function eowSave(){
  if (eowSaved || window.__DEMO || S.real?.role!=="lead" || S.viewAs) return; eowSaved=true;
  let w=null; try { w=JSON.parse(S.settings.lvweek||"null"); } catch {}
  if (w && w.wk===weekKey()) return;
  const r=[...lvRankAll()].sort((a,b)=>b.pw-a.pw || b.x-a.x)[0]; if (!r || !r.pw) return;
  const v=JSON.stringify({ wk:weekKey(), at:isoDay(new Date()), h:r.h, l:r.l, n:nickOf(member(r.e))||"" });
  sb.from("settings").upsert({ key:"lvweek", value:v }, { onConflict:"key" }).then(x=>{ if (!x.error) S.settings.lvweek=v; else console.warn(x.error); });
}
function eowCard(){
  if (S.noUpd9) return ""; const w=eowPick(); if (!w) return "";
  const meH=S.me?.handle?hnorm(S.me.handle):"", mine=hnorm(w.h)===meH && S.me.role==="creator";
  const p=personByH(w.h);
  const pic=p?rankAva(p,w.l,56):lvHex(w.l,52);
  const lv=LEVELS[w.l]?.[1]||"";
  return `<div class="panel eow" style="${lvVars(w.l)}">
    <div class="eowh"><span class="eyebrow">${ic("i-crown")} Empfehlung der Woche</span><small class="muted">Platz 1 der App-Rangliste letzte Woche</small></div>
    <div class="eowp" data-profh="${esc(w.h)}">${pic}<div class="eowt"><b>${w.n?esc(w.n)+" ":""}<span class="eowhd">@${esc(w.h)}</span></b><small>Stufe ${w.l+1} · ${esc(lv)}</small></div></div>
    <p class="eowtx">${mine?"Das bist du! Du warst letzte Woche die Nummer 1, deshalb stellen wir dich diese Woche allen in der App vor. Stark gemacht! 🏆"
      :"Hat letzte Woche in der App die meisten Erfahrungspunkte gesammelt. Schau in den Lives vorbei und lass ein bisschen Liebe da. 💜"}</p>
    ${mine?"":`<a class="btn ghost small" href="https://www.tiktok.com/@${encodeURIComponent(w.h)}" target="_blank" rel="noopener">${ic("i-tiktok")} Auf TikTok ansehen</a>`}</div>`;
}
/* ---------- App-Nutzung: was jede Person an einem Tag in der App gemacht hat (nur Agenturleitung) ---------- */
const USE_PAGE = { start:"Start", lernen:"Lernen", "lernen:bootcamp":"Bootcamp", "lernen:akademie":"Akademie", "lernen:quiz":"Quizze", kalender:"Kalender", anim:"Animationen", profil:"Profil", termine:"1:1-Termine", match:"Match-Börse", erfolge:"Erfolge-Wand", team:"Unser Team", geschenke:"Geschenke", memory:"Memory", folgen:"Follower",
  uebersicht:"Start", creator:"Betreuung", bewerten:"Bewerten", fuehrung:"Führung", bootcamp:"Bootcamp-Übersicht", akademie:"Akademie", fragen:"Sag's uns & Umfrage", personen:"Teilnehmer", themenedit:"Themen & Start", bapps:"Bootcamp-Bewerbungen", recruit:"Recruiting", mwand:"Manager-Wand", mteam:"Manager-Rangliste", rw:"Live-Belohnungen", reg:"Registrierungen", lvrank:"App-Rangliste", nutzung:"App-Nutzung", bericht:"Monatsbericht", meldungen:"App-Meldungen", faq:"Fragen-Bot", stufen:"Stufen-Belohnungen", quiz:"Quiz", hook:"Hook des Tages", impuls:"Impuls der Woche" };
const USE_KIND = {
  open:["i-power","App geöffnet"], view:["i-grid","Seite"], play:["i-play","Video gestartet"], day:["i-power","War in der App (ohne Uhrzeit)"],
  "xp:login":["i-star","Tagesbonus abgeholt"], "xp:streak":["i-fire","7-Tage-Bonus abgeholt"], "xp:hook":["i-bulb","Hook des Tages angesehen"], "xp:impuls":["i-bulb","Impuls der Woche gelesen"],
  "xp:iq1":["i-quiz","Impuls-Frage richtig"], "xp:iq2":["i-quiz","Impuls-Frage richtig"], "xp:iq3":["i-quiz","Impuls-Frage richtig"], "xp:camp":["i-cal","Kampagne gelesen"], "xp:extra":["i-learn","Akademie-Inhalt geöffnet"],
  video:["i-play","Lernvideo angeschaut"], tquiz:["i-quiz","Themen-Quiz geschafft"], handout:["i-learn","Handout geöffnet"], submit:["i-check","Aufgabe abgegeben"], rate:["i-check","Abgabe bewertet"],
  quiz:["i-quiz","Quiz gemacht"], snap:["i-cam","Vorher-Nachher-Bild hochgeladen"], survey:["i-chat","Bootcamp-Umfrage ausgefüllt"],
  match:["i-sword","Match-Börse: Inserat erstellt"], matchlike:["i-sword","Match-Börse: „Bin dabei“"], win:["i-trophy","Erfolg geteilt"], wincomment:["i-chat","Erfolg kommentiert"],
  follow:["i-heart","Folgt jetzt"], gift:["i-gift","Geschenk gesendet"], giftopen:["i-gift","Geschenk ausgepackt"], memory:["i-game","Memory: Paar gefunden"], referral:["i-rocket","Streamer geworben"], bootapp:["i-learn","Fürs Bootcamp beworben"],
  booking:["i-clock","1:1-Termin gebucht"], talk:["i-chat","Gespräch eingetragen"], talkok:["i-chat","Gespräch bestätigt"], mtask:["i-list","Wochenaufgabe gestellt"], mtaskdone:["i-check","Wochenaufgabe erledigt"],
  auftrag:["i-check","Aufgabe mit Nachweis erledigt"], chat:["i-chat","Im Lounge-Chat geschrieben"], wall:["i-palette","Traumwand-Kachel gemalt"], cheer:["i-heart","Glückwunsch geschickt"], cheerseen:["i-heart","Glückwunsch vom Manager gelesen"],
  "xp:advent":["i-gift","Adventskalender-Türchen geöffnet"], "xp:auftrag":["i-star","EP für Aufgabe bekommen"],
  guide:["i-check","Leitfaden abgehakt"], note:["i-list","Notiz geschrieben"], cal:["i-cal","Kalender-Eintrag angelegt"], register:["i-user","In der App registriert"]
};
const useDay = () => S.useDay || todayKey();
const dayShift = (k, n) => { const d=new Date(k+"T12:00"); d.setDate(d.getDate()+n); return isoDay(d); };
function useText(r){
  const k=USE_KIND[r.kind] || ["i-spark", r.kind], i=String(r.info||"");
  let t=k[1];
  if (r.kind==="view" && i.startsWith("bot:")) return `Fragen-Bot: ${esc(i.slice(4))}`;
  if (r.kind==="view"){ const [p,sub]=i.split(":"); t = p==="thema" ? `Bootcamp-Thema ${esc(sub)} geöffnet${S.areas.find(a=>String(a.n)===sub)?": "+esc(S.areas.find(a=>String(a.n)===sub).title):""}` : p==="person" ? "Creator-Profil angesehen" : `Seite: ${esc(USE_PAGE[i]||USE_PAGE[p]||i)}`; return t; }
  if (r.kind==="gift"){ const [g,to]=i.split("|"); return `${t}: ${esc((GIFTS.find(x=>x[0]===g)||[0,g])[1])}${to?" an "+esc(to):""}`; }
  if (r.kind==="giftopen") return `${t}: ${esc((GIFTS.find(x=>x[0]===i)||[0,i])[1])}`;
  if (r.kind==="quiz"){ const [q,res]=i.split(": "); const z=QZ().find(x=>x.id===q); return `${t}: ${esc(z?.title||q)}${res?` (${esc(z?.types?.find(y=>y.key===res)?.name||res)})`:""}`; }
  if (r.kind==="snap") return `${i==="nachher"?"Nachher":"Vorher"}-Bild hochgeladen`;
  if (r.kind==="booking") return `${t} für ${esc(i)} Uhr`;
  return i ? `${t}: ${esc(i)}` : t;
}
async function useLoad(){
  const d=useDay(), key=d; if (S.useBusy===key) return; S.useBusy=key;
  try {
    const [ev,dy]=await Promise.all([ sb.rpc("usage_events",{ d1:d, d2:d }), sb.rpc("usage_days",{ d1:dayShift(d,-29), d2:d }) ]);
    S.useData={ key, err:ev.error||dy.error, ev:list(ev.data), days:list(dy.data) };
  } catch(e){ S.useData={ key, err:e, ev:[], days:[] }; }
  S.useBusy=null; if (S.tab==="nutzung") render(true);
}
function usePeople(){
  return S.members.filter(m => !m.preview && !isBlocked(m) && (m.role!=="creator" || !(S.roster||[]).length || (S.roster||[]).some(r=>hnorm(r.handle)===hnorm(m.handle))));
}
function nutzungView(){
  if (S.real?.role!=="lead") return `<div class="panel"><p class="muted">Nur für die Agenturleitung.</p></div>`;
  const d=useDay(), today=todayKey(), D=S.useData;
  const head=`<div class="stack"><span class="eyebrow">Nur Agenturleitung</span><h1>App-<em>Nutzung</em></h1><p class="muted">Was jede Person an diesem Tag in der App gemacht hat. Tippe auf eine Person für alle Einträge mit Uhrzeit.</p></div>
    <div class="panel usebar"><button class="hbtn" data-uday="${dayShift(d,-1)}" aria-label="Tag davor">‹</button><label class="usedate"><b>${esc(fmtDay(new Date(d+"T12:00")))}</b><input type="date" id="u-date" value="${d}" max="${today}" aria-label="Tag wählen"></label><button class="hbtn" data-uday="${dayShift(d,1)}" aria-label="Tag danach" ${d>=today?"disabled":""}>›</button></div>
    <div class="seg">${[[today,"Heute"],[dayShift(today,-1),"Gestern"]].map(([v,l])=>`<button data-uday="${v}" aria-pressed="${d===v}">${l}</button>`).join("")}</div>`;
  if (!D || D.key!==d){ setTimeout(useLoad,0); return head+`<div class="panel"><p class="muted">Lädt …</p></div>`; }
  if (D.err) return head+`<div class="panel stack"><p class="err">${/usage_|function|schema/i.test(D.err.message||"")?"Zuerst update-26-nutzung.sql in Supabase ausführen.":"Fehler: "+esc(D.err.message||D.err)}</p></div>`;
  const by={}; D.ev.forEach(r=>{ (by[r.email] ||= []).push(r); });
  const act={}; D.days.forEach(r=>{ (act[r.email] ||= {})[r.day]=r.n; });
  const days14=Array.from({length:14},(_,i)=>dayShift(d,i-13));
  const ppl=usePeople().map(m=>{
    const ev=(by[m.email]||[]), timed=ev.filter(r=>r.at).sort((a,b)=>new Date(a.at)-new Date(b.at));
    const n=timed.length || (ev.length?1:0), a=act[m.email]||{}, ds=Object.keys(a).sort();
    const last=ds.filter(x=>x<d).pop() || null;
    return { m, ev, timed, n, a, last, d14:days14.filter(x=>a[x]).length, d30:ds.length };
  });
  const f=S.useFilter||"alle", mg=S.useMgr||"";
  const role=x=>x.m.role;
  const shown=ppl.filter(x=> (f==="alle" || (f==="aus" ? !x.n : role(x)===f)) && (!mg || x.m.manager_email===mg))
    .sort((a,b)=> (b.n>0)-(a.n>0) || b.n-a.n || String(b.last||"").localeCompare(String(a.last||"")) || label(a.m).localeCompare(label(b.m)));
  const cnt=r=>ppl.filter(x=>role(x)===r), on=r=>cnt(r).filter(x=>x.n).length;
  const regs=new Set(allCreators().map(c=>hnorm(c.handle))), notReg=(S.roster||[]).filter(r=>!regs.has(hnorm(r.handle))).length;
  const mgrs=S.members.filter(m=>isStaff(m) && allCreators().some(c=>c.manager_email===m.email));
  const row=x=>{
    const m=x.m, mgr=m.role==="creator" && m.manager_email ? member(m.manager_email) : null;
    const span=x.timed.length ? `${fmtTime(new Date(x.timed[0].at))}${x.timed.length>1?"–"+fmtTime(new Date(x.timed[x.timed.length-1].at)):""} Uhr · ${x.n} ${x.n===1?"Eintrag":"Einträge"}` : x.n ? "war in der App" : x.last ? `nichts · zuletzt ${esc(fmtDayS(new Date(x.last+"T12:00")))}` : "seit 30 Tagen nichts";
    const strip=`<span class="ustrip" title="${x.d14} von 14 Tagen aktiv">${days14.map(k=>`<i class="${x.a[k]?"on":""}${k===d?" cur":""}"></i>`).join("")}</span>`;
    const items=x.timed.length ? x.timed : x.ev;
    const rows=[]; items.forEach(r=>{ const txt=useText(r), p=rows[rows.length-1]; if (p && p.txt===txt && r.kind==="view") { p.n++; return; } rows.push({ r, txt, n:1 }); });
    return `<details class="dcat urow ${x.n?"":"off"}"><summary><span class="avabtn hav">${avaInner(m)}</span><span class="dt"><b>${esc(realLabel(m)||m.email)}</b><small>${esc(ROLE_NAME[m.role])}${mgr?" · "+esc(mgr.name):""} · ${span}</small>${strip}</span><span class="dn">${x.n||"–"}</span></summary>
      <div class="drows">${rows.length?rows.map(({r,txt,n})=>`<div class="drow"><b>${r.at?fmtTime(new Date(r.at)):"–"}</b><span>${txt}${n>1?` <small class="muted">(${n}×)</small>`:""}</span>${ic((USE_KIND[r.kind]||["i-spark"])[0])}</div>`).join("")
        :`<p class="muted">An diesem Tag nichts in der App.${x.last?` Zuletzt aktiv: ${esc(fmtDay(new Date(x.last+"T12:00")))}.`:" In den letzten 30 Tagen nicht aktiv."}</p>`}
      <p class="muted usesum">Aktiv an ${x.d14} von 14 Tagen · ${x.d30} von 30 Tagen</p></div></details>`;
  };
  return head+`<div class="score"><div class="panel stat"><b>${on("creator")}<small class="of">/${cnt("creator").length}</small></b><small>Creator aktiv</small></div><div class="panel stat"><b>${on("manager")}<small class="of">/${cnt("manager").length}</small></b><small>Manager aktiv</small></div><div class="panel stat"><b>${on("lead")}<small class="of">/${cnt("lead").length}</small></b><small>Leitung aktiv</small></div></div>
    ${notReg?`<p class="muted" style="margin:0;font-size:13px">Dazu kommen ${notReg} Creator von der Zugangsliste, die sich noch gar nicht registriert haben.</p>`:""}
    <div class="seg" role="group">${[["alle","Alle"],["creator","Creator"],["manager","Manager"],["lead","Leitung"],["aus","Nicht aktiv"]].map(([v,l])=>`<button data-ufilter="${v}" aria-pressed="${f===v}">${l}</button>`).join("")}</div>
    ${mgrs.length?`<label class="f" for="u-mgr">Creator von<select id="u-mgr"><option value="">allen Managern</option>${mgrs.map(m=>`<option value="${esc(m.email)}" ${mg===m.email?"selected":""}>${esc(m.name)}</option>`).join("")}</select></label>`:""}
    <div class="dcats">${shown.map(row).join("")||`<div class="panel"><p class="muted">Niemand in dieser Auswahl.</p></div>`}</div>
    <p class="muted" style="font-size:12px">Erst seit diesem Update erfasst: „App geöffnet“, aufgerufene Seiten und gestartete Videos. Alles andere (Tagesbonus, Videos, Abgaben, Geschenke usw.) gibt es auch rückwirkend. Die Kästchen zeigen die letzten 14 Tage. „Sag's uns“ bleibt anonym und taucht hier nicht auf.</p>`;
}
/* ---------- Leitung: "Heute in der App" auf dem Start (Zofy 9.12.): was heute wer gemacht hat, ohne App-Nutzung zu öffnen.
   Gleiche Daten wie App-Nutzung (RPC usage_events, nur ein Tag), höchstens alle 5 Minuten neu geladen. Nur @Handles. ---------- */
const tdOn = () => !!(S.real?.role==="lead" && S.me?.role==="lead" && !S.viewAs);
function tdAct(){
  if (!tdOn()) return null;
  const t=todayKey(), A=S.tdAct && S.tdAct.key===t ? S.tdAct : null;
  if ((!A || Date.now()-A.at>5*6e4) && !S.tdBusy && sb){ S.tdBusy=true; setTimeout(()=>tdLoad(t),0); }
  return A;
}
async function tdLoad(t){
  try { const ev=await sb.rpc("usage_events",{ d1:t, d2:t }); S.tdAct={ key:t, at:Date.now(), err:ev.error||null, ev:list(ev.data) }; }
  catch(e){ S.tdAct={ key:t, at:Date.now(), err:e, ev:[] }; }
  S.tdBusy=false; if (S.tab==="uebersicht" && !S.creator) render(true);
}
const tdWho = m => m.handle ? "@"+String(m.handle).replace(/^@/,"") : (nickOf(m) || firstName(m));
const TD_SKIP = new Set(["view","day","open","cheerseen"]);
function tdModel(){
  const A=tdAct(); if (!A || A.err) return null;
  const ppl=new Map(usePeople().filter(m=>m.email!==S.real.email).map(m=>[m.email,m]));
  const ev=A.ev.filter(r=>ppl.has(r.email));
  const active=new Set(ev.map(r=>r.email));
  const rows=[]; ev.filter(r=>!TD_SKIP.has(r.kind) && r.at).sort((a,b)=>new Date(b.at)-new Date(a.at)).forEach(r=>{
    const txt=useText(r), p=rows[rows.length-1];
    if (p && p.e===r.email && p.txt===txt){ p.n++; return; }
    rows.push({ e:r.email, m:ppl.get(r.email), at:r.at, txt, n:1, ic:(USE_KIND[r.kind]||["i-spark"])[0] }); });
  return { rows, active:active.size };
}
function todayCard(){
  if (!tdOn()) return "";
  const A=tdAct();
  if (!A) return `<div class="sec"><span>Heute in der App</span></div><div class="panel"><p class="muted" style="margin:0">Wird geladen …</p></div>`;
  if (A.err) return "";
  const M=tdModel(), all=S.tdAll, roleTag=m=>m.role==="creator"?"":` <small class="tdrole">${esc(ROLE_NAME[m.role]||"")}</small>`;
  const head=`<div class="sec"><span>Heute in der App</span><small>${M.active} aktiv</small></div>`;
  const foot=`<button class="lnk" data-tab="nutzung">${ic("i-list")} Ganze App-Nutzung öffnen</button>`;
  if (!M.rows.length) return head+`<div class="panel"><p class="muted" style="margin:0">Heute hat noch niemand etwas in der App gemacht${M.active?` (${M.active} ${M.active===1?"Person hat":"Personen haben"} nur reingeschaut)`:""}.</p></div>`;
  const line=r=>`<div class="tdrow"><b>${fmtTime(new Date(r.at))}</b><span><span class="tdwho">${esc(tdWho(r.m))}</span>${roleTag(r.m)} ${r.txt}${r.n>1?` <small class="muted">(${r.n}×)</small>`:""}</span>${ic(r.ic)}</div>`;
  return head+`<div class="panel tdlist">${(all?M.rows:M.rows.slice(0,8)).map(line).join("")}
    ${M.rows.length>8?`<button class="lnk" data-tdall="1">${all?"Weniger zeigen":`Alle ${M.rows.length} zeigen`}</button>`:""}${foot}</div>`;
}
/* Level-Prognose (Zofy 14.12.): nur Leitung, eigene Ansicht. Wer hat welches Level, wie viele EP fehlen,
   wann wird bei aktuellem Tempo welches Level erreicht. Kein SQL, keine neue Abfrage: rechnet aus den schon geladenen Daten
   und ist deshalb bei jedem Öffnen tagesaktuell. Tempo = App-EP der letzten 14 Tage / 14 + Live-EP des letzten Backstage-Monats / 30. */
const lpOn = () => !!(S.real?.role==="lead" && S.me?.role==="lead" && !S.viewAs && !S.noUpd9);
function lpPace(e){
  const app=xpSince(e, Date.now()-14*DAY)/14, b=bsRows(e)[0];
  const live=b ? ((b.days||0)*10 + Math.max(rankBonus(b.rank_d), rankBonus(b.rank_t)))/30 : 0;
  return app+live;
}
const lpDate = d => d.toLocaleDateString("de-DE", d.getFullYear()===new Date().getFullYear() ? { day:"numeric", month:"numeric" } : { day:"numeric", month:"numeric", year:"2-digit" });
function lpModel(list){
  const now=Date.now();
  return (list||allCreators()).filter(m=>!m.preview && !isBlocked(m)).map(m=>{
    const xp=xpOf(m.email), L=levelOf(xp), pace=lpPace(m.email);
    const steps=LEVELS.filter(([min])=>min>xp).map(([min,name])=>{ const d=pace>0 ? Math.ceil((min-xp)/pace) : null; return { name, min, days:d, at:d!=null && d<=730 ? new Date(now+d*DAY) : null }; });
    return { m, xp, L, pace, miss:L.next ? L.next-xp : 0, next:steps[0]||null, steps };
  }).sort((a,b)=>(a.next?.days??1e9)-(b.next?.days??1e9) || b.xp-a.xp);
}
const lpWhen = s => !s ? "höchste Stufe" : s.at ? (s.days<=1 ? "morgen" : "ca. "+lpDate(s.at)) : s.days==null ? "kein Tempo" : "über 2 Jahre";
/* Leitung (Zofy 14.12.): Stufen-Verteilung oben, darunter alle Creator gegliedert nach Zeit. Platz: unter "Empfehlung der Woche".
   Manager (mgr gesetzt): nur die eigenen Creator, ohne Verteilung. Platz: unter "Aufgaben für deine Creator". Creator sehen das nie. */
function lpCard(mgr){
  if (S.noUpd9) return "";
  if (mgr ? !(S.real?.role==="lead" || (S.me?.role==="manager" && S.me.email===mgr)) : !lpOn()) return "";
  const R=lpModel(mgr ? peopleOf(mgr) : null); if (!R.length) return "";
  const all=S.lpAll, y=new Date().getFullYear(), mo=new Date().getMonth();
  const grp=[["Diese Woche",r=>r.next?.days!=null && r.next.days<=7],["Diesen Monat",r=>r.next?.at && r.next.at<=new Date(y,mo+1,0,23,59)],["Nächsten Monat",r=>r.next?.at && r.next.at<=new Date(y,mo+2,0,23,59)],["Später",r=>r.next?.at],["Gerade kein Tempo",()=>true]];
  const dist=mgr ? "" : `<div class="lpdist">${LEVELS.map(([,name],i)=>{ const n=R.filter(r=>r.L.i===i).length; return `<span class="${n?"":"z"}"><b>${n}</b>${esc(name)}</span>`; }).join("")}</div>`;
  const left=all?R:R.slice(0,8), used=new Set();
  const item=r=>`<button class="lpitem" data-creator="${esc(r.m.email)}"><span class="lpi1"><span class="lpwho">${esc(label(r.m))} <small class="lplv">${esc(r.L.name)}</small></span><span class="lpwhen">${r.next?`${esc(r.next.name)} ${lpWhen(r.next)}`:"höchste Stufe"}</span></span><span class="lvbar"><i style="width:${r.L.pct}%"></i></span><small>${fmtN(r.xp)} EP${r.next?` · noch ${fmtN(r.miss)} bis ${esc(r.next.name)}`:""}${r.steps[1]?.at?` · ${esc(r.steps[1].name)} ${lpWhen(r.steps[1])}`:""}</small></button>`;
  const html=grp.map(([t,f])=>{ const g=left.filter(r=>!used.has(r) && f(r)); g.forEach(r=>used.add(r)); if (!g.length) return "";
    return `<div class="lpg"><b>${t} <small>${g.length}</small></b>${g.map(item).join("")}</div>`; }).join("");
  return `<div class="sec"><span>Level-Prognose</span><small>${mgr?"deine Creator":"wer wann aufsteigt"}</small></div><div class="panel lplist">${dist}${html}
    ${R.length>8?`<button class="lnk" data-lpall="1">${all?"Weniger zeigen":`Alle ${R.length} zeigen`}</button>`:""}
    <p class="lpnote">Stand heute. Tempo aus den letzten 14 Tagen App plus letztem Backstage-Monat. ${mgr?"Nur du und die Leitung sehen das.":"Nur für die Leitung sichtbar."}</p></div>`;
}
/* Monatsbericht für die Agentur (Zofy 6.12.): Zahlen eines Monats als PDF, nur @Handles (keine Klarnamen).
   Zahlen aus RPC month_report (update-47) + Backstage-Liste (S.bs). Das PDF zeichnet bericht.js. */
const ymShift = (ym, n) => { const [y,m]=ym.split("-").map(Number), d=new Date(y, m-1+n, 1); return `${d.getFullYear()}-${pad(d.getMonth()+1)}`; };
const rbMonth = () => S.rbMonth || ymShift(ymNow(), -1);
async function rbLoad(ym){
  if (S.rbBusy===ym) return; S.rbBusy=ym;
  try {
    const [a,b]=await Promise.all([ sb.rpc("month_report",{ m:ym }), sb.rpc("month_report",{ m:ymShift(ym,-1) }) ]);
    S.rbData={ ym, err:a.error||b.error, cur:a.data||{}, prev:b.data||{} };
  } catch(e){ S.rbData={ ym, err:e, cur:{}, prev:{} }; }
  S.rbBusy=null; if (S.tab==="bericht") render(true);
}
function rbModel(ym, D){
  const C=D.cur||{}, P=D.prev||{}, prevYm=ymShift(ym,-1);
  const isCr=e=>{ const m=member(e); return m && m.role==="creator" && !m.preview; };
  const roster=S.roster||[], regs=allCreators().filter(m=>!m.preview && !isBlocked(m));
  const actCr=R=>Object.keys(R.act||{}).filter(isCr);
  const curAct=actCr(C), prevAct=actCr(P);
  const bsM=k=>(S.bs||[]).filter(b=>b.month===k), bc=bsM(ym), bp=bsM(prevYm);
  const sum=(rows,f)=>rows.reduce((a,r)=>a+Number(r[f]||0),0);
  const pbs={}; bp.forEach(r=>pbs[hnorm(r.handle)]=r);
  const at=h=>"@"+hnorm(h);
  const jumps=bc.map(r=>{ const p=pbs[hnorm(r.handle)]; return p && p.diamonds>=1000 ? { h:at(r.handle), pct:Math.round((r.diamonds-p.diamonds)/p.diamonds*100), dd:(r.days||0)-(p.days||0) } : null; }).filter(Boolean);
  const jd=[...jumps].sort((a,b)=>b.pct-a.pct)[0], jdays=[...jumps].sort((a,b)=>b.dd-a.dd)[0];
  /* aktive Creator pro Kalenderwoche (nur Tage dieses Monats) */
  const [y,mo]=ym.split("-").map(Number), last=new Date(y,mo,0).getDate(), weeks=[];
  for (let d=1; d<=last; d++){ const dt=new Date(y,mo-1,d), wk=weekKey(dt), w=weeks[weeks.length-1];
    if (!w || w.k!==wk) weeks.push({ k:wk, from:d, to:d }); else w.to=d; }
  const weekRows=weeks.map(w=>({ l:`KW ${+w.k.split("-W")[1]} (${pad(w.from)}.${w.to>w.from?`–${pad(w.to)}.`:""})`, n:curAct.filter(e=>(C.act[e]||[]).some(d=>d>=w.from && d<=w.to)).length }));
  const pages=(C.pages||[]).filter(p=>!["start","uebersicht",""].includes(p.k)).map(p=>({ l: p.k==="thema"?"Bootcamp-Themen": p.k==="person"?"Creator-Profile": p.k==="bot"?"Fragen-Bot": p.k==="quiz"?"Quiz": USE_PAGE[p.k]||p.k, n:p.n }));
  const pg={}; pages.forEach(p=>pg[p.l]=(pg[p.l]||0)+p.n);
  const lvl=(C.levels||[]), lvBy={}; lvl.forEach(x=>{ const n=LEVELS[x.l-1]?.[1]||("Stufe "+x.l); lvBy[n]=(lvBy[n]||0)+1; });
  /* Manager-Tabelle: Zuordnung aus der Zugangsliste (Fallback: registrierte Creator) */
  const crOf=em=>{ const hs=new Set(roster.filter(r=>r.manager_email===em).map(r=>hnorm(r.handle))); regs.filter(c=>c.manager_email===em).forEach(c=>c.handle&&hs.add(hnorm(c.handle))); return hs; };
  const mgrs=S.members.filter(m=>isStaff(m) && !m.preview && !isBlocked(m)).map(m=>{ const hs=crOf(m.email); if (!hs.size) return null;
    const mine=regs.filter(c=>hs.has(hnorm(c.handle)));
    return { name:pubName(m)||label(m), cr:hs.size, reg:mine.length, act:mine.filter(c=>C.act?.[c.email]).length,
      dia:bc.filter(r=>hs.has(hnorm(r.handle))).reduce((a,r)=>a+Number(r.diamonds||0),0), rev:(C.reviews||{})[m.email]||0, bk:(C.bookings||{})[m.email]||0 };
  }).filter(Boolean).sort((a,b)=>b.dia-a.dia || b.cr-a.cr);
  const crTotal=roster.length || regs.length;
  const M={ ym, label:ymLabel(ym), prevLabel:ymLabel(prevYm), created:new Date().toLocaleDateString("de-DE"),
    hasBs:bc.length>0, hasPrevBs:bp.length>0,
    creators:crTotal, registered:regs.length, newCr:(C.new||{}).creator||0,
    active:curAct.length, activePrev:prevAct.length,
    dia:sum(bc,"diamonds"), diaPrev:sum(bp,"diamonds"), hours:sum(bc,"hours"), hoursPrev:sum(bp,"hours"),
    days:sum(bc,"days"), daysAvg:bc.length?sum(bc,"days")/bc.length:0, days15:bc.filter(r=>(r.days||0)>=15).length, liveCr:bc.length,
    top5:[...bc].sort((a,b)=>b.diamonds-a.diamonds).slice(0,5).map(r=>({ l:at(r.handle), n:Number(r.diamonds||0) })),
    jumpDia:jd&&jd.pct>0?jd:null, jumpDays:jdays&&jdays.dd>0?jdays:null,
    weeks:weekRows, pages:Object.entries(pg).map(([l,n])=>({ l, n })).sort((a,b)=>b.n-a.n).slice(0,5),
    tasks:(C.tasks_ok||0)+(C.mtasks||0), tasksPrev:(P.tasks_ok||0)+(P.mtasks||0),
    plays:C.plays||0, playsPrev:P.plays||0, levels:lvl.length, levelsPrev:(P.levels||[]).length, lvBy,
    subs:C.subs||0, subsPrev:P.subs||0, bootapps:C.bootapps||0,
    mgrs, wins:C.wins||0, winsPrev:P.wins||0, matches:C.matches||0, matchesPrev:P.matches||0, mlikes:C.mlikes||0,
    refs:C.refs||0, refsPrev:P.refs||0, refsOk:C.refs_ok||0, reports:C.reports||0, reportsPrev:P.reports||0, reportsDone:C.reports_done||0,
    notes:String(S.rbNotes||"").trim() };
  /* Highlights automatisch aus den Zahlen */
  const pc=(a,b)=>b?Math.round((a-b)/b*100):null, H=[];
  if (M.hasBs && M.hasPrevBs && M.diaPrev){ const p=pc(M.dia,M.diaPrev); H.push(`Diamanten ${p>=0?"+":"−"}${Math.abs(p)} % zum ${M.prevLabel.split(" ")[0]}${M.top5[0]?`, stärkster Creator: ${M.top5[0].l}`:""}.`); }
  else if (M.hasBs && M.top5[0]) H.push(`${fmtN(M.dia)} Diamanten im Monat, stärkster Creator: ${M.top5[0].l}.`);
  if (M.jumpDia) H.push(`Größter Sprung: ${M.jumpDia.h} mit +${M.jumpDia.pct} % Diamanten zum Vormonat.`);
  if (M.levels) H.push(`${M.levels} Stufen-Aufstiege: ${Object.entries(lvBy).map(([n,k])=>`${k}× ${n}`).join(", ")}.`);
  H.push(`${M.active} von ${M.registered} registrierten Creatorn waren in der App aktiv${M.activePrev?` (Vormonat ${M.activePrev})`:""}.`);
  if (M.tasks) H.push(`${M.tasks} Aufgaben erledigt und bestätigt, ${M.plays} Lernvideos angesehen.`);
  if (M.newCr) H.push(`${M.newCr} ${M.newCr===1?"Creator hat":"Creator haben"} sich neu in der App registriert.`);
  M.highlights=H.slice(0,5);
  return M;
}
function berichtView(){
  if (S.real?.role!=="lead") return `<div class="panel"><p class="muted">Nur für die Agenturleitung.</p></div>`;
  const ym=rbMonth(), D=S.rbData, opts=Array.from({ length:7 },(_,i)=>ymShift(ymNow(),-i));
  const head=`<div class="stack"><span class="eyebrow">Nur Agenturleitung</span><h1>Monats<em>bericht</em></h1><p class="muted">Die wichtigsten Zahlen eines Monats als PDF für die Agentur. Creator erscheinen nur mit @Handle.</p></div>
    <div class="panel stack"><label class="f" for="rb-month">Monat<select id="rb-month">${opts.map(o=>`<option value="${o}" ${o===ym?"selected":""}>${esc(ymLabel(o))}${o===ymNow()?" (bis heute)":""}</option>`).join("")}</select></label>`;
  if (!D || D.ym!==ym){ setTimeout(()=>rbLoad(ym),0); return head+`<p class="muted">Lädt …</p></div>`; }
  if (D.err) return head+`<p class="err">${/month_report|function|schema/i.test(D.err.message||"")?"Zuerst update-47-monatsbericht.sql in Supabase ausführen.":"Fehler: "+esc(D.err.message||D.err)}</p></div>`;
  const M=rbModel(ym, D);
  const st=(v,l)=>`<div class="panel stat" style="min-width:0;overflow:hidden"><b style="font-size:clamp(15px,4.6vw,26px);white-space:nowrap">${v}</b><small>${l}</small></div>`;
  return head+`${M.hasBs?"":`<p class="muted" style="margin:0">Für ${esc(M.label)} ist noch keine Backstage-Liste hochgeladen. Diamanten und LIVE-Stunden fehlen dann im Bericht.</p>`}
      <label class="f" for="rb-notes">Ausblick und eigene Notizen (optional, kommen auf Seite 2)<textarea id="rb-notes" rows="4" maxlength="800" placeholder="z. B. Januar-Bootcamp startet am 4.1., neue Funktionen in der App …">${esc(S.rbNotes||"")}</textarea></label>
      <button class="btn gold" id="rb-pdf">${ic("i-down")} PDF erstellen</button></div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${st(`${M.active}<small class="of">/${M.registered}</small>`,"Creator aktiv in der App")}${st(M.hasBs?fmtN(M.dia):"–","Diamanten")}${st(M.tasks,"Aufgaben erledigt")}${st(M.levels,"Stufen-Aufstiege")}</div>`;
}
async function berichtPdf(){
  const D=S.rbData, ym=rbMonth(); if (!D || D.ym!==ym || D.err) return;
  const btn=$("#rb-pdf"); if (btn) btn.disabled=true;
  try {
    for (const src of ["vendor/jspdf.umd.min.js","bericht.js"]) if (!(src==="bericht.js"?window.LDA_BERICHT:window.jspdf))
      await new Promise((res,rej)=>{ const sc=document.createElement("script"); sc.src=src; sc.onload=res; sc.onerror=rej; document.head.appendChild(sc); });
    await window.LDA_BERICHT.pdf(rbModel(ym, D), `LIVEdream-Monatsbericht-${ym}.pdf`);
    toast("Monatsbericht gespeichert.");
  } catch(e){ console.warn(e); toast("PDF konnte nicht erstellt werden. Bitte noch einmal versuchen."); }
  if (btn) btn.disabled=false;
}
/* Nutzung protokollieren: App geöffnet, Seitenwechsel, Video gestartet (nicht in der Vorschau/Demo) */
const useLog = (k, r) => { if (!sb || window.__DEMO || !S.real || S.viewAs) return; sb.rpc("log_use",{ k, r:r||null }).then(x=>{ if (x?.error) console.warn(x.error); }); };
function usePageKey(){
  if (S.qz) return "quiz";
  if (S.openArea) return "thema:"+S.openArea;
  if (S.creator || S.pend) return "person";
  return S.tab==="lernen" && S.learn ? "lernen:"+S.learn : S.tab;
}
function useTrackView(){
  if (!S.real || S.viewAs) return; const k=usePageKey(); if (!k || k===S._useLast) return;
  S._useLast=k; useLog("view", k);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden){ S._useHid=Date.now(); return; }
  if (S._useHid && Date.now()-S._useHid > 20*6e4 && S.real){ S._useLast=null; useLog("open","zurück"); useTrackView(); }
});
document.addEventListener("play", e => {
  const v=e.target; if (!(v instanceof HTMLVideoElement) || v.muted && v.loop) return;
  const src=v.dataset.video||v.currentSrc||"", k=src.split("?")[0].split("/").pop()||"";
  const t=S.openArea ? `Thema ${S.openArea}` + (S.areas.find(a=>a.n===S.openArea)?": "+S.areas.find(a=>a.n===S.openArea).title:"") : (USE_PAGE[usePageKey()]||S.tab||"") + (k?" · "+decodeURIComponent(k).replace(/\.[a-z0-9]+$/i,"").slice(0,40):"");
  const key=t+"|"+Math.floor(Date.now()/6e5); if (S._usePlay===key) return; S._usePlay=key;
  useLog("play", t);
}, true);
/* Monatsziel */
const goalOf = (email, ym=ymNow()) => S.goals.find(g=>g.creator_email===email && g.month===ym);
function goalCard(email, mine){
  const g=goalOf(email); if (!g) return "";
  const pct=g.target ? Math.min(100, Math.round((g.current||0)/g.target*100)) : 0;
  return `<div class="panel goal ${g.done?"done":""}"><div class="gh"><span class="gic">${ic(g.done?"i-trophy":"i-star")}</span><span><small class="muted">Monatsziel ${esc(ymLabel(g.month))}</small><b>${esc(g.title)}</b></span>${g.done?`<span class="tag gold">Geschafft · 250 EP</span>`:""}</div>
    ${g.target?`<span class="lvbar"><i style="width:${pct}%"></i></span><small class="muted">${fmtN(g.current)} von ${fmtN(g.target)} ${esc(g.unit||"")} · ${pct} %</small>`:""}
    ${mine && !g.done && !readOnly() && !S.me.preview ? `<div class="grow"><input id="gl-cur" type="number" inputmode="numeric" min="0" placeholder="Dein Stand" value="${g.current||""}"><button class="btn small" id="gl-save">Stand speichern</button></div>` : ""}</div>`;
}
function goalAdmin(email){
  if (S.noUpd9) return "";
  const g=goalOf(email), ym=ymNow();
  if (g) return `<div class="panel stack"><h2>Monatsziel</h2>${goalCard(email,false)}
    <div class="actions">${!g.done?`<button class="btn small" data-goaldone="${esc(email)}">Erreicht bestätigen</button>`:`<button class="btn small ghost" data-goalundo="${esc(email)}">Doch nicht erreicht</button>`}
    <button class="btn small ghost" data-goaldel="${esc(email)}">${S.confirmDelete==="goal"+email?"Wirklich löschen?":"Löschen"}</button></div></div>`;
  if (!S.goalOpen) return `<button class="panel kkcard" data-goalnew="${esc(email)}"><span class="ic">${ic("i-star")}</span><span><b>Monatsziel vereinbaren</b><small class="muted">Freiwillig, z. B. eine Diamanten-Challenge für ${esc(ymLabel(ym))}</small></span><span class="go">Anlegen</span></button>`;
  return `<div class="panel stack"><h2>Monatsziel für ${esc(ymLabel(ym))}</h2>
    <label class="f" for="g-title">Ziel<input id="g-title" type="text" placeholder="z. B. 50.000 Diamanten im Dezember"></label>
    <div class="grid2"><label class="f" for="g-target">Zielwert (optional, für den Balken)<input id="g-target" type="number" inputmode="numeric" min="1" placeholder="50000"></label>
    <label class="f" for="g-unit">Einheit<input id="g-unit" type="text" value="Diamanten"></label></div>
    <div class="actions"><button class="btn small" data-goalsave="${esc(email)}">Ziel speichern</button><button class="btn small ghost" id="g-cancel">Abbrechen</button></div></div>`;
}
async function goalSave(email){
  const title=$("#g-title").value.trim(), target=+$("#g-target").value||null, unit=$("#g-unit").value.trim()||null;
  if (!title) return toast("Bitte das Ziel eintragen.");
  const r=await sb.from("goals").upsert({ creator_email:email, month:ymNow(), title, target, unit, set_by:S.real.email, updated_at:new Date().toISOString() },{ onConflict:"creator_email,month" });
  if (r.error) return fail(r.error);
  S.goalOpen=false; await refresh(); render(true); toast("Monatsziel gespeichert.");
}
async function goalSet(email, patch){
  const r=await sb.from("goals").update({ ...patch, updated_at:new Date().toISOString() }).eq("creator_email",email).eq("month",ymNow());
  if (r.error) return fail(r.error); await refresh(); render(true);
}
async function goalDelete(email){
  if (S.confirmDelete!=="goal"+email){ S.confirmDelete="goal"+email; return render(true); }
  S.confirmDelete=null; const r=await sb.from("goals").delete().eq("creator_email",email).eq("month",ymNow()); if (r.error) return fail(r.error);
  await refresh(); render(true); toast("Gelöscht.");
}
async function goalProgress(){
  const v=+$("#gl-cur").value; if (!(v>=0)) return toast("Bitte eine Zahl eintragen.");
  const r=await sb.rpc("goal_progress",{ m:ymNow(), val:v }); if (r.error) return fail(r.error);
  const g=goalOf(S.me.email); if (g) g.current=v; render(true); toast("Stand gespeichert.");
}

/* Freischaltungen (feste Inhalte ab einer Stufe) + Stufen-Belohnungen (Varianten, eine wird zufällig gezogen).
   Downloads mit device "pc"/"handy" (update-59, Zofy 2.12.): der Creator wählt EINMAL, ob er am Handy oder am PC streamt,
   und sieht danach nur die passenden Downloads. Gesperrte Downloads einer Stufe = EINE Karte "Überraschungs-Belohnung"
   (verrät weder Art noch Anzahl). Leitung sieht alles mit Kennzeichnung. */
const DEV_TXT = { pc:"PC-Streamer", handy:"Handy-Streamer" };
const myDevice = () => S.me.preview ? (S.previewDev||null) : (S.members.find(m=>m.email===S.me.email)||S.me).stream_device || null;
/* Handy-Streamer bekommen nie Greenscreen (Zofy 10.12./12.12.): am Handy freigestellte Bilder und Videos, Greenscreen nur am PC.
   Gilt für Stufen-Freischaltungen UND das Bootcamp-Paket (dieselbe einmalige Wahl). */
const devPickHtml = () => `<div class="devpick panel stack"><b>Streamst du am Handy oder am PC?</b>
  <small class="muted">Danach siehst du die Downloads, die zu dir passen. Am PC bekommst du Animationen mit Greenscreen, am Handy freigestellte Bilder. Die Wahl gilt fest und lässt sich nicht ändern.</small>
  <span class="cbtns"><button class="btn small" data-devpick="handy">Handy</button><button class="btn small" data-devpick="pc">PC</button></span></div>`;
const devPreviewSwitch = dev => `<small class="muted dlnote">Vorschau als ${DEV_TXT[dev]} · <button class="btn ghost small" data-devpick="${dev==="pc"?"handy":"pc"}">Als ${dev==="pc"?"Handy":"PC"} ansehen</button></small>`;
function unlocksBlock(email){
  const plainX=S.extras.filter(x=>x.level!=null && !x.variant), plainLv=[...new Set(plainX.map(x=>x.level))];
  const vl=S.noUpd28?[]:[...new Set(S.extras.filter(x=>x.variant && x.level!=null).map(x=>x.level))].map(lv=>({ lv, v:true }));
  const items=[...vl, ...plainLv.map(lv=>({ lv, xs:plainX.filter(x=>x.level===lv) }))].sort((a,b)=>a.lv-b.lv || (a.v?-1:1)); if (!items.length) return "";
  /* Creator-Vorschau der Leitung (Zofy 9.12.): alle Stufen offen, Handy/PC-Wahl nur lokal und jederzeit wechselbar */
  const pv=!!S.me.preview && email===S.me.email;
  const L=pv?LEVELS.length:levelOf(xpOf(email)).n, own=email===S.me.email, lead=S.real?.role==="lead"&&!S.viewAs, dev=own?myDevice():null;
  const locked=it=>`<div class="doc locked"><span class="lockic">${ic("i-lock")}</span><span><b>${lead?esc(it.xs.map(x=>x.title+(x.device?" ("+DEV_TXT[x.device]+")":"")).join(", ")):"Überraschungs-Belohnung"}</b><small class="muted">ab Stufe ${it.lv} · ${esc(LEVELS[it.lv-1]?.[1]||"")}</small></span></div>`;
  const plainOpen=it=>{
    if (lead) return it.xs.map(x=>extraCard(Object.assign({}, x, { note:[x.device?"nur "+DEV_TXT[x.device]:"", x.note||""].filter(Boolean).join(" · ")||null }),null)).join("");
    const needs=it.xs.some(x=>x.device);
    if (needs && !dev) return devPickHtml();
    const xs=it.xs.filter(x=>!x.device || x.device===dev); if (!xs.length) return "";
    return xs.map(x=>extraCard(x,null)).join("") + `<small class="muted dlnote">Bitte nicht an andere weitergeben. Diese Belohnung ist nur für dich.</small>`
      + (pv && needs ? devPreviewSwitch(dev) : "");
  };
  return `<div class="sec"><span>Freischaltungen</span><small>${items.filter(it=>L>=it.lv).length} von ${items.length}</small></div>
  <div class="extras">${items.map(it=> it.v ? variantSlot(email, it.lv, L>=it.lv, own)
    : (L>=it.lv && own) || lead ? plainOpen(it)
    : locked(it)).join("")}</div>`;
}
async function pickDevice(d){
  if (!DEV_TXT[d]) return;
  /* Bootcamp-Belohnungen liegen in einem Fenster: das nach der Wahl neu zeichnen */
  const rwSheet=()=>{ if (document.querySelector("#sheet.show #cert")) sheet(`<div class="stack">${rewardsBlock(S.me.email)}</div>`); };
  if (S.me.preview){ S.previewDev=d; render(true); rwSheet(); return toast(`Vorschau als ${DEV_TXT[d]} (wird nicht gespeichert).`); }
  if (S.devAsk!==d){ S.devAsk=d; return toast(`Sicher ${DEV_TXT[d]}? Tipp nochmal auf „${d==="pc"?"PC":"Handy"}“. Die Wahl gilt fest.`); }
  S.devAsk=null; const r=await sb.rpc("set_stream_device",{ d }); if (r.error) return fail(r.error);
  const m=S.members.find(x=>x.email===S.me.email); if (m) m.stream_device=d; S.me.stream_device=d; render(true); rwSheet(); toast(`Gespeichert: ${DEV_TXT[d]}.`);
}
const lvVariants = lv => S.extras.filter(x=>x.variant && x.level===lv);
const myDraw = (email, lv) => (S.draws||[]).find(d=>d.creator_email===email && d.level===lv);
const drawnExtra = (email, lv) => { const d=myDraw(email,lv); return d ? S.extras.find(x=>x.id===d.extra_id) : null; };
/* Profilrahmen: Varianten mit path "frame:<key>" (Design in frames.js). Der Rahmen der höchsten Stufe erscheint automatisch ums Profilbild. */
const isFrame = p => /^frame:/.test(p||"");
/* Rahmen im Rucksack: gezogene Stufen-Rahmen + Abzeichen-Rahmen (BADGE_FRAME / TYPE_FRAME, sobald das Design in frames.js steht) */
const TEAM_FRAMES = ["team"];   /* Rahmen, die Manager und Agenturleitung automatisch haben (Zofy 14.12.: nur „Team“, keine Schneeballschlacht) */
const isTeamRole = r => r==="manager" || r==="lead";
/* Team-Mitglied: Manager, Leitung oder Creator mit Häkchen "auch Manager" (Zofy 28.12.) */
const isStaff = m => !!m && (m.role!=="creator" || !!m.also_manager);
/* Backstage-Agent-E-Mail, die nicht die Login-Adresse ist (z. B. Sandro): auf das App-Konto umbiegen (members.agent_email, update-70) */
const agentMail = e => { const m=e && S.members.find(x=>x.agent_email && lc(x.agent_email)===e); return m ? m.email : e; };
const MF = new Map();   /* kurzer Zwischenspeicher: lvRing fragt in Listen oft dieselben Personen ab */
function myFrames(email){
  const c=MF.get(email); if (c && Date.now()-c.t<800) return c.v;
  const v=myFramesCalc(email); MF.set(email,{ t:Date.now(), v }); return v;
}
const keptFrom = k => FRAMES[k]?.lv ? `Stufe ${FRAMES[k].lv} · ${LEVELS[FRAMES[k].lv-1]?.[1]||""}` : /^typ-/.test(k)?"Streamer-Typ":/^advent/.test(k)?"Adventskalender":k==="silvester"?"Silvester-Aufgabe":k==="bootcamp-ruine"?"Bootcamp bestanden":"Abzeichen";
const KEEP_SENT=new Set();
function keepFrames(m, ks){
  ks=ks.filter(k=>!KEEP_SENT.has(k)); if (!ks.length) return; ks.forEach(k=>KEEP_SENT.add(k));
  sb.rpc("keep_frames",{ ks }).then(r=>{ if (r.error) return; [S.me,S.real,m].forEach(x=>{ if (x && x.email===m.email && Array.isArray(x.frames_kept)) x.frames_kept=[...new Set([...x.frames_kept,...ks])]; }); }, ()=>{});
}
function myFramesCalc(email){
  const out=[];
  (S.draws||[]).filter(d=>d.creator_email===email).sort((a,b)=>a.level-b.level).forEach(d=>{ const x=S.extras.find(e=>e.id===d.extra_id);
    if (x && isFrame(x.path) && FRAMES[x.path.slice(6)]) out.push({ k:x.path.slice(6), lv:d.level, from:`Stufe ${d.level} · ${LEVELS[d.level-1]?.[1]||""}` }); });
  allBadges(email).filter(b=>b.on && b.fr && FRAMES[b.fr]).forEach(b=>{ if (!out.some(o=>o.k===b.fr)) out.push({ k:b.fr, from:"Abzeichen "+b.t }); });
  (window.adventFrames?.(email)||[]).forEach(a=>{ if (FRAMES[a.k] && !out.some(o=>o.k===a.k)) out.push(a); });
  (window.silvesterFrames?.(email)||[]).forEach(a=>{ if (!out.some(o=>o.k===a.k)) out.push(a); });
  /* Manager und Leitung bekommen den Team-Rahmen automatisch über die Rolle (Zofy 14.12.) */
  { const m=member(email)||(S.me?.email===email?S.me:null);
    if (isTeamRole(m?.role) || m?.also_manager) TEAM_FRAMES.forEach(k=>{ if (FRAMES[k] && !out.some(o=>o.k===k)) out.push({ k, from:"Nur fürs Team" }); }); }
  /* Alle Rahmen bleiben für immer (Zofy 8.12.), nur „Neu dabei“ nicht: jeder einmal verdiente Rahmen wird in members.frames_kept gemerkt (update-57) */
  { const m=member(email)||(S.me?.email===email?S.me:null), kept=Array.isArray(m?.frames_kept)?m.frames_kept:null;
    if (kept){ kept.forEach(k=>{ if (k!==START_FRAME && FRAMES[k] && FRAMES[k].wear!==false && !out.some(o=>o.k===k)) out.push({ k, lv:FRAMES[k].lv, from:keptFrom(k) }); });
      if (email===S.me?.email && S.me.role==="creator" && !S.me.preview && !S.viewAs && !window.__DEMO){ const nw=out.map(o=>o.k).filter(k=>k!==START_FRAME && !kept.includes(k)); if (nw.length) keepFrames(m, nw); } } }
  { const m=member(email)||(S.me?.email===email?S.me:null); if (FRAMES[START_FRAME] && startOn(m)) out.push({ k:START_FRAME, from:`Startliste · noch ${Math.max(1,Math.ceil((+new Date(m.start_done)+START_DAYS*DAY-Date.now())/DAY))} Tage` }); }
  /* Creator-Vorschau der Leitung: alle Rookie-Rahmen zum Ausprobieren im Rucksack, Wahl gilt nur lokal */
  /* Leitung: in der Creator-Vorschau ALLE Rahmen, die es gibt (Zofy 2.12.) */
  if (email==="__preview") Object.entries(FRAMES).forEach(([k,F])=>{ if (F.wear!==false && !F.team && !(F.lv && !F.file) && !out.some(o=>o.k===k)) out.push({ k, lv:F.lv, from:"Vorschau · "+(F.lv?"Stufe "+F.lv:/^typ-/.test(k)?"Streamer-Typ":/^advent/.test(k)?"Adventskalender":k==="silvester"?"Silvester-Aufgabe":k==="bootcamp-ruine"?"Bootcamp bestanden":k===START_FRAME?"Startliste":"Abzeichen") }); });
  return out;
}
function frameOf(email){
  if (!window.FRAMES || !email) return null;
  const p=member(email) || (S.me?.email===email ? S.me : null), ch=p?.frame;
  if (ch==="none") return null;
  if (ch && FRAMES[ch] && FRAMES[ch].wear!==false && (ch!==START_FRAME || startOn(p) || p?.preview || email==="__preview")) return ch;
  const own=myFrames(email), lv=own.filter(f=>f.lv).sort((a,b)=>a.lv-b.lv); return lv.length ? lv[lv.length-1].k : own.length ? own[0].k : null;
}
/* Rucksack-Vorschau (Zofy 15.12.): der GANZE Rahmen passt in ein Quadrat so breit wie die Kachel, nichts ragt über den Rand.
   Datei-Rahmen über frameFit (Bild komplett eingepasst), gezeichnete Rahmen bewegt wie bisher; das Foto sitzt genau im Loch. */
function bagPrev(k, p=S.me){
  const F=k && FRAMES[k];
  const f=!F ? { svg:"", cx:50, cy:50, d:56 } : F.file ? window.frameFit(k) : { svg:frameSvg(k,80), cx:50, cy:50, d:F.team?52:56 };
  return `<span class="bagfr${F?.team?" team":""}" style="--cx:${f.cx}%;--cy:${f.cy}%;--d:${f.d}%;--dn:${f.d}"><span class="lava">${avaInner(p)}</span>${f.svg}</span>`;
}
function bagBlock(email){
  if (!window.FRAMES || !["creator","manager","lead"].includes(S.me.role) || email!==S.me.email) return "";
  const fs=myFrames(email), cur=frameOf(email);
  if (!fs.length) return `<div class="sec"><span>🎒 Rucksack</span><small>Profilrahmen</small></div><div class="panel bag"><p class="muted" style="margin:0">Noch leer. Ab Stufe 2 (Rookie) bekommst du deinen ersten Profilrahmen, er landet dann hier.</p></div>`;
  const it=(k,t,s)=>`<button class="bagit${(k||"none")===(cur||"none")?" on":""}" data-frpick="${k||"none"}" aria-pressed="${(k||"none")===(cur||"none")}">${bagPrev(k)}<b>${esc(t)}</b><small>${(k||"none")===(cur||"none")?"Trägst du gerade":esc(s)}</small></button>`;
  return `<div class="sec"><span>🎒 Rucksack</span><small>${fs.length} ${fs.length===1?"Rahmen":"Rahmen"} · tippen zum Tragen</small></div>
  <div class="bag">${fs.map(f=>it(f.k, FRAMES[f.k].name, f.from)).join("")}${it(null,"Ohne Rahmen","nur Profilbild")}</div>
  ${cur && FRAMES[cur]?.tt ? `<div class="frbtns bagtt"><button class="chip" data-frdl="${esc(cur)}" data-frmode="pic">${ic("i-cam")} TikTok-Profilbild mit Rahmen</button><button class="chip" data-frdl="${esc(cur)}" data-frmode="frame">Nur TikTok-Rahmen (PNG)</button></div>` : ""}`;
}
async function pickFrame(k){
  if (S.me.preview){ S.previewFrame=S.me.frame=k; MF.clear(); render(true); return toast(k==="none"?"Vorschau ohne Rahmen.":`Vorschau mit „${FRAMES[k]?.name||""}“ (wird nicht gespeichert).`); }
  if (S.viewAs || readOnly()) return toast("In der Vorschau wird nichts gespeichert.");
  const r=await sb.rpc("set_frame",{ k }); if (r.error) return fail(r.error); MF.clear();
  [S.me, S.real, member(S.me.email)].forEach(x=>{ if (x && x.email===S.me.email) x.frame=k; });
  render(true); if (isTeamRole(S.me.role) && document.querySelector("#sheet.show .setlist")) openRP("set");
  toast(k==="none"?"Du trägst jetzt keinen Rahmen.":`Du trägst jetzt „${FRAMES[k]?.name||""}“.`);
}
function frameCard(x, note){
  const k=x.path.slice(6), me=S.me||{};
  /* Datei-Rahmen (Kling) gibt es nur in der App; der TikTok-Rahmen ist ein eigener, für alle gleich. Download nur, wenn eine runde Datei da ist */
  const dlOk=!FRAMES[k]?.file || !!frameRoundSrc(k), tt=!!FRAMES[k]?.file;
  return `<div class="doc frcard"><span class="frprev"><span class="lava">${avaInner(me)}</span>${frameSvg(k,80)}</span><span class="frtx"><b>${esc(x.title)}</b><small class="muted">${note?note+" · ":""}Profilrahmen · in der App automatisch um dein Profilbild</small>
    ${dlOk?`<span class="frbtns"><button class="chip" data-frdl="${esc(k)}" data-frmode="pic">${ic("i-cam")} ${tt?"TikTok-Profilbild mit Rahmen":"Profilbild mit Rahmen"}</button><button class="chip" data-frdl="${esc(k)}" data-frmode="frame">${tt?"Nur TikTok-Rahmen (PNG)":"Nur Rahmen (PNG)"}</button></span>`:""}</span></div>`;
}
/* PNG erzeugen: "frame" = Rahmen mit transparenter Mitte, "pic" = eigenes Foto im Rahmen (rund, passt für TikTok) */
function frameDownload(k, mode){
  if (mode==="pic"){ const i=document.createElement("input"); i.type="file"; i.accept="image/*"; i.onchange=()=>{ const f=i.files[0]; if (f) picEditor(k, f).catch(fail); }; i.click(); return; }
  frameRender(k, null).catch(fail);
}
const loadImg=src=>new Promise((ok,no)=>{ const im=new Image(); im.onload=()=>ok(im); im.onerror=()=>no(new Error("Bild konnte nicht gelesen werden.")); im.src=src; });
async function frameImgOf(k){
  if (FRAMES[k]?.file) return loadImg(frameRoundSrc(k));
  const su=URL.createObjectURL(new Blob([frameSvg(k,1080,true,true)],{ type:"image/svg+xml" }));
  try{ return await loadImg(su); } finally { URL.revokeObjectURL(su); }
}
/* Foto rund in die Mitte: z = Zoom (1 = füllt den Kreis), ox/oy = Verschiebung als Anteil der Bildbreite */
function picClamp(P){ const s=Math.min(P.im.naturalWidth,P.im.naturalHeight), w=P.im.naturalWidth/s*.8*P.z, h=P.im.naturalHeight/s*.8*P.z;
  P.ox=Math.max(-(w-.8)/2, Math.min((w-.8)/2, P.ox)); P.oy=Math.max(-(h-.8)/2, Math.min((h-.8)/2, P.oy)); }
function picDraw(g, N, P){
  const s=Math.min(P.im.naturalWidth,P.im.naturalHeight), sc=N*.8/s*P.z, w=P.im.naturalWidth*sc, h=P.im.naturalHeight*sc;
  g.fillStyle="#12060f"; g.beginPath(); g.arc(N/2,N/2,N/2,0,2*Math.PI); g.fill();
  g.save(); g.beginPath(); g.arc(N/2,N/2,N*.4,0,2*Math.PI); g.clip(); g.drawImage(P.im, N/2-w/2+P.ox*N, N/2-h/2+P.oy*N, w, h); g.restore();
}
/* Ausrichten vor dem Speichern: Finger/Maus ziehen = verschieben, zwei Finger oder Regler = zoomen */
async function picEditor(k, file){
  const u=URL.createObjectURL(file); let im; try{ im=await loadImg(u); } finally { URL.revokeObjectURL(u); }
  const fr=await frameImgOf(k), P={ im, z:1, ox:0, oy:0 }, N=720;
  sheet(`<div class="stack picedit"><h2>Bild ausrichten</h2><p class="muted" style="margin:0">Mit dem Finger verschieben, mit zwei Fingern oder dem Regler zoomen.</p>
    <canvas id="pe-c" width="${N}" height="${N}"></canvas>
    <label class="pez"><span>−</span><input type="range" id="pe-z" min="1" max="4" step="0.01" value="1" aria-label="Zoom"><span>+</span></label>
    <div class="actions" style="justify-content:center"><button class="btn gold" id="pe-ok">Speichern</button><button class="btn ghost" id="pe-x">Abbrechen</button></div></div>`, true);
  $("#pe-x").addEventListener("click", ()=>closeSheet());
  const c=$("#pe-c"), g=c.getContext("2d"), zr=$("#pe-z");
  const draw=()=>{ picClamp(P); g.clearRect(0,0,N,N); picDraw(g,N,P); g.drawImage(fr,0,0,N,N); };
  draw();
  const pts=new Map(); let last=null;
  const pinch=()=>{ const [a,b]=[...pts.values()]; return { d:Math.hypot(a.x-b.x,a.y-b.y) }; };
  c.addEventListener("pointerdown", e=>{ c.setPointerCapture(e.pointerId); pts.set(e.pointerId,{ x:e.clientX, y:e.clientY }); last=pts.size===2?{ ...pinch(), z:P.z }:null; });
  c.addEventListener("pointermove", e=>{ const p=pts.get(e.pointerId); if (!p) return; const W=c.getBoundingClientRect().width||1;
    if (pts.size===1){ P.ox+=(e.clientX-p.x)/W; P.oy+=(e.clientY-p.y)/W; }
    pts.set(e.pointerId,{ x:e.clientX, y:e.clientY });
    if (pts.size===2 && last){ P.z=Math.max(1,Math.min(4,last.z*pinch().d/last.d)); zr.value=P.z; }
    draw(); });
  const up=e=>{ pts.delete(e.pointerId); last=null; };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  c.addEventListener("wheel", e=>{ e.preventDefault(); P.z=Math.max(1,Math.min(4,P.z*(e.deltaY<0?1.06:1/1.06))); zr.value=P.z; draw(); }, { passive:false });
  zr.addEventListener("input", ()=>{ P.z=+zr.value; draw(); });
  $("#pe-ok").addEventListener("click", ()=>{ closeSheet(); frameRender(k, P).catch(fail); });
}
async function frameRender(k, pic){
  const N=1080, c=document.createElement("canvas"); c.width=c.height=N; const g=c.getContext("2d");
  if (pic) picDraw(g, N, pic);
  g.drawImage(await frameImgOf(k),0,0,N,N);
  const file=!!pic;
  const blob=await new Promise(r=>c.toBlob(r,"image/png")), name=FRAMES[k]?.file?`LIVEdream-Agency-TikTok-Rahmen${file?"-Profilbild":""}.png`:`LIVEdream-Rahmen-${FRAMES[k].name}${file?"-Profilbild":""}.png`;
  const f=new File([blob], name, { type:"image/png" });
  if (navigator.canShare?.({ files:[f] }) && /iP(hone|ad|od)/i.test(navigator.userAgent)){ try{ await navigator.share({ files:[f] }); return; }catch(e){ if (e?.name==="AbortError") return; } }
  const u=URL.createObjectURL(blob); dl(u, name); setTimeout(()=>URL.revokeObjectURL(u), 4000);
  toast(file?"Profilbild mit Rahmen gespeichert.":"Rahmen gespeichert.");
}
/* Stufen mit Varianten, die die Person erreicht, aber noch nicht gezogen hat */
function drawsOpen(email){
  if (S.noUpd28 || S.noUpd9) return [];
  const L=levelOf(xpOf(email)).n, out=[];
  for (let lv=2; lv<=L; lv++) if (lvVariants(lv).length && !myDraw(email,lv)) out.push(lv);
  return out;
}
function variantCard(x, note){
  if (isFrame(x.path)) return frameCard(x, note);
  const img=/\.(png|jpe?g|webp|gif)$/i.test(x.path||"");
  return `<a class="doc" data-handout="${esc(x.path)}" target="_blank" rel="noopener"><span class="paper ${isVid(x.path)?"vid":img?"vid pimg":""}">${isVid(x.path)?`<img class="vth" data-vposter="${esc(x.path)}" alt="">`:img?`<img class="vth" data-cimg="${esc(x.path)}" alt="">`:""}</span><span><b>${esc(x.title)}</b><small class="muted">${note?note+" · ":""}${fileKind(x.path)}${x.note?" · "+esc(x.note):""} · herunterladen</small></span></a>`;
}
function variantSlot(email, lv, reached, own){
  const n=lvVariants(lv).length, name=esc(LEVELS[lv-1]?.[1]||""), x=drawnExtra(email, lv);
  if (!reached) return `<div class="doc locked"><span class="lockic">${ic("i-lock")}</span><span><b>Überraschungs-Belohnung</b><small class="muted">ab Stufe ${lv} · ${name} · eine von ${n} Varianten</small></span></div>`;
  if (x) return own ? variantCard(x, `Deine Variante von Stufe ${lv}`) : `<div class="doc"><span class="lockic">🎁</span><span><b>${esc(x.title)}</b><small class="muted">Stufe ${lv} · ${name} · gezogen</small></span></div>`;
  if (!own) return `<div class="doc"><span class="lockic">🎲</span><span><b>Belohnung noch nicht gezogen</b><small class="muted">Stufe ${lv} · ${name} · eine von ${n} Varianten</small></span></div>`;
  /* Rahmen-Stufen: das Thema kommt aus dem Streamer-Typ-Quiz. Ohne Quiz erst darauf hinweisen, sonst wird zufällig gezogen */
  const frLv=lvVariants(lv).some(v=>isFrame(v.path)), noQz=frLv && !qzRes(email,"streamer");
  return `<button class="doc drawdoc" data-lvdraw="${lv}" style="${lvVars(lv-1)}"><span class="drawic">🎁</span><span><b>Belohnung ziehen</b><small>Stufe ${lv} · ${name}: ${frLv?"dein Rahmen passend zu deinem Streamer-Typ wartet auf dich":`eine von ${n} Varianten wartet auf dich`}</small></span></button>${noQz?`<p class="muted drawqz">Tipp: Mach vorher das <button class="linkbtn" data-qz="streamer">Streamer-Typ-Quiz</button>. Dann bekommst du den Rahmen, der zu dir passt: Feuer, Eis, Schatten oder Natur. Ohne Quiz wird einer zufällig gezogen.</p>`:""}`;
}
async function drawReward(lv){
  if (S.viewAs || S.me.preview || readOnly()) return toast("In der Vorschau wird nichts gezogen.");
  if (S.me.role!=="creator") return;
  if (levelOf(xpOf(S.me.email)).n<lv) return toast("Diese Stufe hast du noch nicht erreicht.");
  const vs=lvVariants(lv); if (!vs.length) return;
  const name=esc(LEVELS[lv-1]?.[1]||"");
  sheet(`<div class="drawsheet" style="${lvVars(lv-1)}"><span class="eyebrow">Stufe ${lv} erreicht 🎉</span><h2>Du bist jetzt <em>${name}</em>!</h2>
    <div class="drawbox"><span class="drawgift">🎁</span><b id="draw-roll">…</b></div><p class="muted" id="draw-hint">${vs.some(v=>isFrame(v.path)) && qzRes(S.me.email,"streamer") ? "Dein Rahmen wird passend zu deinem Streamer-Typ gezogen …" : `Eine von ${vs.length} Varianten wird für dich gezogen …`}</p><div id="draw-out"></div></div>`, true);
  const roll=$("#draw-roll"); let i=0, stop=false;
  const spin=()=>{ if (stop||!roll) return; roll.textContent=vs[i++ % vs.length].title; setTimeout(spin, 70+i*6); };
  spin();
  const [r]=await Promise.all([ sb.rpc("draw_level_reward",{ lv }), new Promise(ok=>setTimeout(ok,1900)) ]);
  stop=true;
  if (r.error || !r.data){ closeSheet(); return r.error ? fail(r.error) : toast("Für diese Stufe gibt es gerade keine Belohnung."); }
  await refresh();
  const x=S.extras.find(e=>e.id===r.data);
  if (roll) roll.textContent=x?.title||"";
  $(".drawbox")?.classList.add("done"); $("#draw-hint").textContent="Die gehört jetzt dir. Du findest sie jederzeit in deinem Profil unter Freischaltungen.";
  if (x) $("#draw-out").innerHTML=`<div class="extras">${variantCard(x,"")}</div>`;
  if (x && isFrame(x.path)){ const k=x.path.slice(6), fk="ldb-frseen-"+S.me.email, fs=storeGet(fk)||[]; if (!fs.includes(k)) storeSet(fk,[...fs, k]); // schon in der Ziehung gezeigt, kein zweites Fenster
    /* Neuer Rahmen wird sofort getragen (Zofy 2.12.), auch wenn vorher ein anderer gewählt war */
    if (FRAMES[k]){ const s=await sb.rpc("set_frame",{ k }); if (!s.error){ MF.clear(); [S.me, S.real, member(S.me.email)].forEach(m=>{ if (m && m.email===S.me.email) m.frame=k; }); }
      $("#draw-hint").textContent="Dein neuer Profilrahmen! Du trägst ihn ab jetzt automatisch, alle sehen ihn um dein Profilbild. Im Profil unter 🎒 Rucksack kannst du jederzeit wechseln."; } }
  confetti(); hydrate().catch(console.error); render(true);
}

/* Leitung: Varianten pro Stufe hochladen und verwalten */
function stufenView(){
  const head=`<div class="stack"><span class="eyebrow">Agenturleitung</span><h1>Stufen-<em>Belohnungen</em></h1>
    <p class="muted">Lade für jede Stufe 3 bis 4 Varianten hoch (z. B. Profilrahmen, Overlay, Animation). Wer die Stufe erreicht, zieht eine davon zufällig und kann sie herunterladen. Die gezogene Variante bleibt fest bei der Person.</p></div>`;
  if (S.noUpd28) return head+`<div class="panel"><p class="err" style="margin:0">Zuerst update-28-stufen-varianten.sql in Supabase ausführen.</p></div>`;
  const cr=allCreators(), lvOf=Object.fromEntries(cr.map(c=>[c.email, levelOf(xpOf(c.email)).n]));
  return head + LEVELS.slice(1).map(([min,nm],k)=>{ const lv=k+2, vs=lvVariants(lv), reached=cr.filter(c=>lvOf[c.email]>=lv).length, drawn=S.draws.filter(d=>d.level===lv);
    return `<div class="panel stack svlv" style="${lvVars(lv-1)}"><div class="svh">${lvHex(lv-1,40)}<div><b>Stufe ${lv} · ${esc(nm)}</b><small class="muted">ab ${fmtN(min)} EP · geplant: ${esc(LV_STYLE[lv-1].rw)}</small></div><span class="tag ${vs.length>=3?"gold":""}">${vs.length} ${vs.length===1?"Variante":"Varianten"}</span></div>
      <small class="muted">${reached} ${reached===1?"Creator hat":"Creator haben"} die Stufe erreicht · ${drawn.length} gezogen</small>
      ${vs.length?`<div class="list">${vs.map(x=>{ const c=drawn.filter(d=>d.extra_id===x.id).length;
        return `<div class="row"><div class="head">${variantCard(x,"")}</div><div class="actions"><span class="tag">${c}× gezogen</span>${isVid(x.path)?vCoverBtn(x.path):""}<button class="chip" data-delextra="${esc(x.id)}">${S.confirmDelete===x.id?(c?"Löschen? "+c+" ziehen neu":"Wirklich löschen?"):"Löschen"}</button></div></div>`; }).join("")}</div>`:""}
      <div class="grid2"><label class="f" for="va-title-${lv}">Name der Variante<input id="va-title-${lv}" type="text" placeholder="z. B. Profilrahmen Gold"></label>
      <label class="f" for="va-file-${lv}">Datei (Bild, Video, PDF oder ZIP, max. 50 MB)<input id="va-file-${lv}" type="file"></label></div>
      <button class="btn small" data-varadd="${lv}">Variante hinzufügen</button></div>`; }).join("")
    + `<p class="muted">Wird eine Variante gelöscht, dürfen alle, die sie gezogen hatten, neu ziehen. Neue Varianten ändern bereits gezogene Belohnungen nicht.</p>`;
}
async function addVariant(lv){
  const tEl=$(`#va-title-${lv}`), fEl=$(`#va-file-${lv}`), btn=$(`[data-varadd="${lv}"]`);
  const title=tEl?.value.trim(), f=fEl?.files[0];
  if (!title || !f) return toast("Bitte Name und Datei auswählen.");
  if (f.size>MAX_FILE) return toast("Die Datei ist größer als 50 MB.");
  const vid=/^video\//.test(f.type)||isVid(f.name), ext=(f.name.match(/\.([a-z0-9]{2,5})$/i)?.[1]||"bin").toLowerCase();
  try{
    btn.disabled=true; btn.textContent="Wird hochgeladen …";
    const path=`stufe-${lv}-${Date.now()}.${ext}`; let r=await sb.storage.from("unterlagen").upload(path,f,{contentType:f.type||"application/octet-stream"}); if (r.error) throw r.error;
    if (vid){ btn.textContent="Vorschaubild …"; const ou=URL.createObjectURL(f); await savePoster(path, ou).catch(()=>{}); URL.revokeObjectURL(ou); }
    r=await sb.from("extras").insert({ title, note:null, path, sort:S.extras.length, level:lv, variant:true, audience:"all", category:"Freischaltungen" }); if (r.error) throw r.error;
    await refresh(); render(true); toast("Variante hinzugefügt.");
  } catch(e){ fail(e); render(true); }
}
function liveStand(email){
  const b=bsRows(email)[0]; if (!b) return "";
  return `<div class="sec"><span>Live · letzte 30 Tage</span><small>Stand ${esc(ymLabel(b.month))}</small></div>
  <div class="stats"><div><b>${fmtN(b.days)}</b><small>Live-Tage</small></div><div><b>${fmtN(Math.round(b.hours))}</b><small>Stunden</small></div><div><b>${b.rank_t&&b.rank_t<=10?"#"+b.rank_t:"–"}</b><small>Fleiß-Platz</small></div></div>`;
}

/* Backstage-Liste hochladen (nur Leitung) */
async function readXlsx(file){
  const buf=new Uint8Array(await file.arrayBuffer()), dv=new DataView(buf.buffer), td=new TextDecoder();
  let e=buf.length-22; while (e>=0 && dv.getUint32(e,true)!==0x06054b50) e--;
  if (e<0) throw new Error("Das ist keine Excel-Datei (.xlsx).");
  const n=dv.getUint16(e+10,true), files={}; let p=dv.getUint32(e+16,true);
  for (let i=0;i<n;i++){ const fl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true);
    files[td.decode(buf.subarray(p+46,p+46+fl))]={ m:dv.getUint16(p+10,true), csz:dv.getUint32(p+20,true), off:dv.getUint32(p+42,true) }; p+=46+fl+xl+cl; }
  const get=async name=>{ const f=files[name]; if (!f) return null; const o=f.off+30+dv.getUint16(f.off+26,true)+dv.getUint16(f.off+28,true), d=buf.subarray(o,o+f.csz);
    if (f.m===0) return td.decode(d); return await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text(); };
  const P=x=>new DOMParser().parseFromString(x,"application/xml"), ss=[];
  const sx=await get("xl/sharedStrings.xml"); if (sx) for (const si of P(sx).getElementsByTagName("si")) ss.push([...si.getElementsByTagName("t")].map(t=>t.textContent).join(""));
  const sheets=Object.keys(files).filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort((a,b)=>parseInt(a.match(/\d+/))-parseInt(b.match(/\d+/)));
  if (!sheets.length) throw new Error("In der Datei ist keine Tabelle. Bitte den Export als .xlsx speichern.");
  const all=[];
  for (const sheetName of sheets){ const doc=P(await get(sheetName)||""), rows=[];
  for (const r of doc.getElementsByTagName("row")){ const row=[];
    for (const c of r.getElementsByTagName("c")){ const ref=c.getAttribute("r")||"", col=[...ref.replace(/\d+/g,"")].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1, t=c.getAttribute("t");
      const v=c.getElementsByTagName("v")[0]?.textContent ?? "", val = t==="s" ? ss[+v] : t==="inlineStr" ? [...c.getElementsByTagName("t")].map(x=>x.textContent).join("") : v;
      row[col<0?row.length:col]=val; }
    rows.push(row); }
  all.push(rows); }
  return all;
}
const BS_HANDLE=/Anmeldename|Benutzername|User ?name|Creator.?(Name|Handle|ID)|TikTok.?(Name|Handle)/i;
function parseBackstage(sheets){
  let rows=null, hi=-1;
  for (const sh of sheets){ const i=sh.findIndex(r=>r && r.some(x=>BS_HANDLE.test(String(x||"")))); if (i>=0){ rows=sh; hi=i; break; } }
  if (hi<0) throw new Error("Die Spalte mit den TikTok-Namen („Anmeldename“) wurde nicht gefunden. Ist das der Export „Creator*innen verwalten“?");
  const H=rows[hi].map(x=>String(x||"").replace(/\s+/g," ").trim()), col=rx=>H.findIndex(x=>rx.test(x));
  const cA=col(/Anmeldename/i), cH=cA>=0?cA:col(BS_HANDLE);
  const cD=[/^Diamanten in den letzten 30/i,/Diamanten.*30/i,/Diamonds.*30/i,/^Diamanten/i,/^Diamonds/i].map(col).find(i=>i>=0)??-1;
  const cT=[/G.ltige LIVE-Gehen-Tage/i,/G.ltige.*Tage/i,/Valid.*days/i,/LIVE.*Tage/i].map(col).find(i=>i>=0)??-1;
  const cAg=col(/^(Agent|Agent\*in|Manager)$/i);
  const cL=[/LIVE-Dauer/i,/LIVE.?Dauer|Live.?Zeit/i,/LIVE duration/i].map(col).find(i=>i>=0)??-1;
  const miss=[cD<0&&"Diamanten",cT<0&&"gültige Live-Tage"].filter(Boolean);
  if (miss.length) throw new Error(`Im Export fehlt die Spalte für ${miss.join(" und ")}. Gefundene Spalten: ${H.filter(Boolean).slice(0,14).join(", ")}`);
  const num=v=>{ if (typeof v==="number") return v; let t=String(v??"").replace(/[\s\u00a0']/g,"");
    if (/,/.test(t) && /\./.test(t)) t = t.lastIndexOf(",")>t.lastIndexOf(".") ? t.replace(/\./g,"").replace(",",".") : t.replace(/,/g,"");
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t=t.replace(/\./g,"");
    else t=t.replace(",",".");
    const x=parseFloat(t); return isFinite(x)?x:0; };
  const dur=v=>{ const t=String(v??"").trim();
    let m=t.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/); if (m) return +m[1]+(+m[2])/60+(+(m[3]||0))/3600;
    if (/\d\s*(h|std|min|m\b|s\b)/i.test(t)){ const g=rx=>{ const x=t.match(rx); return x?num(x[1]):0; };
      return g(/([\d.,]+)\s*(h|std)/i)+g(/([\d.,]+)\s*(min|m)(?![a-z])/i)/60+g(/([\d.,]+)\s*(s|sek)(?![a-z])/i)/3600; }
    return num(v); };
  const out=rows.slice(hi+1).filter(r=>r && r[cH] && String(r[cH]).trim()).map(r=>({ handle:hnorm(String(r[cH]).trim()), diamonds:Math.round(num(r[cD])), days:Math.round(num(r[cT])), hours:cL>=0?Math.round(dur(r[cL])*100)/100:0, agent:cAg>=0?agentMail(String(r[cAg]||"").trim().toLowerCase()):"" }));
  if (!out.length) throw new Error("Die Datei enthält keine Creator-Zeilen.");
  const cP=col(/Datenzeitraum|Zeitraum/i), per=cP>=0 ? String(rows.slice(hi+1).find(r=>r&&r[cP])?.[cP]||"").match(/(\d{4})-(\d{2})-\d{2}\D+(\d{4})-(\d{2})-\d{2}/) : null;
  if (per) out.period={ from:per[0].slice(0,10), to:per[0].slice(-10), month: per[1]+"-"+per[2] };
  const by=(k,k2)=>out.filter(x=>x[k]>0).sort((a,b)=>b[k]-a[k] || (k2?b[k2]-a[k2]:0));
  by("diamonds").forEach((x,i)=>x.rank_d=i+1); by("days","hours").forEach((x,i)=>x.rank_t=i+1);
  return out;
}
function backstagePanel(){
  if (S.noUpd9) return `<div class="panel"><p class="err">Für die Backstage-Liste zuerst update-9.sql in Supabase ausführen.</p></div>`;
  const P=S.bsPrev, d=new Date(), def=d.getDate()<=10 ? new Date(d.getFullYear(), d.getMonth()-1, 1) : d, months=[...new Set(S.bs.map(b=>b.month))].sort().reverse();
  const known=new Set(S.members.filter(m=>m.role==="creator").map(m=>hnorm(m.handle)));
  return `<div class="panel stack"><h2>Backstage-Liste</h2>
    <p class="muted">Export „Creator*innen verwalten“ aus dem LIVE Backstage hochladen. Am besten im Backstage den Zeitraum auf den ganzen Vormonat stellen (z. B. 01.11. bis 30.11.), die App erkennt den Monat dann selbst. Daraus kommen die EP für Live-Tage, die Plätze und die zwei Top-5-Listen.${months.length?` Hochgeladen: ${months.map(ymLabel).join(", ")}.`:""}</p>
    <div class="grid2"><label class="f" for="bs-month">Monat<input id="bs-month" type="month" value="${P?.month||`${def.getFullYear()}-${pad(def.getMonth()+1)}`}"></label>
    <label class="f" for="bs-file">Excel-Datei (.xlsx)<input id="bs-file" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></label></div>
    ${P?"":`<label class="drop" id="bs-drop" for="bs-file"><span class="ic">📊</span><strong>Excel-Datei hier ablegen oder antippen</strong><small>Danach erscheint die Vorschau mit dem Knopf zum Speichern.</small></label>`}
    ${S.bsErr?`<p class="err" style="margin:0">${esc(S.bsErr)}</p>`:""}
    ${P?`<div class="bsprev"><p>${P.period?`Zeitraum laut Datei: ${esc(P.period.from)} bis ${esc(P.period.to)}. `:""}<b>${P.rows.length} Creator</b> erkannt, davon ${P.rows.filter(r=>known.has(r.handle)).length} mit Konto in der App.</p>
      ${P.rows.some(r=>r.agent)?(()=>{ const staff=new Set(S.members.filter(isStaff).map(m=>m.email)), withM=P.rows.filter(r=>staff.has(r.agent)).length, without=P.rows.length-withM;
        const inList=new Set(P.rows.map(r=>r.handle)), gone=(S.roster||[]).filter(r=>!inList.has(r.handle));
        return `<label class="qopt" style="font-size:13px;color:var(--soft)"><input type="checkbox" id="bs-roster" checked> Auch die TikTok-Liste aktualisieren: alle Creator aus der Datei bekommen Zugang, Manager laut Spalte „Agent“ (${withM} mit Manager, ${without} ohne: dort bleibt der bisherige Manager)</label>
        <label class="qopt" style="font-size:13px;color:var(--soft)"><input type="checkbox" id="bs-replace"> Wer nicht in der Datei steht, verliert den Zugang${gone.length?` (${gone.length}: ${gone.slice(0,10).map(r=>"@"+esc(r.handle)).join(", ")}${gone.length>10?" …":""})`:" (niemand)"}</label>`; })():""}
      <div class="top2">${[["Diamanten","rank_d"],["Fleißigste","rank_t"]].map(([t,k])=>`<div class="tl5"><span class="tl5h">${t}</span><ol>${P.rows.filter(r=>r[k]&&r[k]<=5).sort((a,b)=>a[k]-b[k]).map(r=>`<li><span class="pl">${r[k]}</span><b>@${esc(r.handle)}</b><small class="muted">${k==="rank_d"?fmtN(r.diamonds)+" 💎":r.days+" Tage"}</small></li>`).join("")}</ol></div>`).join("")}</div>
      <div class="actions"><button class="btn small" id="bs-save">Für ${esc(ymLabel(P.month))} speichern</button>${P.rows.some(r=>r.agent)&&!S.noRoster?`<button class="btn small ghost" id="bs-mgr">Nur Manager-Zuordnung übernehmen</button>`:""}<button class="btn small ghost" id="bs-cancel">Abbrechen</button></div>
      ${P.rows.some(r=>r.agent)&&!S.noRoster?`<p class="muted" style="font-size:12.5px;margin:0">„Nur Manager-Zuordnung übernehmen“ ändert keine Zahlen (Diamanten, Live-Tage, Top 5). Es aktualisiert nur, welcher Creator zu welchem Manager gehört, und gibt neuen Creatorn Zugang. Mit dem zweiten Haken oben verlieren alle, die nicht in der Datei stehen, den Zugang. Gut für einen Export aus dem laufenden Monat.</p>`:""}</div>`:""}</div>`;
}
async function backstageRead(file){
  const inp=$("#bs-file"), f=file||inp?.files[0]; if (!f) return;
  if (inp) inp.value="";
  S.bsErr="";
  try{
    if (!/\.xlsx$/i.test(f.name||"")) throw new Error(/\.(xls|csv|numbers)$/i.test(f.name||"") ? `„${f.name}“ ist keine .xlsx-Datei. Bitte in Excel öffnen und als .xlsx speichern (oder direkt den .xlsx-Export aus dem Backstage nehmen).` : `„${f.name}“ ist keine Excel-Datei (.xlsx).`);
    const rows=parseBackstage(await readXlsx(f)); S.bsPrev={ month:rows.period?.month||$("#bs-month")?.value, rows, period:rows.period }; }
  catch(e){ S.bsPrev=null; S.bsErr=e.message||String(e); toast(S.bsErr); }
  render(true);
}
async function backstageSave(){
  const P=S.bsPrev; if (!P) return; P.month=$("#bs-month").value||P.month;
  if (!/^\d{4}-\d{2}$/.test(P.month)) return toast("Bitte den Monat wählen.");
  $("#bs-save").disabled=true;
  let r=await sb.from("backstage").delete().eq("month",P.month); if (r.error) return fail(r.error);
  r=await sb.from("backstage").insert(P.rows.map(x=>({ month:P.month, handle:x.handle, days:x.days, hours:x.hours, diamonds:x.diamonds, rank_d:x.rank_d||null, rank_t:x.rank_t||null })));
  if (r.error) return fail(r.error);
  let extra="";
  if ($("#bs-roster")?.checked && !S.noRoster){
    const staff=new Set(S.members.filter(isStaff).map(m=>m.email));
    const rr=await sb.rpc("import_roster",{ rows:P.rows.map(x=>staff.has(x.agent)?{ handle:x.handle, manager_email:x.agent }:{ handle:x.handle }), replace_all:!!$("#bs-replace")?.checked });
    if (rr.error) return fail(rr.error);
    extra=` TikTok-Liste aktualisiert (${rr.data} Namen).`;
  }
  S.bsPrev=null; await refresh(); render(true); toast("Backstage-Liste gespeichert."+extra);
}
// Nur Manager-Zuordnung (und Zugang) aus dem Export übernehmen, ohne Zahlen zu speichern (Zofy 4.12.)
async function backstageManagersOnly(){
  const P=S.bsPrev; if (!P || S.noRoster) return;
  const replace=!!$("#bs-replace")?.checked, btn=$("#bs-mgr"); if (btn) btn.disabled=true;
  const staff=new Set(S.members.filter(isStaff).map(m=>m.email));
  const rr=await sb.rpc("import_roster",{ rows:P.rows.map(x=>staff.has(x.agent)?{ handle:x.handle, manager_email:x.agent }:{ handle:x.handle }), replace_all:replace });
  if (rr.error){ if (btn) btn.disabled=false; return fail(rr.error); }
  S.bsPrev=null; await refresh(); render(true); toast(`Manager-Zuordnung übernommen (${rr.data} Namen). Zahlen unverändert.`);
}

/* ---------- Sag's uns (anonym) ---------- */
const KK_KINDS = [["frage","❓ Frage"],["kritik","💬 Kritik"],["wunsch","✨ Wunsch"]];
const kkLabel = k => (KK_KINDS.find(x=>x[0]===(k||"frage"))||KK_KINDS[0])[1];
function fab(){ $("#kk-fab")?.remove(); }
function fabOld(){
  let b=$("#kk-fab");
  if (!b){ b=document.createElement("button"); b.id="kk-fab"; b.className="fab"; b.setAttribute("aria-label","Anonyme Nachricht schreiben");
    b.innerHTML=`<span class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg></span><span class="tx"><b>Sag's uns</b><small>anonym</small></span>`; document.body.appendChild(b); }
  const show = S.me && S.me.role==="creator" && !S.noUpd5 && !S.openArea && !S.qz;
  if (show && !S.viewAs && !storeGet("ldb-fabtip") && !$("#fab-tip")){ storeSet("ldb-fabtip",1);
    const tip=document.createElement("div"); tip.id="fab-tip"; tip.className="fabtip"; tip.textContent="Fragen, Kritik, Wünsche? Hier anonym. 💜"; document.body.appendChild(tip);
    setTimeout(()=>tip.classList.add("show"),1200); setTimeout(()=>{ tip.classList.remove("show"); setTimeout(()=>tip.remove(),500); },7500); }
  b.hidden = !show;
}
function openKK(){
  const ro=readOnly()||S.me.preview, k=S.kkKind||"frage", pub=S.questions.filter(q=>q.published);
  sheet(`<div class="sh"><span class="eyebrow">Anonym</span><h2>Sag's <em>uns</em></h2></div>
    <p class="kk-safe">🔒 Dein Name wird nicht gespeichert. Niemand sieht, von wem die Nachricht ist.</p>
    <div class="seg" role="group" aria-label="Art der Nachricht">${KK_KINDS.map(([v,l])=>`<button data-kk="${v}" aria-pressed="${k===v}">${l}</button>`).join("")}</div>
    <textarea id="qbox" maxlength="1000" placeholder="${k==="kritik"?"Was stört dich? Sag es ehrlich.":k==="wunsch"?"Was wünschst du dir von der Agentur?":"Was willst du wissen?"}">${esc(S.kkDraft||"")}</textarea>
    <button class="btn" id="qsend" ${ro?"disabled":""}>Anonym abschicken</button>
    ${pub.length?`<div class="wkh"><span>ANTWORTEN</span><small class="muted">Fragen, die schon beantwortet sind</small></div><div class="list">${pub.map(q=>`<div class="row"><b>${esc(q.body)}</b>${q.answer?`<p class="feedback">${esc(q.answer)}</p>`:""}</div>`).join("")}</div>`:""}`);
}
async function sendWish(){
  const t=($("#ak-wish").value||"").trim(); if (t.length<3) return toast("Schreib bitte ein paar Worte.");
  const row={ body:"Schulungswunsch: "+t }; if (!S.noUpd7) row.kind="wunsch";
  const r=await sb.from("questions").insert(row); if (r.error) return fail(r.error);
  $("#ak-wish").value=""; toast("Danke! Dein Wunsch ist angekommen. 💜");
}
async function sendQuestion(){
  const body=($("#qbox").value||"").trim(); if (body.length<3) return toast("Schreib bitte ein paar Worte.");
  const row={ body }; if (!S.noUpd7) row.kind=S.kkKind||"frage";
  const r=await sb.from("questions").insert(row); if (r.error) return fail(r.error);
  S.kkDraft=""; closeSheet(); toast("Danke! Deine Nachricht ist anonym angekommen. 💜");
}

/* ---------- App-Meldungen (Zofy 3.12., update-40): Problem oder Wunsch zur App, NICHT anonym.
   Werkzeug-Symbol oben neben dem „?“. Text + bis zu 3 Screenshots; Seite und Gerät werden automatisch angehängt.
   Nur die Agenturleitung sieht alle Meldungen (Mehr > App-Meldungen), setzt den Stand und kann antworten.
   Die Antwort sieht nur, wer gemeldet hat. ---------- */
const RP_KINDS = [["problem","Problem"],["wunsch","Wunsch"]];
const RP_ST = [["neu","Neu"],["arbeit","In Arbeit"],["erledigt","Erledigt"]];
const RP_MAX = 3;
const rpLead = () => S.real?.role==="lead" && !S.viewAs;
const rpMine = () => (S.rep||[]).filter(r=>r.author_email===S.me?.email);
const rpNew = () => S.noUpd40 ? 0 : rpLead() ? (S.rep||[]).filter(r=>r.status==="neu").length : rpMine().filter(r=>r.answer && !r.answer_seen).length;
function rpBtn(){
  const n=rpNew(), t="Einstellungen & Hilfe";
  return `<button class="hbtn rpbtn" id="rp-open" aria-label="${t}" title="${t}">${ic("i-tool")}${n?`<i class="dot">${n}</i>`:""}</button>`;
}
async function rpLoad(){
  const rp=await sb.from("app_reports").select("*").order("created_at",{ ascending:false });
  S.noUpd40=!!rp.error; S.rep=rp.data||[];
}
function rpPage(){
  if (S.openArea) return `Bootcamp, Thema ${S.openArea}`;
  if (S.qz) return "Quiz";
  if (S.creator) return "Creator-Ansicht";
  if (S.pend) return "Bewerten";
  const k=S.tab==="lernen" ? "lernen:"+(S.learn||"bootcamp") : S.tab;
  return USE_PAGE[k] || USE_PAGE[S.tab] || S.tab || "";
}
function rpDevice(){
  const u=navigator.userAgent||"";
  const os=/iPad/.test(u)?"iPad":/iPhone|iPod/.test(u)?"iPhone":/Android/.test(u)?"Android":/Windows/.test(u)?"Windows":/Mac OS X|Macintosh/.test(u)?(navigator.maxTouchPoints>1?"iPad":"Mac"):/Linux/.test(u)?"Linux":"Gerät unbekannt";
  const br=/Edg\//.test(u)?"Edge":/SamsungBrowser/.test(u)?"Samsung Internet":/OPR\//.test(u)?"Opera":/CriOS|Chrome\//.test(u)?"Chrome":/FxiOS|Firefox\//.test(u)?"Firefox":/Safari\//.test(u)?"Safari":"Browser";
  const inst=matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
  return `${os} · ${br} · ${inst?"installierte App":"im Browser"} · ${innerWidth}×${innerHeight}`.slice(0,300);
}
const rpKindL = k => (RP_KINDS.find(x=>x[0]===k)||RP_KINDS[0])[1];
const rpStL = s => (RP_ST.find(x=>x[0]===s)||RP_ST[0])[1];
function rpThumbs(){
  const fs=S.rpDraft?.files||[];
  return fs.map((f,i)=>`<span class="rpth"><img src="${f.url}" alt="Screenshot ${i+1}"><button class="rpx" data-rpunpend="${i}" aria-label="Screenshot entfernen">×</button></span>`).join("");
}
function rpAdd(files){
  const d=S.rpDraft; if (!d) return;
  const imgs=[...files].filter(f=>/^image\//.test(f.type||""));
  if (!imgs.length) return toast("Bitte nur Bilder (Screenshots) anhängen.");
  const room=RP_MAX-d.files.length;
  if (room<=0) return toast(`Höchstens ${RP_MAX} Screenshots.`);
  if (imgs.length>room) toast(`Höchstens ${RP_MAX} Screenshots. Die ersten ${room} sind dabei.`);
  imgs.slice(0,room).forEach(f=>d.files.push({ f, url:URL.createObjectURL(f) }));
  const p=$("#rp-pend"); if (p) p.innerHTML=rpThumbs();
  const s=$("#rp-cnt"); if (s) s.textContent=`${d.files.length} / ${RP_MAX}`;
}
/* Screenshots verkleinern (lange Seite max. 1600 px, JPEG), damit das Hochladen auch im mobilen Netz schnell geht */
async function rpShrink(file){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error("Bild konnte nicht gelesen werden.")); i.src=url; });
    const M=1600, sc=Math.min(1, M/Math.max(img.naturalWidth, img.naturalHeight)), w=Math.round(img.naturalWidth*sc), h=Math.round(img.naturalHeight*sc);
    const c=document.createElement("canvas"); c.width=w; c.height=h; c.getContext("2d").drawImage(img,0,0,w,h);
    return await new Promise(r=>c.toBlob(r,"image/jpeg",.85));
  } finally { URL.revokeObjectURL(url); }
}
function rpRow(r, lead){
  const m=member(r.author_email), who=m ? (fullLabel(m)||label(m)) : "Unbekannt", role=m?.role==="manager"?" · Manager":m?.role==="lead"?" · Leitung":"";
  const files=list(r.files);
  return `<div class="panel stack rprow ${r.status}">
    <div class="rphd"><span class="rpkind ${r.kind}">${r.kind==="wunsch"?ic("i-bulb"):ic("i-tool")} ${rpKindL(r.kind)}</span><span class="rpst ${r.status}">${rpStL(r.status)}</span><small class="muted">${fmtAgo(r.created_at)}</small></div>
    ${lead?`<b class="rpwho">${esc(who)}<small class="muted">${role}</small></b>`:""}
    <p class="rpbody">${esc(r.body)}</p>
    ${files.length?`<div class="rpimgs">${files.map(f=>`<a data-path="${esc(f.path)}" target="_blank" rel="noopener"><img data-img="${esc(f.path)}" alt="Screenshot"></a>`).join("")}</div>`:""}
    ${lead&&(r.page||r.device)?`<p class="rpctx">${r.page?`Seite: ${esc(r.page)}`:""}${r.page&&r.device?" · ":""}${esc(r.device||"")}</p>`:""}
    ${lead?`<div class="seg rpseg" role="group" aria-label="Stand">${RP_ST.map(([v,l])=>`<button data-rpst="${esc(r.id)}" data-v="${v}" aria-pressed="${r.status===v}" ${S.viewAs?"disabled":""}>${l}</button>`).join("")}</div>
      <label class="f" for="rpa-${esc(r.id)}">Antwort an ${esc(m?(pubName(m)||label(m)):"die Person")} (nur diese Person sieht die Antwort)<textarea id="rpa-${esc(r.id)}" maxlength="1000" rows="2" placeholder="z. B. Danke, ist behoben! Lade die App einmal neu.">${esc(r.answer||"")}</textarea></label>
      <div class="actions"><button class="btn small" data-rpans="${esc(r.id)}" ${S.viewAs?"disabled":""}>Antwort speichern</button><button class="btn small danger" data-rpdel="${esc(r.id)}" ${S.viewAs?"disabled":""}>${S.confirmDelete==="rp"+r.id?"Wirklich löschen?":"Löschen"}</button></div>`
      : r.answer?`<p class="feedback"><b>Antwort der Agenturleitung:</b> ${esc(r.answer)}</p>`:""}
  </div>`;
}
/* Einstellungen (Zofy 3.12.): alles, was man an der App selbst einstellt, liegt jetzt beim Werkzeug statt im Profil */
function rpSettings(){
  const me=S.me, real=S.real, own=!S.viewAs, inst=matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
  const row=(icon,t,x,ctl)=>`<div class="setrow"><span class="kic">${icon}</span><span class="dt"><b>${t}</b>${x?`<small class="muted">${x}</small>`:""}</span><span class="setctl">${ctl}</span></div>`;
  const out=[];
  if (rpLead() && !S.noUpd40){ const n=(S.rep||[]).filter(r=>r.status==="neu").length;
    out.push(`<button class="btn" id="rp-list">${ic("i-tool")} App-Meldungen ansehen${n?` <i class="dot" style="position:static">${n}</i>`:""}</button>`); }
  /* Zofy 3.12.: „App installieren“ gut sichtbar und farblich abgesetzt ganz oben, solange die App nicht installiert ist */
  if (!inst) out.push(`<button class="instcard setinst" data-install><img src="icons/icon-192.png" alt=""><span><b>App installieren</b><small>LIVEdream Academy mit Logo auf dein Handy, ganz ohne Browserleiste</small></span><i class="btn gold small">Installieren</i></button>`);
  out.push(`<div class="sec"><span>Darstellung</span></div>`);
  /* Zofy 3.12.: Optik wählbar, gilt nur auf diesem Gerät */
  const look=document.documentElement.dataset.look||"classic", lb=(k,n,x,c)=>`<button data-look="${k}" aria-pressed="${look===k}"><i>${c.map(v=>`<span style="background:${v}"></span>`).join("")}</i>${n}<small>${x}</small></button>`;
  out.push(`<div class="setrow" style="flex-direction:column;align-items:stretch"><span class="dt"><b>Optik</b><small class="muted">Wie die App für dich aussieht. Gilt auf diesem Gerät.</small></span><div class="lookpick">${lb("classic","Klassisch","Mit Funkeln",["#060208","#9b2fc9","#FFB017"])}${lb("mn","Dunkel","Edel und ruhig",["#0d0a0e","#553170","#c9a45c"])}</div></div>`);
  const snow=window.adventSnowBtn?.()||"";
  if (snow) out.push(row("❄️","Schneefall","Der Schnee aus dem Adventskalender, bis Ende Januar.",snow));
  /* Zofy 9.12.: Leitung kann Feuerwerk + Silvester-Aufgabe schon vor dem 27.12. ansehen (nur auf diesem Gerät) */
  if (real.role==="lead" && own){ const fw=(()=>{ try { return localStorage.getItem("lda_fw_test")==="1"; } catch(e){ return false; } })();
    out.push(row("🎆","Silvester-Vorschau","Feuerwerk im Hintergrund und die Silvester-Aufgabe (unter Ansicht „Creator: Vorschau“) schon jetzt ansehen. Nur bei dir.",`<button class="btn ghost small" data-fwprev="1">${fw?"Aus":"An"}</button>`)); }
  /* Zofy 9.12./18.12.: Update-Pop-up „Neu in der App“ vorab ansehen, so wie Creator, Manager und Leitung es sehen */
  if (real.role==="lead" && own && window.updNewsPreview) out.push(row("✨","Update-Pop-up ansehen","So sieht das aktuelle „Neu in der App“-Pop-up aus. Speichert nichts.",`<span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn ghost small" data-updprev="creator">Creator</button><button class="btn ghost small" data-updprev="manager">Manager</button><button class="btn ghost small" data-updprev="lead">Leitung</button></span>`));
  if (real.role==="lead" && own && window.welcomeDocsPreview) out.push(row("👋","Willkommens-Pop-up ansehen","Das sehen neue Creator einmal: Leitfaden Stream + Agenturvorstellung, mit Knopf zur Akademie. Speichert nichts.",`<button class="btn ghost small" data-wdprev="1">Ansehen</button>`));
  /* Zofy 19.12.: Feiertags-Briefe (24./25./26./31.12.) vorab ansehen, als Creator- oder Manager-Fassung. Speichert nichts. */
  if (real.role==="lead" && own && window.ldaBriefPreview) out.push(row("✉️","Feiertags-Briefe ansehen","Der Brief, der am 24., 25., 26. und 31.12. beim Öffnen der App erscheint. Erst Fassung wählen, dann Tag.",`<span style="display:flex;gap:6px;flex-wrap:wrap">${["24","25","26","31"].map(k=>`<button class="btn ghost small" data-brfprev="${k}">${k}.12.</button>`).join("")}<label class="setchk" style="width:100%"><input type="checkbox" id="brf-mgr"> Manager-Fassung</label></span>`));
  /* Zofy 20.12.: Bootcamp-Erinnerungen (Tag vor Start, Starttag, Tag vor Abgabe, Abgabetag) vorab ansehen. Speichert nichts. */
  if (real.role==="lead" && own) out.push(row("📣","Bewerbungs-Pop-ups ansehen","Für Creator, die sich noch bewerben können: einmal pro Woche bis zum Bewerbungsschluss, dazu am Tag vor dem Schluss und am Schlusstag (letzte Chance).",`<span style="display:flex;gap:6px;flex-wrap:wrap">${[["week","Wöchentlich"],["last2","Tag vor Schluss"],["last1","Schlusstag"]].map(([k,l])=>`<button class="btn ghost small" data-bcapprev="${k}">${l}</button>`).join("")}</span>`));
  if (real.role==="lead" && own) out.push(row("⏰","Bootcamp-Erinnerungen ansehen","Pop-ups für angenommene Teilnehmer: am Tag vor dem Start, am Starttag und jede Woche samstags und sonntags vor der Abgabe (nur wenn noch etwas offen ist).",`<span style="display:flex;gap:6px;flex-wrap:wrap">${[["vorstart","Tag vor Start"],["start","Starttag"],["morgen","Tag vor Abgabe"],["heute","Abgabetag"]].map(([k,l])=>`<button class="btn ghost small" data-bcremprev="${k}">${l}</button>`).join("")}</span>`));
  /* Manager haben kein Profil: ihr Rucksack mit den Manager-Rahmen sitzt hier (Zofy 14.12.) */
  if (isTeamRole(me.role) && window.FRAMES && myFrames(me.email).length) out.push(bagBlock(me.email));
  if (me.role==="creator" && window.FRAMES && myFrames(me.email).length)
    out.push(`<div class="setrow"><span class="kic">${ic("i-star")}</span><span class="dt"><label class="setchk"><input type="checkbox" id="ring-front" ${ringFront()?"checked":""}><b>Fortschrittsbalken vor dem Rahmen</b></label><small class="muted">Zeigt deinen Stufen-Fortschritt halb durchsichtig über deinem Profilrahmen.</small></span></div>`);
  if (out.length===1+(rpLead()&&!S.noUpd40?1:0)) out.pop();
  out.push(...(window.ldaPush?.settings?.()||[]));
  out.push(`<div class="sec"><span>Hilfe</span></div>`);
  if (real.role==="lead" && own) out.push(row(ic("i-compass"),"App-Touren","So sehen Creator und Manager die Tour.",`<button class="btn ghost small" data-tourprev="creator">Creator</button><button class="btn ghost small" data-tourprev="manager">Manager</button>`));
  else out.push(row(ic("i-compass"),"App-Tour","Zeigt dir noch einmal alle Bereiche der App.",`<button class="btn ghost small" id="tour-open">Starten</button>`));
  out.push(row(`<span style="font:800 16px var(--head)">?</span>`,"Fragen & Antworten","Der Fragen-Bot kennt die häufigsten Fragen.",`<button class="btn ghost small" id="bot-open">Öffnen</button>`));
  if (own){
    out.push(`<div class="sec"><span>Konto</span></div>`);
    out.push(row(ic("i-lock"),"Passwort festlegen","Anmelden ohne Code aus der E-Mail.",`<button class="btn ghost small" id="pw-open">Öffnen</button>`));
    out.push(row(ic("i-out"),"Abmelden","",`<button class="btn ghost small" id="logout">Abmelden</button>`));
  }
  return `<div class="setlist">${out.join("")}</div>`;
}
function openRP(tab){
  if (tab) S.rpTab=tab;
  const canRep=!S.noUpd40 && !rpLead();
  if (!canRep) S.rpTab="set";
  else if (!S.rpTab) S.rpTab=rpMine().some(r=>r.answer && !r.answer_seen) ? "rep" : "set";
  const segs=canRep?`<div class="seg rptabs" role="tablist" aria-label="Bereich"><button data-rptab="set" aria-pressed="${S.rpTab==="set"}">${ic("i-grid")} Einstellungen</button><button data-rptab="rep" aria-pressed="${S.rpTab==="rep"}">${ic("i-tool")} Melden${rpNew()?` <i class="dot" style="position:static">${rpNew()}</i>`:""}</button></div>`:"";
  if (S.rpTab==="set") return sheet(`<div class="sh"><span class="eyebrow">Werkzeug</span><h2>Einstellungen <em>& Hilfe</em></h2></div>${segs}${rpSettings()}`);
  if (!S.rpDraft) S.rpDraft={ kind:"problem", body:"", files:[] };
  if (!S.rpAt) S.rpAt=rpPage();
  const d=S.rpDraft, ro=readOnly()||S.me.preview, mine=rpMine(), pc=matchMedia("(hover: hover) and (pointer: fine)").matches;
  sheet(`<div class="sh"><span class="eyebrow">Werkzeug</span><h2>Einstellungen <em>& Hilfe</em></h2></div>${segs}
    <p class="muted rplead">Etwas klappt in der App nicht, oder du wünschst dir etwas Neues? Schreib es uns. Dein Name wird mitgeschickt, damit wir nachfragen können.</p>
    <div class="seg" role="group" aria-label="Art der Meldung">${RP_KINDS.map(([v,l])=>`<button data-rpk="${v}" aria-pressed="${d.kind===v}">${v==="wunsch"?ic("i-bulb"):ic("i-tool")} ${l}</button>`).join("")}</div>
    <textarea id="rp-body" maxlength="2000" rows="4" placeholder="${d.kind==="wunsch"?"Was wünschst du dir für die App?":"Was ist passiert? Wo hast du getippt, was hast du erwartet?"}">${esc(d.body)}</textarea>
    <label class="drop rpdrop" for="rp-file"><span class="ic">${ic("i-cam")}</span><strong>Screenshots anhängen</strong><small>Bis zu ${RP_MAX} Bilder${pc?" · am PC auch mit Strg+V einfügen":""} · <span id="rp-cnt">${d.files.length} / ${RP_MAX}</span></small>
      <input id="rp-file" type="file" accept="image/*" multiple></label>
    <div class="rpthumbs" id="rp-pend">${rpThumbs()}</div>
    ${d.kind==="problem"?`<p class="rpctx">Wird automatisch mitgeschickt: Seite „${esc(S.rpAt)}“ · ${esc(rpDevice())}</p>`:""}
    <button class="btn" id="rp-send" ${ro||S.rpBusy?"disabled":""}>${S.rpBusy?"Wird gesendet …":"Abschicken"}</button>
    ${ro?`<p class="viewnote">In dieser Ansicht ist Abschicken gesperrt.</p>`:""}
    ${mine.length?`<div class="wkh"><span>DEINE MELDUNGEN</span><small class="muted">Antworten siehst nur du</small></div><div class="stack">${mine.slice(0,10).map(r=>rpRow(r,false)).join("")}</div>`:""}`);
  hydrate().catch(console.error);
  /* Antworten gelten als gelesen, sobald das Fenster offen ist */
  const unseen=mine.filter(r=>r.answer && !r.answer_seen);
  if (unseen.length && !ro && !S.viewAs){
    unseen.forEach(r=>{ r.answer_seen=true; if (!window.__DEMO) sb.from("app_reports").update({ answer_seen:true }).eq("id",r.id).then(x=>x.error&&console.warn(x.error)); });
    const b=$("#rp-open"); if (b) b.outerHTML=rpBtn();
  }
}
function rpCloseDraft(){ (S.rpDraft?.files||[]).forEach(f=>URL.revokeObjectURL(f.url)); S.rpDraft=null; S.rpAt=null; }
async function sendRP(){
  const d=S.rpDraft; if (!d || S.rpBusy || readOnly() || S.me.preview) return;
  d.body=($("#rp-body")?.value||"").trim();
  if (d.body.length<3) return toast(d.kind==="wunsch"?"Schreib bitte kurz, was du dir wünschst.":"Beschreib bitte kurz, was nicht klappt.");
  S.rpBusy=true; openRP();
  try{
    const up=[], e=S.me.email;
    for (const [i,x] of d.files.entries()){
      const blob=await rpShrink(x.f).catch(()=>x.f), path=`${e}/meldung/${Date.now()}-${i+1}.jpg`;
      if (!window.__DEMO){ const r=await sb.storage.from("nachweise").upload(path, blob, { contentType:blob.type||"image/jpeg" }); if (r.error) throw r.error; }
      up.push({ path, name:x.f.name||`Screenshot ${i+1}`, type:blob.type||"image/jpeg", size:blob.size });
    }
    const row={ author_email:e, kind:d.kind, body:d.body, files:up, page:(S.rpAt||"").slice(0,120)||null, device:rpDevice() };
    const r=await sb.from("app_reports").insert(row); if (r.error) throw r.error;
    if (window.__DEMO){ const x=(window.__DEMO_DB.app_reports||[]).at(-1); if (x){ Object.assign(x,{ status:"neu", answer:null, answer_seen:true }); window.__DEMO_DB.app_reports.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)); } }
    await rpLoad();
    const k=d.kind; rpCloseDraft(); S.rpBusy=false; closeSheet(); render(true);
    toast(k==="wunsch"?"Danke für deinen Wunsch! Die Agenturleitung schaut ihn sich an. 💜":"Danke! Die Agenturleitung schaut sich das Problem an. 💜");
  } catch(err){ S.rpBusy=false; openRP(); fail(err); }
}
/* Leitung: alle Meldungen */
function reportsView(){
  if (S.real?.role!=="lead") return `<div class="panel"><p class="muted">Nur für die Agenturleitung.</p></div>`;
  const head=`<div class="stack"><span class="eyebrow">Agenturleitung</span><h1>App-<em>Meldungen</em></h1><p class="muted">Probleme und Wünsche zur App, die Creator und Manager über das Werkzeug-Symbol oben geschickt haben. Nicht anonym. Deine Antwort sieht nur, wer gemeldet hat.</p></div>`;
  if (S.noUpd40) return head+`<div class="panel"><p class="muted">Dafür fehlt noch das Datenbank-Update 40 (update-40-app-meldungen.sql).</p></div>`;
  const all=S.rep||[], f=S.rpF||"offen", k=S.rpK||"alle";
  const byK=all.filter(r=>k==="alle"||r.kind===k);
  const sel=byK.filter(r=>f==="alle"||(f==="offen"?r.status!=="erledigt":r.status==="erledigt"));
  const cnt=x=>byK.filter(r=>x==="alle"||(x==="offen"?r.status!=="erledigt":r.status==="erledigt")).length;
  return head+`<div class="chips rpf">${[["offen","Offen"],["erledigt","Erledigt"],["alle","Alle"]].map(([v,l])=>`<button class="chip ${f===v?"on":""}" data-rpf="${v}">${l}<i class="dot">${cnt(v)}</i></button>`).join("")}
      <span class="rpsep"></span>${[["alle","Alles"],["problem","Probleme"],["wunsch","Wünsche"]].map(([v,l])=>`<button class="chip ${k===v?"on":""}" data-rpkf="${v}">${l}</button>`).join("")}</div>
    ${sel.length?`<div class="stack">${sel.map(r=>rpRow(r,true)).join("")}</div>`:`<div class="panel"><p class="muted">${f==="offen"?"Keine offenen Meldungen. 🎉":"Hier ist noch nichts."}</p></div>`}`;
}
async function rpSetStatus(id, v){
  const r=(S.rep||[]).find(x=>String(x.id)===id); if (!r || S.viewAs || r.status===v) return;
  const q=await sb.from("app_reports").update({ status:v }).eq("id",r.id); if (q.error) return fail(q.error);
  r.status=v; render(true);
}
async function rpAnswer(id){
  const r=(S.rep||[]).find(x=>String(x.id)===id); if (!r || S.viewAs) return;
  const a=($(`#rpa-${CSS.escape(id)}`)?.value||"").trim();
  const row={ answer:a||null }; if (a && r.status==="neu") row.status="arbeit";
  const q=await sb.from("app_reports").update(row).eq("id",r.id); if (q.error) return fail(q.error);
  if (window.__DEMO) Object.assign(r, row, { answered_at:a?new Date().toISOString():null, answer_seen:!a });
  else await rpLoad();
  render(true); toast(a?"Antwort gespeichert. Sie erscheint beim Werkzeug-Symbol der Person.":"Antwort entfernt.");
}
async function rpDelete(id){
  const k="rp"+id; if (S.confirmDelete!==k){ S.confirmDelete=k; return render(true); } S.confirmDelete=null;
  const r=(S.rep||[]).find(x=>String(x.id)===id); if (!r) return;
  const q=await sb.from("app_reports").delete().eq("id",r.id); if (q.error) return fail(q.error);
  const ps=list(r.files).map(f=>f.path).filter(Boolean); if (ps.length) sb.storage.from("nachweise").remove(ps).catch(()=>{});
  S.rep=S.rep.filter(x=>x!==r); render(true); toast("Gelöscht.");
}

/* ---------- Fragen-Bot: feste Antworten aus faq.js plus beantwortete Fragen aus „Sag's uns“, ohne KI ---------- */
const faqData = () => { try { const v=JSON.parse(S.settings.faq||"null"); return { items:v?.items||[], off:v?.off||[] }; } catch { return { items:[], off:[] }; } };
const faqWho = (f, role) => !f.who || f.who==="alle" || (f.who==="creator" ? role==="creator" : role!=="creator");
function botList(){
  const D=faqData(), role=S.me.role;
  const own=D.items.filter(f=>faqWho(f,role)).map(f=>({ q:f.q, a:f.a, k:String(f.k||"").split(/[,;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean), own:true }));
  const base=(window.ldaFaqFor ? window.ldaFaqFor(role) : []).filter(f=>!D.off.includes(f.q));
  return own.concat(base).concat((S.questions||[]).filter(q=>q.published && q.answer && !own.some(o=>o.q===q.body)).map(q=>({ q:q.body, a:q.answer, k:[], sag:true })));
}
function botGo(f){
  const g=S.me.role==="creator" ? (f.goC||f.go) : (f.goS||(f.go && !["start","profil","termine"].includes(f.go[1]) ? f.go : null));
  return g ? `<button class="btn ghost small" data-tab="${esc(g[1])}" ${g[2]?`data-learn="${esc(g[2])}"`:""}>${esc(g[0])} ${ic("i-chev")}</button>` : "";
}
function botMsgs(){
  return (S.bot||[]).map(m=> m.me ? `<div class="bm me">${esc(m.t)}</div>`
    : `<div class="bm"><span class="bav">${ic("i-chat")}</span><div>${m.html}</div></div>`).join("");
}
function botAnswer(f){ return `<b>${esc(f.q)}</b><p>${esc(f.a)}</p>${botGo(f)}`; }
function botChips(list){ return `<div class="bchips">${list.slice(0,6).map(f=>`<button class="chip" data-botq="${esc(f.q)}">${esc(f.q)}</button>`).join("")}</div>`; }
function openBot(){
  const L=botList();
  if (!S.bot) S.bot=[{ html:`<p>Hi ${esc(firstName(S.me))}! 👋 Ich beantworte häufige Fragen zur App und zur Agentur. Tipp eine Frage an oder schreib sie unten rein.</p>${botChips(L)}` }];
  sheet(`<div class="sh"><span class="eyebrow">Hilfe</span><h2>Fragen & <em>Antworten</em></h2></div>
    <div class="botlog" id="botlog">${botMsgs()}</div>
    <div class="botin"><input id="botq" type="text" maxlength="200" placeholder="Deine Frage, z. B. Wie bekomme ich EP?" autocomplete="off"><button class="btn small" id="bot-send">Fragen</button></div>
    <button class="lnk botall" id="bot-all">Alle Fragen anzeigen</button>`);
  requestAnimationFrame(()=>{ const l=$("#botlog"); if (l) l.scrollTop=l.scrollHeight; });
}
function botAsk(text){
  text=String(text||"").trim(); if (!text) return;
  const L=botList(), exact=L.find(f=>f.q===text), hits=exact?[exact]:window.ldaFaqFind(text, L);
  S.bot.push({ me:true, t:text });
  if (hits.length) S.bot.push({ html: botAnswer(hits[0]) + (hits.length>1 && !exact ? `<small class="muted">Meintest du vielleicht:</small>${botChips(hits.slice(1,4))}` : "") });
  else S.bot.push({ html:`<p>Dazu habe ich leider keine Antwort. ${S.me.role==="creator"?"Frag am besten deinen Manager oder schick die Frage anonym über „Sag's uns“. Die Antwort erscheint dann auch hier.":"Frag am besten in der Agenturleitung nach."}</p>${S.me.role==="creator"&&!S.noUpd5?`<button class="btn ghost small" id="kk-open">Anonym fragen</button>`:""}${botChips(L.slice(0,4))}` });
  if (!window.__DEMO && S.real && !S.viewAs) useLog("view", ("bot:"+(hits[0]?hits[0].q:"ohne passende Antwort")).slice(0,80));
  openBot(); setTimeout(()=>$("#botq")?.focus(),50);
}
/* ---------- Fragen-Bot pflegen (nur Leitung): eigene Fragen in settings.faq, Standardfragen an/aus ---------- */
const FAQ_WHO = [["alle","Alle"],["creator","Nur Creator"],["staff","Nur Manager & Leitung"]];
function faqView(){
  if (S.real?.role!=="lead") return `<div class="panel"><p class="muted">Nur für die Agenturleitung.</p></div>`;
  const D=faqData(), d=S.faqDraft||{}, ed=d.id?D.items.find(x=>x.id===d.id):null, ro=!!S.viewAs;
  const whoL=w=>(FAQ_WHO.find(x=>x[0]===(w||"alle"))||FAQ_WHO[0])[1];
  return `<div class="stack"><span class="eyebrow">Agenturleitung</span><h1>Fragen-<em>Bot</em></h1>
    <p class="muted">Hier legst du die Fragen an, die euch oft gestellt werden. Der Bot (das „?“ oben in der App) findet die passende Antwort, wenn jemand ähnlich fragt. Deine Fragen stehen immer vor den Standardfragen. Kostenlos, ohne KI.</p></div>
  <div class="panel stack" id="faq-form"><h2>${ed?"Frage bearbeiten":"Neue Frage"}</h2>
    <label class="f" for="faq-q">Frage<input id="faq-q" type="text" maxlength="160" placeholder="z. B. Wann wird die Live-Belohnung ausgezahlt?" value="${esc(d.q||"")}"></label>
    <label class="f" for="faq-a">Antwort<textarea id="faq-a" rows="4" maxlength="1200" placeholder="Kurz und klar, so wie ihr es im Chat erklären würdet.">${esc(d.a||"")}</textarea></label>
    <label class="f" for="faq-k">Stichwörter (optional, mit Komma getrennt)<input id="faq-k" type="text" maxlength="300" placeholder="z. B. auszahlung, belohnung, wann, geschenk" value="${esc(d.k||"")}"></label>
    <small class="muted" style="margin-top:-6px">Wörter, die Leute benutzen könnten, wenn sie danach fragen. Die Wörter aus der Frage zählen automatisch mit.</small>
    <label class="f" for="faq-who">Wer bekommt die Antwort?<select id="faq-who">${FAQ_WHO.map(([v,l])=>`<option value="${v}" ${(d.who||"alle")===v?"selected":""}>${l}</option>`).join("")}</select></label>
    <div class="actions"><button class="btn small" id="faq-save" ${ro?"disabled":""}>${ed?"Änderung speichern":"Frage hinzufügen"}</button>${ed||d.q?`<button class="btn small ghost" id="faq-cancel">Abbrechen</button>`:""}<button class="btn small ghost" id="faq-test">${ic("i-chat")} Bot testen</button></div></div>
  ${window.fvLeadBox?.()||""}
  <div class="sec"><span>Eure Fragen</span><small>${D.items.length}</small></div>
  ${D.items.length?`<div class="list">${D.items.map(x=>`<div class="row"><div class="head"><b>${esc(x.q)}</b><span class="tag">${whoL(x.who)}</span></div><p class="feedback">${esc(x.a)}</p>${x.k?`<small class="muted">Stichwörter: ${esc(x.k)}</small>`:""}
    <div class="actions"><button class="btn small ghost" data-faqedit="${esc(x.id)}">Bearbeiten</button><button class="btn small danger" data-faqdel="${esc(x.id)}" ${ro?"disabled":""}>${S.confirmDelete==="faq"+x.id?"Wirklich löschen?":"Löschen"}</button></div></div>`).join("")}</div>`
    :`<div class="panel"><p class="muted" style="margin:0">Noch keine eigenen Fragen. Tipp: Bei „Sag's uns“ kannst du eine Nachricht mit „In den Bot“ direkt hierher übernehmen.</p></div>`}
  <div class="sec"><span>Standardfragen</span><small>${(window.LDA_FAQ||[]).length-D.off.length} an</small></div>
  <p class="muted" style="margin:-4px 0 0">Diese Antworten sind schon eingebaut. Passt eine nicht, schalte sie aus und leg oben eine eigene an.</p>
  <div class="list">${(window.LDA_FAQ||[]).map(f=>{ const off=D.off.includes(f.q); return `<details class="row faqstd ${off?"off":""}"><summary><b>${esc(f.q)}</b><span class="tag ${off?"":"ok"}">${off?"aus":"an"}</span></summary><p class="feedback">${esc(f.a)}</p>
    <div class="actions"><button class="btn small ghost" data-faqoff="${esc(f.q)}" ${ro?"disabled":""}>${off?"Wieder einschalten":"Ausschalten"}</button><button class="btn small ghost" data-faqcopy="${esc(f.q)}">Als eigene Frage bearbeiten</button></div></details>`; }).join("")}</div>`;
}
async function faqStore(D, msg){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const v=JSON.stringify(D);
  if (!window.__DEMO){ const r=await sb.from("settings").upsert({ key:"faq", value:v }, { onConflict:"key" }); if (r.error) return fail(r.error); }
  S.settings.faq=v; render(true); toast(msg);
}
function faqSave(){
  const q=$("#faq-q").value.trim(), a=$("#faq-a").value.trim(), k=$("#faq-k").value.trim(), who=$("#faq-who").value;
  if (q.length<5 || a.length<5) return toast("Bitte Frage und Antwort eintragen.");
  const D=faqData(), id=S.faqDraft?.id;
  if (id){ const x=D.items.find(y=>y.id===id); if (x) Object.assign(x,{ q, a, k, who }); }
  else D.items.unshift({ id:"f"+Date.now().toString(36), q, a, k, who });
  S.faqDraft=null; faqStore(D, id?"Gespeichert ✓":"Frage hinzugefügt ✓");
}
function faqDraftSet(d){ S.faqDraft=d; render(true); $("#faq-form")?.scrollIntoView({ behavior:"smooth", block:"start" }); }
/* ---------- Fenster (Sheet) ---------- */
function sheet(html, center, locked){
  let w=$("#sheet");
  if (!w){ w=document.createElement("div"); w.id="sheet"; w.className="sheetwrap"; document.body.appendChild(w); }
  w.classList.toggle("center", !!center);
  /* locked: Fenster lässt sich nicht wegklicken, nur über die Knöpfe darin (z. B. Rookie-Quiz-Pop-up, Zofy 8.12.) */
  if (locked) w.dataset.lock="1"; else delete w.dataset.lock;
  w.innerHTML=`<div class="sheet panel stack" role="dialog" aria-modal="true">${locked?"":`<button class="x" id="sheet-x" aria-label="Schließen">✕</button>`}${html}</div>`;
  requestAnimationFrame(()=>w.classList.add("show")); document.body.classList.add("noscroll");
  hydrate().catch(console.error); frameVids();
}
function closeSheet(force){ const w=$("#sheet"); if (w && w.dataset.lock && force!==true) return; if (w){ delete w.dataset.lock; w.classList.remove("show"); document.body.classList.remove("noscroll"); } }

/* ---------- Kalender ---------- */
const MONTHS = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const KIND = { tiktok:"TikTok-Kampagne", livedream:"LIVEdream-Kampagne", termin:"Termin" };
const pd = s => { const [y,m,d]=String(s).slice(0,10).split("-").map(Number); return new Date(y,m-1,d); };
const fmtDate = s => { const d=pd(s); return `${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`; };
const fmtRange = c => c.starts===c.ends ? fmtDate(c.starts) : `${fmtDate(c.starts)} bis ${fmtDate(c.ends)}`;
const linkify = t => esc(t).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g,"<br>");
const isDraft = c => c.status==="draft";
/* App-eigene Aktionen (Zofy 9.12.): Module tragen sich selbst in den Kalender ein, über window.APP_CAMPAIGNS (Liste von
   Funktionen, die Einträge liefern: { id:"app-…", kind:"livedream", title, starts, ends, body, go:[Knopftext, Tab] }).
   Sie stehen nicht in der Datenbank, zählen nicht als „Kampagne lesen“ (keine EP) und sind nicht bearbeitbar. */
const appCals = () => (window.APP_CAMPAIGNS||[]).flatMap(f=>{ try { return f()||[]; } catch(e){ return []; } }).map(c=>({ audience:"all", status:"live", ...c, app:true }));
function calItems(scope){
  const live=[...S.cal.filter(c=>!isDraft(c)), ...appCals()];
  if (scope==="lead") return live.filter(c=>c.audience==="lead" || (S.calShowCamp!==false && c.audience==="all"));
  return live.filter(c=>c.audience==="all");
}
function calDrafts(){
  const ds=S.cal.filter(isDraft).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  if (!ds.length) return "";
  return `<div class="panel stack drafts"><div class="wkh"><span>NEU AUS LARK · ZUR FREIGABE</span><small class="muted">${ds.length}</small></div>
    <p class="muted" style="margin:0">Der Lark-Bot hat diese Kampagnen erkannt. Kurz prüfen, dann freigeben. Erst danach sehen die Creator sie.</p>
    ${ds.map(c=>`<div class="draft">${calCard(c)}<div class="actions"><button class="btn small gold" data-calok="${esc(c.id)}">Freigeben</button><button class="btn small ghost" data-caledit="${esc(c.id)}">Bearbeiten</button></div></div>`).join("")}</div>`;
}
async function calApprove(id){
  const r=await sb.from("calendar").update({ status:"live" }).eq("id",id); if (r.error) return fail(r.error);
  closeSheet(); await refresh(); render(true); toast("Freigegeben. Die Creator sehen die Kampagne jetzt.");
}
function calMonth(){ if (!S.calMonth){ const n=new Date(); S.calMonth=new Date(n.getFullYear(), n.getMonth(), 1); } return S.calMonth; }
function calGrid(items){
  const m0=calMonth(), y=m0.getFullYear(), mo=m0.getMonth();
  const first=new Date(y,mo,1), start=new Date(first); start.setDate(1-((first.getDay()+6)%7));
  const today=isoDay(new Date());
  let h=`<div class="cal"><div class="calhead"><button class="chip" data-calnav="-1" aria-label="Vorheriger Monat">‹</button><b>${MONTHS[mo]} ${y}</b><button class="chip" data-calnav="1" aria-label="Nächster Monat">›</button></div>
    <div class="caldow">${["Mo","Di","Mi","Do","Fr","Sa","So"].map(d=>`<span>${d}</span>`).join("")}</div>`;
  for (let w=0; w<6; w++){
    const ws=new Date(start); ws.setDate(start.getDate()+w*7);
    if (w>3 && ws.getMonth()!==mo) break;
    const we=new Date(ws); we.setDate(ws.getDate()+6);
    const segs=items.filter(c=>pd(c.starts)<=we && pd(c.ends)>=ws).sort((a,b)=>a.starts.localeCompare(b.starts)||b.ends.localeCompare(a.ends));
    const lanes=[]; const placed=segs.map(c=>{
      const s=Math.max(0,Math.round((pd(c.starts)-ws)/DAY)), e=Math.min(6,Math.round((pd(c.ends)-ws)/DAY));
      let l=lanes.findIndex(end=>end<s); if (l<0){ l=lanes.length; lanes.push(e); } else lanes[l]=e;
      return { c, s, e, l };
    });
    const shown=placed.filter(p=>p.l<3), more=Array(7).fill(0); placed.filter(p=>p.l>=3).forEach(p=>{ for(let i=p.s;i<=p.e;i++) more[i]++; });
    h += `<div class="calweek" style="--lanes:${Math.min(3,lanes.length)}">`;
    for (let i=0;i<7;i++){ const d=new Date(ws); d.setDate(ws.getDate()+i);
      h += `<span class="calday ${d.getMonth()!==mo?"out":""} ${isoDay(d)===today?"today":""}" style="grid-column:${i+1}">${d.getDate()}${more[i]?`<small>+${more[i]}</small>`:""}</span>`; }
    h += shown.map(p=>`<button class="calbar k-${p.c.kind} ${pd(p.c.starts)<ws?"cont":""} ${pd(p.c.ends)>we?"goes":""}" style="grid-column:${p.s+1}/${p.e+2};grid-row:${p.l+2}" data-cal="${esc(p.c.id)}" title="${esc(p.c.title)}">${esc(p.c.title)}</button>`).join("");
    h += `</div>`;
  }
  return h + `</div>`;
}
/* Alle Fotos einer Kampagne (update-62: Spalte images; altes Einzelbild image bleibt als erstes/Vorschau, auch der Lark-Bot setzt nur image) */
const calImgs = c => { const xs=list(c?.images).filter(Boolean); if (c?.image && !xs.includes(c.image)) xs.unshift(c.image); return xs; };
/* Fotostreifen für Pop-ups: großes erstes Foto, darunter die weiteren; Tippen öffnet den Betrachter zum Blättern (nur ansehen) */
function galleryHtml(paths, title){
  if (!paths.length) return "";
  const all=paths.join("\n");
  return `<div class="calgal">${paths.map((p,i)=>`<button type="button" data-viewset="${esc(all)}" data-vi="${i}" data-vt="${esc(title)}" aria-label="Foto ${i+1} von ${paths.length} ansehen"><img data-cimg="${esc(p)}" alt="">${i===0&&paths.length>1?`<span class="more">${paths.length} Fotos</span>`:""}</button>`).join("")}</div>`;
}
function calCard(c){
  const im=calImgs(c);
  return `<button class="doc calitem" data-cal="${esc(c.id)}">${im[0]?`<img class="thumb" data-cimg="${esc(im[0])}" alt="">`:`<span class="thumb k-${c.kind}"></span>`}
    <span><b>${esc(c.title)}</b><small class="muted">${KIND[c.kind]||""} · ${esc(fmtRange(c))}${c.at_time?" · "+esc(c.at_time):""}${im.length>1?` · ${im.length} Fotos`:""}</small></span></button>`;
}
function calLists(items){
  const t=isoDay(new Date()), now=items.filter(c=>c.starts<=t && c.ends>=t), soon=items.filter(c=>c.starts>t).sort((a,b)=>a.starts.localeCompare(b.starts)), past=items.filter(c=>c.ends<t).sort((a,b)=>b.ends.localeCompare(a.ends));
  const blk=(l,xs,sub)=>xs.length?`<div class="wkh"><span>${l}</span><small class="muted">${sub}</small></div><div class="extras">${xs.map(calCard).join("")}</div>`:"";
  return blk("LÄUFT GERADE",now,`${now.length}`) + blk("KOMMT BALD",soon,`${soon.length}`)
    + (past.length?`<details class="past"><summary>Vorbei (${past.length})</summary><div class="extras">${past.slice(0,30).map(calCard).join("")}</div></details>`:"")
    + (!items.length?`<div class="panel"><p class="muted">Noch keine Einträge.</p></div>`:"");
}
function calForm(scope){
  const e=S.calEdit && S.cal.find(c=>c.id===S.calEdit), d=e||S.calDraft||{}, termin=scope==="lead";
  if (!S.calOpen && !e) return `<button class="btn small" id="cal-new">${termin?"＋ Termin eintragen":"＋ Kampagne eintragen"}</button>`;
  return `<div class="panel stack calform"><h2>${e?"Eintrag bearbeiten":termin?"Neuer Termin":"Neue Kampagne"}</h2>
    ${!e&&!termin?`<label class="f" for="cf-paste">Nachricht aus Lark einfügen (optional)<textarea id="cf-paste" placeholder="Einfach die ganze Nachricht hier reinkopieren. Titel, Daten und Link werden erkannt."></textarea></label>
    <button class="btn small ghost" id="cf-parse">Erkennen</button>`:""}
    <div class="grid2"><label class="f" for="cf-title">Titel<input id="cf-title" type="text" maxlength="200" value="${esc(d.title||"")}"></label>
    <label class="f" for="cf-kind">Art<select id="cf-kind">${(termin?["termin","tiktok","livedream"]:["tiktok","livedream","termin"]).map(k=>`<option value="${k}" ${(d.kind||(termin?"termin":"tiktok"))===k?"selected":""}>${KIND[k]}</option>`).join("")}</select></label>
    <label class="f" for="cf-start">Von<input id="cf-start" type="date" value="${esc(d.starts||"")}"></label>
    <label class="f" for="cf-end">Bis<input id="cf-end" type="date" value="${esc(d.ends||"")}"></label>
    ${true?`<label class="f" for="cf-time">Uhrzeit (optional)<input id="cf-time" type="text" placeholder="z. B. 14:00" value="${esc(d.at_time||"")}"></label>`:""}
    <label class="f" for="cf-link">Link (optional)<input id="cf-link" type="url" value="${esc(d.link||"")}"></label></div>
    <label class="f" for="cf-body">Infos${termin?"":" für die Creator"}<textarea id="cf-body" maxlength="8000">${esc(d.body||"")}</textarea></label>
    ${(()=>{ const keep=e?(S.calKeep?.id===e.id?S.calKeep.list:calImgs(e)):[];
      return keep.length?`<div class="stack" style="gap:6px"><small class="muted">Fotos dieser Kampagne (× nimmt eins raus, wird beim Speichern übernommen)</small><div class="imgedit" id="cf-keep">${keep.map((p,i)=>`<span data-kp="${esc(p)}"><img data-cimg="${esc(p)}" alt="">${i===0?"<em>Vorschau</em>":""}<button type="button" data-cfimgx="${esc(p)}" aria-label="Foto entfernen">×</button></span>`).join("")}</div></div>`:""; })()}
    <label class="f" for="cf-img">${e&&calImgs(e).length?"Weitere Fotos hinzufügen (optional)":"Fotos (optional, du kannst mehrere auswählen)"}<input id="cf-img" type="file" accept="image/*" multiple></label>
    ${S.noUpd62&&!termin?`<p class="muted" style="margin:0;font-size:12.5px">Mehrere Fotos pro Kampagne gehen, sobald update-62 in Supabase gelaufen ist. Bis dahin wird nur ein Foto gespeichert.</p>`:""}
    <input type="hidden" id="cf-aud" value="${termin?(e?.audience||"lead"):"all"}">
    ${termin?`<label class="qopt" style="font-size:13px;color:var(--soft)"><input type="checkbox" id="cf-public" ${(e?.audience||"lead")==="all"?"checked":""}> Auch für alle Creator im Kalender zeigen</label>`:""}
    <div class="actions">${e&&isDraft(e)?`<button class="btn small gold" id="cf-saveok">Speichern + freigeben</button>`:""}<button class="btn small ${e&&isDraft(e)?"ghost":"gold"}" id="cf-save">Speichern</button><button class="btn small ghost" id="cf-cancel">Abbrechen</button>
    ${e?`<button class="btn small danger" id="cf-del">${S.confirmDelete==="cal:"+e.id?"Wirklich löschen?":"Löschen"}</button>`:""}</div></div>`;
}
function calendarView(){
  calMarkSeen();
  const lead=S.me.role==="lead", items=calItems("all");
  let h=`<div class="stack"><span class="eyebrow">LIVEdream Academy</span><h1>Kampagnen-<em>Kalender</em></h1>
    <p class="muted">Alle TikTok- und LIVEdream-Kampagnen auf einen Blick. Tipp auf eine Kampagne für alle Infos.</p></div>`;
  h += termTeaser();
  if (S.noUpd7) return h + `<div class="panel"><p class="err">${lead?"Zuerst update-7.sql in Supabase ausführen.":"Der Kalender kommt bald."}</p></div>`;
  h += `<div class="legend"><span><i class="k-tiktok"></i>TikTok</span><span><i class="k-livedream"></i>LIVEdream</span></div>`;
  if (lead) h += calDrafts() + calForm("all");
  return h + calGrid(items) + calLists(items);
}
function openCal(id){
  const c=S.cal.find(x=>String(x.id)===String(id)) || appCals().find(x=>x.id===id); if (!c) return;
  if (c.audience==="all" && !isDraft(c) && !c.app) award("camp", String(c.id)).then(n=>{ if(n) render(true); });
  const lead=S.me.role==="lead" && !S.viewAs && !c.app;
  sheet(`${galleryHtml(calImgs(c), c.title)}
    <div class="sh"><span class="eyebrow">${KIND[c.kind]||""}${c.audience==="lead"?" · nur Führung":""}${isDraft(c)?" · Entwurf aus Lark":""}</span><h2>${esc(c.title)}</h2></div>
    <p class="caldates">📅 ${esc(fmtRange(c))}${c.at_time?` · ${esc(c.at_time)}`:""}</p>
    ${c.body?`<div class="legaltext">${linkify(c.body)}</div>`:""}
    ${c.link?`<a class="btn" href="${esc(c.link)}" target="_blank" rel="noopener">Zur Kampagne</a>`:""}
    ${c.go?`<button class="btn gold" data-tab="${esc(c.go[1])}" data-calgo="1">${esc(c.go[0])}</button>`:""}
    ${lead&&isDraft(c)?`<button class="btn small gold" data-calok="${esc(c.id)}">Freigeben</button>`:""}
    ${lead?`<button class="btn small ghost" data-caledit="${esc(c.id)}">Bearbeiten</button>`:""}`);
  hydrate().catch(console.error);
}
/* Knopf in einem App-Eintrag (z. B. „Zur Startseite“): Fenster schließen, der Tab-Wechsel läuft wie gewohnt über data-tab */
document.addEventListener("click", e=>{ if (e.target.closest("[data-calgo]")) closeSheet(); }, true);
const MONTH_RX = { jan:0, januar:0, feb:1, februar:1, "mär":2, maerz:2, "märz":2, mar:2, march:2, apr:3, april:3, mai:4, may:4, jun:5, juni:5, june:5, jul:6, juli:6, july:6, aug:7, august:7, sep:8, sept:8, september:8, okt:9, oct:9, oktober:9, october:9, nov:10, november:10, dez:11, dec:11, dezember:11, december:11 };
function parseLark(text){
  const t=String(text||""), out={ body:t.trim() };
  const link=t.match(/https?:\/\/[^\s)\]>]+/); if (link) out.link=link[0];
  const lines=t.split(/\n/).map(l=>l.replace(/[*#_`【】\[\]]/g,"").replace(/^[^\p{L}\p{N}]+/u,"").trim()).filter(l=>l && !/^https?:/.test(l));
  const skip=/^(hi|hallo|hey|liebe|hello)\b|neue kampagne|new campaign|^(start|end)datum|^zeitraum|^für wen|^from\b/i, tl=lines.find(l=>!skip.test(l)&&l.length>2)||lines[0];
  if (tl) out.title=tl.replace(/\s*[:：]\s*$/,"").slice(0,120);
  const now=new Date(), ds=[];
  const add=(y,m,d)=>{ if (m<0||m>11||d<1||d>31) return; let yy=y?(y<100?2000+y:y):now.getFullYear(); let dt=new Date(yy,m,d); if (!y && dt<new Date(now.getFullYear(),now.getMonth()-2,1)) dt=new Date(yy+1,m,d); ds.push({ dt, i:ds.length }); };
  let mm; const rx=/(\d{4})-(\d{2})-(\d{2})|(\d{1,2})\.\s?(\d{1,2})\.(\d{2,4})?|(\d{1,2})\.?\s+([A-Za-zÄÖÜäöü]{3,9})\.?(?:\s+(\d{4}))?|([A-Za-z]{3,9})\.?\s+(\d{1,2})(?!\d)(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?|(\d{4})\/(\d{1,2})\/(\d{1,2})|(\d{1,2})\/(\d{1,2})\/(\d{4})/g;
  while ((mm=rx.exec(t))){
    if (mm[1]) add(+mm[1],+mm[2]-1,+mm[3]);
    else if (mm[4]) add(mm[6]?+mm[6]:0,+mm[5]-1,+mm[4]);
    else if (mm[7]){ const k=MONTH_RX[mm[8].toLowerCase()]; if (k!==undefined) add(mm[9]?+mm[9]:0,k,+mm[7]); }
    else if (mm[10]){ const k=MONTH_RX[mm[10].toLowerCase()]; if (k!==undefined) add(mm[12]?+mm[12]:0,k,+mm[11]); }
    else if (mm[13]) add(+mm[13],+mm[14]-1,+mm[15]);
    else if (mm[16]) add(+mm[18],+mm[17]-1,+mm[16]);
  }
  if (ds.length){ const s=ds.map(x=>x.dt).sort((a,b)=>a-b); out.starts=isoDay(s[0]); out.ends=isoDay(s[s.length-1]); }
  out.kind=/livedream|agentur intern|unsere eigene/i.test(t)?"livedream":"tiktok";
  return out;
}
function calRead(){
  const g=id=>($("#"+id)?.value||"").trim();
  return { title:g("cf-title"), kind:g("cf-kind"), starts:g("cf-start"), ends:g("cf-end")||g("cf-start"), at_time:g("cf-time")||null, link:g("cf-link")||null, body:g("cf-body")||null,
    audience: $("#cf-public") ? ($("#cf-public").checked?"all":"lead") : g("cf-aud") };
}
async function calSave(approve){
  const row=calRead(), fs=[...($("#cf-img")?.files||[])]; if (approve) row.status="live";
  const ed=S.calEdit && S.cal.find(c=>c.id===S.calEdit), keep=ed?(S.calKeep?.id===ed.id?S.calKeep.list:calImgs(ed)):[];
  if (!row.title) return toast("Bitte einen Titel eingeben.");
  if (!row.starts) return toast("Bitte das Startdatum eintragen.");
  if (row.ends<row.starts) return toast("„Bis“ liegt vor „Von“.");
  if (row.link && !/^https?:\/\//.test(row.link)) row.link="https://"+row.link;
  try{
    $("#cf-save").disabled=true;
    if (fs.some(f=>f.size>MAX_FILE)) throw new Error("Ein Bild ist größer als 50 MB.");
    /* ohne update-62 gibt es nur ein Bild pro Kampagne (ein neues ersetzt das alte) */
    const todo=S.noUpd62 ? fs.slice(0,1) : fs;
    if (todo.length<fs.length) toast("Mehrere Fotos gehen erst nach update-62. Ich speichere nur ein Foto.");
    const added=[];
    for (const [i,f0] of todo.entries()){
      if (todo.length>1) $("#cf-save").textContent=`Foto ${i+1} von ${todo.length} …`;
      const s=await slimUpload(f0);   /* Bilder werden verkleinert (spart Datenvolumen) */
      const p=`kalender-${Date.now()}-${i}-${s.name.normalize("NFKD").replace(/[^\w.\-]+/g,"_").slice(-50)}`;
      const u=await sb.storage.from("unterlagen").upload(p,s.blob,{ contentType:s.type||undefined }); if (u.error) throw u.error; added.push(p); }
    const imgs=S.noUpd62 ? (added.length?added:keep.slice(0,1)) : [...keep, ...added];
    if (ed || imgs.length) row.image=imgs[0]||null;
    if (!S.noUpd62) row.images=imgs.length?imgs:null;
    const r = S.calEdit ? await sb.from("calendar").update(row).eq("id",S.calEdit) : await sb.from("calendar").insert({ ...row, created_by:S.real.email });
    if (r.error) throw r.error;
    /* herausgenommene Fotos auch im Speicher löschen */
    const gone=ed?calImgs(ed).filter(p=>!imgs.includes(p)):[]; if (gone.length) sb.storage.from("unterlagen").remove(gone).catch(()=>{});
    S.calEdit=null; S.calKeep=null; S.calOpen=false; S.calDraft=null; S.calMonth=new Date(pd(row.starts).getFullYear(), pd(row.starts).getMonth(), 1);
    await refresh(); render(true); toast(approve?"Gespeichert und freigegeben.":"Gespeichert.");
  } catch(err){ const b=$("#cf-save"); if(b){ b.disabled=false; b.textContent="Speichern"; } fail(err); }
}
async function calDelete(){
  const id=S.calEdit, k="cal:"+id; if (S.confirmDelete!==k){ S.calDraft=calRead(); S.confirmDelete=k; return render(true); }
  S.confirmDelete=null; const c=S.cal.find(x=>x.id===id);
  const r=await sb.from("calendar").delete().eq("id",id); if (r.error) return fail(r.error);
  if (calImgs(c).length) sb.storage.from("unterlagen").remove(calImgs(c)).catch(()=>{});
  S.calEdit=null; S.calKeep=null; S.calDraft=null; await refresh(); render(true); toast("Gelöscht.");
}

/* ---------- Führung: To-dos + Kalender ---------- */
const PRIO = { 1:["Hoch","err"], 2:["Mittel","gold"], 3:["Niedrig",""] };
const leads = () => S.members.filter(m=>m.role==="lead");
function taskRow(t){
  const today=isoDay(new Date()), late=t.due && !t.done_at && t.due<today, o=member(t.owner_email);
  return `<div class="row task ${t.done_at?"done":""}"><div class="head"><button class="tick" data-tdone="${esc(t.id)}" aria-pressed="${!!t.done_at}" aria-label="Erledigt">${t.done_at?"✓":""}</button>
    <b>${esc(t.title)}</b><span class="tag ${PRIO[t.priority]?.[1]||""}">${PRIO[t.priority]?.[0]||""}</span></div>
    <small class="muted">${o?"👤 "+esc(firstName(o)):"👤 offen"}${t.due?` · <span class="${late?"late":""}">📅 ${esc(fmtDate(t.due))}${late?" (überfällig)":""}</span>`:""}${t.done_at?` · erledigt ${fmtAgo(t.done_at)}`:""}</small>
    ${t.note?`<p class="feedback">${linkify(t.note)}</p>`:""}
    <div class="actions"><button class="chip" data-tedit="${esc(t.id)}">Bearbeiten</button><button class="chip" data-tdel="${esc(t.id)}">${S.confirmDelete==="t:"+t.id?"Wirklich löschen?":"Löschen"}</button></div></div>`;
}
function taskForm(){
  const e=S.taskEdit && S.tasks.find(t=>t.id===S.taskEdit), d=e||{};
  if (!S.taskOpen && !e) return `<button class="btn small" id="t-new">＋ Aufgabe</button>`;
  const areas=[...new Set(S.tasks.map(t=>t.area).concat(["Allgemein","Creator","Manager","Kampagnen","Finanzen","Website","Academy"]))];
  return `<div class="panel stack"><h2>${e?"Aufgabe bearbeiten":"Neue Aufgabe"}</h2>
    <label class="f" for="t-title">Was ist zu tun?<input id="t-title" type="text" maxlength="300" value="${esc(d.title||"")}"></label>
    <div class="grid2"><label class="f" for="t-area">Themenbereich<input id="t-area" type="text" list="t-areas" value="${esc(d.area||S.taskArea||"Allgemein")}"><datalist id="t-areas">${areas.map(a=>`<option value="${esc(a)}">`).join("")}</datalist></label>
    <label class="f" for="t-owner">Verantwortlich<select id="t-owner"><option value="">–</option>${leads().map(m=>`<option value="${esc(m.email)}" ${(d.owner_email||(!e?S.real.email:""))===m.email?"selected":""}>${esc(m.name||m.email)}</option>`).join("")}</select></label>
    <label class="f" for="t-due">Bis wann?<input id="t-due" type="date" value="${esc(d.due||"")}"></label>
    <label class="f" for="t-prio">Priorität<select id="t-prio">${[1,2,3].map(p=>`<option value="${p}" ${(d.priority||2)===p?"selected":""}>${PRIO[p][0]}</option>`).join("")}</select></label></div>
    <label class="f" for="t-note">Notiz (optional)<textarea id="t-note" maxlength="4000">${esc(d.note||"")}</textarea></label>
    <div class="actions"><button class="btn small gold" id="t-save">Speichern</button><button class="btn small ghost" id="t-cancel">Abbrechen</button></div></div>`;
}
function leadView(){
  let h=`<div class="stack"><span class="eyebrow">Nur Geschäftsführung</span><h1><em>Führung</em></h1><p class="muted">Eure Aufgaben und Termine. Sehen nur Zofy, Schlauchi und Nik.</p></div>`;
  if (S.noUpd7) return h + `<div class="panel"><p class="err">Zuerst update-7.sql in Supabase ausführen.</p></div>`;
  const f=S.taskFilter||"offen", me=S.real.email, today=isoDay(new Date());
  const open=S.tasks.filter(t=>!t.done_at);
  const xs=S.tasks.filter(t=> f==="erledigt" ? t.done_at : !t.done_at && (f!=="meine" || t.owner_email===me))
    .sort((a,b)=> f==="erledigt" ? String(b.done_at).localeCompare(String(a.done_at)) : (a.priority-b.priority) || String(a.due||"9").localeCompare(String(b.due||"9")));
  h += `<div class="score"><div class="panel stat"><b>${open.length}</b><small>offen</small></div><div class="panel stat"><b>${open.filter(t=>t.owner_email===me).length}</b><small>für mich</small></div><div class="panel stat"><b class="${open.some(t=>t.due&&t.due<today)?"late":""}">${open.filter(t=>t.due&&t.due<today).length}</b><small>überfällig</small></div></div>
    <div class="sh"><span class="eyebrow">To-dos</span><h2>Aufgaben</h2></div>
    <div class="seg" role="group">${[["offen","Alle offenen"],["meine","Meine"],["erledigt","Erledigt"]].map(([v,l])=>`<button data-tfilter="${v}" aria-pressed="${f===v}">${l}</button>`).join("")}</div>
    ${taskForm()}`;
  const groups={}; xs.forEach(t=>{ (groups[t.area||"Allgemein"] ||= []).push(t); });
  const keys=Object.keys(groups).sort((a,b)=>a.localeCompare(b));
  h += keys.length ? keys.map(k=>`<div class="wkh"><span>${esc(k.toUpperCase())}</span><small class="muted">${groups[k].length}</small></div><div class="list">${groups[k].map(taskRow).join("")}</div>`).join("")
    : `<div class="panel"><p class="muted">${f==="erledigt"?"Noch nichts erledigt.":"Keine offenen Aufgaben. 🎉"}</p></div>`;
  const items=calItems("lead");
  h += `<div class="sh" style="margin-top:12px"><span class="eyebrow">Nur Führung</span><h2>Termine</h2></div>
    <label class="qopt" style="font-size:13px;color:var(--soft)"><input type="checkbox" id="cal-showcamp" ${S.calShowCamp!==false?"checked":""}> Kampagnen mit anzeigen</label>
    <div class="legend"><span><i class="k-termin"></i>Termin</span><span><i class="k-tiktok"></i>TikTok</span><span><i class="k-livedream"></i>LIVEdream</span></div>
    ${calForm("lead")}${calGrid(items)}${calLists(items.filter(c=>c.audience==="lead"))}`;
  return h;
}
async function taskSave(){
  const g=id=>($("#"+id)?.value||"").trim();
  const row={ title:g("t-title"), area:g("t-area")||"Allgemein", owner_email:g("t-owner")||null, due:g("t-due")||null, priority:+g("t-prio")||2, note:g("t-note")||null };
  if (!row.title) return toast("Bitte die Aufgabe eintragen.");
  const r = S.taskEdit ? await sb.from("tasks").update(row).eq("id",S.taskEdit) : await sb.from("tasks").insert({ ...row, created_by:S.real.email });
  if (r.error) return fail(r.error);
  S.taskEdit=null; S.taskOpen=false; S.taskArea=row.area; await refresh(); render(true); toast("Gespeichert.");
}
async function taskToggle(id){
  const t=S.tasks.find(x=>x.id===id); if (!t) return;
  const r=await sb.from("tasks").update({ done_at: t.done_at?null:new Date().toISOString() }).eq("id",id); if (r.error) return fail(r.error);
  await refresh(); render(true); if (!t.done_at) toast("Erledigt ✓");
}
async function taskDelete(id){
  const k="t:"+id; if (S.confirmDelete!==k){ S.confirmDelete=k; return render(true); }
  S.confirmDelete=null; const r=await sb.from("tasks").delete().eq("id",id); if (r.error) return fail(r.error);
  await refresh(); render(true); toast("Gelöscht.");
}

/* ---------- TikTok-Liste (Zugang) ---------- */
const normH = h => String(h||"").trim().replace(/^@/,"").toLowerCase();
function parseRoster(text){
  const staff=S.members.filter(isStaff), rows=[], warn=[];
  const lines=String(text||"").replace(/\r/g,"").split("\n").map(l=>l.trim()).filter(Boolean);
  lines.forEach((l,i)=>{
    const c=l.split(/\t|;|,/).map(x=>x.trim().replace(/^"|"$/g,""));
    if (i===0 && /tiktok|handle|manager|bootcamp/i.test(l) && !/^@/.test(c[0])) return;
    const handle=normH(c[0]); if (!handle || /\s/.test(handle)) { if(handle) warn.push(`Zeile ${i+1}: „${c[0]}“ ist kein TikTok-Name`); return; }
    const row={ handle };
    if (c[1]){ const m=staff.find(x=>lc(x.name)===lc(c[1])||x.email===lc(c[1])||lc(x.name).split(" ")[0]===lc(c[1])); if (m) row.manager_email=m.email; else warn.push(`@${handle}: Manager „${c[1]}“ nicht gefunden`); }
    if (c[2]) row.bootcamp=/^(ja|j|yes|y|x|1|true|bootcamp)$/i.test(c[2]);
    rows.push(row);
  });
  return { rows, warn };
}
function rosterPreview(){
  const { rows, warn }=parseRoster($("#ro-text").value), replace=$("#ro-replace").checked;
  if (!rows.length) return toast("Keine TikTok-Namen gefunden.");
  const now=new Set(S.roster.map(r=>r.handle)), inList=new Set(rows.map(r=>r.handle));
  const neu=rows.filter(r=>!now.has(r.handle)).length, gone=replace?S.roster.filter(r=>!inList.has(r.handle)):[];
  S.rosterPreview={ rows, warn, replace, neu, gone, text:$("#ro-text").value }; render(true);
}
async function rosterApply(){
  const P=S.rosterPreview; if(!P) return;
  const { data, error }=await sb.rpc("import_roster",{ rows:P.rows, replace_all:P.replace });
  if (error) return fail(error);
  S.rosterPreview=null; await refresh(); render(true); toast(`Liste übernommen (${data} Namen).`);
}
async function rosterAddOne(){
  const raw=$("#ro-one-handle").value, h=normH(raw), mgr=$("#ro-one-mgr").value;
  if (!h || /\s/.test(h)) return toast("Bitte einen TikTok-Namen ohne Leerzeichen eintragen.");
  const had=S.roster.some(r=>r.handle===h), row={ handle:h }; if (mgr) row.manager_email=mgr;
  const { error }=await sb.rpc("import_roster",{ rows:[row], replace_all:false }); if(error) return fail(error);
  await refresh(); render(true);
  toast(had?`@${h} war schon auf der Liste${mgr?", Manager aktualisiert":""}.`:`@${h} ist auf der Liste und kann sich jetzt registrieren.`);
}
async function rosterToggle(h){
  const r=S.roster.find(x=>x.handle===h); if(!r) return;
  const { error }=await sb.rpc("import_roster",{ rows:[{ handle:h, bootcamp:!r.bootcamp }], replace_all:false }); if(error) return fail(error);
  await refresh(); render(true);
}
async function rosterDelete(h){
  const k="ro:"+h; if (S.confirmDelete!==k){ S.confirmDelete=k; return render(true); }
  S.confirmDelete=null; const { error }=await sb.from("roster").delete().eq("handle",h); if(error) return fail(error);
  await refresh(); render(true); toast(`@${h} hat keinen Zugang mehr.`);
}
function rosterPanel(){
  if (S.noRoster) return `<div class="panel"><p class="err">Für die TikTok-Liste zuerst update-6.sql in Supabase ausführen.</p></div>`;
  const P=S.rosterPreview, reg=h=>allCreators().find(m=>normH(m.handle)===h);
  let h=`<div class="panel stack"><h2>TikTok-Liste <small class="muted">(${S.roster.length})</small></h2>
    <p class="muted">Nur wer auf dieser Liste steht, kann sich registrieren und die Academy nutzen. <b>Neu im Monat dazugekommen?</b> Hier einfach eintragen, dann kann die Person sofort rein und muss nicht auf die nächste Backstage-Liste warten.</p>
    <h3 style="margin:4px 0 0">Einen Creator hinzufügen</h3>
    <div class="grid2">
      <label class="f" for="ro-one-handle">TikTok-Name<input id="ro-one-handle" type="text" placeholder="@name" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <label class="f" for="ro-one-mgr">Manager<select id="ro-one-mgr"><option value="">– ohne Manager –</option>${S.members.filter(isStaff).map(x=>`<option value="${esc(x.email)}">${esc(x.name)}</option>`).join("")}</select></label>
    </div>
    <div class="actions"><button class="btn small gold" id="ro-one-add">Hinzufügen</button></div>
    <p class="muted" style="margin:0">Alle anderen auf der Liste bleiben unverändert. Steht der Name schon drauf, wird nur der Manager geändert.</p>
    <details ${P?"open":""}><summary style="cursor:pointer;margin-top:8px"><b>Mehrere auf einmal</b> (Liste aus Excel oder CSV)</summary><div class="stack" style="margin-top:8px">
    <p class="muted">Eine Zeile pro Creator: <b>TikTok-Name; Manager; Bootcamp (ja/nein)</b>. Du kannst die Spalten direkt aus Excel kopieren oder eine CSV-Datei wählen. Fehlt Manager oder Bootcamp, bleibt der bisherige Wert.</p>
    <textarea id="ro-text" placeholder="@luna.live; Parec; ja&#10;@gamer_kevin; Alan; nein">${esc(P?.text||"")}</textarea>
    <div class="actions"><label class="btn small ghost" for="ro-file">CSV-Datei wählen<input id="ro-file" type="file" accept=".csv,.txt,text/csv,text/plain" hidden></label></div>
    <label class="qopt" style="font-size:13px;color:var(--soft)"><input type="checkbox" id="ro-replace" ${P?.replace?"checked":""}> Liste ersetzen: Wer nicht in der neuen Liste steht, verliert den Zugang</label>
    ${P?`<div class="feedback gold"><b>Vorschau:</b> ${P.rows.length} Namen, davon ${P.neu} neu.${P.replace?` <b>${P.gone.length} verlieren den Zugang</b>${P.gone.length?": "+P.gone.slice(0,12).map(r=>"@"+esc(r.handle)).join(", ")+(P.gone.length>12?" …":""):""}.`:""}
      ${P.warn.length?`<br><span style="color:var(--err)">${P.warn.slice(0,8).map(esc).join("<br>")}</span>`:""}</div>
      <div class="actions"><button class="btn small gold" id="ro-apply">Ja, übernehmen</button><button class="btn small ghost" id="ro-cancel">Abbrechen</button></div>`
    : `<button class="btn small" id="ro-preview">Vorschau</button>`}</div></details></div>`;
  if (S.roster.length) h += `<button class="btn small ghost" id="ro-showall">${S.roOpen?"Namen einklappen":`Alle ${S.roster.length} Namen anzeigen`}</button>`;
  if (S.roster.length && S.roOpen) h += `<div class="list">${S.roster.map(r=>{ const m=reg(r.handle); return `<div class="row"><div class="head"><b>@${esc(r.handle)}</b><span class="actions">
      <button class="chip" data-robc="${esc(r.handle)}" title="Bootcamp an/aus">${r.bootcamp?"🎓 Bootcamp":"Nur Akademie"}</button>
      <button class="chip" data-rodel="${esc(r.handle)}">${S.confirmDelete==="ro:"+r.handle?"Wirklich entfernen?":"Entfernen"}</button></span></div>
      <span class="muted">${m?`✓ registriert (${esc(m.email)})`:"noch nicht registriert"} · ${esc(member(r.manager_email)?.name||"ohne Manager")}</span></div>`; }).join("")}</div>`;
  return h;
}

/* ---------- Teilnehmer verwalten ---------- */
function peopleView(){
  const m = S.editMember ? member(S.editMember) : null;
  const managers = S.members.filter(isStaff);
  let h = `<div class="stack"><span class="eyebrow">Agenturleitung</span><h1><em>Teilnehmer</em></h1></div>${blockPanel()}${backstagePanel()}${rosterPanel()}
  <div class="panel stack" id="pm-panel"><h2>${m?"Person bearbeiten":"Manager oder Leitung hinzufügen"}</h2>
  ${m?"":`<p class="muted" style="margin:0">Creator kommen über die TikTok-Liste oben rein und registrieren sich selbst.</p>`}
  <div class="grid2">
    <label class="f" for="pm-email">E-Mail-Adresse<input id="pm-email" type="email" value="${esc(m?.email||"")}"></label>
    <label class="f" for="pm-role">Rolle<select id="pm-role">${Object.entries(ROLE_NAME).filter(([k])=>k!=="creator"||m?.role==="creator").map(([k,v])=>`<option value="${k}" ${(m?.role||"manager")===k?"selected":""}>${v}</option>`).join("")}</select></label>
    <label class="f" for="pm-name">Name<input id="pm-name" type="text" value="${esc(m?.name||"")}"></label>
    ${m?.role==="creator"?`<label class="f" for="pm-handle">TikTok-Name<input id="pm-handle" type="text" value="${esc(m?.handle||"")}"></label>
    <label class="f" for="pm-mgr">Manager<select id="pm-mgr"><option value="">–</option>${managers.filter(x=>x.email!==m?.email).map(x=>`<option value="${esc(x.email)}" ${m?.manager_email===x.email?"selected":""}>${esc(x.name)}</option>`).join("")}</select></label>`:""}
  </div>
  ${m?.role==="creator" && "also_manager" in m ? `<label class="chk"><input type="checkbox" id="pm-also" ${m.also_manager?"checked":""}> <span><b>Ist auch Manager</b><small class="muted" style="display:block">Bleibt Creator mit Punkten und Level und kann oben zwischen Creator- und Manager-Ansicht wechseln. Creator ordnest du ihm wie bei jedem Manager zu.</small></span></label>
  <label class="f" for="pm-agent">Agent-E-Mail in Backstage (nur falls anders als die Login-Adresse)<input id="pm-agent" type="email" value="${esc(m.agent_email||"")}" placeholder="leer lassen, wenn gleich"></label>`:""}
  <div class="actions"><button class="btn small" id="pm-save">${m?"Speichern":"Hinzufügen"}</button>${m?`<button class="btn small ghost" id="pm-cancel">Abbrechen</button><button class="btn small danger" id="pm-del">${S.confirmDelete===m.email?"Wirklich löschen? Auch alle Abgaben":"Löschen"}</button>`:""}</div></div>`;
  for (const r of ["lead","manager","creator"]){
    const ps=S.members.filter(x=>x.role===r); if(!ps.length) continue;
    h += `<div class="grp">${ROLE_NAME[r]} (${ps.length})</div><div class="list">${ps.map(p=>`<button class="row" data-edit="${esc(p.email)}"><div class="head"><b>${esc(r==="creator"?label(p):p.name)}${isBlocked(p)?` <span class="blk">${ic("i-lock")} gesperrt</span>`:""}</b><span class="muted">${r==="creator"?esc(member(p.manager_email)?.name||"ohne Manager")+(p.also_manager?" · auch Manager":""):""}</span></div><span class="muted">${esc(p.email)}</span></button>`).join("")}</div>`;
  }
  return h;
}
async function saveMember(){
  const row = { email:lc($("#pm-email").value), role:$("#pm-role").value, name:$("#pm-name").value.trim(), handle:($("#pm-handle")?.value||"").trim().replace(/^@/,"")||null, manager_email:$("#pm-mgr")?.value||null };
  if (!/^\S+@\S+\.\S+$/.test(row.email) || !row.name) return toast("Bitte E-Mail und Namen ausfüllen.");
  if (row.role!=="creator"){ row.handle=null; row.manager_email=null; }
  if (row.role==="creator" && $("#pm-also")){ row.also_manager=$("#pm-also").checked; if (!row.also_manager) row.view_manager=false; if ($("#pm-agent")) row.agent_email=lc($("#pm-agent").value.trim())||null; }
  const res = S.editMember ? await sb.from("members").update(row).eq("email", S.editMember) : await sb.from("members").insert(row);
  if (res.error) return fail(res.error.code==="23505"?"Diese E-Mail gibt es schon.":res.error);
  if (row.role==="creator" && row.handle && !S.noRoster){ const r2=await sb.rpc("import_roster",{ rows:[{ handle:row.handle, manager_email:row.manager_email, bootcamp:true }], replace_all:false }); if (r2.error) console.warn(r2.error); }
  S.editMember=null; await refresh(); render(); toast("Gespeichert.");
}

/* ---------- Themen & Start ---------- */
function areaEditor(){
  const a=S.areas.find(x=>x.n===S.editArea)||S.areas[0], s0=startDate();
  const lines = x => esc(list(x).join("\n"));
  let h = `<div class="stack"><span class="eyebrow">Agenturleitung</span><h1>Themen & <em>Start</em></h1></div>
  <div class="panel stack"><h2>Bootcamp-Start</h2>
    <p class="muted">Immer ein Montag. Woche 1 öffnet an diesem Tag um 0 Uhr, jede weitere Woche 7 Tage später.${s0?` Aktuell: Woche 1 ab ${fmtD(s0)}${s0.getFullYear()}, Woche ${weeks().length} bis ${fmtD(weekEnds(weeks().length))}`:" Noch nicht festgelegt: Bis dahin sind alle Wochen offen."}</p>
    ${S.needsUpdate?`<p class="err">Zuerst muss update-2.sql in Supabase laufen.</p>`:""}
    <p class="muted">Der Monat des Startdatums ist die <b>Bootcamp-Runde</b>${curRound()?` (gerade: <b>${esc(ymLabel(curRound()))}</b>)`:""}. Ein Startdatum in einem neuen Monat beginnt eine neue Runde: Wer bestanden hat, bleibt bestanden, alle anderen können sich neu bewerben.</p>
    <div class="actions"><input id="st-date" type="date" value="${esc(S.settings.start||"")}" style="max-width:220px"><button class="btn small" id="st-save" ${S.needsUpdate?"disabled":""}>Start speichern</button></div>
    <label class="f" for="st-apply">Bewerbungsschluss (bis 24 Uhr)<input id="st-apply" type="date" value="${esc(S.settings.bc_apply_until||"")}" style="max-width:220px"></label>
    <p class="muted" style="margin:0">Bis dahin sehen Creator ohne Bootcamp einmal pro Woche ein Pop-up mit der Einladung zur Bewerbung. Leer lassen = Bewerbung ohne Frist, ohne Pop-up.</p>
    <div class="actions"><button class="btn small ghost" id="st-apply-save">Bewerbungsschluss speichern</button></div></div>`;
  h += `<div class="panel stack"><h2>Extras & Belohnungen</h2><p class="muted">Extras sind immer offen, geben keine Punkte und erscheinen bei den Creatorn mit „Neu“-Zeichen. Belohnungen (z. B. Streamer-Rahmen, Overlay, Animation) sehen nur Creator ab 10 Punkten, zusammen mit ihrer Urkunde.</p>
    ${S.noExtras ? `<p class="err">Zuerst update-4.sql in Supabase ausführen.</p>` : `
    ${S.extras.filter(x=>audOf(x)==="bootcamp").length?`<div class="list">${S.extras.filter(x=>audOf(x)==="bootcamp").map(x=>`<div class="row"><div class="head"><b>${x.kind==="reward"?"🎁":isVid(x.path)?"🎬":"📄"} ${esc(x.title)}${x.device?` <span class="muted">· nur ${DEV_TXT[x.device]}</span>`:""}${x.area?` <span class="muted">· Thema ${x.area}</span>`:""}</b><span class="actions"><button type="button" class="chip" data-view="${esc(x.path)}" data-vt="${esc(x.title)}">Öffnen</button>${isVid(x.path)?vCoverBtn(x.path):""}<button class="chip" data-delextra="${esc(x.id)}">${S.confirmDelete===x.id?"Wirklich löschen?":"Löschen"}</button></span></div>${x.note?`<span class="muted">${esc(x.note)}</span>`:""}</div>`).join("")}</div>`:""}
    <div class="grid2"><label class="f" for="ex-title">Titel<input id="ex-title" type="text" placeholder="z. B. Richtlinien & Tabus"></label>
    <label class="f" for="ex-note">Kurzbeschreibung (optional)<input id="ex-note" type="text" placeholder="z. B. Was im Live erlaubt ist"></label></div>
    <div class="grid2"><label class="f" for="ex-kind">Art<select id="ex-kind"><option value="extra">Extra (für alle, sofort)</option><option value="reward">Belohnung (ab 10 Punkten)</option></select></label>
    <label class="f" for="ex-file">Datei (PDF, Video, Bild oder ZIP, max. 50 MB; mehrere Fotos = ein Extra zum Durchblättern)<input id="ex-file" type="file" multiple></label>
    <label class="f" for="ex-dev">Nur bei Belohnung: für wen?<select id="ex-dev"><option value="">Für alle (freigestellte Bilder, Videos, Sticker)</option><option value="pc">Nur PC-Streamer (Greenscreen)</option><option value="handy">Nur Handy-Streamer</option></select></label>
    <label class="f" for="ex-area">Auch bei Thema zeigen (optional)<select id="ex-area"><option value="">–</option>${S.areas.map(y=>`<option value="${y.n}">${y.n} · ${esc(y.title)}</option>`).join("")}</select></label></div>
    <button class="btn small" id="ex-add">Extra hinzufügen</button>`}</div>`;
  if (!a) return h + `<p class="muted">Keine Themen gefunden.</p>`;
  h += `<div class="panel stack"><h2>Thema bearbeiten</h2>
  <label class="f" for="ae-n">Thema<select id="ae-n">${S.areas.map(x=>`<option value="${x.n}" ${x.n===a.n?"selected":""}>${x.n} · ${esc(x.title)}</option>`).join("")}</select></label>
  <div class="grid2">
    <label class="f" for="ae-title">Titel<input id="ae-title" type="text" value="${esc(a.title)}"></label>
    <label class="f" for="ae-week">Woche<input id="ae-week" type="text" inputmode="numeric" value="${a.week}"></label>
  </div>
  <label class="f" for="ae-video">Lehrvideo (hochgeladen oder YouTube-Link)<input id="ae-video" type="text" value="${esc(a.video_url||"")}"></label>
  <label class="f" for="ae-intro">Kurze Einleitung<textarea id="ae-intro">${esc(a.intro||"")}</textarea></label>
  <label class="f" for="ae-pre">Zuerst (eine Zeile pro Punkt, darf leer sein)<textarea id="ae-pre">${lines(a.pre)}</textarea></label>
  <label class="f" for="ae-p1">Für 1 Punkt (eine Zeile pro Punkt)<textarea id="ae-p1">${lines(a.p1)}</textarea></label>
  <label class="f" for="ae-p2">Für 2 Punkte zusätzlich<textarea id="ae-p2">${lines(a.p2)}</textarea></label>
  <label class="f" for="ae-proof">Nachweis<input id="ae-proof" type="text" value="${esc(a.proof||"")}"></label>
  ${"quiz" in a ? `<h3>Quiz nach dem Video</h3><p class="muted">Bis zu 3 Fragen. Leere Fragen werden weggelassen. Markiere die richtige Antwort.</p>
  ${[0,1,2].map(i=>{ const q=list(a.quiz)[i]||{a:[]}; return `<fieldset class="qedit"><legend>Frage ${i+1}</legend>
    <input id="qz-${i}-q" type="text" placeholder="Frage" value="${esc(q.q||"")}">
    ${[0,1,2].map(j=>`<label class="qopt"><input type="radio" name="qz-${i}-c" value="${j}" ${(+q.c||0)===j?"checked":""} aria-label="Antwort ${j+1} ist richtig"><input id="qz-${i}-a${j}" type="text" placeholder="Antwort ${j+1}" value="${esc(list(q.a)[j]||"")}"></label>`).join("")}
    <input id="qz-${i}-h" type="text" placeholder="Hinweis bei falscher Antwort" value="${esc(q.h||"")}"></fieldset>`; }).join("")}`
  : `<p class="muted">Quiz: Erst update-3.sql in Supabase ausführen, dann kannst du hier Quizfragen bearbeiten.</p>`}
  ${a.video_url && !/^https?:/.test(a.video_url) ? `<div class="video"><video data-video="${esc(a.video_url)}" controls playsinline preload="metadata"></video></div><div class="actions">${vCoverBtn(a.video_url)}</div>` : ""}
  <label class="f" for="ae-vfile">Lehrvideo hochladen (MP4, max. 50 MB)<input id="ae-vfile" type="file" accept="video/mp4,video/*"></label>
  <label class="f" for="ae-handout">Handout (PDF) ${a.handout_path?`· <a data-handout="${esc(a.handout_path)}" target="_blank" rel="noopener">aktuelles öffnen</a>`:"· noch keins"}<input id="ae-handout" type="file" accept="application/pdf"></label>
  <button class="btn" id="ae-save">Thema speichern</button></div>`;
  return h;
}
async function addExtra(pre="ex"){
  const q=id=>$(`#${pre}-${id}`);
  const title=q("title").value.trim(), note=q("note").value.trim()||null, f=q("file").files[0], ytRaw=q("yt")?.value.trim()||"";
  if (ytRaw && !ytId(ytRaw)) return toast("Das ist kein gültiger YouTube-Link.");
  if (ytRaw && q("req")?.checked) return toast("„Nur auf Anfrage“ geht nur mit genau einer Datei (z. B. PDF), ohne YouTube-Link.");
  if (ytRaw && !f){
    const audience=q("aud")?.value||null, category=q("cat")?.value.trim()||null, level=+(q("level")?.value)||null;
    if (!title) return toast("Bitte einen Titel eingeben.");
    const r=await sb.from("extras").insert(Object.assign({ title, note, path:"youtube", link:ytRaw, sort:S.extras.length }, audience?{audience, category}:{}, level?{level, category:"Freischaltungen"}:{}));
    if (r.error) return fail(r.error);
    await refresh(); render(true); return toast("Video hinzugefügt.");
  }
  if (!title || !f) return toast("Bitte Titel und Datei auswählen.");
  const fsAll=[...q("file").files];
  if (q("req")?.checked && (fsAll.length>1 || ytRaw)) return toast("„Nur auf Anfrage“ geht nur mit genau einer Datei (z. B. PDF), ohne YouTube-Link.");
  if (fsAll.length>1) return addExtraMulti(pre, q, title, note, ytRaw, fsAll);
  const vid=/^video\//.test(f.type)||isVid(f.name), ext=(f.name.match(/\.([a-z0-9]{2,5})$/i)?.[1]||(vid?"mp4":"pdf")).toLowerCase(), area=+(q("area")?.value)||null, kind=q("kind")?.value||"extra", audience=q("aud")?.value||null, category=q("cat")?.value.trim()||null, level=+(q("level")?.value)||null;
  if (f.size>MAX_FILE) return toast("Die Datei ist größer als 50 MB.");
  try{
    q("add").disabled=true; q("add").textContent="Wird hochgeladen …";
    const path=`extra-${Date.now()}.${ext}`; let r=await sb.storage.from("unterlagen").upload(path,f,{contentType:f.type||"application/octet-stream"}); if(r.error) throw r.error;
    if (vid){ q("add").textContent="Vorschaubild …"; const ou=URL.createObjectURL(f); await savePoster(path, ou); URL.revokeObjectURL(ou); }
    const device=(level || kind==="reward") ? (q("dev")?.value||null) : null;
    /* Nur auf Anfrage (Update 66, Zofy 15.12.): Besitzerin = wer hochlädt, nur sie gibt frei; für alle Creator gesperrt sichtbar */
    const onReq=!!q("req")?.checked && !level && kind!=="reward", askText=onReq ? (q("ask")?.value.trim()||null) : null;
    r=await sb.from("extras").insert(Object.assign({ title, note, path, area, sort:S.extras.length }, ytRaw?{ link:ytRaw }:{}, kind==="reward"?{kind}:{}, audience?{audience, category}:{}, level?{level, category:"Freischaltungen"}:{}, device?{device}:{}, onReq?{ on_request:true, owner_email:S.real.email, audience:"all", ask_text:askText }:{})); if(r.error) throw r.error;
    await refresh(); render(true); toast("Extra hinzugefügt.");
  } catch(e){ fail(e); render(true); }
}
/* Mehrere Dateien auf einmal (Zofy 9.12.): Fotos werden EIN Inhalt mit mehreren Bildern (Betrachter zum Blättern).
   Bei „Logos & Overlays“, Freischaltungen und Belohnungen wird stattdessen jede Datei ein eigener Download (Original, nicht verkleinert). */
async function addExtraMulti(pre, q, title, note, ytRaw, fs){
  const area=+(q("area")?.value)||null, kind=q("kind")?.value||"extra", audience=q("aud")?.value||null, category=q("cat")?.value.trim()||null, level=+(q("level")?.value)||null, device=(level || kind==="reward")?(q("dev")?.value||null):null;
  const isImg=f=>/^image\//.test(f.type)||/\.(png|jpe?g|webp|gif)$/i.test(f.name);
  if (fs.some(f=>f.size>MAX_FILE)) return toast("Eine Datei ist größer als 50 MB.");
  const each=isLgCat(category) || level!=null || kind==="reward";
  if (!each && !fs.every(isImg)) return toast("Mehrere Dateien gehen hier nur bei Fotos. PDFs oder Videos bitte einzeln hinzufügen.");
  if (!each && S.noUpd62) return toast("Für mehrere Fotos in einem Inhalt zuerst update-62 in Supabase ausführen. Bis dahin bitte ein Foto pro Inhalt.");
  const extra=o=>Object.assign(o, { area }, ytRaw?{ link:ytRaw }:{}, kind==="reward"?{kind}:{}, audience?{audience, category}:{}, level?{level, category:"Freischaltungen"}:{}, device?{device}:{});
  const btn=q("add");
  try{
    btn.disabled=true; const paths=[];
    for (const [i,f0] of fs.entries()){
      btn.textContent=`Datei ${i+1} von ${fs.length} …`;
      const s=each ? { blob:f0, name:f0.name, type:f0.type } : await slimUpload(f0);
      const ext=(s.name.match(/\.([a-z0-9]{2,5})$/i)?.[1]||"jpg").toLowerCase();
      const path=`extra-${Date.now()}-${i}.${ext}`; const u=await sb.storage.from("unterlagen").upload(path,s.blob,{ contentType:s.type||"application/octet-stream" }); if (u.error) throw u.error;
      if (each && isVid(path)){ const ou=URL.createObjectURL(f0); await savePoster(path, ou); URL.revokeObjectURL(ou); }
      paths.push(path);
    }
    const r = each
      ? await sb.from("extras").insert(paths.map((path,i)=>extra({ title:`${title} ${i+1}`, note, path, sort:S.extras.length+i })))
      : await sb.from("extras").insert(extra({ title, note, path:paths[0], images:paths, sort:S.extras.length }));
    if (r.error) throw r.error;
    await refresh(); render(true); toast(each?`${paths.length} Dateien hinzugefügt.`:`Inhalt mit ${paths.length} Fotos hinzugefügt.`);
  } catch(e){ fail(e); render(true); }
}
async function delExtra(id){
  if (S.confirmDelete!==id){ S.confirmDelete=id; return render(true); }
  const x=S.extras.find(y=>y.id===id); S.confirmDelete=null;
  const r=await sb.from("extras").delete().eq("id",id); if(r.error) return fail(r.error);
  if (x) await sb.storage.from("unterlagen").remove([...new Set([...(isVid(x.path)?[x.path,posterOf(x.path)]:[x.path]), ...list(x.images)])]).catch(()=>{});
  await refresh(); render(true); toast("Gelöscht.");
}
async function saveStart(){
  const v=$("#st-date").value;
  if (v){ const [y,m,d]=v.split("-").map(Number); if (new Date(y,m-1,d).getDay()!==1) return toast("Bitte einen Montag wählen."); }
  const res = v ? await sb.from("settings").upsert({ key:"start", value:v }, { onConflict:"key" }) : await sb.from("settings").delete().eq("key","start");
  if (res.error) return fail(res.error);
  await refresh(); render(true); toast(v?"Startdatum gespeichert.":"Startdatum entfernt.");
}
async function saveApplyUntil(){
  const v=$("#st-apply").value;
  const res = v ? await sb.from("settings").upsert({ key:"bc_apply_until", value:v }, { onConflict:"key" }) : await sb.from("settings").delete().eq("key","bc_apply_until");
  if (res.error) return fail(res.error);
  await refresh(); render(true); toast(v?"Bewerbungsschluss gespeichert.":"Bewerbungsschluss entfernt.");
}
async function saveArea(){
  const n=+$("#ae-n").value, split=id=>$(id).value.split("\n").map(s=>s.trim()).filter(Boolean);
  const row={ title:$("#ae-title").value.trim(), week:parseInt($("#ae-week").value,10)||1, video_url:$("#ae-video").value.trim()||null,
    intro:$("#ae-intro").value.trim()||null, pre:split("#ae-pre"), p1:split("#ae-p1"), p2:split("#ae-p2"), proof:$("#ae-proof").value.trim()||null };
  if ($("#qz-0-q")){
    row.quiz=[0,1,2].map(i=>{ const q=$(`#qz-${i}-q`).value.trim(), an=[0,1,2].map(j=>$(`#qz-${i}-a${j}`).value.trim()), c=+(document.querySelector(`input[name="qz-${i}-c"]:checked`)?.value||0), h=$(`#qz-${i}-h`).value.trim();
      return { q, a:an, c, h }; }).filter(q=>q.q);
    const bad=row.quiz.find(q=>q.a.some(x=>!x));
    if (bad) return toast("Bitte bei jeder Quizfrage alle 3 Antworten ausfüllen.");
  }
  const f=$("#ae-handout").files[0], vf=$("#ae-vfile").files[0];
  if (vf && vf.size>MAX_FILE) return toast("Das Video ist größer als 50 MB.");
  try{
    $("#ae-save").disabled=true;
    if (vf){ $("#ae-save").textContent="Video wird hochgeladen …";
      const path=`video-${n}-${Date.now()}.mp4`; const {error}=await sb.storage.from("unterlagen").upload(path,vf,{contentType:vf.type||"video/mp4"}); if(error) throw error; row.video_url=path;
      $("#ae-save").textContent="Vorschaubild …"; const ou=URL.createObjectURL(vf); await savePoster(path, ou); URL.revokeObjectURL(ou); }
    if (f){ const path=`handout-${n}-${Date.now()}.pdf`; const {error}=await sb.storage.from("unterlagen").upload(path,f,{contentType:"application/pdf"}); if(error) throw error; row.handout_path=path; }
    const {error}=await sb.from("areas").update(row).eq("n",n); if(error) throw error;
    await refresh(); render(true); toast("Thema gespeichert.");
  } catch(e){ fail(e); render(true); }
}


/* ---------- Impressum & Datenschutz ---------- */
const LEGAL = {
impressum: `<h1>Impressum</h1>
<p>Angaben gemäß § 5 DDG</p>
<p><b>Sophie Berger</b><br>c/o LIVEdream Agency UG (haftungsbeschränkt)<br>Hardenbergstraße 83<br>51373 Leverkusen<br>Deutschland</p>
<p>E-Mail: <a href="mailto:zofy_creates@web.de">zofy_creates@web.de</a><br>Kontaktformular: <a href="https://forms.gle/gtkiCJp1DUDsdvmV7" target="_blank" rel="noopener">forms.gle/gtkiCJp1DUDsdvmV7</a></p>
<p>Verantwortlich für den Inhalt: Sophie Berger (Anschrift wie oben)</p>
<h2>Rechte an der App</h2>
<p>Die LIVEdream Academy (Konzept, Gestaltung, Programmcode und Inhalte der App) ist ein persönliches Werk von Sophie Berger. Alle Rechte liegen bei ihr persönlich und nicht bei der LIVEdream Agency UG (haftungsbeschränkt). Die Agentur nutzt die App mit Erlaubnis von Sophie Berger. Diese Erlaubnis kann jederzeit widerrufen werden. Vervielfältigung oder Weitergabe nur mit schriftlicher Zustimmung.</p>
<h2>Streitbeilegung</h2>
<p>Zur Teilnahme an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle bin ich nicht verpflichtet und nicht bereit.</p>`,
datenschutz: `<h1>Datenschutz&shy;erklärung</h1>
<p>Stand: Dezember 2026</p>
<h2>1. Verantwortliche</h2>
<p>Sophie Berger, c/o LIVEdream Agency UG (haftungsbeschränkt), Hardenbergstraße 83, 51373 Leverkusen. E-Mail: <a href="mailto:zofy_creates@web.de">zofy_creates@web.de</a></p>
<h2>2. Wofür ist die App da?</h2>
<p>Die LIVEdream Academy ist eine Schulungsplattform für Creator und Manager der LIVEdream Agency. Sie stellt Lehrvideos, Handouts, Quizze und Aufgaben bereit, ermöglicht Abgaben, Bewertungen und Rückmeldungen und zeigt mit einem Level-System, Monatszielen und Ranglisten deinen Fortschritt.</p>
<h2>3. Welche Daten wir verarbeiten</h2>
<ul>
<li><b>Konto:</b> E-Mail-Adresse, Name, TikTok-Name, Rolle (Creator, Manager, Agenturleitung) und zugeordneter Manager.</li>
<li><b>Anmeldung:</b> Beim Login schicken wir dir einen Link oder Code per E-Mail. Dabei werden technisch nötige Daten wie Zeitpunkt und IP-Adresse kurz verarbeitet.</li>
<li><b>Lernfortschritt:</b> ob du Video, Quiz und Handout eines Themas abgeschlossen hast, an welchen Tagen du die App geöffnet hast (für die Streak-Anzeige) und deine Abzeichen.</li>
<li><b>Abgaben:</b> die Dateien, die du hochlädst (Fotos, Videos, PDFs), deine Nachricht an deinen Manager, Punkte und Rückmeldungen. Dazu deine Vorher-Nachher-Screenshots, falls du welche hochlädst.</li>
<li><b>Profilbild:</b> falls du eins hochlädst. Es wird vorher auf eine kleine Größe verkleinert.</li>
<li><b>Quizze:</b> deine Ergebnisse (z. B. Streamer-Typ und Nische), die als Titel in deinem Profil erscheinen.</li>
<li><b>Level und Erfahrungspunkte:</b> welche Aktionen dir Erfahrungspunkte gebracht haben (z. B. Einloggen, Hook des Tages, Impuls der Woche, gelesene Kampagnen) und deine Stufe.</li>
<li><b>Live-Daten aus dem TikTok-Backstage:</b> Die Agentur lädt monatlich die Backstage-Liste hoch. Daraus speichern wir zu deinem TikTok-Namen die gültigen Live-Tage, die Live-Stunden und die Diamanten der letzten 30 Tage sowie deine Plätze in den Agentur-Ranglisten.</li>
<li><b>Monatsziel:</b> das Ziel, das du mit deinem Manager vereinbarst, und dein eingetragener Stand.</li>
<li><b>Glückwünsche:</b> Nachrichten, mit denen dein Manager oder die Agenturleitung dir gratuliert, und ob du sie schon gesehen hast.</li>
<li><b>Recruiter-Programm:</b> welche Streamer du geworben hast bzw. wer dich eingeladen hat, ob wir es bestätigt haben und ob deine Belohnung verschickt wurde.</li>
<li><b>Nutzung der App:</b> wann du die App öffnest, welche Bereiche du aufrufst und welche Videos du startest, zusammen mit den Aktionen oben (z. B. Abgaben, Geschenke, Termine). Daraus sieht die Agenturleitung, wer die App an welchem Tag wie genutzt hat. Dein Manager sieht für seine eigenen Creator, an welchen Tagen sie da waren und was sie gemacht haben, aber nicht, welche Seiten sie aufgerufen haben. So erkennen wir, was hilft und wo wir nachhelfen sollten. Die Einträge zu Öffnen, Seiten und Videos löschen wir nach 120 Tagen.</li>
<li><b>Sag's uns:</b> Nachrichten werden ohne Namen und ohne E-Mail-Adresse gespeichert.</li>
<li><b>Umfrage:</b> deine Antworten. Sie sieht nur die Agenturleitung.</li>
<li><b>Ranglisten:</b> In den Top 5 (Bootcamp, Diamanten, Fleißigste) erscheint nur dein TikTok-Name mit Platz, ohne Zahlen.</li>
<li><b>Lounge-Chat und Traumwand (freiwillig):</b> Wenn du im Chat schreibst oder ein Bild malst, speichern wir die Nachricht bzw. das Bild mit deinem Rufnamen, TikTok-Namen und Zeitpunkt. Fotos können nicht hochgeladen werden, nur in der App gemalte Bilder. Ein Wortfilter verhindert Beleidigungen. Meldest du eine Nachricht, speichern wir, wer welche Nachricht gemeldet hat. Das sieht nur die Agenturleitung. Chat-Nachrichten und Meldungen werden nach 7 Tagen automatisch gelöscht. Deine Traumwand-Kachel kannst du in der laufenden Woche selbst löschen. Danach bleibt die fertige Wochenwand als Gesamtbild sichtbar, auch auf der Erfolge-Wand mit den Rufnamen und TikTok-Namen aller Beteiligten. Auf Wunsch entfernen wir deine Kachel.</li>
<li><b>Match-Börse und Erfolge-Wand (freiwillig):</b> Wenn du ein Inserat erstellst, „Bin dabei“ tippst, einen Erfolg teilst, kommentierst oder mit einem Emoji reagierst, speichern wir das mit deinem TikTok-Namen und Rufnamen. Kommentare prüft derselbe Wortfilter wie im Lounge-Chat. Meldest du einen Kommentar, speichern wir, wer ihn gemeldet hat. Das sieht nur die Agenturleitung. Inserate verschwinden nach Ablauf aus der Liste. Du kannst deine Beiträge und Kommentare jederzeit löschen, unter deinem eigenen Erfolg auch Kommentare anderer.</li>
</ul>
<h2>4. Wer sieht was?</h2>
<p>Du siehst deine eigenen Daten. Dein Manager sieht die Daten seiner Creator. Die Agenturleitung sieht alle Daten. Andere Creator sehen deine Daten nicht, nur deinen TikTok-Namen mit Platz, wenn du in einer Top-5-Liste stehst. Was du selbst in der Match-Börse, auf der Erfolge-Wand, im Lounge-Chat oder auf der Traumwand teilst, sehen alle in der App mit deinem Rufnamen und TikTok-Namen, nie mit deinem echten Namen.</p>
<h2>5. Rechtsgrundlagen</h2>
<p>Wir verarbeiten deine Daten, um dir die Schulung im Rahmen deiner Zusammenarbeit mit der LIVEdream Agency anzubieten (Art. 6 Abs. 1 lit. b DSGVO). Level-System, Live-Daten aus dem Backstage, Ranglisten, Streak-Anzeige und Umfrage dienen unserem berechtigten Interesse, die Schulung motivierend zu gestalten und zu verbessern (Art. 6 Abs. 1 lit. f DSGVO).</p>
<h2>6. Dienstleister</h2>
<ul>
<li><b>Supabase</b> (Supabase Inc., USA) speichert Datenbank, Login und Dateien. Die Server stehen in Frankfurt am Main (EU). Es besteht ein Vertrag zur Auftragsverarbeitung mit EU-Standardvertragsklauseln.</li>
<li><b>Netlify</b> (Netlify Inc., USA) stellt die Webseite bereit. Beim Aufruf werden technisch nötige Daten wie IP-Adresse und Zeitpunkt verarbeitet. Eine Übermittlung in die USA ist möglich. Sie ist durch EU-Standardvertragsklauseln bzw. das EU-US Data Privacy Framework abgesichert.</li>
<li><b>Login-E-Mails</b> werden über den E-Mail-Dienst WEB.DE (1&amp;1 Mail &amp; Media GmbH, Deutschland) verschickt.</li>
</ul>
<p>Schriften und Programmbibliotheken liegen direkt auf unserem Server. Ausnahme sind Schulungsvideos, die wir über <b>YouTube</b> (Google Ireland Ltd.) im erweiterten Datenschutzmodus einbinden: Beim Anzeigen des Vorschaubilds und beim Abspielen werden technische Daten wie deine IP-Adresse an YouTube übertragen. Wir nutzen keine Werbe- oder Analyse-Cookies und kein Tracking. Links zu TikTok-Videos und zum Merch-Shop und zu unseren Partnern öffnen die Seiten dieser Anbieter. Erst dann gelten deren Datenschutzbestimmungen.</p>
<h2>7. Speicher in deinem Browser</h2>
<p>Die App speichert in deinem Browser deine Anmeldung und kleine Merkhilfen, etwa welche Abzeichen und Extras du schon gesehen hast. Das ist technisch nötig (§ 25 Abs. 2 TDDDG). Du kannst es jederzeit über die Browser-Einstellungen löschen.</p>
<h2>8. Wie lange wir speichern</h2>
<p>Wir speichern deine Daten, solange du Zugang zur Academy hast. Endet deine Zusammenarbeit mit der Agentur, löschen wir dein Konto und deine Dateien, sofern keine gesetzlichen Aufbewahrungspflichten bestehen. Auf Wunsch löschen wir früher.</p>
<h2>9. Deine Rechte</h2>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO). Schreib dafür einfach an <a href="mailto:zofy_creates@web.de">zofy_creates@web.de</a>. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen.</p>`
};
function showLegal(){
  const k=location.hash.slice(1); let el=$("#legalpage");
  if (!LEGAL[k]) { if (el) el.remove(); return; }
  if (!el){ el=document.createElement("div"); el.id="legalpage"; el.className="legalpage"; document.body.appendChild(el); }
  el.innerHTML=`<div class="wrap"><button class="btn ghost small back" id="legal-back">← Zurück</button><div class="panel stack legaltext">${LEGAL[k]}</div></div>`;
  el.scrollTop=0;
}
window.addEventListener("hashchange", showLegal);

/* ---------- Ereignisse ---------- */
/* ---------- Match-Börse + Erfolge-Wand ---------- */
const EMOJIS = ["🔥","👏","😍","💪","🎉"];
const cleanH = h => String(h||"").replace(/^@/,"");
const whoOf = (h,email) => { const m=S.members.find(x=>x.email===email), hh=cleanH(h||m?.handle); return hh ? "@"+hh : (m?.name || "Jemand"); };
const whoLink = (h,email,cls="") => { const m=S.members.find(x=>x.email===email), hh=cleanH(h||m?.handle);
  return hh || email ? `<button class="${cls} pflink" data-prof="${esc(email||"")}" data-profh="${esc(hh)}" aria-label="Profil ansehen">${esc(hh?"@"+hh:whoOf(h,email))}</button>` : `<span class="${cls}">${esc(whoOf(h,email))}</span>`; };
const WDS = ["Mo","Di","Mi","Do","Fr","Sa","So"];
const mpUntil = p => p.until ? +new Date(p.until) : +new Date(p.live_at)+(p.days?.length?7*DAY:3*36e5);
function nextAt(p){
  const base=new Date(p.live_at); if (!p.days?.length) return base;
  const start=new Date(base); start.setHours(0,0,0,0);
  for (let i=-1;i<=8;i++){ const d=new Date(); d.setDate(d.getDate()+i); d.setHours(base.getHours(),base.getMinutes(),0,0);
    if (d>=start && p.days.includes(isoDow(d)) && +d+3*36e5>Date.now() && +d<=mpUntil(p)) return d; }
  return null;
}
const daysTxt = ds => ds.length===7 ? "Jeden Tag" : ds.length===5 && !ds.includes(6) && !ds.includes(7) ? "Mo bis Fr" : [...ds].sort().map(x=>WDS[x-1]).join(", ");
const openMatches = () => S.mp.filter(p=>mpUntil(p)>Date.now() && nextAt(p)).sort((a,b)=>nextAt(a)-nextAt(b));
const likesOf = id => S.ml.filter(l=>l.post_id===id);
const dayWord = d => { const x=isoDay(d); return x===isoDay(new Date())?"Heute":x===isoDay(new Date(Date.now()+DAY))?"Morgen":fmtDayS(d); };
const agoTxt = d => { const m=Math.round((Date.now()-new Date(d))/6e4); return m<1?"gerade eben":m<60?`vor ${m} Min.`:m<1440?`vor ${Math.round(m/60)} Std.`:`vor ${Math.round(m/1440)} Tg.`; };
function matchDot(){
  if (S.noUpd16) return 0;
  const seen=storeGet("ldb-mseen-"+S.me.email)||0, open=openMatches();
  return open.filter(p=>p.author_email!==S.me.email && +new Date(p.created_at)>seen).length
       + S.ml.filter(l=>l.email!==S.me.email && +new Date(l.created_at)>seen && open.some(p=>p.id===l.post_id && p.author_email===S.me.email)).length;
}
const wallOf = staff => S.wins.filter(w=>staff ? w.audience==="staff" : w.audience!=="staff");
function winDot(){ if (S.noUpd16) return 0; const seen=storeGet("ldb-wseen-"+S.me.email)||0, wall=wallOf(false);
  /* neue Erfolge anderer + neue Kommentare anderer unter meinen Erfolgen + (Leitung) gemeldete Kommentare */
  const mine=new Set(wall.filter(w=>w.author_email===S.me.email).map(w=>w.id));
  return wall.filter(w=>w.author_email!==S.me.email && +new Date(w.created_at)>seen).length
    + (S.noUpd55?0:(S.wc||[]).filter(c=>mine.has(c.win_id) && c.email!==S.me.email && +new Date(c.created_at)>seen).length)
    + (S.me.role==="lead"?wcReported().length:0); }
const wcReported = () => { if (S.noUpd55) return []; const pub=new Set(wallOf(false).map(w=>w.id)); return (S.wc||[]).filter(c=>pub.has(c.win_id) && (S.wcr||[]).some(r=>r.comment_id===c.id)); };
function mwDot(){ if (S.noUpd16 || S.noUpd24) return 0; const seen=storeGet("ldb-mwseen-"+S.me.email)||0; return wallOf(true).filter(w=>w.author_email!==S.me.email && +new Date(w.created_at)>seen).length; }
const soonUpd16 = (a,b) => `<div class="stack"><span class="eyebrow">LIVEdream</span><h1>${a} <em>${b}</em></h1><p class="muted">Kommt mit dem nächsten Update.</p></div>`;

function matchView(){
  if (S.noUpd16) return soonUpd16("Match-","Börse");
  if (!S.viewAs) storeSet("ldb-mseen-"+S.me.email, Date.now());
  const list=openMatches(), def=new Date(Date.now()+36e5), now=new Date();
  return `<div class="stack"><span class="eyebrow">Zusammen live</span><h1>Match-<em>Börse</em></h1>
    <p class="muted">Sag Bescheid, wann du live bist und Lust auf ein Match hast. Wer auch Lust hat, tippt „Bin dabei“. Dann folgt euch auf TikTok und legt los.</p></div>${followCall()}
    ${S.mpForm ? `<div class="panel stack">
      <h2>Neues Inserat</h2>
      <div class="two"><label class="f" for="mp-day">Tag<input id="mp-day" type="date" value="${isoDay(def)}" min="${isoDay(now)}" max="${isoDay(new Date(Date.now()+13*DAY))}"></label>
      <label class="f" for="mp-time">Uhrzeit<input id="mp-time" type="time" value="${pad(def.getHours())}:00"></label></div>
      <div class="f"><span>An mehreren Tagen? (optional)</span><div class="mdays">${WDS.map((w,i)=>`<button type="button" class="chip" data-mpday="${i+1}">${w}</button>`).join("")}</div><small class="muted">Wähle die Tage, an denen du zur gleichen Uhrzeit live bist. Das Inserat läuft 1 Woche, danach einfach neu einstellen.</small></div>
      <label class="f" for="mp-rules">Regeln<input id="mp-rules" type="text" maxlength="200" placeholder="z. B. 3 Runden, wer verliert, macht eine Strafe"></label>
      <label class="f" for="mp-note">Noch was? (optional)<input id="mp-note" type="text" maxlength="300" placeholder="z. B. Ich bin neu und freue mich über jede Runde"></label>
      <div class="btns"><button class="btn small" id="mp-add">Veröffentlichen</button><button class="btn ghost small" id="mp-cancel">Abbrechen</button></div></div>`
    : `<button class="btn" id="mp-new">Inserat erstellen</button>`}
    <div class="sec"><span>Wer hat Lust?</span><small>${list.length}</small></div>
    ${list.length ? `<div class="mlist">${list.map(matchCard).join("")}</div>` : `<p class="muted">Gerade gibt es kein Inserat. Mach den Anfang!</p>`}`;
}
function matchCard(p){
  const d=nextAt(p)||new Date(p.live_at), mine=p.author_email===S.me.email, likes=likesOf(p.id), iLike=likes.some(l=>l.email===S.me.email);
  const live=d<=new Date(), canDel=mine || S.me.role==="lead";
  return `<div class="mcard ${mine?"mine":""}">
    <div class="mtop"><span class="mwhen ${live?"live":""}">${live?"Jetzt live":`${dayWord(d)}, ${fmtTime(d)} Uhr`}</span>${whoLink(p.handle,p.author_email,"mwho")}</div>
    ${p.days?.length?`<p class="mrep">🔁 ${daysTxt(p.days)} um ${fmtTime(new Date(p.live_at))} Uhr</p>`:""}
    ${p.rules?`<p class="mrules">${ic("i-sword")}<span>${esc(p.rules)}</span></p>`:""}
    ${p.note?`<p class="mnote">${esc(p.note)}</p>`:""}
    <div class="mact">${mine?`<span class="chip">Dein Inserat</span>`:`<button class="chip mlike ${iLike?"on":""}" data-mlike="${esc(p.id)}">${iLike?"✓ Bin dabei":"Bin dabei"}</button>${followBtn(p.author_email)}`}
      ${canDel?`<button class="chip" data-mdel="${esc(p.id)}">${S.confirmDelete==="mp"+p.id?"Wirklich löschen?":"Löschen"}</button>`:""}</div>
    ${likes.length?`<div class="mlikes"><small>Dabei:</small>${likes.map(l=>whoLink(l.handle,l.email,"chip")).join("")}</div>`:""}
  </div>`;
}
async function mpAdd(){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const day=$("#mp-day").value, tm=$("#mp-time").value, rules=$("#mp-rules").value.trim(), note=$("#mp-note").value.trim();
  if (!day || !tm) return toast("Bitte Tag und Uhrzeit wählen.");
  const at=new Date(`${day}T${tm}`);
  if (isNaN(at) || +at < Date.now()-36e5) return toast("Dieser Zeitpunkt liegt in der Vergangenheit.");
  if (+at > Date.now()+14*DAY) return toast("Bitte höchstens 2 Wochen im Voraus.");
  if (!rules) return toast("Schreib kurz deine Regeln dazu.");
  const days=[...document.querySelectorAll("[data-mpday].on")].map(b=>+b.dataset.mpday);
  $("#mp-add").disabled=true;
  const r=await sb.from("match_posts").insert({ author_email:S.me.email, handle:S.me.handle||null, name:S.me.name, live_at:at.toISOString(), days:days.length?days:null, until:new Date(+at+(days.length?7*DAY:3*36e5)).toISOString(), rules, note:note||null });
  if (r.error){ $("#mp-add").disabled=false; return /3 offene/.test(r.error.message)?toast("Du hast schon 3 offene Inserate."):fail(r.error); }
  S.mpForm=false; await refresh(); render(true); toast("Inserat ist online.");
}
async function mpLike(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const on=likesOf(id).some(l=>l.email===S.me.email);
  const r = on ? await sb.from("match_likes").delete().eq("post_id",id).eq("email",S.me.email)
               : await sb.from("match_likes").insert({ post_id:id, email:S.me.email, handle:S.me.handle||null });
  if (r.error) return fail(r.error);
  await refresh(); render(true); if (!on) toast("Super! Folge der Person auf TikTok und schreib ihr.");
}
async function mpDel(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.confirmDelete!=="mp"+id){ S.confirmDelete="mp"+id; return render(true); }
  S.confirmDelete=null; const r=await sb.from("match_posts").delete().eq("id",id); if (r.error) return fail(r.error);
  await refresh(); render(true); toast("Inserat gelöscht.");
}

const followCall = () => S.noUpd24 || S.me.role!=="creator" ? "" : `<button class="fcall" data-tab="geschenke"><span>💜</span><span><b>Folgt euch gegenseitig!</b><small>Tipp bei anderen auf „Folgen“. Wem du folgst, dem kannst du jeden Tag ein kleines Geschenk schicken. Folgt er dir zurück, kann er dir auch eins schicken.</small></span></button>`;
const WKIND = { erfolg:["🏆","Erfolg"], tipp:["💡","Tipp"], level:["🚀","Level-Aufstieg"] };
function mwandView(){
  if (S.noUpd16 || S.noUpd24) return `<div class="stack"><span class="eyebrow">Nur für Manager und Leitung</span><h1>Manager-<em>Wand</em></h1>${S.real.role==="lead"?`<div class="panel"><p class="err" style="margin:0">Zuerst update-24-manager-wand.sql in Supabase ausführen.</p></div>`:`<p class="muted">Kommt mit dem nächsten Update.</p>`}</div>`;
  return winsView(true);
}
function winsView(staff=false){
  if (S.noUpd16) return soonUpd16("Erfolge-","Wand");
  if (!S.viewAs) storeSet((staff?"ldb-mwseen-":"ldb-wseen-")+S.me.email, Date.now());
  const ws=wallOf(staff).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  const head = staff ? `<div class="stack"><span class="eyebrow">Nur für Manager und Leitung</span><h1>Manager-<em>Wand</em></h1>
    <p class="muted">Feiert die Erfolge eurer Creator, teilt Tipps, die bei euch funktioniert haben, und Level-Aufstiege. Creator sehen diese Wand nicht.</p></div>`
    : `<div class="stack"><span class="eyebrow">Gemeinsam feiern</span><h1>Erfolge-<em>Wand</em></h1>
    <p class="muted">Neuer Rekord, erstes Geschenk, Top 5 im Match? Teil deinen Erfolg mit einem Screenshot und feier die anderen mit.</p></div>${followCall()}${window.krVotwCard?.()||""}`;
  return `${head}
    ${S.wForm ? `<div class="panel stack">
      <h2>${staff?"Beitrag teilen":"Erfolg teilen"}</h2>
      ${staff?`<div class="wkinds"><button type="button" class="chip ${S.wKind!=="tipp"?"on":""}" data-wkind="erfolg">🏆 Erfolg</button><button type="button" class="chip ${S.wKind==="tipp"?"on":""}" data-wkind="tipp">💡 Tipp, der funktioniert hat</button></div>`:""}
      <label class="f" for="w-text">${staff?(S.wKind==="tipp"?"Was hat bei dir funktioniert?":"Was hat dein Creator geschafft?"):"Was hast du geschafft?"}<textarea id="w-text" maxlength="300" placeholder="${staff?(S.wKind==="tipp"?"z. B. Match mit Kampagnen-Bonus hat bei meinen Creatorn richtig gezogen.":"z. B. @luna.live hat zum ersten Mal 50.000 Diamanten geschafft!"):"z. B. Heute zum ersten Mal 10.000 Diamanten in einem Live!"}"></textarea></label>
      <label class="f" for="w-img">Screenshot (optional)<input id="w-img" type="file" accept="image/*"></label>
      <div class="btns"><button class="btn small" id="w-add">Teilen</button><button class="btn ghost small" id="w-cancel">Abbrechen</button></div></div>`
    : `<button class="btn" id="w-new">${staff?"Erfolg oder Tipp teilen":"Erfolg teilen"}</button>`}
    ${ws.length ? `<div class="wlist">${ws.map(w=>winCard(w,staff)).join("")}</div>` : `<p class="muted">${staff?"Noch keine Beiträge. Mach den Anfang!":"Noch keine Erfolge. Sei die erste Person!"}</p>`}`;
}
function winCard(w, staff=false){
  const rs=S.wr.filter(r=>r.win_id===w.id), canDel=w.author_email===S.me.email || S.me.role==="lead", k=WKIND[w.kind]||WKIND.erfolg;
  const cs=staff?(S.wc||[]).filter(c=>c.win_id===w.id):[];
  return `<div class="wcard ${staff?"staff k-"+esc(w.kind||"erfolg"):""}">
    <div class="wtop">${staff?`<span class="wkind">${k[0]} ${k[1]}</span><b class="mwho">${esc(member(w.author_email)?.name||w.name||"")}</b>`:`<span class="wwho">${(wp=>wp?`<span data-prof="${esc(w.author_email)}">${rankAva(wp,0,36)}</span>`:"")(member(w.author_email)||personByH(w.handle))}${whoLink(w.handle,w.author_email,"mwho")}</span>`}<small>${agoTxt(w.created_at)}</small></div>
    <p class="wtext">${linkText(w.body)}</p>
    ${w.path?`<img class="wimg" data-win="${esc(w.path)}" alt="Screenshot von ${esc(whoOf(w.handle,w.author_email))}">`:""}
    <div class="wre">${EMOJIS.map(e=>{ const n=rs.filter(r=>r.emoji===e).length, me=rs.some(r=>r.emoji===e && r.email===S.me.email);
      return `<button class="wemo ${me?"on":""}" data-wreact="${esc(w.id)}" data-emo="${e}" aria-label="${e} ${n}">${e}${n?`<b>${n}</b>`:""}</button>`; }).join("")}
      ${staff?"":followBtn(w.author_email)}
      ${canDel?`<button class="chip wdel" data-wdel="${esc(w.id)}">${S.confirmDelete==="wi"+w.id?"Wirklich löschen?":"Löschen"}</button>`:""}</div>
    ${staff?`<div class="wcom">${cs.map(c=>`<p><b>${esc(firstName(member(c.email))||c.name||"")}</b> ${linkText(c.body)}${c.email===S.me.email||S.me.role==="lead"?` <button class="lnk" data-wcdel="${esc(c.id)}" aria-label="Kommentar löschen">×</button>`:""}</p>`).join("")}
      <div class="wcin"><input id="wc-${esc(w.id)}" type="text" maxlength="300" placeholder="Kommentieren …" aria-label="Kommentar"><button class="chip" data-wcsend="${esc(w.id)}">Senden</button></div></div>`:winComments(w)}
  </div>`;
}
/* Kommentare auf der Erfolge-Wand (Zofy 8.12., Variante A): immer offen, Profilbild + @Name, Wortfilter, Melden, Leitung prüft */
function winComments(w){
  if (S.noUpd55) return "";
  /* Zofy 8.12.: Variante A, Kommentare immer offen wie auf der Manager-Wand */
  const cs=(S.wc||[]).filter(c=>c.win_id===w.id), lead=S.me.role==="lead" && !S.viewAs;
  const myWin=w.author_email===S.me.email;
  const row=c=>{ const p=member(c.email)||personByH(c.handle), mine=c.email===S.me.email, reps=(S.wcr||[]).filter(r=>r.comment_id===c.id), iRep=reps.some(r=>r.email===S.me.email);
    const canDel=mine||lead||myWin, cf=S.confirmDelete==="wc"+c.id;
    return `<div class="wcrow ${lead&&reps.length?"rep":""}">
      ${p?`<span data-prof="${esc(c.email)}">${rankAva(p,0,26)}</span>`:`<span><span class="wcava"></span></span>`}
      <div class="wcbody"><div class="wchead">${whoLink(c.handle,c.email,"mwho")}<small>${agoTxt(c.created_at)}</small></div>
        <p>${linkText(c.body)}</p>
        <div class="wcact">${!mine&&!lead?`<button class="lnk" data-wcrep="${esc(c.id)}" ${iRep?"disabled":""}>${iRep?"Gemeldet":"Melden"}</button>`:""}
          ${lead&&reps.length?`<span class="wcflag">${reps.length}× gemeldet</span><button class="lnk" data-wcok="${esc(c.id)}">Behalten</button><button class="lnk" data-wcmute="${esc(c.email)}">Sperren</button>`:""}
          ${canDel?`<button class="lnk" data-wcdel="${esc(c.id)}">${cf?"Wirklich löschen?":"Löschen"}</button>`:""}</div></div></div>`; };
  return `<div class="wcom pub">${cs.map(row).join("")}
    <div class="wcin"><input id="wc-${esc(w.id)}" type="text" maxlength="300" placeholder="${myWin?"Antworten …":"Gratulieren oder nachfragen …"}" aria-label="Kommentar" enterkeyhint="send"><button class="chip" data-wcsend="${esc(w.id)}">Senden</button></div></div>`;
}
/* Nachweis-Bilder vor dem Hochladen verkleinern (8.12., Datenverbrauch): Handy-Screenshots haben oft 2–5 MB,
   werden aber von Managern und Leitung immer wieder angesehen. Bilder über 600 KB werden zu JPG mit max. 1080 px.
   Videos, PDFs, GIFs und kleine Bilder bleiben unverändert. Klappt das Verkleinern nicht, geht das Original hoch. */
async function slimUpload(f){
  if (!/^image\/(jpe?g|png|webp|heic|heif)$/i.test(f?.type||"") || f.size<=600000) return { blob:f, name:f.name, type:f.type };
  try { const b=await shrinkShot(f); return { blob:b, name:f.name.replace(/\.[^.]+$/,"")+".jpg", type:"image/jpeg" }; }
  catch(e){ console.warn(e); return { blob:f, name:f.name, type:f.type }; }
}
async function shrinkShot(file){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error("Bild konnte nicht gelesen werden.")); i.src=url; });
    const sc=Math.min(1, 1080/Math.max(img.naturalWidth, img.naturalHeight)), w=Math.round(img.naturalWidth*sc), h=Math.round(img.naturalHeight*sc);
    const c=document.createElement("canvas"); c.width=w; c.height=h; c.getContext("2d").drawImage(img,0,0,w,h);
    for (const q of [.82,.7,.55,.4]){ const b=await new Promise(r=>c.toBlob(r,"image/jpeg",q)); if (b && b.size<580000) return b; }
    throw new Error("Bild ist zu groß.");
  } finally { URL.revokeObjectURL(url); }
}
async function wAdd(){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const body=$("#w-text").value.trim(), f=$("#w-img").files[0];
  if (!body) return toast("Schreib kurz, was du geschafft hast.");
  $("#w-add").disabled=true;
  try{
    let path=null;
    if (f){ toast("Bild wird hochgeladen …"); const blob=await shrinkShot(f); path=`${S.me.email}/${Date.now()}.jpg`;
      const u=await sb.storage.from("erfolge").upload(path,blob,{ contentType:"image/jpeg" }); if (u.error) throw u.error; }
    const staff=S.tab==="mwand", row={ author_email:S.me.email, handle:S.me.handle||null, name:S.me.name, path, body };
    if (staff){ row.audience="staff"; row.kind=S.wKind==="tipp"?"tipp":"erfolg"; }
    const r=await sb.from("wins").insert(row);
    if (r.error){ if (path) sb.storage.from("erfolge").remove([path]).catch(()=>{}); throw r.error; }
    S.wForm=false; await refresh(); render(true); toast("Geteilt! 🎉");
  } catch(e){ $("#w-add") && ($("#w-add").disabled=false); /5 Erfolge|20 Beiträge/.test(e?.message||"")?toast("Für heute ist das Limit erreicht."):fail(e); }
}
async function wReact(id, emo){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const on=S.wr.some(r=>r.win_id===id && r.emoji===emo && r.email===S.me.email);
  const r = on ? await sb.from("win_reacts").delete().eq("win_id",id).eq("email",S.me.email).eq("emoji",emo)
               : await sb.from("win_reacts").insert({ win_id:id, email:S.me.email, emoji:emo });
  if (r.error) return fail(r.error);
  await refresh(); render(true);
}
async function wDel(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.confirmDelete!=="wi"+id){ S.confirmDelete="wi"+id; return render(true); }
  S.confirmDelete=null; const w=S.wins.find(x=>x.id===id);
  const r=await sb.from("wins").delete().eq("id",id); if (r.error) return fail(r.error);
  if (w?.path) sb.storage.from("erfolge").remove([w.path]).catch(()=>{});
  await refresh(); render(true); toast("Gelöscht.");
}
async function wcSend(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const inp=$("#wc-"+CSS.escape(id)), body=(inp?.value||"").trim(); if (!body) return;
  if (window.loungeIsBad?.(body)) return toast("Dein Kommentar enthält ein Wort, das hier nicht erlaubt ist.");
  const r=await sb.from("win_comments").insert({ win_id:id, email:S.me.email, handle:S.me.handle||null, name:S.me.name, body });
  if (r.error){ const m=r.error.message||"";
    return /gesperrt für/i.test(m)?toast("Du bist gerade für Chat und Kommentare gesperrt."):/gesperrtes Wort/i.test(m)?toast("Dein Kommentar enthält ein Wort, das hier nicht erlaubt ist."):/Pause/i.test(m)?toast("Bitte kurz Pause, zu viele Kommentare."):fail(r.error); }
  await refresh(); render(true);
}
async function wcDel(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.tab!=="mwand" && S.confirmDelete!=="wc"+id){ S.confirmDelete="wc"+id; return render(true); }
  S.confirmDelete=null;
  const r=await sb.from("win_comments").delete().eq("id",id); if (r.error) return fail(r.error);
  await refresh(); render(true);
}
async function wcRep(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const r=await sb.from("win_comment_reports").insert({ comment_id:id, email:S.me.email });
  if (r.error && !/duplicate/i.test(r.error.message||"")) return fail(r.error);
  await refresh(); render(true); toast("Danke! Die Agenturleitung schaut sich den Kommentar an.");
}
async function wcOk(id){
  const r=await sb.from("win_comment_reports").delete().eq("comment_id",id); if (r.error) return fail(r.error);
  await refresh(); render(true); toast("Kommentar bleibt stehen.");
}
async function wcMute(email){
  const r=await sb.from("chat_muted").insert({ email }); if (r.error && !/duplicate/i.test(r.error.message||"")) return fail(r.error);
  toast("Gesperrt für Lounge-Chat und Kommentare. Entsperren kannst du im Lounge-Chat.");
}
/* Level-Aufstiege der eigenen Creator: Nachricht auf der Startseite, mit einem Tipp auf der Manager-Wand teilen */
function lvUps(){
  if (S.viewAs || S.me.preview || S.noUpd9 || S.me.role==="creator" || !S.real) return [];
  const me=S.real.email, k="ldb-clv-"+me, qk="ldb-clvq-"+me, seen=storeGet(k), now={};
  let q=(storeGet(qk)||[]).filter(x=>Date.now()-x.at<21*DAY);
  peopleOf(me).forEach(c=>{ now[c.email]=levelOf(xpOf(c.email)).n; });
  if (seen) for (const [e,n] of Object.entries(now)) if (seen[e]!=null && n>seen[e]){ q=q.filter(x=>x.e!==e); q.push({ e, n, at:Date.now() }); }
  storeSet(k, { ...(seen||{}), ...now }); storeSet(qk, q);
  return q;
}
function lvUpCards(){
  const q=lvUps(); if (!q.length) return "";
  return q.map(x=>{ const c=member(x.e), L=LEVELS[x.n-1];
    return `<div class="lvup"><span class="lvic">🎉</span><div><b>${esc(label(c)||"Dein Creator")} ist jetzt ${esc(L?.[1]||"Stufe "+x.n)}</b><small>Stufe ${x.n} erreicht · teil es mit den anderen Managern</small></div>
      <button class="btn small" data-lvshare="${esc(x.e)}|${x.n}">Teilen</button><button class="rx" data-lvdrop="${esc(x.e)}|${x.n}" aria-label="Ausblenden">${ic("i-check")}</button></div>`; }).join("");
}
function lvDrop(key){ const [e]=key.split("|"), qk="ldb-clvq-"+S.real.email; storeSet(qk, (storeGet(qk)||[]).filter(x=>x.e!==e)); }
async function lvShare(key){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.noUpd24) return toast("Die Manager-Wand kommt mit dem nächsten Update.");
  const [e,n]=key.split("|"), c=member(e), L=LEVELS[+n-1];
  const r=await sb.from("wins").insert({ author_email:S.me.email, handle:S.me.handle||null, name:S.me.name, path:null, audience:"staff", kind:"level", body:`${label(c)||"Mein Creator"} hat Stufe ${n} erreicht: ${L?.[1]||""} 🎉` });
  if (r.error) return fail(r.error);
  lvDrop(key); await refresh(); render(true); toast("Auf der Manager-Wand geteilt.");
}
/* Aufsteiger der Woche: wer von den eigenen Creatorn in 7 Tagen die meisten EP gesammelt hat */
function xpSince(e, t){
  return S.xp.filter(x=>x.creator_email===e && +new Date(x.created_at)>t).reduce((a,x)=>a+x.xp,0)
    + S.subs.filter(x=>x.creator_email===e && +new Date(x.submitted_at)>t).length*50
    + S.qres.filter(x=>x.creator_email===e && +new Date(x.created_at)>t).length*50
    + S.md.filter(d=>d.creator_email===e && +new Date(d.at)>t).length*MXP.cdone;
}
function riserBlock(mgr){
  if (S.noUpd9) return "";
  const t=Date.now()-7*DAY, list=peopleOf(mgr).map(c=>({ c, x:xpSince(c.email,t) })).filter(r=>r.x>0).sort((a,b)=>b.x-a.x);
  if (!list.length) return "";
  const top=list[0], more=list.slice(1,3);
  return `<div class="sec"><span>Aufsteiger der Woche</span><small>letzte 7 Tage</small></div>
  <button class="panel riser" data-creator="${esc(top.c.email)}"><span class="rring">${frameOf(top.c.email)?rankAva(member(top.c.email)||top.c,levelOf(xpOf(top.c.email)).i,46):lvRing(top.c.email,58,{ badge:false })}</span><span class="rt"><small>🚀 Die meisten Erfahrungspunkte</small><b>${esc(label(top.c))}</b><span>+${fmtN(top.x)} EP diese Woche · ${esc(levelOf(xpOf(top.c.email)).name)}</span></span></button>
  ${more.length?`<div class="pendl">${more.map((r,i)=>`<button class="chip" data-creator="${esc(r.c.email)}">${i+2}. ${esc(label(r.c))} · +${fmtN(r.x)} EP</button>`).join("")}</div>`:""}`;
}
/* Monatsrückblick (letzte 3 Tage des Monats bis 5. des Folgemonats) */
function recapMonth(){
  const d=new Date(), last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  if (d.getDate()>=last-2) return new Date(d.getFullYear(),d.getMonth(),1);
  if (d.getDate()<=5) return new Date(d.getFullYear(),d.getMonth()-1,1);
  return null;
}
function recapData(mgr, m0){
  const ym=isoDay(m0).slice(0,7), a=+m0, b=+new Date(m0.getFullYear(),m0.getMonth()+1,1), inM=x=>{ const t=+new Date(x); return t>=a && t<b; };
  const ppl=peopleOf(mgr), mine=new Set(ppl.map(c=>c.email));
  return { mon:MONTHS[m0.getMonth()], ym,
    talks:S.talks.filter(t=>t.manager_email===mgr && counted(t) && ymOf(t.day)===ym).length,
    tasks:S.mt.filter(t=>t.manager_email===mgr && String(t.week).slice(0,7)===ym).length + (S.af||[]).filter(a=>a.author_email===mgr && String(a.start).slice(0,7)===ym).length,
    joined:ppl.filter(c=>c.created_at && inM(c.created_at)).length,
    rec:S.refs.filter(r=>r.recruiter_email===mgr && r.status==="ok" && inM(r.created_at)).length,
    ep:S.noUpd9?0:S.xp.filter(x=>mine.has(x.creator_email) && inM(x.created_at)).reduce((s,x)=>s+x.xp,0) };
}
function recapCard(mgr){
  if (S.noUpd19 || S.viewAs || S.me.preview) return "";
  const m0=recapMonth(); if (!m0) return "";
  const r=recapData(mgr,m0), k="ldb-recap-"+mgr+"-"+r.ym; if (storeGet(k)) return "";
  const it=[[r.talks,"Gespräche"],[r.tasks,"Aufgaben"],[r.joined,"Creator neu in der App"],[r.rec,"neue Streamer"],[r.ep,"EP deiner Creator"]].filter(x=>x[0]>0);
  if (!it.length) return "";
  return `<div class="panel recap"><div class="rhead"><span class="eyebrow">Monatsrückblick</span><button class="rx" data-recapx="${esc(k)}" aria-label="Ausblenden">${ic("i-check")}</button></div>
    <h2>Dein <em>${esc(r.mon)}</em></h2>
    <div class="rnums">${it.map(([n,l])=>`<span><b>${fmtN(n)}</b><small>${l}</small></span>`).join("")}</div>
    <button class="btn small" data-recapshare="${esc(r.ym)}">Auf der Manager-Wand teilen</button></div>`;
}
async function recapShare(ym){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.noUpd24) return toast("Die Manager-Wand kommt mit dem nächsten Update.");
  const mgr=S.real.email, r=recapData(mgr, new Date(ym+"-01T00:00"));
  const parts=[[r.talks,"Gespräche"],[r.tasks,"Aufgaben"],[r.joined,"Creator neu in der App"],[r.rec,"neue Streamer"],[r.ep,"EP meiner Creator"]].filter(x=>x[0]>0).map(([n,l])=>fmtN(n)+" "+l);
  const res=await sb.from("wins").insert({ author_email:S.me.email, handle:S.me.handle||null, name:S.me.name, path:null, audience:"staff", kind:"erfolg", body:`Mein ${r.mon}: ${parts.join(", ")} 💪` });
  if (res.error) return fail(res.error);
  storeSet("ldb-recap-"+mgr+"-"+ym, 1); await refresh(); render(true); toast("Auf der Manager-Wand geteilt.");
}
/* Jubiläen: Creator seit 3, 6, 12, 24 Monaten in der App (Hinweis 7 Tage lang) */
function jubilees(mgr){
  if (S.viewAs || S.me.preview) return [];
  const hid=storeGet("ldb-jub-"+mgr)||[], out=[], now=new Date();
  for (const c of peopleOf(mgr)){ if (!c.created_at) continue; const j=new Date(c.created_at);
    for (const m of [3,6,12,24]){ const d=new Date(j); d.setMonth(d.getMonth()+m); const age=now-d;
      if (age>=0 && age<7*DAY && !hid.includes(c.email+"|"+m)) out.push({ c, m }); } }
  return out;
}
function jubileeCards(mgr){
  return jubilees(mgr).map(({c,m})=>`<div class="remind jub"><span class="kic">🎂</span><div><b>${esc(label(c))} ist seit ${m===12?"1 Jahr":m===24?"2 Jahren":m+" Monaten"} in der App</b><small>Ein guter Moment für einen kurzen Glückwunsch</small></div><button class="rgo" data-creator="${esc(c.email)}" aria-label="Öffnen">${ic("i-chev")}</button><button class="rx" data-jubx="${esc(c.email+"|"+m)}" aria-label="Ausblenden">${ic("i-check")}</button></div>`).join("");
}
/* ---------- Manager: was die eigenen Creator in der App machen (update-41, Zofy 3.12.)
   A) Aktivitäts-Ampel + 14-Tage-Kästchen in "Meine Creator" und in der Betreuung
   B) Team-Feed auf dem Manager-Start (heute / diese Woche)
   C) Wochen-Zusammenfassung ab Montag für die Vorwoche
   D) Zum Gratulieren: Stufe, Abzeichen, Erfolg, Monatsziel, Bootcamp, Jubiläum -> Glückwunsch mit einem Tippen (Tabelle cheers) ---------- */
const teamOn = () => !!(S.me && S.me.role==="manager" && !S.me.preview);
function teamAct(){
  const t=todayKey();
  if (!teamOn()) return null;
  const A=S.tAct && S.tAct.key===t ? S.tAct : null;
  if ((!A || Date.now()-A.at>5*6e4) && !S.tActBusy && sb && S.real){ S.tActBusy=true; setTimeout(()=>teamLoad(t),0); }
  return A;
}
async function teamLoad(t){
  try {
    const [dy,ev]=await Promise.all([ sb.rpc("team_days",{ d1:dayShift(t,-29), d2:t }), sb.rpc("team_events",{ d1:dayShift(t,-13), d2:t }) ]);
    const mine=new Set(myPeople().map(c=>c.email)), days={};
    list(dy.data).filter(r=>mine.has(r.email)).forEach(r=>{ (days[r.email] ||= {})[r.day]=r.n; });
    S.tAct={ key:t, at:Date.now(), err:dy.error||ev.error||null, days, ev:list(ev.data).filter(r=>mine.has(r.email)), mine:S.me.email };
  } catch(e){ S.tAct={ key:t, at:Date.now(), err:e, days:{}, ev:[], mine:S.me.email }; }
  S.tActBusy=false;
  if (S.creator || ["uebersicht","creator"].includes(S.tab)) render(true);
}
/* Falls jemand die Ansicht wechselt (Leitung schaut als Manager), Daten neu laden */
const teamFresh = () => { if (S.tAct && S.tAct.mine!==S.me.email) S.tAct=null; return teamAct(); };
const daysAgo = k => Math.round((new Date(todayKey()+"T12:00")-new Date(k+"T12:00"))/DAY);
function ampel(email){
  const A=teamFresh(); if (!A || A.err) return null;
  const a=A.days[email]||{}, last=Object.keys(a).sort().pop()||null, ago=last?daysAgo(last):null;
  const c = ago!=null && ago<=1 ? "g" : ago!=null && ago<=6 ? "y" : "r";
  const txt = ago===0 ? "heute aktiv" : ago===1 ? "gestern aktiv" : ago!=null && ago<=6 ? `vor ${ago} Tagen aktiv` : ago!=null ? `seit ${ago} Tagen nicht da` : "seit über 30 Tagen nicht da";
  return { c, txt, last, ago, a, d14:Array.from({length:14},(_,i)=>dayShift(todayKey(),i-13)).filter(k=>a[k]).length };
}
const AMP = { g:"Aktiv", y:"Ruhig", r:"Abgetaucht" };
const ampDot = c => `<i class="amp ${c}" aria-hidden="true"></i>`;
function ampStrip(a, sel, email){
  const t=todayKey();
  return `<span class="ustrip${email?" pick":""}">${Array.from({length:14},(_,i)=>dayShift(t,i-13)).map(k=>{
    const cls=`${a[k]?"on":""}${k===sel?" cur":""}`, tip=`${fmtDayS(new Date(k+"T12:00"))}: ${a[k]?"aktiv":"nicht da"}`;
    return email ? `<button class="${cls}" data-aday="${k}" title="${esc(tip)}" aria-label="${esc(tip)}"></button>` : `<i class="${cls}" title="${esc(tip)}"></i>`; }).join("")}</span>`;
}
/* A) Zeile in "Meine Creator" */
function ampRow(email){
  const x=ampel(email); if (!x) return "";
  return `<span class="ampl">${ampDot(x.c)}<small>${esc(x.txt)} · ${x.d14} von 14 Tagen</small></span>${ampStrip(x.a)}`;
}
function ampFilterBar(cs){
  const A=teamFresh(); if (!teamOn()) return "";
  if (!A) return `<p class="muted" style="margin:0;font-size:13px">Aktivität wird geladen …</p>`;
  if (A.err) return /team_|function|schema/i.test(A.err.message||"") ? "" : `<p class="err" style="margin:0">Aktivität: ${esc(A.err.message||A.err)}</p>`;
  const n=c=>cs.filter(p=>ampel(p.email)?.c===c).length, f=S.ampF||"";
  return `<div class="seg amps" role="group" aria-label="Nach Aktivität filtern"><button data-ampf="" aria-pressed="${!f}">Alle ${cs.length}</button>${["g","y","r"].map(c=>`<button data-ampf="${c}" aria-pressed="${f===c}">${ampDot(c)} ${AMP[c]} ${n(c)}</button>`).join("")}</div>
    <p class="muted" style="margin:0;font-size:12px">Grün: heute oder gestern in der App. Gelb: vor 2 bis 6 Tagen. Rot: seit einer Woche oder länger nicht da.</p>`;
}
/* A) Block in der Betreuung eines Creators: 14 Tage, Tippen auf einen Tag zeigt, was er gemacht hat */
function ampDetail(email){
  if (!teamOn()) return "";
  const A=teamFresh();
  if (!A) return `<div class="panel"><p class="muted" style="margin:0">Aktivität wird geladen …</p></div>`;
  if (A.err) return "";
  const x=ampel(email), sel=S.aDay && S.aDay.e===email ? S.aDay.d : (x.last && daysAgo(x.last)<=13 ? x.last : todayKey());
  const rows=feedRows(A.ev.filter(r=>r.email===email && r.day===sel), true);
  return `<div class="panel stack actp"><div class="ahead"><h2>Aktivität in der App</h2><span class="ampl">${ampDot(x.c)}<small>${esc(x.txt)}</small></span></div>
    ${ampStrip(x.a, sel, email)}
    <p class="muted" style="margin:0;font-size:12px">Aktiv an ${x.d14} von 14 Tagen · ${Object.keys(x.a).length} von 30 Tagen. Tippe auf ein Kästchen für den Tag.</p>
    <h3 style="margin:4px 0 0">${esc(fmtDay(new Date(sel+"T12:00")))}</h3>
    ${rows.length?`<div class="drows">${rows.map(r=>`<div class="drow"><b>${r.at?fmtTime(new Date(r.at)):"–"}</b><span>${r.txt}${r.n>1?` <small class="muted">(${r.n}×)</small>`:""}</span>${ic(r.ic)}</div>`).join("")}</div>`
      : `<p class="muted" style="margin:0">${x.a[sel]?"War in der App, hat aber nichts Bestimmtes gemacht.":"An diesem Tag nicht in der App."}</p>`}</div>`;
}
/* Ereignisse zu lesbaren Zeilen (gleiche Texte zusammengefasst) */
const FEED_SKIP = new Set(["view","day"]);
function feedRows(evs, withOpen){
  const out=[];
  evs.filter(r=>!FEED_SKIP.has(r.kind) && (withOpen || !["open","play","cheerseen"].includes(r.kind)))
    .sort((a,b)=>new Date(a.at||0)-new Date(b.at||0))
    .forEach(r=>{ const txt=useText(r), p=out.find(o=>o.txt===txt); if (p){ p.n++; return; } out.push({ at:r.at, txt, n:1, ic:(USE_KIND[r.kind]||["i-spark"])[0], kind:r.kind }); });
  return out;
}
/* B) Team-Feed: pro Creator und Tag eine Zeile mit allem, was er gemacht hat */
function teamFeed(){
  if (!teamOn()) return "";
  const A=teamFresh(); if (!A || A.err) return "";
  const wk=S.feedW==="w", t=todayKey(), from=wk?dayShift(t,-6):t, g={};
  A.ev.filter(r=>r.day>=from && r.day<=t).forEach(r=>{ (g[r.email+"|"+r.day] ||= []).push(r); });
  const items=Object.entries(g).map(([k,evs])=>{ const [e,d]=k.split("|"), rows=feedRows(evs,false); if (!rows.length) return null;
    const last=evs.filter(r=>r.at).map(r=>r.at).sort().pop(); return { e, d, rows, last }; }).filter(Boolean)
    .sort((a,b)=>b.d.localeCompare(a.d) || String(b.last||"").localeCompare(String(a.last||"")));
  const more=S.feedAll, shown=more?items:items.slice(0,8);
  const when=x=>{ const a=daysAgo(x.d); return (a===0?"heute":a===1?"gestern":fmtDayS(new Date(x.d+"T12:00")))+(x.last && a===0?", zuletzt "+fmtTime(new Date(x.last))+" Uhr":""); };
  return `<div class="sec"><span>Was deine Creator gemacht haben</span></div>
    <div class="seg">${[["","Heute"],["w","Diese Woche"]].map(([v,l])=>`<button data-feedw="${v}" aria-pressed="${(S.feedW||"")===v}">${l}</button>`).join("")}</div>
    ${shown.length?`<div class="tfeed">${shown.map(x=>{ const c=member(x.e); if (!c) return "";
      const txt=x.rows.slice(0,4).map(r=>r.txt+(r.n>1?` (${r.n}×)`:"")).join(" · ")+(x.rows.length>4?` · und ${x.rows.length-4} mehr`:"");
      return `<button class="tfrow" data-creator="${esc(x.e)}" data-aday2="${x.d}"><span class="avabtn hav">${avaInner(c)}</span><span><b>${esc(label(c))}</b><small class="muted">${esc(when(x))}</small><span class="tftx">${txt}</span></span>${ic("i-chev")}</button>`; }).join("")}</div>
      ${items.length>8?`<button class="lnk" data-feedall="1">${more?"Weniger zeigen":`Alle ${items.length} zeigen`}</button>`:""}`
    : `<div class="panel"><p class="muted" style="margin:0">${wk?"Diese Woche":"Heute"} hat noch keiner deiner Creator etwas in der App gemacht.</p></div>`}`;
}
/* C) Wochen-Zusammenfassung: ab Montag für die Vorwoche (Mo–So), bis ausgeblendet */
function weekRange(){ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)-7); const a=isoDay(d); return [a, dayShift(a,6)]; }
function weekRecap(){
  if (!teamOn() || S.viewAs) return "";
  const A=teamFresh(); if (!A || A.err) return "";
  const [a,b]=weekRange(), k="ldb-wrecap-"+S.me.email+"-"+a; if (storeGet(k)) return "";
  const ppl=peopleOf(S.me.email).filter(c=>!c.created_at || isoDay(new Date(c.created_at))<=b); if (!ppl.length) return "";
  const t0=+new Date(a+"T00:00"), t1=+new Date(dayShift(b,1)+"T00:00");
  const ep=e=>S.xp.filter(x=>x.creator_email===e && +new Date(x.created_at)>=t0 && +new Date(x.created_at)<t1).reduce((s,x)=>s+x.xp,0)
    + S.subs.filter(x=>x.creator_email===e && +new Date(x.submitted_at)>=t0 && +new Date(x.submitted_at)<t1).length*50
    + S.qres.filter(x=>x.creator_email===e && +new Date(x.created_at)>=t0 && +new Date(x.created_at)<t1).length*50;
  const rows=ppl.map(c=>{ const d=A.days[c.email]||{}; return { c, n:Object.keys(d).filter(x=>x>=a && x<=b).length, ep:ep(c.email) }; });
  const act=rows.filter(r=>r.n>0), gone=rows.filter(r=>!r.n), top=act.slice().sort((x,y)=>y.n-x.n||y.ep-x.ep).slice(0,3), sum=rows.reduce((s,r)=>s+r.ep,0);
  const lv=S.noUpd9?0:ppl.reduce((s,c)=>{ const now=xpOf(c.email); return s+Math.max(0, levelOf(now-xpSince(c.email,t1)).n-levelOf(now-xpSince(c.email,t0)).n); },0);
  const fm=x=>fmtDayS(new Date(x+"T12:00"));
  return `<div class="panel recap wrecap"><div class="rhead"><span class="eyebrow">Deine Woche · ${esc(fm(a))} bis ${esc(fm(b))}</span><button class="rx" data-recapx="${esc(k)}" aria-label="Ausblenden">${ic("i-check")}</button></div>
    <h2>So lief die <em>Woche</em></h2>
    <div class="rnums"><span><b>${act.length}<small class="of">/${rows.length}</small></b><small>Creator waren in der App</small></span><span><b>${fmtN(sum)}</b><small>EP gesammelt</small></span>${lv?`<span><b>${lv}</b><small>neue Stufen</small></span>`:""}</div>
    ${top.length?`<div><small class="muted">Am fleißigsten</small><div class="pendl">${top.map((r,i)=>`<button class="chip" data-creator="${esc(r.c.email)}">${["🥇","🥈","🥉"][i]} ${esc(label(r.c))} · ${r.n} ${r.n===1?"Tag":"Tage"}</button>`).join("")}</div></div>`:""}
    ${gone.length?`<div><small class="muted">Abgetaucht (diese Woche gar nicht da)</small><div class="pendl">${gone.slice(0,8).map(r=>`<button class="chip" data-creator="${esc(r.c.email)}">${ampDot("r")} ${esc(label(r.c))}</button>`).join("")}${gone.length>8?`<span class="chip">+${gone.length-8}</span>`:""}</div><small class="muted">Ein kurzes Hallo hilft oft schon.</small></div>`:`<p class="muted" style="margin:0">Alle deiner Creator waren diese Woche da. 💜</p>`}
  </div>`;
}
/* Wochenrückblick für Creator (Zofy 6.12.): ab Montag auf Start, Vorwoche Mo–So, bis mit dem Haken ausgeblendet */
function myWeek(e, a, b){
  const t0=+new Date(a+"T00:00"), t1=+new Date(dayShift(b,1)+"T00:00"), inW=x=>{ const t=+new Date(x); return t>=t0 && t<t1; };
  const tasks=S.xp.filter(x=>x.creator_email===e && x.kind==="auftrag" && inW(x.created_at)).length
    + S.md.filter(d=>d.creator_email===e && inW(d.at)).length
    + S.subs.filter(x=>x.creator_email===e && inW(x.submitted_at)).length;
  const ep=xpSince(e,t0-1)-xpSince(e,t1-1);
  const on=new Set(S.xp.filter(x=>x.creator_email===e && x.kind==="login" && inW(x.created_at)).map(x=>isoDay(new Date(x.created_at))));
  return { tasks, ep:Math.max(0,ep), days:on.size, on };
}
/* Vergleich zur Vorwoche: grün bei mehr, sonst ruhig grau */
function wkDiff(n, p, s=""){ const d=n-p; return d>0?`<em>+${fmtN(d)}${s}</em>`:d<0?`<em class="dn">${fmtN(d)}${s}</em>`:`<em class="dn">wie Vorwoche</em>`; }
function myWeekCard(e){
  if (S.noUpd9 || S.me.role!=="creator" || S.me.preview) return "";
  const [a,b]=weekRange(), k="ldb-mywk-"+e+"-"+a; if (!S.viewAs && storeGet(k)) return "";
  if (S.me.created_at && isoDay(new Date(S.me.created_at))>b) return "";
  const w=myWeek(e,a,b), p=myWeek(e,dayShift(a,-7),dayShift(b,-7)), L=levelOf(xpOf(e)), fm=x=>fmtDayS(new Date(x+"T12:00"));
  const dayBars=`<div class="wkdays">${["Mo","Di","Mi","Do","Fr","Sa","So"].map((d,i)=>`<i class="${w.on.has(dayShift(a,i))?"on":""}"><s></s>${d}</i>`).join("")}</div>`;
  const bar=`<div class="wklv"><div class="wkbar"><i style="width:${L.pct}%"></i></div><div class="t"><span>${esc(L.name)}</span>${L.next!=null?`<span>noch <b>${fmtN(L.next-xpOf(e))} EP</b> bis ${esc(L.nextName)}</span>`:`<span>Höchste Stufe erreicht</span>`}</div></div>`;
  const body = w.ep||w.tasks||w.days
    ? `${dayBars}<div class="wkrows"><div class="wrow"><span>Aufgaben erledigt</span><b>${w.tasks}${wkDiff(w.tasks,p.tasks," zur Vorwoche")}</b></div><div class="wrow"><span>EP gesammelt</span><b>${fmtN(w.ep)}${wkDiff(w.ep,p.ep)}</b></div><div class="wrow"><span>Tage in der App</span><b>${w.days}${wkDiff(w.days,p.days)}</b></div></div>`
    : `<p class="muted" style="margin:0">Letzte Woche war es ruhig bei dir. Der Hook des Tages bringt dir heute schon +10 EP.</p>`;
  return `<div class="panel recap wk"><div class="rhead"><span class="eyebrow">Letzte Woche · ${esc(fm(a))} bis ${esc(fm(b))}</span><button class="rx" data-recapx="${esc(k)}" aria-label="Ausblenden">${ic("i-check")}</button></div>
    <h2>So lief deine <em>Woche</em></h2>${body}${bar}</div>`;
}
/* D) Zum Gratulieren */
function badgeWatch(mgr){
  /* Abzeichen haben kein Datum: neu dazugekommene merken (erstes Öffnen zählt nicht) */
  if (S.viewAs || S.me.preview) return [];
  const k="ldb-cbadge-"+mgr, qk="ldb-cbadgeq-"+mgr, seen=storeGet(k), now={};
  let q=(storeGet(qk)||[]).filter(x=>Date.now()-x.at<14*DAY);
  for (const c of peopleOf(mgr)){ now[c.email]=allBadges(c.email).filter(b=>b.on && !b.p).map(b=>b.t);
    if (seen && seen[c.email]) now[c.email].filter(t=>!seen[c.email].includes(t)).forEach(t=>{ if (!q.some(x=>x.e===c.email && x.t===t)) q.push({ e:c.email, t, at:Date.now() }); }); }
  storeSet(k, { ...(seen||{}), ...now }); storeSet(qk, q);
  return q;
}
function cheerItems(){
  const mgr=S.me.email, ppl=peopleOf(mgr), mine=new Set(ppl.map(c=>c.email)), out=[], since=Date.now()-14*DAY;
  if (!S.noUpd9) for (const c of ppl){ const now=xpOf(c.email), was=now-xpSince(c.email, since), a=levelOf(was).n, b=levelOf(now).n;
    for (let n=a+1; n<=b; n++){ const L=LEVELS[n-1]; out.push({ e:c.email, kind:"level", ref:"level:"+n, ic:"🎉", what:`ist jetzt ${L[1]} (Stufe ${n})`, at:null, n }); } }
  if (!S.noUpd9 && S.me===S.real) for (const x of lvUps()) if (mine.has(x.e) && !out.some(o=>o.e===x.e && o.ref==="level:"+x.n)) out.push({ e:x.e, kind:"level", ref:"level:"+x.n, ic:"🎉", what:`ist jetzt ${LEVELS[x.n-1]?.[1]||""} (Stufe ${x.n})`, at:x.at, n:x.n });
  for (const x of badgeWatch(mgr)) if (mine.has(x.e)) out.push({ e:x.e, kind:"badge", ref:"badge:"+x.t, ic:"🏅", what:`hat das Abzeichen „${x.t}“ bekommen`, at:x.at });
  (S.wins||[]).filter(w=>mine.has(w.author_email) && w.audience!=="staff" && +new Date(w.created_at)>Date.now()-7*DAY)
    .forEach(w=>out.push({ e:w.author_email, kind:"win", ref:"win:"+w.id, ic:"🏆", what:`hat einen Erfolg geteilt: „${String(w.body||"").slice(0,60)}${String(w.body||"").length>60?"…":""}“`, at:+new Date(w.created_at) }));
  (S.goals||[]).filter(g=>mine.has(g.creator_email) && g.done && g.month===ymNow())
    .forEach(g=>out.push({ e:g.creator_email, kind:"goal", ref:"goal:"+g.month, ic:"🎯", what:`hat das Monatsziel geschafft: ${String(g.title||"")}`, at:g.updated_at?+new Date(g.updated_at):null }));
  for (const c of ppl){ if (!inBootcamp(c) || !passed(c.email)) continue;
    const last=S.subs.filter(s=>s.creator_email===c.email && s.rated_at).map(s=>+new Date(s.rated_at)).sort().pop();
    if (last && last>since) out.push({ e:c.email, kind:"pass", ref:"pass:"+(c.bc_round||ymNow()), ic:"👑", what:"hat das Bootcamp bestanden", at:last }); }
  for (const { c, m } of jubilees(mgr)) out.push({ e:c.email, kind:"jub", ref:"jub:"+m, ic:"🎂", what:`ist seit ${m===12?"1 Jahr":m===24?"2 Jahren":m+" Monaten"} in der App`, at:null });
  const sent=new Set((S.cheers||[]).filter(x=>x.from_email===S.real.email).map(x=>x.to_email+"|"+x.ref)), hid=storeGet("ldb-cheerx-"+mgr)||[];
  return out.filter(x=>!sent.has(x.e+"|"+x.ref) && !hid.includes(x.e+"|"+x.ref));
}
function cheerBlock(){
  if (!teamOn()) return lvUpCards()+jubileeCards(S.me.email);
  const xs=cheerItems(); if (!xs.length) return "";
  return `<div class="sec"><span>Zum Gratulieren</span><small>${xs.length}</small></div>
    <div class="cheers">${xs.slice(0,8).map(x=>{ const c=member(x.e); if (!c) return "";
      return `<div class="lvup cheer"><span class="lvic">${x.ic}</span><div><b>${esc(label(c))} ${esc(x.what)}</b><small>${x.kind==="level"?"Gratulier und teil es mit den anderen Managern":"Ein kleiner Glückwunsch motiviert enorm"}</small></div>
        <span class="cbtns"><button class="btn small" data-cheer="${esc(x.e+"|"+x.ref)}">Gratulieren</button>${x.kind==="level"?`<button class="btn ghost small" data-lvshare="${esc(x.e)}|${x.n}">Teilen</button>`:""}</span>
        <button class="rx" data-cheerx="${esc(x.e+"|"+x.ref)}" aria-label="Ausblenden">${ic("i-check")}</button></div>`; }).join("")}</div>`;
}
const CHEER_TXT = {
  level:["Glückwunsch zur neuen Stufe! Ich bin richtig stolz auf dich 💜","Wahnsinn, schon {L}! Weiter so, du rockst das!","Neue Stufe geknackt! Das hast du dir so verdient 🎉"],
  badge:["Glückwunsch zu deinem neuen Abzeichen! 🏅","Stark gemacht, das Abzeichen gehört jetzt dir!","Wieder ein Abzeichen mehr, ich feier dich! 💜"],
  win:["Mega Erfolg, ich freu mich so für dich! 🏆","Wow, das ist richtig stark! Weiter so!","Genau so! Ich bin stolz auf dich 💜"],
  goal:["Monatsziel geschafft! Du bist der Hammer 🎯","Ziel erreicht, ich bin so stolz auf dich!","Glückwunsch, das war richtig stark diesen Monat 💜"],
  pass:["Bootcamp bestanden! Herzlichen Glückwunsch 👑","Du hast es geschafft, ich bin mega stolz auf dich!","Bestanden! Jetzt geht's richtig los 💜"],
  jub:["Happy App-Jubiläum! Schön, dass du dabei bist 🎂","Danke, dass du schon so lange dabei bist! 💜","Auf viele weitere Monate zusammen! 🎉"]
};
function openCheer(key){
  const [e,ref]=[key.slice(0,key.indexOf("|")), key.slice(key.indexOf("|")+1)], x=cheerItems().find(i=>i.e===e && i.ref===ref), c=member(e);
  if (!x || !c) return toast("Schon gratuliert.");
  if (S.noUpd41) return toast("Glückwünsche kommen mit dem nächsten Update.");
  const L=x.kind==="level" ? LEVELS[x.n-1]?.[1]||"" : "", txts=(CHEER_TXT[x.kind]||CHEER_TXT.win).map(t=>t.replace("{L}",L));
  S._cheer={ e, ref, what:x.what, kind:x.kind };
  sheet(`<span class="eyebrow">Glückwunsch</span><h2>${esc(label(c))} ${esc(x.what)}</h2>
    <p class="muted" style="margin:0">Such dir einen Text aus oder schreib selbst. ${esc(firstName(c))} sieht ihn auf der Startseite.</p>
    <div class="cpick">${txts.map((t,i)=>`<button class="chip" data-cpick="${i}">${esc(t)}</button>`).join("")}</div>
    <label class="f" for="ch-txt">Deine Nachricht<textarea id="ch-txt" rows="3" maxlength="300">${esc(txts[0])}</textarea></label>
    <button class="btn" id="ch-send">🎉 Glückwunsch schicken</button>`);
  S._cheerTxts=txts;
}
async function cheerSend(){
  const x=S._cheer, body=($("#ch-txt")?.value||"").trim(); if (!x) return; if (!body) return toast("Schreib kurz etwas.");
  if (S.viewAs){ closeSheet(); return toast("In der Vorschau wird nichts gespeichert."); }
  const btn=$("#ch-send"); if (btn) btn.disabled=true;
  const r=await sb.from("cheers").insert({ from_email:S.real.email, to_email:x.e, ref:x.ref, what:x.what, body });
  if (r.error && !/duplicate|unique/i.test(r.error.message||"")){ if (btn) btn.disabled=false; return fail(r.error); }
  S.cheers=[{ from_email:S.real.email, to_email:x.e, ref:x.ref, what:x.what, body, created_at:new Date().toISOString() }, ...(S.cheers||[])];
  if (x.kind==="level"){ const n=+x.ref.split(":")[1]; lvDrop(x.e+"|"+n); }
  S._cheer=null; closeSheet(); render(true); toast("Glückwunsch geschickt 🎉"); confetti();
}
/* Creator: Glückwünsche vom Manager / der Leitung auf der Startseite */
function cheerInCards(email){
  if (S.noUpd41 || S.me.preview) return "";
  const xs=(S.cheers||[]).filter(x=>x.to_email===email && !x.seen_at).slice(0,3); if (!xs.length) return "";
  return xs.map(x=>{ const f=member(x.from_email), who=f ? (f.role==="creator" ? label(f) : firstName(f)) : "Dein Team";
    return `<div class="panel cheerin"><span class="cbig">🎉</span><div><span class="eyebrow">${esc(who)} gratuliert dir</span>${x.what?`<small class="muted">${esc(String(x.what).replace(/^ist /,"Du bist ").replace(/^hat /,"Du hast "))}</small>`:""}<p>${esc(x.body)}</p></div>
      <button class="btn small" data-cheerok="${esc(x.id||"")}">Danke 💜</button></div>`; }).join("");
}
async function cheerOk(id){
  const x=(S.cheers||[]).find(c=>String(c.id)===id); if (!x) return;
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  x.seen_at=new Date().toISOString(); render(true); confetti();
  const r=await sb.from("cheers").update({ seen_at:x.seen_at }).eq("id",id); if (r.error) console.warn(r.error);
}
/* ---------- Geschenke: 1 pro Empfänger und Tag, ohne Punkte. Agenten: an Agenten + eigene Creator. Creator: an Creator, denen sie folgen (Zurückfolgen nicht nötig) ---------- */
const GIFTS = [["traumglas","Traumglas"],["schluessel","Traumschlüssel"],["mondschaukel","Mondschaukel"],["baku","Baku"]];
/* Bild: gifts/<name>.png. Animation (von Zofy, Kling auf Greenscreen, ausgestanzt): gifts/<name>.mp4, oben Farbe, unten Deckkraft */
const GIFT_ANI = new Set(["schluessel","traumglas","mondschaukel","baku"]);
const giftName = k => GIFTS.find(g=>g[0]===k)?.[1]||"Geschenk";
const GIFT_SVG = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="ggl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset=".55" stop-color="#ff7cc4"/><stop offset="1" stop-color="#b57bff"/></linearGradient>
  <filter id="gglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <symbol id="g-kaffee" viewBox="0 0 48 48"><path d="M10 20h22v10a10 10 0 0 1-10 10h-2a10 10 0 0 1-10-10z"/><path d="M32 23h3a5 5 0 0 1 0 10h-4"/><path d="M17 8c-2 3 2 4 0 8M23 6c-2 3 2 5 0 10M29 8c-2 3 2 4 0 8"/></symbol>
  <symbol id="g-rose" viewBox="0 0 48 48"><path d="M24 22c-7 0-10-5-9-11 4 1 6 3 6 3s1-5 3-6c2 1 3 6 3 6s2-2 6-3c1 6-2 11-9 11z"/><path d="M24 22v20"/><path d="M24 33c-4-1-7-4-8-8 5 0 7 2 8 4M24 30c3-1 6-3 7-7-4 0-6 2-7 4"/></symbol>
  <symbol id="g-donut" viewBox="0 0 48 48"><circle cx="24" cy="25" r="15"/><circle cx="24" cy="25" r="5"/><path d="M11 22c3-4 6-2 9-4s5-3 8-1 6 0 9 2"/><path d="M15 15l1 2M30 13l-1 2M35 24l2 0M19 33l-1 2M31 33l1 2"/></symbol>
  <symbol id="g-teddy" viewBox="0 0 48 48"><circle cx="14" cy="12" r="5"/><circle cx="34" cy="12" r="5"/><circle cx="24" cy="18" r="10"/><path d="M15 26c-4 3-5 8-3 13 3 4 21 4 24 0 2-5 1-10-3-13"/><circle cx="20" cy="17" r=".8"/><circle cx="28" cy="17" r=".8"/><path d="M22 22c1 1 3 1 4 0"/></symbol>
  <symbol id="g-ballon" viewBox="0 0 48 48"><path d="M24 6c8 0 13 6 13 13 0 9-8 15-13 15s-13-6-13-15c0-7 5-13 13-13z"/><path d="M22 34l2 3 2-3"/><path d="M24 37c-3 3 3 5 0 9"/><path d="M17 14c1-3 3-4 5-4"/></symbol>
  <symbol id="g-stern" viewBox="0 0 48 48"><path d="M24 6l5.5 11.5 12.5 1.8-9 8.8 2.1 12.4L24 34.6l-11.1 5.9 2.1-12.4-9-8.8 12.5-1.8z"/><path d="M38 6v5M35.5 8.5h5M9 32v4M7 34h4"/></symbol>
  <symbol id="g-klee" viewBox="0 0 48 48"><path d="M24 22c-3-6-12-6-11 1 0 4 6 5 11-1z"/><path d="M24 22c6-3 6-12-1-11-4 0-5 6 1 11z"/><path d="M24 22c3 6 12 6 11-1 0-4-6-5-11 1z"/><path d="M24 22c-6 3-6 12 1 11 4 0 5-6-1-11z"/><path d="M24 22c3 8 4 14 9 20"/></symbol>
  <symbol id="g-pokal" viewBox="0 0 48 48"><path d="M15 8h18v9a9 9 0 0 1-18 0z"/><path d="M15 11H9c0 6 3 9 7 9M33 11h6c0 6-3 9-7 9"/><path d="M24 26v7M17 40h14M19 40l2-7h6l2 7"/></symbol></defs></svg>`;
function giftArt(k){
  if (!document.getElementById("ggl")) document.body.insertAdjacentHTML("beforeend", GIFT_SVG);
  return `<img class="gart" src="gifts/${esc(k)}.png" alt="${esc(giftName(k))}" loading="lazy">`;
}
const iFollow = e => (S.follows||[]).some(f=>f.follower===S.me.email && f.followee===e);
const followsMe = e => (S.follows||[]).some(f=>f.follower===e && f.followee===S.me.email);
const mutual = e => iFollow(e) && followsMe(e);
const followersOf = () => (S.follows||[]).filter(f=>f.followee===S.me.email).map(f=>f.follower).filter(e=>member(e));
const followingOf = () => (S.follows||[]).filter(f=>f.follower===S.me.email).map(f=>f.followee).filter(e=>member(e));
const newFollowers = () => S.noUpd24 ? [] : followersOf().filter(e=>!iFollow(e));
function followView(){
  if (S.noUpd24) return `<div class="stack"><h1><em>Folgen</em></h1><p class="muted">Kommt mit dem nächsten Update.</p></div>`;
  const row=e=>{ const m=member(e), h=cleanH(m?.handle);
    return `<div class="frow" data-prof="${esc(e)}"><span class="fav">${avaInner(m)}</span><span class="fnm"><b>${esc(pubName(m)||label(m))}</b><small>${esc(h?"@"+h:"")}</small></span>${followBtn(e)}</div>`; };
  const ers=followersOf(), ing=followingOf();
  return `<div class="stack"><span class="eyebrow">Deine Kontakte</span><h1>Follower & <em>Gefolgt</em></h1>
    <p class="muted">Wem du in der App folgst, dem kannst du jeden Tag ein Geschenk schicken. Folgt dir jemand, kannst du mit einem Tipp zurückfolgen. Neue Leute findest du im Memory, auf der Erfolge-Wand und in der Match-Börse.</p></div>
    <div class="sec"><span>Folgen dir</span><small>${ers.length}</small></div>
    ${ers.length?`<div class="flist">${ers.map(row).join("")}</div>`:`<p class="muted">Noch niemand. Je mehr du mitmachst, desto eher folgen dir andere.</p>`}
    <div class="sec"><span>Du folgst</span><small>${ing.length}</small></div>
    ${ing.length?`<div class="flist">${ing.map(row).join("")}</div>`:`<p class="muted">Du folgst noch niemandem.</p>`}
    <button class="btn ghost" data-tab="memory">Leute im Memory finden</button>`;
}
function followBtn(email){
  if (S.noUpd24 || !email || email===S.me.email || S.me.role!=="creator" || member(email)?.role!=="creator") return "";
  if (iFollow(email)) return `<button class="chip fol on" data-tab="geschenke" data-gto="${esc(email)}">${mutual(email)?"Ihr folgt euch":"Du folgst"}</button>`;
  return `<button class="chip fol go" data-follow="${esc(email)}">${followsMe(email)?"Zurückfolgen":"Folgen"}</button>`;
}
/* ---------- Volles Profil einer anderen Person (Zofy 1.12.): Tippen auf eine Person irgendwo in der App ----------
   Daten per peer_profile (update-34): nur was Stufe, EP, Abzeichen und Rahmen braucht. Nie Klarnamen von Creatorn, keine Abgaben, keine Diamanten.
   Die Zahlen der Person werden nur während des Zeichnens kurz in S eingesetzt, damit xpOf/allBadges/myFrames unverändert rechnen. */
const PP = {};
function withPeer(D, fn){
  if (!D || D.local) return fn();
  const e=D.p.email, keep={}, hk=hnorm(D.p.handle);
  const swap=(k,rows,key="creator_email")=>{ keep[k]=S[k]; S[k]=[...(S[k]||[]).filter(x=>x[key]!==e), ...rows]; };
  swap("xp",D.xp||[]); swap("subs",D.subs||[]); swap("qres",D.qres||[]); swap("snaps",D.snaps||[]); swap("draws",D.draws||[]);
  swap("goals",Array.from({ length:D.goals||0 },()=>({ creator_email:e, done:true })));
  swap("refs",Array.from({ length:D.refs||0 },()=>({ recruiter_email:e, status:"ok" })),"recruiter_email");
  swap("md",Array.from({ length:D.md||0 },()=>({ creator_email:e })));
  swap("activity",D.streak3?["2000-01-01","2000-01-02","2000-01-03"].map(day=>({ creator_email:e, day })):[]);
  keep.bs=S.bs; S.bs=[...(S.bs||[]).filter(b=>hnorm(b.handle)!==hk), ...(D.bs||[])];
  keep.peers=S.peers; if (!S.members.some(m=>m.email===e)) S.peers=[D.p, ...(S.peers||[]).filter(x=>x.email!==e)];
  MF.delete(e);
  try { return fn(); } finally { Object.assign(S, keep); MF.delete(e); }
}
async function openProfile(email, h){
  const kh=hnorm(h);
  if ((email && email===S.me?.email) || (!email && kh && kh===hnorm(S.me?.handle))){ closeSheet(); S.tab="profil"; S.creator=null; return render(); }
  const known=email ? member(email) : personByH(h);
  sheet(`<div class="stack pfsheet"><p class="muted" style="text-align:center;margin:40px 0">Profil lädt …</p></div>`, true);
  useLog("view","person");
  let D=null;
  if (!window.__DEMO){ const r=await sb.rpc("peer_profile",{ e:email||null, h:email?null:(kh||null) });
    if (!r.error && r.data && r.data.p) D=r.data; else if (r.error) console.warn(r.error); }
  if (!D){ if (!known) return sheet(`<div class="stack pfsheet"><h2>Profil nicht gefunden</h2><p class="muted">Diese Person ist gerade nicht in der App.</p></div>`, true);
    D={ local:true, noData:!window.__DEMO && S.real?.role==="creator" && !S.members.some(m=>m.email===known.email), p:known }; }
  if (D.p.email) PP[D.p.email]=D;
  if (!$("#sheet .pfsheet") || (!window.__DEMO && !$("#sheet")?.classList.contains("show"))) return;   /* in der Zwischenzeit geschlossen */
  sheet(withPeer(D, ()=>profileSheetHtml(D)), true);
}
function profileSheetHtml(D){
  const p=D.p, e=p.email, cr=p.role==="creator", h=cleanH(p.handle), nm=pubName(p), full=cr && !D.noData && !S.noUpd9;
  const xp=full?xpOf(e):0, L=full?levelOf(xp):null;
  const role=cr ? "Creator" : p.role==="manager" ? "Manager" : "Agenturleitung", tm=(S.team||[]).find(t=>t.email===e || (h && hnorm(t.handle)===hnorm(h)));
  const types=cr ? QZ().map(q=>{ const r=qzRes(e,q.id), t=r&&qzType(q.id,r.result); return t?`<span class="title ${q.id==="streamer"?"":"alt"}"><i>${ic(TYPE_IC[t.key]||"i-star")}</i>${esc(t.name)}</span>`:""; }).join("") : "";
  const bs=full ? allBadges(e).filter(b=>b.on && !b.qz).map(b=>({ ...b, how:BADGES.find(x=>x[0]===b.k)?.[2]||b.how||"", fr:null, other:true })) : [];
  const frs=full && window.FRAMES ? myFrames(e) : [], cur=frameOf(e);
  const eow=eowPick(), isEow=eow && h && hnorm(eow.h)===hnorm(h);
  const wins=(S.wins||[]).filter(w=>w.author_email===e && (w.audience||"all")!=="staff").slice(0,3);
  const since=p.created_at ? new Date(p.created_at) : null;
  const pic=full ? `<span class="pfring">${lvRing(e,150)}</span>` : `<span class="frprev big${cur&&FRAMES[cur]?.file?" tall":""}"><span class="lava">${avaInner(p)}</span>${cur?frameSvg(cur,150):""}</span>`;
  const lead=S.real?.role==="lead" && !S.viewAs, mine=lead || (S.real?.role==="manager" && member(e)?.manager_email===S.real.email);
  return `<div class="stack pfsheet">
    <div class="prof pfhead">${pic}
      <b>${esc(nm || (h?"@"+h:"Jemand"))}</b>
      ${h?`<a class="pftt" href="https://www.tiktok.com/@${encodeURIComponent(h)}" target="_blank" rel="noopener">${ic("i-tiktok")} @${esc(h)}</a>`:""}
      <small class="muted">${esc(role)}${tm?.title?" · "+esc(tm.title):""}${since?` · dabei seit ${MONTHS[since.getMonth()]} ${since.getFullYear()}`:""}</small>
      ${L?`<span class="lvpill" style="${lvVars(L.i)}">${ic(LV_STYLE[L.i].ic)} Stufe ${L.n} · ${esc(L.name)}</span>`:""}
      ${types?`<div class="titles">${types}</div>`:""}</div>
    ${isEow?`<p class="pfeow">${ic("i-crown")} Empfehlung der Woche</p>`:""}
    ${cr && !D.local?`<div class="facts"><span><b>${fmtN(xp)}</b>Erfahrungspunkte</span><span><b>${fmtN(D.followers)}</b>Follower</span><span><b>${fmtN(D.gifts_in)}</b>Geschenke bekommen</span></div>`
      : cr && full?`<div class="facts"><span><b>${fmtN(xp)}</b>Erfahrungspunkte</span><span><b>${bs.length}</b>Abzeichen</span></div>`:""}
    <div class="actions pfact">${followBtn(e)}${S.me.role==="creator" && cr && iFollow(e)?`<button class="chip" data-tab="geschenke" data-gto="${esc(e)}">${ic("i-gift")} Geschenk schicken</button>`:""}
      ${mine && cr && S.members.some(m=>m.email===e)?`<button class="chip" data-creator="${esc(e)}" data-pfclose="1">Betreuung öffnen</button>`:""}</div>
    ${bs.length?`<div class="sec"><span>Abzeichen</span><small>${bs.length}</small></div><div class="hexes">${bs.map(hexBadge).join("")}</div>`:""}
    ${frs.length?`<div class="sec"><span>🎒 Gesammelte Profilrahmen</span><small>${frs.length}</small></div>
      <div class="bag pfbag">${frs.map(f=>`<span class="bagit${f.k===cur?" on":""}">${bagPrev(f.k,p)}<b>${esc(FRAMES[f.k].name)}</b><small>${f.k===cur?"Trägt gerade":esc(f.from)}</small></span>`).join("")}</div>`:""}
    ${wins.length?`<div class="sec"><span>Auf der Erfolge-Wand</span><small>${wins.length}</small></div>${wins.map(w=>`<div class="pfwin"><small class="muted">${esc(agoTxt(w.created_at))}</small><p>${esc(String(w.body).slice(0,160))}${String(w.body).length>160?"…":""}</p></div>`).join("")}`:""}
    ${D.noData?`<p class="muted small" style="text-align:center">Stufe und Abzeichen erscheinen hier nach dem nächsten Update.</p>`:""}
  </div>`;
}
async function doFollow(email){
  if (S.viewAs || S.me.preview) return toast("In der Vorschau wird nichts gespeichert.");
  const r=await sb.from("follows").insert({ follower:S.me.email, followee:email }); if (r.error && !/duplicate/i.test(r.error.message)) return fail(r.error);
  await refresh(); render(true);
  const m=member(email), h=cleanH(m?.handle), both=followsMe(email);
  sheet(`<div class="stack fsheet"><span class="eyebrow">${both?"Ihr folgt euch jetzt":"Du folgst jetzt"}</span><h2>${both?`Ihr könnt euch Geschenke schicken 🎁`:`Du kannst ${esc(fullLabel(m))} Geschenke schicken 🎁`}</h2>
    <p class="muted">${both?"Ab sofort könnt ihr euch jeden Tag gegenseitig ein kleines Geschenk schicken.":"Ab sofort kannst du jeden Tag ein kleines Geschenk schicken. Folgt sie dir zurück, kann sie dir auch welche schicken."} Folgt euch am besten auch auf TikTok, dann seht ihr euch in den Lives!</p>
    ${h?`<a class="btn" href="https://www.tiktok.com/@${encodeURIComponent(h)}" target="_blank" rel="noopener">Auch auf TikTok folgen</a>`:""}
    <button class="btn ghost" data-tab="geschenke" data-gto="${esc(email)}">Geschenk schicken</button></div>`);
}
const giftsIn = () => (S.gifts||[]).filter(g=>g.to_email===S.me.email);
const giftsOut = () => (S.gifts||[]).filter(g=>g.from_email===S.me.email);
const giftNew = () => giftsIn().filter(g=>!g.opened_at);
const berlinDay = d => new Date(d).toLocaleDateString("sv-SE",{ timeZone:"Europe/Berlin" });
const sentToday = () => giftsOut().filter(g=>berlinDay(g.created_at)===berlinDay(new Date()));
function giftTargets(){
  const me=S.me.email, staff=S.members.filter(m=>isStaff(m) && m.email!==me && !m.preview);
  if (S.me.role==="creator") return followingOf().map(member).filter(c=>c && c.role==="creator" && c.email!==me);
  const own = S.me.role==="lead" ? allCreators() : peopleOf(me);
  return [...staff, ...own];
}
/* Geschenke-Karte (Start): groß statt Kachel, mit Erklärung zum Folgen */
const giftSteps = () => S.me.role==="creator"
  ? [["1","Folgen","Tipp bei anderen auf „Folgen“: auf der Erfolge-Wand, in der Match-Börse, im Lounge-Chat oder im Memory."],
     ["2","Schenken","Jedem, dem du folgst, kannst du jeden Tag ein Geschenk mit ein paar netten Worten schicken."],
     ["3","Zurückfolgen","Folgt dir jemand, tipp auf „Zurückfolgen“. Dann könnt ihr euch gegenseitig beschenken."]]
  : [["1","Wen?","Du kannst dem Team und deinen Creatorn schicken, ganz ohne Folgen."],
     ["2","Wie oft?","Jede Person kann pro Tag ein Geschenk von dir bekommen."],
     ["3","Wofür?","Für Danke, gute Lives, erste Erfolge. Punkte gibt es keine, nur gute Laune."]];
function giftCard(){
  if (S.noUpd24 || S.me.preview) return "";
  const cr=S.me.role==="creator", fresh=giftNew().length, done=new Set(sentToday().map(g=>g.to_email)), all=giftTargets(), left=all.filter(m=>!done.has(m.email)).length;
  const fol=cr?followersOf().length:0, nf=cr?newFollowers().length:0, ing=cr?followingOf().length:0;
  const status = !all.length ? (cr?"Du folgst noch niemandem. Folge jemandem, dann kannst du loslegen.":"Noch niemand zum Beschenken da.")
    : !left ? "Heute hast du schon allen etwas geschickt. Morgen geht es wieder."
    : `Heute kannst du noch <b>${left}</b> ${left===1?"Person":"Leuten"} etwas schicken.`;
  return `<div class="gcard">
    <div class="gchead"><span class="eyebrow">Jeden Tag neu</span>${fresh?`<button class="gcnew" data-tab="geschenke">🎁 ${fresh} ${fresh===1?"Geschenk wartet":"Geschenke warten"}</button>`:""}</div>
    <h2>Geschenke <em>schicken</em></h2>
    <div class="gcrow">${GIFTS.map(([k])=>`<span>${giftArt(k)}</span>`).join("")}</div>
    <p class="gcst">${status}</p>
    <div class="gcbtns">${all.length?`<button class="btn" data-tab="geschenke">${ic("i-gift")} Geschenk schicken</button>`:`<button class="btn" data-tab="erfolge">${ic("i-heart")} Leute zum Folgen finden</button>`}</div>
    ${cr?`<div class="gcfol"><button data-tab="folgen"><b>${fol}</b>Folgen dir${nf?` <i class="dot">${nf}</i>`:""}</button><button data-tab="folgen"><b>${ing}</b>Du folgst</button><button data-tab="memory"><b>${ic("i-game")}</b>Im Memory finden</button></div>`
      :`<div class="gcfol"><button data-tab="geschenke"><b>${giftsIn().length}</b>Bekommen</button><button data-tab="geschenke"><b>${giftsOut().length}</b>Verschickt</button><button data-tab="memory"><b>${ic("i-game")}</b>Memory spielen</button></div>`}
    <details class="gchow"><summary>So funktioniert's</summary>
      <ol>${giftSteps().map(([n,t,d])=>`<li><span>${n}</span><div><b>${t}</b><small>${d}</small></div></li>`).join("")}</ol></details>
  </div>`;
}
function giftsView(){
  if (S.noUpd24) return `<div class="stack"><span class="eyebrow">Jeden Tag neu</span><h1><em>Geschenke</em></h1><p class="muted">Kommt mit dem nächsten Update.</p></div>`;
  const fresh=giftNew(), today=sentToday(), done=new Set(today.map(g=>g.to_email)), all=giftTargets(), tg=all.filter(m=>!done.has(m.email)), pick=S.gPick||"traumglas", to=S.gTo&&tg.some(m=>m.email===S.gTo)?S.gTo:"";
  const doneTxt=today.length?`<small class="muted">Heute schon beschenkt: ${today.map(g=>esc(fullLabel(member(g.to_email))||"jemandem")).join(", ")}. Jede Person kann pro Tag ein Geschenk von dir bekommen.</small>`:"";
  const got={}; giftsIn().forEach(g=>{ got[g.kind]=(got[g.kind]||0)+1; });
  const cr=S.me.role==="creator";
  return `<div class="stack"><span class="eyebrow">Jeden Tag neu</span><h1>Kleine <em>Geschenke</em></h1>
    <p class="muted">Schick jeden Tag kleine Geschenke mit ein paar netten Worten. Jedes Geschenk, das du bekommst, landet als Sammelobjekt in deinem Regal.</p></div>
    <details class="gchow solo"><summary>So funktioniert's</summary><ol>${giftSteps().map(([n,t,d])=>`<li><span>${n}</span><div><b>${t}</b><small>${d}</small></div></li>`).join("")}</ol></details>
    ${fresh.length?`<div class="list">${fresh.map(g=>`<button class="remind gnew" data-gopen="${esc(g.id)}"><span class="kic">🎁</span><div><b>Geschenk von ${esc(fullLabel(member(g.from_email))||"jemandem")}</b><small>Antippen zum Auspacken</small></div><span class="rgo">${ic("i-chev")}</span></button>`).join("")}</div>`:""}
    <div class="panel stack">
      <h2>Geschenk verschicken</h2>
      ${all.length&&!tg.length?`<p class="muted" style="margin:0">Heute hast du schon allen etwas geschickt, die du beschenken kannst. Morgen geht es wieder.</p>${doneTxt}`
      : !tg.length?`<p class="muted" style="margin:0">${cr?"Du kannst Creatorn ein Geschenk schicken, denen du in der App folgst. Tipp auf der Erfolge-Wand, in der Match-Börse oder im Memory bei anderen auf „Folgen“. Danach kannst du ihnen hier etwas schicken.":"Noch niemand zum Beschenken da."}</p>
        ${cr?`<div class="btns"><button class="btn small ghost" data-tab="erfolge">Zur Erfolge-Wand</button><button class="btn small ghost" data-tab="match">Zur Match-Börse</button></div>`:""}`
      : `<div class="gpick">${GIFTS.map(([k,n])=>`<button class="gbtn ${k===pick?"on":""}" data-gpick="${k}" aria-pressed="${k===pick}">${giftArt(k)}<span>${n}</span></button>`).join("")}</div>
        <label class="f" for="g-to">An wen?<select id="g-to"><option value="">Bitte auswählen</option>${tg.map(m=>`<option value="${esc(m.email)}" ${m.email===to?"selected":""}>${esc(fullLabel(m))}${m.role!=="creator"?" · Team":""}</option>`).join("")}</select></label>
        <label class="f" for="g-msg">Kleine Nachricht (optional)<input id="g-msg" type="text" maxlength="80" placeholder="z. B. Danke für deine Hilfe heute!"></label>
        <button class="btn" id="g-send">${ic("i-gift")} Geschenk schicken</button>
        ${cr?`<small class="muted">Hier stehen alle Creator, denen du in der App folgst.</small>`:""}${doneTxt}`}
    </div>
    <div class="sec"><span>Dein Regal</span><small>${Object.keys(got).length} von ${GIFTS.length}</small></div>
    <div class="shelf">${GIFTS.map(([k,n])=>`<div class="sitem ${got[k]?"":"off"}">${giftArt(k)}<small>${got[k]?`${esc(n)}${got[k]>1?` · ${got[k]}×`:""}`:"noch offen"}</small></div>`).join("")}</div>
    ${cr?`<button class="btn ghost" data-tab="folgen">${ic("i-heart")} Follower & Gefolgt (${followersOf().length} / ${followingOf().length})</button>`:""}`;
}
async function giftSend(){
  if (S.viewAs || S.me.preview) return toast("In der Vorschau wird nichts gespeichert.");
  const to=$("#g-to")?.value, kind=S.gPick||"traumglas", msg=($("#g-msg")?.value||"").trim()||null;
  if (!to) return toast("Wähl aus, wem du das Geschenk schicken möchtest.");
  $("#g-send").disabled=true;
  const r=await sb.from("gifts").insert({ from_email:S.me.email, to_email:to, kind, msg });
  if (r.error){ $("#g-send").disabled=false; return /Heute schon/.test(r.error.message)?toast("Diese Person hat heute schon ein Geschenk von dir bekommen."):/folgen/.test(r.error.message)?toast("Du musst der Person erst in der App folgen."):fail(r.error); }
  const who=member(to); giftShow(kind, `${giftName(kind)} ist unterwegs`, `an ${fullLabel(who)}${msg?` · „${msg}“`:""}`, false);
  S.gTo=null; await refresh(); render(true);
}
async function giftOpen(id){
  const g=(S.gifts||[]).find(x=>String(x.id)===String(id)); if (!g) return;
  const from=member(g.from_email);
  giftShow(g.kind, `${giftName(g.kind)} von ${fullLabel(from)||"jemandem"}`, g.msg||"Einfach so, weil du toll bist.", true);
  if (!S.viewAs && !S.me.preview){ const r=await sb.from("gifts").update({ opened_at:new Date().toISOString() }).eq("id",g.id); if (r.error) return fail(r.error); await refresh(); render(true); }
}
/* Spielt gifts/<k>.mp4 (obere Hälfte Farbe, untere Hälfte Deckkraft) durchsichtig auf einem Canvas ab */
function playAlphaVideo(cv, src, onEnd, onFirst, loop){
  const gl=cv.getContext("webgl",{ premultipliedAlpha:false, alpha:true }); if (!gl) return null;
  const sh=(t,c)=>{ const o=gl.createShader(t); gl.shaderSource(o,c); gl.compileShader(o); return o; };
  const pr=gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER,"attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER,"precision mediump float;varying vec2 u;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(u.x,u.y*.5)).rgb;float a=texture2D(t,vec2(u.x,.5+u.y*.5)).r;gl_FragColor=vec4(c,a);}"));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,"p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const tx=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tx);
  [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));
  const v=document.createElement("video"); v.muted=true; v.playsInline=true; v.setAttribute("playsinline",""); v.preload="auto"; v.loop=!!loop; v.src=src;
  let alive=true, raf=0;
  /* Grafikspeicher sofort freigeben, statt auf die Müllabfuhr zu warten: Android erlaubt nur wenige WebGL-Zeichenflächen
     gleichzeitig. Zu viele (z. B. Rucksack mehrmals öffnen) überlasten die Grafik, dann fällt der Hintergrund aus. */
  const vis=()=>{ if (!alive) return; if (document.hidden) v.pause(); else if (!v.ended) v.play().catch(()=>{}); };
  const free=()=>{ alive=false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", vis); v.pause(); v.removeAttribute("src"); v.load();
    try { gl.deleteTexture(tx); gl.deleteBuffer(b); gl.deleteProgram(pr); gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch(e){} };
  cv.addEventListener("webglcontextlost", e=>{ e.preventDefault(); if (alive){ free(); onEnd&&onEnd(true); } });
  const draw=()=>{ if (!alive) return; if (!cv.isConnected){ free(); return; }
    if (v.readyState>=2 && v.videoWidth){ if (cv.width!==v.videoWidth){ cv.width=v.videoWidth; cv.height=v.videoHeight/2; gl.viewport(0,0,cv.width,cv.height); }
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); if (onFirst){ onFirst(); onFirst=null; } }
    raf=requestAnimationFrame(draw); };
  v.addEventListener("ended",()=>{ onEnd&&onEnd(); });
  v.addEventListener("error",()=>{ if (!alive) return; free(); onEnd&&onEnd(true); });
  v.play().then(()=>{ draw(); }).catch(()=>{ if (!alive) return; free(); onEnd&&onEnd(true); });
  /* App im Hintergrund: Video anhalten, beim Zurückkommen weiter */
  document.addEventListener("visibilitychange", vis);
  return { stop(){ if (alive) free(); }, v };
}
function giftShow(kind, title, text, box){
  document.querySelector(".gshow")?.remove();
  const ani=GIFT_ANI.has(kind) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el=document.createElement("div"); el.className="gshow"+(box?"":" sent")+(ani?" ani":""); el.setAttribute("role","dialog"); el.setAttribute("aria-label",title);
  const sparks=Array.from({length:14},(_,i)=>{ const a=i/14*Math.PI*2, r=90+Math.random()*60; return `<i class="gsp" style="--x:${Math.round(Math.cos(a)*r)}px;--y:${Math.round(Math.sin(a)*r)}px;animation-delay:${(ani?.1:box?1:.2)+Math.random()*.3}s"></i>`; }).join("");
  el.innerHTML=`${ani?`<canvas class="gcv" aria-hidden="true"></canvas>`:""}<div class="gstage">${box&&!ani?`<div class="gbox"><svg viewBox="0 0 120 120" aria-hidden="true"><g class="gbody"><rect x="18" y="50" width="84" height="62" rx="8" fill="#2a1232" stroke="url(#ggl)" stroke-width="2.5"/><rect x="53" y="50" width="14" height="62" fill="url(#ggl)" opacity=".85"/></g><g class="glid"><rect x="12" y="36" width="96" height="18" rx="6" fill="#33163c" stroke="url(#ggl)" stroke-width="2.5"/><rect x="53" y="36" width="14" height="18" fill="url(#ggl)"/><path d="M60 36c-8-14-24-14-22-4 2 6 14 5 22 4zM60 36c8-14 24-14 22-4-2 6-14 5-22 4z" fill="none" stroke="url(#ggl)" stroke-width="3"/></g></svg></div>`:""}
    <div class="gpop">${giftArt(kind)}</div>${ani?"":sparks}</div>
    <div class="gtxt"><b>${esc(title)}</b><span>${esc(text)}</span></div><button class="gx" aria-label="Schließen">✕</button>`;
  if (!document.getElementById("ggl")) document.body.insertAdjacentHTML("beforeend", GIFT_SVG);
  document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add("play"));
  let player=null;
  const done=()=>{ el.classList.add("end"); const st=el.querySelector(".gstage"); if (st && !st.querySelector(".gsp")) st.insertAdjacentHTML("beforeend", sparks); };
  if (ani){ player=playAlphaVideo(el.querySelector(".gcv"), `gifts/${kind}.mp4`, done); if (!player) done(); }
  const close=()=>{ player?.stop(); el.remove(); document.removeEventListener("keydown",esc_); }, esc_=e=>{ if (e.key==="Escape") close(); };
  el.querySelector(".gx").addEventListener("click",close); document.addEventListener("keydown",esc_);
}
function giftBadges(email){
  if (S.noUpd24 || email!==S.me.email) return [];
  const out=giftsOut().length, kinds=new Set(giftsIn().map(g=>g.kind)).size;
  return [["i-gift","Erstes Geschenk","1 Geschenk verschickt",out>=1],["i-gift","Schenker","10 Geschenke verschickt",out>=10],["i-heart","Großes Herz","50 Geschenke verschickt",out>=50],
    ["i-gem","Sammler","2 verschiedene Geschenke bekommen",kinds>=2],["i-crown","Wunderkammer","4 verschiedene Geschenke bekommen",kinds>=4]].map(([ic,t,how,on])=>({ ic, t, how, on:!!on }));
}
/* ---------- LIVEdream Memory: zufällige Leute mit eigenem Profilbild, gefundene landen im Sammelalbum ---------- */
async function memRound(){
  S.mem={ loading:true }; render(true);
  const [pp,al]=await Promise.all([ sb.rpc("memory_people",{ n:6 }), sb.rpc("my_album") ]);
  if (pp.error) { S.mem={ err:true }; return render(true); }
  S.album=al.data||[];
  const ppl=pp.data||[]; addPeers(ppl);
  S.mem={ ppl, deck:[...ppl,...ppl].map(p=>({ p })).sort(()=>Math.random()-.5), open:[], pairs:0, moves:0, lock:false, last:null };
  render(true);
}
const memAv = p => avaInner({ avatar:p.avatar, name:p.name, nick:p.nick, role:p.role, handle:p.handle });
const memLabel = p => p.handle ? "@"+cleanH(p.handle) : pubName(p);
function memoryView(){
  if (S.noUpd24) return `<div class="stack"><span class="eyebrow">Minispiel</span><h1>LIVEdream <em>Memory</em></h1><p class="muted">Kommt mit dem nächsten Update.</p></div>`;
  if (!S.mem) { setTimeout(memRound,0); S.mem={ loading:true }; }
  const m=S.mem, al=S.album||[];
  const head=`<div class="stack"><span class="eyebrow">Minispiel für alle</span><h1>LIVEdream <em>Memory</em></h1>
    <p class="muted">Finde die Paare! Jede Runde mischt neue Leute aus der Agentur. Wen du findest, kommt in dein Sammelalbum, und du kannst der Person direkt folgen.</p></div>`;
  if (m.loading) return head+`<p class="muted">Karten werden gemischt …</p>`;
  if (m.err) return head+`<p class="err">Das Spiel konnte nicht geladen werden.</p>`;
  if (m.ppl.length<2) return head+`<div class="panel"><p class="muted" style="margin:0">Noch zu wenige Leute mit Profilbild. Sobald mehr ein Foto hochgeladen haben, geht's los.</p></div>`;
  const last=m.last;
  return head+`<div class="mstat"><span>Paare <b>${m.pairs}</b>/${m.ppl.length}</span><span>Züge <b>${m.moves}</b></span></div>
    <div class="mboard">${m.deck.map((c,i)=>{ const up=c.got||m.open.includes(i);
      return `<button class="mcard2 ${up?"up":""} ${c.got?"got":""}" data-mem="${i}" aria-label="${up?esc(memLabel(c.p)):"Verdeckte Karte"}"><span class="mb"><img src="logo-cloud.png" alt=""></span><span class="mf"><span class="mav">${memAv(c.p)}</span><small>${esc(memLabel(c.p))}</small></span></button>`; }).join("")}</div>
    ${m.pairs===m.ppl.length?`<div class="panel stack mdone"><h2>Geschafft in ${m.moves} Zügen! 🎉</h2><button class="btn" id="mem-new">Neue Runde</button></div>`:`<button class="btn ghost" id="mem-new">Neu mischen</button>`}
    <div class="sec"><span>Dein Sammelalbum</span><small>${al.length} gesammelt</small></div>
    ${al.length?`<div class="malbum">${al.map(p=>`<span class="mst" data-prof="${esc(p.email||"")}" title="${esc(memLabel(p))}">${memAv(p)}</span>`).join("")}</div>`:`<p class="muted">Noch leer. Finde dein erstes Paar!</p>`}
    <div class="mgoals">${[[10,"Netzwerker"],[25,"Kennt jeden"],[50,"Herz der Agentur"]].map(([n,t])=>`<span class="${al.length>=n?"on":""}"><b>${n}</b>${t}</span>`).join("")}</div>`;
}
function memProfile(p){
  const cr=p.role==="creator", h=cleanH(p.handle);
  return `<div class="mprof"><span class="mav big">${memAv(p)}</span><div><span class="eyebrow">${p.isNew?"Neu im Album":"Gefunden"}</span><b>${esc(pubName(p)||memLabel(p))}</b><small>${esc([p.handle?"@"+cleanH(p.handle):"", cr?"":p.role==="lead"?"Agenturleitung":"Manager"].filter(Boolean).join(" · "))}</small></div>
    <div class="mpact">${cr&&S.me.role==="creator"?followBtn(p.email):""}${h?`<a class="chip" href="https://www.tiktok.com/@${encodeURIComponent(h)}" target="_blank" rel="noopener">TikTok</a>`:""}</div></div>`;
}
async function memFlip(i){
  const m=S.mem; if (!m?.deck || m.lock) return; const c=m.deck[i]; if (!c || c.got || m.open.includes(i)) return;
  m.open.push(i); render(true);
  if (m.open.length<2) return;
  m.moves++; m.lock=true; const [a,b]=m.open.map(k=>m.deck[k]);
  if (a.p.email===b.p.email){
    setTimeout(async()=>{ a.got=b.got=true; m.open=[]; m.lock=false; m.pairs++;
      const isNew=!(S.album||[]).some(x=>x.email===a.p.email); m.last={ ...a.p, isNew };
      if (isNew){ S.album=[...(S.album||[]), a.p]; if (!S.viewAs && !S.me.preview) sb.from("memory_album").insert({ owner:S.me.email, person:a.p.email }).then(()=>{}); }
      render(true); sheet(memProfile(m.last), true); if (m.pairs===m.ppl.length) confetti?.(); }, 450);
  } else setTimeout(()=>{ m.open=[]; m.lock=false; render(true); }, 950);
}
const memBadges = email => S.noUpd24 || email!==S.me.email || !S.album ? [] : [["i-people","Netzwerker","10 Leute im Memory-Album",10],["i-team","Kennt jeden","25 Leute im Memory-Album",25],["i-heart","Herz der Agentur","50 Leute im Memory-Album",50]].map(([ic,t,how,n])=>({ ic, t, how, on:S.album.length>=n }));
/* Manager-Abzeichen */
function mBadges(mgr){
  const talks=S.talks.filter(t=>t.manager_email===mgr && counted(t)).length, tasks=S.mt.filter(t=>t.manager_email===mgr).length+(S.af||[]).filter(a=>a.author_email===mgr).length, ppl=peopleOf(mgr), lv=S.noUpd9?[]:ppl.map(c=>levelOf(xpOf(c.email)).n);
  const staffW=wallOf(true), posts=staffW.filter(w=>w.author_email===mgr).length, reacts=S.wr.filter(r=>r.email===mgr && staffW.some(w=>w.id===r.win_id)).length;
  return [
    ["i-chat","Erstes Gespräch","1 Gespräch eingetragen und bestätigt",talks>=1],
    ["i-mic","Gesprächsprofi","25 Gespräche",talks>=25],
    ["i-check","Alle gesprochen","In einem Monat mit allen deinen Creatorn gesprochen",(mxpParts(mgr).ziel||0)>0],
    ["i-list","Aufgabensteller","Erste Aufgabe gestellt",tasks>=1],
    ["i-cup","Dranbleiber","10 Aufgaben gestellt",tasks>=10],
    ["i-clock","Immer erreichbar","Feste 1:1-Zeiten eingetragen",(S.av||[]).some(a=>a.owner_email===mgr)],
    ["i-star","Rookie-Macher","Ein Creator von dir erreicht Rookie",lv.some(n=>n>=2)],
    ["i-crown","Star-Macher","Ein Creator von dir erreicht Performer",lv.some(n=>n>=4)],
    ["i-learn","Bootcamp-Coach","Ein Creator von dir besteht das Bootcamp",ppl.some(c=>c.bootcamp===true && passed(c.email))],
    ["i-rocket","Talent-Scout","Einen neuen Streamer rekrutiert",recOk(mgr)>=1],
    ["i-trophy","Wand-Starter","Ersten Beitrag auf der Manager-Wand geteilt",posts>=1],
    ["i-heart","Teamplayer","10 Reaktionen auf der Manager-Wand verteilt",reacts>=10]
  ].map(([ic,t,how,on])=>({ ic, t, how, on:!!on })).concat(mgr===S.me.email?[...giftBadges(mgr), ...memBadges(mgr)]:[]);
}
function mBadgeBlock(mgr){
  if (S.noUpd19) return "";
  const bs=mBadges(mgr), on=bs.filter(b=>b.on).length;
  return `<div class="sec"><span>Deine Manager-Abzeichen</span><small>${on} von ${bs.length}</small></div>
    <div class="hexes mbadges">${bs.map(hexBadge).join("")}</div>
    <details class="mhow"><summary>So bekommst du die Abzeichen</summary><ul>${bs.map(b=>`<li>${b.on?"✓ ":""}<b>${esc(b.t)}</b>: ${esc(b.how)}</li>`).join("")}</ul></details>`;
}
async function hydrateWins(){
  const imgs=[...document.querySelectorAll("img[data-win]:not([src])")]; if (!imgs.length) return;
  const need=[...new Set(imgs.map(i=>i.dataset.win))].filter(p=>!AVURL["w:"+p]);
  if (need.length){ const { data }=await sb.storage.from("erfolge").createSignedUrls(need, 6*3600); (data||[]).forEach(d=>{ if (d.signedUrl) AVURL["w:"+d.path]=d.signedUrl; }); }
  imgs.forEach(i=>{ const u=AVURL["w:"+i.dataset.win]; if (u) i.src=u; });
}

/* ---------- Manager-Punkte: Gespräche, Wochenaufgabe, Stufen (nur Manager selbst + Leitung sehen das) ---------- */
const MLEVELS = [[0,"Betreuer"],[2500,"Coach"],[8000,"Mentor"],[18000,"Senior-Coach"],[38000,"Head-Coach"]]; /* Zofy 7.12.: Head-Coach erst nach gut einem Jahr */
const MXP = { wand:10, talk:50, talkList:20, task:10, done:10, rec:300, camp:50, pass:100, goal:250, cdone:20 };
const ymOf = d => String(d||"").slice(0,7);
const mondayKey = (d=new Date()) => { const x=new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate()-((x.getDay()+6)%7)); return isoDay(x); };
const peopleOf = mgr => allCreators().filter(c=>c.manager_email===mgr);
const pendingOf = mgr => { const reg=new Set(allCreators().map(c=>normH(c.handle))); return (S.roster||[]).filter(r=>r.manager_email===mgr && !reg.has(normH(r.handle))); };
const teamKeys = mgr => peopleOf(mgr).map(c=>c.email).concat(pendingOf(mgr).map(r=>"h:"+normH(r.handle)));
const keyLabel = k => k.startsWith("h:") ? "@"+k.slice(2) : label(member(k)) || k;
const counted = t => t.status==="ok" || t.status==="liste";
const weekTask = mgr => S.mt.find(t=>t.manager_email===mgr && t.week===mondayKey());
const doneOf = tid => S.md.filter(d=>d.task_id===tid);
const talkedSet = (mgr, ym=ymNow()) => new Set(S.talks.filter(t=>t.manager_email===mgr && counted(t) && ymOf(t.day)===ym).map(t=>t.creator_key));
function mxpParts(mgr){
  const p={ gespraeche:0, aufgaben:0, werben:0, bootcamp:0, ziel:0, taeglich:S.xp.filter(x=>x.creator_email===mgr && (x.kind==="login"||x.kind==="streak")).reduce((a,x)=>a+x.xp,0) }, best={};
  S.talks.filter(t=>t.manager_email===mgr && counted(t)).forEach(t=>{ const k=t.creator_key+"|"+ymOf(t.day), v=t.status==="ok"?MXP.talk:MXP.talkList; best[k]=Math.max(best[k]||0,v); });
  p.gespraeche=Object.values(best).reduce((a,b)=>a+b,0);
  const tasks=S.mt.filter(t=>t.manager_email===mgr);
  p.aufgaben=tasks.length*MXP.task + tasks.reduce((a,t)=>a+doneOf(t.id).length*MXP.done,0);
  if (!S.noUpd38){ const af=(S.af||[]).filter(a=>a.author_email===mgr && a.start<=todayKey()), ids=new Set(af.map(a=>a.id));
    /* Deckel wie bei den Creatorn: je Tag/Woche/Monat zählt nur eine Aufgabe und pro Creator ein genehmigter Nachweis */
    p.aufgaben += new Set(af.map(aPk)).size*MXP.task + new Set((S.an||[]).filter(x=>ids.has(x.task_id) && x.status==="ok").map(x=>x.creator_email+"|"+aPk(aTask(x.task_id)))).size*MXP.done; }
  p.werben=recOk(mgr)*MXP.rec;
  p.wand=new Set(wallOf(true).filter(w=>w.author_email===mgr).map(w=>isoDay(new Date(w.created_at)))).size*MXP.wand;
  const ppl=peopleOf(mgr); p.bootcamp=ppl.filter(c=>c.bootcamp===true).length*MXP.camp + ppl.filter(c=>c.bootcamp===true && passed(c.email)).length*MXP.pass;
  const team=teamKeys(mgr); if (team.length){ const months=new Set(S.talks.filter(t=>t.manager_email===mgr).map(t=>ymOf(t.day)));
    months.forEach(m=>{ const s=talkedSet(mgr,m); if (team.every(k=>s.has(k))) p.ziel+=MXP.goal; }); }
  p.plan=window.btPoints?.(mgr)||0;
  p.bot=window.fvPoints?.(mgr)||0;
  return p;
}
const mxpOf = mgr => Object.values(mxpParts(mgr)).reduce((a,b)=>a+b,0);
function mLevel(xp){ let i=0; MLEVELS.forEach(([min],k)=>{ if (xp>=min) i=k; }); const [min,name]=MLEVELS[i], nx=MLEVELS[i+1];
  return { i, name, min, next:nx?.[0], nextName:nx?.[1], pct: nx ? Math.round((xp-min)/(nx[0]-min)*100) : 100 }; }
function lastContact(k){
  const ds=[ ...S.talks.filter(t=>t.creator_key===k && t.status!=="nein").map(t=>+new Date(t.day+"T12:00")),
             ...S.gchk.filter(x=>x.creator_email===k && x.at).map(x=>+new Date(x.at)),
             ...S.gnote.filter(x=>x.creator_email===k && x.at).map(x=>+new Date(x.at)) ];
  return ds.length ? Math.max(...ds) : 0;
}
function staleList(mgr){ return teamKeys(mgr).map(k=>({ k, at:lastContact(k) })).filter(x=>!x.at || Date.now()-x.at>14*DAY).sort((a,b)=>a.at-b.at); }
function inactiveList(mgr){
  const ms=[...new Set(S.bs.map(b=>b.month))].sort(); const m=ms[ms.length-1]; if (!m) return { m:null, list:[] };
  const hs=new Map(peopleOf(mgr).map(c=>[normH(c.handle),c.email]).concat(pendingOf(mgr).map(r=>[normH(r.handle),"h:"+normH(r.handle)])));
  return { m, list:S.bs.filter(b=>b.month===m && hs.has(normH(b.handle)) && (b.days||0)<5).map(b=>({ k:hs.get(normH(b.handle)), days:b.days||0 })).sort((a,b)=>a.days-b.days) };
}
const keyBtn = (k, extra) => `<button class="chip" ${k.startsWith("h:")?`data-pend="${esc(k.slice(2))}"`:`data-creator="${esc(k)}"`}>${esc(keyLabel(k))}${extra?` · ${extra}`:""}</button>`;

/* „Heute noch möglich“ im Manager-Tagesplan (betreuung.js): nur was gerade offen ist, mit Punkten und Link */
function mgrChances(mgr){
  const out=[];
  const rv=S.noUpd38?0:aToReview().length; if (rv) out.push({ ic:"i-check", t:`${rv} ${rv===1?"Nachweis":"Nachweise"} prüfen`, pts:`+${MXP.done} je Nachweis`, go:'data-tab="auftraege"' });
  if (!S.noUpd19){ const team=teamKeys(mgr), talked=talkedSet(mgr), open=team.filter(k=>!talked.has(k)).length;
    if (team.length && open) out.push({ ic:"i-chat", t:`Gespräche im ${MONTHS[new Date().getMonth()]}: ${team.length-open} von ${team.length} (alle geschafft: +${MXP.goal})`, pts:`+${MXP.talk} je Gespräch`, go:'data-tab="creator"' }); }
  if (!S.noUpd16 && !wallOf(true).some(w=>w.author_email===mgr && isoDay(new Date(w.created_at))===todayKey())) out.push({ ic:"i-trophy", t:"Beitrag auf der Manager-Wand", pts:`+${MXP.wand}`, go:'data-tab="mwand"' });
  return out;
}
function mgrBlock(mgr){
  if (S.noUpd19) return "";
  const xp=mxpOf(mgr), L=mLevel(xp), team=teamKeys(mgr), talked=talkedSet(mgr), done=team.filter(k=>talked.has(k)).length;
  const st=staleList(mgr), ina=inactiveList(mgr), t=weekTask(mgr), mon=MONTHS[new Date().getMonth()];
  const mine=S.refs.filter(r=>r.recruiter_email===mgr);
  return `<div class="panel mlv">
      <div class="mlvtop"><div><span class="eyebrow">Deine Manager-Stufe</span><h2>${esc(L.name)}</h2>
        <small>${fmtN(xp)} Punkte${L.next?` · noch ${fmtN(L.next-xp)} bis ${esc(L.nextName)}`:" · höchste Stufe"}</small></div>
        <div class="mq ${team.length&&done===team.length?"ok":""}"><b>${done}/${team.length}</b><small>Gespräche im ${mon}</small></div></div>
      <span class="lvbar"><i style="width:${L.pct}%"></i></span>
      <details class="mhow"><summary>So sammelst du Punkte</summary><ul>
        <li>Gespräch mit Creator, vom Creator bestätigt: <b>${MXP.talk}</b> (1× pro Creator und Monat, ohne App: ${MXP.talkList})</li>
        <li>Alle deine Creator im Monat gesprochen: <b>${MXP.goal}</b></li>
        <li>Aufgabe gestellt: <b>${MXP.task}</b>, plus <b>${MXP.done}</b> für jeden genehmigten Nachweis</li>
        <li>Neuer Streamer rekrutiert, von der Leitung bestätigt: <b>${MXP.rec}</b></li>
        <li>Dein Creator macht im Bootcamp mit: <b>${MXP.camp}</b>, besteht: <b>${MXP.pass}</b></li>
        <li>Beitrag auf der Manager-Wand: <b>${MXP.wand}</b> (1× pro Tag)</li>
        <li>Aufgabe aus deinem Tagesplan erledigt: <b>10</b> (höchstens 30 am Tag)</li>
        <li>Lektion aus dem Betreuungsplan erledigt: <b>15</b> (so oft am Tag, wie dein Rhythmus vorsieht), ganzer Plan fertig: <b>100</b></li>
        <li>Frage + Antwort für den Fragen-Bot vorgeschlagen und von der Leitung freigegeben: <b>20</b></li>
        <li>Lektion in der App geschickt und der Creator hat dir dazu geantwortet: <b>10</b> (per WhatsApp keine Extrapunkte; machst du die Lektion als 1:1-Gespräch, gibt es dafür die normalen Gesprächspunkte)</li>
        <li>Tagesbonus beim Öffnen der App: <b>${DAILY_XP}</b>, am 7. Tag in Folge <b>${WEEK_XP}</b> extra</li></ul>
        <small class="muted">Nur du und die Agenturleitung sehen deine Stufe.</small></details>
    </div>
    ${!S.noUpd38?aTile(mgr):`<div class="panel stack mtask">
      <div class="sh"><span class="eyebrow">Wochenaufgabe für deine Creator</span>${t?`<h2>${doneOf(t.id).length} von ${peopleOf(mgr).length} erledigt</h2>`:`<h2>Noch keine Aufgabe diese Woche</h2>`}</div>
      ${t?`<p class="mtbody">${linkText(t.body)}</p><div class="btns"><button class="chip" data-mtdel="${esc(t.id)}">${S.confirmDelete==="mt"+t.id?"Wirklich löschen?":"Löschen"}</button></div>`
        :`<label class="f" for="mt-body">Etwas Entspanntes für diese Woche<textarea id="mt-body" maxlength="300" rows="2" placeholder="z. B. Poste diese Woche ein Video mit Text-Hook und schick mir den Link."></textarea></label>
          <button class="btn small" id="mt-add">An alle meine Creator schicken</button>
          <small class="muted">Deine Creator sehen sie auf ihrer Startseite und bekommen ${MXP.cdone} Punkte fürs Erledigen. Du bekommst ${MXP.task} Punkte plus ${MXP.done} für jeden, der sie erledigt.</small>`}
    </div>`}
    ${lpCard(mgr)}
    ${st.length?`<div class="sec"><span>Länger nicht betreut</span><small>${st.length}</small></div>
      <p class="muted" style="margin:0 0 8px">Seit über 2 Wochen kein Gespräch und nichts im Leitfaden.</p>
      <div class="pendl">${st.slice(0,12).map(x=>keyBtn(x.k, x.at?`seit ${Math.floor((Date.now()-x.at)/DAY)} Tg.`:"noch nie")).join("")}${st.length>12?`<span class="chip">+${st.length-12} weitere</span>`:""}</div>`:""}
    ${ina.list.length?`<div class="sec"><span>Wenig live</span><small>${esc(ymLabel(ina.m))}</small></div>
      <p class="muted" style="margin:0 0 8px">Unter 5 Live-Tagen laut Backstage. Sprich sie an.</p>
      <div class="pendl">${ina.list.map(x=>keyBtn(x.k, `${x.days} Tage`)).join("")}</div>`:""}
    <div class="panel stack">
      <div class="sh"><span class="eyebrow">Rekrutiert</span><h2>Neuen Streamer gewonnen?</h2></div>
      <div class="two"><input id="mr-handle" type="text" placeholder="@tiktokname" aria-label="TikTok-Name"><button class="btn small" id="mr-add">Eintragen</button></div>
      <small class="muted">Die Leitung bestätigt, dann gibt es ${MXP.rec} Punkte.</small>
      ${mine.length?`<div class="pendl">${mine.map(r=>`<span class="chip">@${esc(r.recruit_handle)} · ${r.status==="ok"?"✓ bestätigt":r.status==="nein"?"nicht bestätigt":"wartet"}</span>`).join("")}</div>`:""}
    </div>`;
}

function talkPanel(k){
  if (S.noUpd19 || S.me.role==="creator") return "";
  const ts=S.talks.filter(t=>t.creator_key===k).sort((a,b)=>b.day.localeCompare(a.day)||String(b.created_at).localeCompare(String(a.created_at)));
  const stTxt = t => t.status==="ok"?`<span class="tag ok">✓ bestätigt</span>`:t.status==="nein"?`<span class="tag">nicht bestätigt</span>`:t.status==="liste"?`<span class="tag">ohne App</span>`:`<span class="tag gold">wartet auf Bestätigung</span>`;
  return `<div class="panel stack talks"><div class="sh"><span class="eyebrow">Gespräche</span><h2>Gespräch eintragen</h2></div>
    <div class="two"><label class="f" for="tk-day">Wann?<input id="tk-day" type="date" value="${isoDay(new Date())}" max="${isoDay(new Date())}" min="${isoDay(new Date(Date.now()-30*DAY))}"></label><span></span></div>
    <label class="f" for="tk-tips">Welche Tipps hast du gegeben? (2–3 Stichpunkte)<textarea id="tk-tips" maxlength="600" rows="3" placeholder="– Licht von vorne&#10;– 3× pro Woche live&#10;– Anlaufvideo vor dem Live"></textarea></label>
    <button class="btn small" id="tk-add" data-key="${esc(k)}">Eintragen</button>
    <small class="muted">${k.startsWith("h:")?"Dieser Creator ist noch nicht in der App, das Gespräch zählt ohne Bestätigung.":"Der Creator bestätigt das Gespräch in der App, erst dann zählt es."}</small>
    ${ts.length?`<div class="tklist">${ts.map(t=>`<div class="tk"><div class="tktop"><b>${fmtDayS(new Date(t.day+"T12:00"))}</b><small>${esc(member(t.manager_email)?.name||"")}</small>${stTxt(t)}</div><p>${esc(t.tips)}</p>${(t.manager_email===S.real.email && t.status!=="ok" && t.status!=="nein") || S.real.role==="lead"?`<button class="chip" data-tkdel="${esc(t.id)}">${S.confirmDelete==="tk"+t.id?"Wirklich löschen?":"Löschen"}</button>`:""}</div>`).join("")}</div>`:""}
  </div>`;
}

/* Creator: Gespräch bestätigen + Wochenaufgabe vom Manager */
function creatorMgrCards(e){
  if (S.noUpd19 || S.me.preview) return "";
  const mg=member(S.me.manager_email), open=S.talks.filter(t=>t.creator_key===e && t.status==="offen"), t=S.me.manager_email?weekTask(S.me.manager_email):null;
  const done=t && S.md.some(d=>d.task_id===t.id && d.creator_email===e);
  return open.map(x=>`<div class="panel stack tconf"><span class="eyebrow">Gespräch bestätigen</span>
      <h2>Hattest du am ${fmtDayS(new Date(x.day+"T12:00"))} ein Gespräch mit ${esc(firstName(member(x.manager_email)))}?</h2>
      <p class="mtbody">${esc(x.tips)}</p>
      <div class="btns"><button class="btn small" data-tkok="${esc(x.id)}">Ja, hatten wir</button><button class="btn ghost small" data-tkno="${esc(x.id)}">Nein</button></div></div>`).join("")
    + (t?`<div class="panel stack mtask ${done?"done":""}"><span class="eyebrow">Wochenaufgabe von ${esc(firstName(mg))}</span>
      <p class="mtbody">${linkText(t.body)}</p>
      <button class="btn ${done?"ghost":"gold"} small" data-mtdone="${esc(t.id)}">${done?"✓ Erledigt":`Erledigt · +${MXP.cdone} EP`}</button></div>`:"");
}

/* ---------- Aufgaben mit Nachweis (update-38, Zofy 2.12.): Tages-, Wochen-, Monatsaufgabe.
   Leitung: an alle Creator oder ausgewählte (Suche, ganze Manager-Gruppe). Manager: an alle eigenen oder ausgewählte eigene.
   Creator: Nachweis (Nachricht, Link, Screenshot) anhängen, dann „Erledigt“. EP erst, wenn Leitung/Manager genehmigt.
   Vorlagen bringen Creator direkt zu App-Funktionen ohne eigene EP (Lounge, Traumwand, Memory …). ---------- */
/* EP (Zofy 2.12.): Tag 5, Woche 15, Monat 40. Deckel: pro Creator zählt nur eine genehmigte Aufgabe je Tag/Woche/Monat (xp_events ref = "tag:JJJJ-MM-TT"). */
const AP = { tag:["Tagesaufgabe",5,"Heute","Morgen"], woche:["Wochenaufgabe",15,"Diese Woche","Nächste Woche"], monat:["Monatsaufgabe",40,"Diesen Monat","Nächsten Monat"] };
const aPk = a => a.period+":"+a.start;
const aXpHas = (em, a) => (S.xp||[]).some(x=>x.creator_email===em && x.kind==="auftrag" && x.ref===aPk(a));
const AGOTO = [
  ["lounge","i-chat","Lounge-Chat","Schreib eine Nachricht in den Lounge-Chat und sag den anderen kurz Hallo."],
  ["wand","i-palette","Traumwand","Bemal eine Kachel auf der Traumwand."],
  ["memory","i-game","Memory","Spiel eine Runde Memory und lerne die Gesichter der Agentur kennen."],
  ["geschenke","i-gift","Geschenke","Schick einem anderen Creator ein Geschenk mit einer netten Nachricht."],
  ["match","i-sword","Match-Börse","Trag dich in der Match-Börse ein oder schreib jemandem für ein Match."],
  ["erfolge","i-trophy","Erfolge-Wand","Teile einen Erfolg aus deinem Live auf der Erfolge-Wand."],
  ["termine","i-clock","1:1-Termin","Buch dir ein 1:1-Gespräch mit deinem Manager."],
  ["quiz","i-quiz","Quizze","Mach ein Quiz, das du noch nicht gemacht hast."],
  ["akademie","i-learn","Akademie","Schau dir einen Inhalt in der Akademie an."],
  ["profil","i-user","Profil","Lade ein Profilbild hoch und trag deinen Rufnamen ein."]
];
const agoto = k => AGOTO.find(g=>g[0]===k);
const alinkify = t => linkify(t).replace(/<br>/g,"\n");   /* .mtbody hat pre-wrap */
const agotoAttr = k => k==="quiz" ? 'data-tab="lernen" data-learn="quiz"' : k==="akademie" ? 'data-tab="lernen" data-learn="akademie"' : `data-tab="${k}"`;
const aStartOf = (p, d=new Date()) => p==="tag" ? isoDay(d) : p==="woche" ? mondayKey(d) : isoDay(new Date(d.getFullYear(), d.getMonth(), 1));
const aNextOf = p => { const d=pd(aStartOf(p)); if (p==="tag") d.setDate(d.getDate()+1); else if (p==="woche") d.setDate(d.getDate()+7); else d.setMonth(d.getMonth()+1); return isoDay(d); };
const aEndOf = a => { const d=pd(a.start); if (a.period==="tag") d.setDate(d.getDate()+1); else if (a.period==="woche") d.setDate(d.getDate()+7); else d.setMonth(d.getMonth()+1); return isoDay(d); };
const aLastDay = a => { const d=pd(aEndOf(a)); d.setDate(d.getDate()-1); return d; };
const aRunning = a => a.start<=todayKey() && todayKey()<aEndOf(a);
const aDue = a => a.period==="tag" ? (a.start===todayKey()?"heute":fmtDayS(pd(a.start))) : `${fmtDayS(pd(a.start))} bis ${fmtDayS(aLastDay(a))}`;
const aFor = (a, em) => a.target==="alle" || (a.target==="team" && a.author_email===member(em)?.manager_email) || (a.recipients||[]).includes(em);
const aRecips = a => a.target==="alle" ? allCreators() : a.target==="team" ? peopleOf(a.author_email) : (a.recipients||[]).map(member).filter(Boolean);
const aProof = (tid, em) => (S.an||[]).find(x=>x.task_id===tid && x.creator_email===em);
const aTask = id => (S.af||[]).find(a=>a.id===id);
const aCanReview = x => { const a=aTask(x.task_id); return S.me.role==="lead" || a?.author_email===S.me.email || member(x.creator_email)?.manager_email===S.me.email; };
const aToReview = () => S.noUpd38 || S.me?.role==="creator" ? [] : (S.an||[]).filter(x=>x.status==="offen" && aCanReview(x)).sort((a,b)=>new Date(a.updated_at||a.created_at)-new Date(b.updated_at||b.created_at));
const aWho = a => a.author_email===S.me.email ? "dir" : (member(a.author_email)?.role==="lead" && S.me.role!=="lead" ? "der Leitung" : firstName(member(a.author_email)));
/* Wer hat die Aufgabe gestellt, mit Rolle (Zofy 9.12.: auf der Übersicht war unklar, wer die laufende Aufgabe gestellt hat) */
const aWhoRole = a => { const m=member(a.author_email); return a.author_email===S.me.email ? "dir" : !m ? "jemandem, der nicht mehr im Team ist" : m.role==="lead" ? (S.me.role==="lead" ? `${firstName(m)} (Leitung)` : "der Leitung") : `${firstName(m)} (Manager)`; };
const aShort = (t, n=70) => { const x=String(t||"").split("\n")[0].trim(); return x.length>n ? x.slice(0,n-1).trimEnd()+"…" : x; };
const aTargetTxt = a => a.target==="alle" ? "alle Creator" : a.target==="team" ? `alle Creator von ${a.author_email===S.me.email?"dir":firstName(member(a.author_email))}` : `${(a.recipients||[]).length} ausgewählte Creator`;

/* Kasten „Aufgaben für Creator“ auf dem Start: Manager unter ihrer Stufe, Leitung unter „Geschenke schicken“ (Zofy 3.12.) */
function aTile(who){
  if (S.noUpd38) return "";
  const lead=S.me.role==="lead", mine=(S.af||[]).filter(a=>(lead || a.author_email===who) && todayKey()<aEndOf(a)).sort((a,b)=>a.start.localeCompare(b.start)), rv=aToReview().length;
  const run=mine.filter(aRunning), soon=mine.filter(a=>!aRunning(a)), other=lead && mine.some(a=>a.author_email!==S.me.email);
  const h = run.length ? `${run.length} ${run.length===1?"Aufgabe läuft":"Aufgaben laufen"}` : soon.length ? `${soon.length} ${soon.length===1?"Aufgabe startet":"Aufgaben starten"} bald` : "Noch keine Aufgabe gestellt";
  const row = a => { const ok=(S.an||[]).filter(x=>x.task_id===a.id && x.status==="ok").length, n=aRecips(a).length;
    return `<li><small class="eyebrow">${AP[a.period][0]} von ${esc(aWhoRole(a))}${aRunning(a)?"":` · startet ${fmtDayS(pd(a.start))}`}</small><b>${esc(aShort(a.body))}</b><small class="muted">An ${esc(aTargetTxt(a))} · ${ok} von ${n} erledigt</small></li>`; };
  return `<button class="panel stack mtask atile" data-tab="auftraege"><span class="eyebrow">Aufgaben für ${lead?"eure":"deine"} Creator</span>
    <h2>${h}${rv?` · <em>${rv} prüfen</em>`:""}</h2>
    ${mine.length?`<ul class="alist">${mine.slice(0,3).map(row).join("")}</ul>${mine.length>3?`<small class="muted">und ${mine.length-3} weitere</small>`:""}`:""}
    ${other?`<small class="muted">Ihr seht hier auch die Aufgaben, die eure Manager ihren Creatorn stellen. So könnt ihr mitlesen und Nachweise mit prüfen. Ihr müsst dafür nichts tun.</small>`:""}
    <small class="muted">${lead?"Tages-, Wochen- oder Monatsaufgabe an alle Creator, eine Manager-Gruppe oder einzelne. Erst wenn ihr genehmigt, gibt es EP.":`Tages-, Wochen- oder Monatsaufgabe an alle oder einzelne Creator. Du bekommst ${MXP.task} Punkte pro Aufgabe plus ${MXP.done} für jeden genehmigten Nachweis.`}</small>
    <span class="btn small">${ic("i-list")} Aufgaben öffnen</span></button>`;
}
/* Creator: laufende Aufgaben auf der Startseite */
function myAuftraege(em){
  if (S.noUpd38 || !S.af) return [];
  const o={ tag:0, woche:1, monat:2 };
  return S.af.filter(a=>aRunning(a) && aFor(a,em)).sort((a,b)=>o[a.period]-o[b.period] || String(b.created_at).localeCompare(String(a.created_at)));
}
function auftragCards(em){
  if (S.me.preview && !S.viewAs) return "";
  const L=myAuftraege(em); if (!L.length) return "";
  const open=L.filter(a=>aProof(a.id,em)?.status!=="ok").length;
  return `<div class="sec"><span>Deine Aufgaben</span><small>${open?`${open} offen`:"alles erledigt ✓"}</small></div><div class="atasks">${L.map(a=>auftragCard(a,em)).join("")}</div>`;
}
function auftragCard(a, em){
  const p=aProof(a.id,em), st=p?.status, g=agoto(a.goto), noXp=st!=="ok" && aXpHas(em,a);
  const tag = st==="ok" ? `<span class="tag ok">✓ erledigt</span>` : noXp ? `<span class="tag">ohne EP</span>` : st==="offen" ? `<span class="tag">wird geprüft</span>` : st==="nein" ? `<span class="tag warn">bitte nochmal</span>` : `<span class="tag gold">+${a.xp} EP</span>`;
  return `<div class="panel stack atask ${st==="ok"?"done":""}" id="at-${esc(a.id)}">
    <div class="atop"><span class="eyebrow">${ic(g?.[1]||"i-list")} ${AP[a.period][0]}</span>${tag}</div>
    <p class="mtbody">${alinkify(a.body)}</p>
    ${st==="nein"?`<p class="areason">${ic("i-chat")} ${p.reason?esc(p.reason):"Bitte schau nochmal drüber und reich neu ein."}</p>`:""}
    ${noXp?`<small class="muted">Deine EP für ${a.period==="tag"?"heute":a.period==="woche"?"diese Woche":"diesen Monat"} hast du schon. Mitmachen lohnt sich trotzdem!</small>`:""}
    <div class="abot"><small class="muted">${a.period==="tag"?"Nur heute":"Bis "+fmtDayS(aLastDay(a))}</small>
      <div class="btns">${g?`<button class="btn ghost small" ${agotoAttr(g[0])}>${esc(g[2])} öffnen</button>`:""}${st==="ok"?"":`<button class="btn ${st==="offen"?"ghost":"gold"} small" data-aproof="${esc(a.id)}">${st==="offen"?"Nachweis ändern":st==="nein"?"Neu einreichen":"Nachweis anhängen"}</button>`}</div></div>
  </div>`;
}
function apPend(p){
  const old=list(p?.files), neu=S.apend||[];
  if (!old.length && !neu.length) return "";
  return `<div class="apfiles chips">${old.map(f=>`<span class="chip">${ic("i-check")} ${esc(f.name)}</span>`).join("")}${neu.map((f,i)=>`<button class="chip" data-apx="${i}" aria-label="${esc(f.name)} entfernen">${esc(f.name)} ✕</button>`).join("")}</div>`;
}
function apCheck(){
  const b=$("#ap-send"); if (!b) return;
  const p=aProof(b.dataset.id, S.me.email), has=!!(($("#ap-note")?.value||"").trim() || ($("#ap-link")?.value||"").trim() || (S.apend||[]).length || list(p?.files).length);
  b.disabled=!has || !!S.apBusy;
}
function openProof(id){
  const a=aTask(id); if (!a) return;
  const p=aProof(id, S.me.email), g=agoto(a.goto); S.apend=[];
  const who=member(a.author_email)?.role==="lead" ? "die Agenturleitung" : "dein Manager";
  sheet(`<div class="sh"><span class="eyebrow">${AP[a.period][0]} · +${a.xp} EP</span><h2>Nachweis <em>anhängen</em></h2></div>
    <p class="mtbody">${alinkify(a.body)}</p>
    ${g?`<small class="muted">Tipp: Ein Screenshot oder ein Satz wie „Hab ich gemacht“ reicht.</small>`:""}
    <label class="f" for="ap-note">Nachricht<textarea id="ap-note" maxlength="1000" rows="3" placeholder="Was hast du gemacht?">${esc(p?.note||"")}</textarea></label>
    <label class="f" for="ap-link">Link (z. B. zu deinem Video)<input id="ap-link" type="url" maxlength="500" inputmode="url" value="${esc(p?.link||"")}" placeholder="https://"></label>
    <label class="btn ghost small apup" for="ap-file">${ic("i-cam")} Screenshot oder Datei anhängen<input id="ap-file" type="file" accept="image/*,video/*,application/pdf" multiple hidden></label>
    <div id="ap-pend">${apPend(p)}</div>
    ${readOnly()?`<p class="viewnote">In dieser Ansicht ist Einreichen gesperrt.</p>`:`<button class="btn gold" id="ap-send" data-id="${esc(id)}" disabled>${ic("i-check")} Erledigt · einreichen</button>`}
    <small class="muted">Du brauchst mindestens eins davon: Nachricht, Link oder Screenshot. ${aXpHas(S.me.email,a)?`Deine EP für diesen Zeitraum hast du schon, ${who} sieht deinen Nachweis trotzdem.`:`Deine ${a.xp} EP bekommst du, sobald ${who} es bestätigt hat.`}</small>`);
  apCheck();
}
async function sendProof(id){
  if (readOnly() || S.apBusy) return;
  const a=aTask(id), em=S.me.email, p=aProof(id,em), note=($("#ap-note")?.value||"").trim(); let link=($("#ap-link")?.value||"").trim();
  const fs=S.apend||[];
  if (!note && !link && !fs.length && !list(p?.files).length) return toast("Häng zuerst einen Nachweis an: Nachricht, Link oder Screenshot.");
  if (link && !/^https?:\/\//i.test(link)) link="https://"+link;
  S.apBusy=true; const b=$("#ap-send"); if (b){ b.disabled=true; b.textContent="Wird hochgeladen …"; }
  try{
    const up=[];
    for (const f0 of fs){
      const s=await slimUpload(f0);
      const safe=s.name.normalize("NFKD").replace(/[^\w.\-]+/g,"_").slice(-80), path=`${em}/aufgabe/${id}/${Date.now()}-${safe}`;
      const { error } = await sb.storage.from("nachweise").upload(path, s.blob, { contentType:s.type||undefined }); if (error) throw error;
      up.push({ path, name:s.name, type:s.type, size:s.blob.size });
    }
    const row={ note:note||null, link:link||null, files:[...list(p?.files), ...up], status:"offen" };
    const r = p ? await sb.from("auftrag_nachweise").update(row).eq("id",p.id) : await sb.from("auftrag_nachweise").insert({ task_id:id, creator_email:em, ...row });
    if (r.error) throw r.error;
    S.apend=[]; S.apBusy=false; closeSheet(); await refresh(); render(true);
    win("Eingereicht!", `Sobald es bestätigt ist, bekommst du ${a?.xp||""} EP.`);
  } catch(err){ S.apBusy=false; if (b){ b.textContent="Erledigt · einreichen"; } apCheck(); fail(err); }
}

/* Leitung + Manager: Aufgaben stellen, laufende Aufgaben, Nachweise prüfen */
function anState(){ return S.anew ||= { period:"woche", when:"jetzt", target:"alle", sel:[], q:"", goto:"", body:"" }; }
function anPool(){ return (S.me.role==="lead" ? allCreators() : peopleOf(S.me.email)).slice().sort((a,b)=>label(a).localeCompare(label(b))); }
function anForm(){
  const N=anState(), lead=S.me.role==="lead", pool=anPool();
  const q=normH(N.q), hits=N.target==="auswahl" && q ? pool.filter(c=>!N.sel.includes(c.email) && [c.handle,nickOf(c),lead?c.name:""].some(x=>lc(String(x||"")).includes(q))).slice(0,30) : [];
  const mgrs=lead ? S.members.filter(m=>isStaff(m) && peopleOf(m.email).length) : [];
  return `<div class="panel stack anew">
    <div class="sh"><span class="eyebrow">Neue Aufgabe</span><h2>Aufgabe <em>stellen</em></h2></div>
    <div class="seg" role="group" aria-label="Rhythmus">${Object.keys(AP).map(p=>`<button data-anp="${p}" aria-pressed="${N.period===p}">${AP[p][0]} · ${AP[p][1]} EP</button>`).join("")}</div>
    <div class="seg" role="group" aria-label="Ab wann">${["jetzt","next"].map(w=>`<button data-anw="${w}" aria-pressed="${N.when===w}">${AP[N.period][w==="jetzt"?2:3]}</button>`).join("")}</div>
    <div class="f"><span>Vorlage für eine App-Aktion (optional)</span><div class="chips agotos">${AGOTO.map(g=>`<button class="chip ${N.goto===g[0]?"on":""}" data-ango="${g[0]}">${ic(g[1])} ${esc(g[2])}</button>`).join("")}</div></div>
    ${(window.LDA_VORLAGEN||[]).some(v=>v.p===N.period)?`<button class="btn ghost small" data-anvl="1">${ic("i-list")} Vorlage wählen (${AP[N.period][0]})</button>`:""}
    <label class="f" for="an-body">Was sollen sie tun?<textarea id="an-body" maxlength="400" rows="3" placeholder="z. B. Poste ein Video mit Text-Hook und schick den Link als Nachweis.">${esc(N.body)}</textarea></label>
    ${N.goto?`<small class="muted">${ic(agoto(N.goto)[1])} Die Creator bekommen einen Knopf, der sie direkt zu „${esc(agoto(N.goto)[2])}“ bringt.</small>`:""}
    <div class="f"><span>An wen?</span><div class="seg" role="group" aria-label="Empfänger">
      <button data-ant="alle" aria-pressed="${N.target==="alle"}">${lead?"Alle Creator":"Alle meine Creator"} (${pool.length})</button>
      <button data-ant="auswahl" aria-pressed="${N.target==="auswahl"}">Auswählen${N.sel.length?` (${N.sel.length})`:""}</button></div></div>
    ${N.target==="auswahl"?`<div class="ansel stack">
      ${mgrs.length?`<div class="chips"><small class="muted">Ganze Gruppe dazu:</small>${mgrs.map(m=>`<button class="chip" data-angrp="${esc(m.email)}">＋ ${esc(firstName(m))} (${peopleOf(m.email).length})</button>`).join("")}</div>`:""}
      <input id="an-q" type="search" value="${esc(N.q)}" placeholder="@Name suchen" aria-label="Creator suchen" autocomplete="off">
      ${hits.length?`<div class="chips">${hits.map(c=>`<button class="chip" data-ansel="${esc(c.email)}">＋ ${esc(label(c))}${nickOf(c)?` <small>${esc(nickOf(c))}</small>`:""}</button>`).join("")}</div>`:q?`<small class="muted">Niemand gefunden.</small>`:""}
      ${N.sel.length?`<div class="chips">${N.sel.map(x=>`<button class="chip on" data-anrm="${esc(x)}">${esc(label(member(x))||"?")} ✕</button>`).join("")}${N.sel.length>1?`<button class="chip" data-anrm="*">Alle entfernen</button>`:""}</div>`:`<small class="muted">Noch niemand ausgewählt.</small>`}
    </div>`:""}
    ${S.viewAs?`<p class="viewnote">In dieser Ansicht kannst du keine Aufgaben stellen.</p>`:`<button class="btn gold" id="an-add">${ic("i-check")} Aufgabe stellen</button>`}
    <small class="muted">Die Creator sehen die Aufgabe auf ihrer Startseite und hängen einen Nachweis an. EP gibt es erst, wenn ihr genehmigt. Pro Creator zählt nur eine Tagesaufgabe am Tag, eine Wochenaufgabe pro Woche und eine Monatsaufgabe pro Monat, damit niemand zu schnell levelt. Weitere Aufgaben könnt ihr trotzdem stellen, sie bringen dann keine EP.</small>
  </div>`;
}
function proofBlock(x){
  const fs=list(x.files), img=f=>/^image\//.test(f.type||"") || /\.(png|jpe?g|webp|gif|heic)$/i.test(f.path||"");
  return `${x.note?`<p class="mtbody">${alinkify(x.note)}</p>`:""}
    ${x.link?`<a class="alink" href="${esc(x.link)}" target="_blank" rel="noopener">${ic("i-share")} ${esc(x.link.replace(/^https?:\/\//,"").slice(0,60))}</a>`:""}
    ${fs.some(img)?`<div class="aimgs">${fs.filter(img).map(f=>`<a data-path="${esc(f.path)}" target="_blank" rel="noopener"><img data-img="${esc(f.path)}" alt="${esc(f.name)}"></a>`).join("")}</div>`:""}
    ${fs.some(f=>!img(f))?fileLinks(fs.filter(f=>!img(f))):""}`;
}
function reviewCard(x){
  const a=aTask(x.task_id), c=member(x.creator_email);
  return `<div class="panel stack areview">
    <div class="atop"><button class="rwho" data-creator="${esc(x.creator_email)}"><span class="avabtn">${avaInner(c||{})}</span><b>${esc(label(c)||"")}</b></button><small class="muted">${fmtAgo(x.updated_at||x.created_at)}</small></div>
    <small class="eyebrow">${a?`${AP[a.period][0]} von ${esc(aWho(a))}`:"Aufgabe"}</small>
    ${a?`<p class="aq">${esc(a.body)}</p>`:""}
    <div class="aproofbox">${proofBlock(x)}</div>
    ${a&&aXpHas(x.creator_email,a)?`<small class="muted">Hat für ${a.period==="tag"?"diesen Tag":a.period==="woche"?"diese Woche":"diesen Monat"} schon EP bekommen, deshalb gibt es für diese Aufgabe keine extra EP.</small>`:""}
    ${S.viewAs?"":`<input id="ar-${esc(x.id)}" type="text" maxlength="300" placeholder="Grund, falls nicht genehmigt (optional)" aria-label="Grund">
    <div class="btns"><button class="btn gold small" data-aok="${esc(x.id)}">${ic("i-check")} Genehmigen${a&&!aXpHas(x.creator_email,a)?` · +${a.xp} EP`:""}</button><button class="btn ghost small" data-ano="${esc(x.id)}">Nicht genehmigen</button></div>`}
  </div>`;
}
function aTaskRow(a, past){
  const rs=aRecips(a), pr=(S.an||[]).filter(x=>x.task_id===a.id), ok=pr.filter(x=>x.status==="ok").length, wait=pr.filter(x=>x.status==="offen").length;
  const st=em=>{ const x=pr.find(y=>y.creator_email===em); return !x ? "" : x.status==="ok" ? " ✓" : x.status==="offen" ? " · prüfen" : " · nein"; };
  const mine=a.author_email===S.me.email || S.me.role==="lead", g=agoto(a.goto);
  return `<details class="panel atrow ${past?"past":""}"><summary>
      <span class="atop"><span class="eyebrow">${ic(g?.[1]||"i-list")} ${AP[a.period][0]} · ${esc(aDue(a))}</span>${a.start>todayKey()?`<span class="tag">startet ${fmtDayS(pd(a.start))}</span>`:""}</span>
      <b class="aq">${esc(a.body)}</b>
      <small class="muted">Gestellt von ${esc(aWhoRole(a))} · an ${esc(aTargetTxt(a))}</small>
      <span class="aprog"><span class="lvbar"><i style="width:${rs.length?Math.round(ok/rs.length*100):0}%"></i></span><small>${ok} von ${rs.length} genehmigt${wait?` · ${wait} zu prüfen`:""}</small></span></summary>
    ${g?`<small class="muted">Führt zu „${esc(g[2])}“</small>`:""}
    <div class="chips">${rs.map(c=>`<button class="chip ${pr.find(y=>y.creator_email===c.email)?.status==="ok"?"on":""}" data-creator="${esc(c.email)}">${esc(label(c))}${st(c.email)}</button>`).join("")||`<small class="muted">Niemand</small>`}</div>
    ${mine && !S.viewAs?`<div class="btns"><button class="chip" data-adel="${esc(a.id)}">${S.confirmDelete==="af"+a.id?(ok?"Wirklich löschen? Vergebene EP bleiben.":"Wirklich löschen?"):"Aufgabe löschen"}</button></div>`:""}
  </details>`;
}
function auftraegeView(){
  const head=`<div class="stack"><span class="eyebrow">${S.me.role==="lead"?"Agenturleitung":"Manager"}</span><h1>Aufgaben für <em>Creator</em></h1><p class="muted">Tages-, Wochen- oder Monatsaufgabe mit Nachweis. Ihr genehmigt, dann gibt es EP.</p></div>`;
  if (S.noUpd38) return head+`<div class="panel"><p class="muted">Dafür fehlt noch das Datenbank-Update 38 (update-38-aufgaben.sql).</p></div>`;
  const lead=S.me.role==="lead", rv=aToReview(), all=(S.af||[]).filter(a=>lead || a.author_email===S.me.email);
  const run=all.filter(a=>todayKey()<aEndOf(a)).sort((a,b)=>a.start.localeCompare(b.start)), past=all.filter(a=>todayKey()>=aEndOf(a)).sort((a,b)=>b.start.localeCompare(a.start)).slice(0,20);
  return head
    + `<div class="sec"><span>Nachweise prüfen</span><small>${rv.length}</small></div>`
    + (rv.length ? `<div class="list">${rv.map(reviewCard).join("")}</div>` : `<div class="panel"><p class="muted">Gerade ist nichts zu prüfen. 🎉</p></div>`)
    + anForm()
    + `<div class="sec"><span>Laufende Aufgaben</span><small>${run.length}</small></div>`
    + (run.length ? run.map(a=>aTaskRow(a,false)).join("") : `<div class="panel"><p class="muted">Gerade läuft keine Aufgabe.</p></div>`)
    + (past.length ? `<div class="sec"><span>Vorbei</span><small>${past.length}</small></div>${past.map(a=>aTaskRow(a,true)).join("")}` : "");
}
async function anAdd(){
  if (S.viewAs) return;
  const N=anState(); N.body=($("#an-body")?.value||"").trim();
  if (N.body.length<3) return toast("Schreib kurz, was die Creator tun sollen.");
  if (N.target==="auswahl" && !N.sel.length) return toast("Wähl mindestens einen Creator aus.");
  const lead=S.me.role==="lead";
  const row={ period:N.period, start:N.when==="next"?aNextOf(N.period):aStartOf(N.period), body:N.body, goto:N.goto||null,
    target:N.target==="auswahl"?"auswahl":lead?"alle":"team", recipients:N.target==="auswahl"?N.sel:[], author_email:S.real.email, xp:AP[N.period][1] };
  const b=$("#an-add"); if (b) b.disabled=true;
  const r=await sb.from("auftraege").insert(row); if (r.error){ if (b) b.disabled=false; return fail(r.error); }
  const n=N.target==="auswahl"?N.sel.length:anPool().length;
  S.anew={ period:N.period, when:"jetzt", target:N.target, sel:[], q:"", goto:"", body:"" };
  await refresh(); render(true); toast(`${AP[row.period][0]} ist bei ${n} ${n===1?"Creator":"Creatorn"}.`);
}
/* Aufgaben-Vorlagen (vorlagen.js, Zofy 7.12.): Auswahl beim Stellen + tägliches Vorschlags-Fenster für Manager */
const vlText = v => `${v.t}\nNachweis: ${v.n}`;
function vlSheet(period){
  const V=(window.LDA_VORLAGEN||[]).map((v,i)=>[v,i]).filter(([v])=>v.p===period);
  sheet(`<div class="sh"><span class="eyebrow">${esc(AP[period][0])}</span><h2>Vorlage <em>wählen</em></h2></div>
    <p class="muted" style="margin:0">Antippen füllt den Text aus. Du kannst ihn danach noch ändern.</p>
    <div class="stack vlist">${V.map(([v,i])=>`<button class="setcard" data-anvp="${i}"><span><b>${esc(v.t)}</b><small class="muted">Nachweis: ${esc(v.n)}</small></span></button>`).join("")}</div>`);
}
function vpopPeriod(){ const d=new Date(berlinDay(new Date())+"T12:00:00Z"); return d.getUTCDate()===1?"monat":d.getUTCDay()===1?"woche":"tag"; }
function vpopList(p){ const run=new Set((S.af||[]).filter(a=>a.period===p && a.start===aStartOf(p)).map(a=>a.body));
  if (S.noUpd38) return []; return (window.LDA_VORLAGEN||[]).map((v,i)=>[v,i]).filter(([v])=>v.p===p && !run.has(vlText(v))); }
function vpopShow(){
  const P=S.vpop; if (!P) return; const L2=vpopList(P.p); if (!L2.length) return;
  const [v]=L2[P.k%L2.length];
  sheet(`<div class="sh"><span class="eyebrow">Vorschlag für ${P.p==="tag"?"heute":P.p==="woche"?"diese Woche":"diesen Monat"}</span><h2>${esc(AP[P.p][0])} für deine <em>Creator</em></h2></div>
    <div class="panel stack"><b>${esc(v.t)}</b><small class="muted">Nachweis: ${esc(v.n)}</small></div>
    <p class="muted" style="margin:0">An alle deine Creator geben? Genehmigen und EP laufen wie bei jeder Aufgabe.</p>
    <button class="btn gold" data-vpop="ok">${ic("i-check")} Aktivieren</button><button class="btn" data-vpop="next">Andere Vorlage</button><button class="btn ghost" data-vpop="no">Heute nicht</button>`, true);
}
function vpopCheck(){
  if (S.me?.role!=="manager" || S.viewAs || !window.LDA_VORLAGEN || !peopleOf(S.me.email).length) return;
  const k="ldb-vpop-"+S.me.email+"-"+berlinDay(new Date()); if (storeGet(k)) return;
  setTimeout(()=>{ if (document.querySelector("#sheet.show, .tour, #win.show") || S.openArea || S.qz || storeGet(k)) return;
    storeSet(k,1); S.vpop={ p:vpopPeriod(), k:Math.floor(Date.now()/864e5) }; vpopShow(); }, 2500);
}
async function vpopAct(a){
  const P=S.vpop; if (!P) return closeSheet();
  if (a==="no"){ S.vpop=null; return closeSheet(); }
  if (a==="next"){ P.k++; return vpopShow(); }
  const L2=vpopList(P.p); if (!L2.length) return closeSheet(); const [v]=L2[P.k%L2.length];
  const r=await sb.from("auftraege").insert({ period:P.p, start:aStartOf(P.p), body:vlText(v), goto:v.go||null, target:"team", recipients:[], author_email:S.real.email, xp:AP[P.p][1] });
  if (r.error) return fail(r.error);
  S.vpop=null; closeSheet(); await refresh(); render(true); toast(`${AP[P.p][0]} ist bei deinen ${peopleOf(S.me.email).length} Creatorn.`);
}
async function aReview(id, ok){
  if (S.viewAs) return;
  const x=(S.an||[]).find(y=>y.id===id), a=x&&aTask(x.task_id); if (!x) return;
  const reason=ok?null:(($("#ar-"+id)?.value||"").trim()||null);
  const r=await sb.from("auftrag_nachweise").update({ status:ok?"ok":"nein", reason }).eq("id",id); if (r.error) return fail(r.error);
  const had=a && aXpHas(x.creator_email,a);
  if (window.__DEMO && ok && a && !had) await sb.from("xp_events").insert({ creator_email:x.creator_email, kind:"auftrag", ref:aPk(a), xp:a.xp });
  await refresh(); render(true); toast(ok?(had?`Genehmigt. ${label(member(x.creator_email))} hat für diesen Zeitraum schon EP.`:`Genehmigt: ${label(member(x.creator_email))} bekommt ${a?.xp||0} EP.`):"Nicht genehmigt. Der Creator kann neu einreichen.");
}
async function aDelete(id){
  if (S.confirmDelete!=="af"+id){ S.confirmDelete="af"+id; return render(true); }
  S.confirmDelete=null; const r=await sb.from("auftraege").delete().eq("id",id); if (r.error) return fail(r.error);
  await refresh(); render(true); toast("Aufgabe gelöscht.");
}

/* Live-Belohnungen der Agentur: min. 60 Std. Live-Zeit im Monat, dann zählt das Diamantenziel (Werte aus der Backstage-Liste) */
const RW_HOURS=60;
const REWARDS=[[200000,"Car Drifting","🚙"],[350000,"Baby Löwe","🦁"],[500000,"6k Geschenk","🎁"],[750000,"Sportwagen","🏎️"],[1000000,"Interstellar","🪐"],
  [1500000,"15k Geschenk","🎁"],[2000000,"Premium-Shuttle","🚀"],[3000000,"Löwe","🦁"],[4000000,"Universum","🌌"],[5000000,"Löwe und Gorilla","🦍"]];
function rwOf(b){
  const d=b.diamonds||0, h=b.hours||0; let i=-1; REWARDS.forEach((r,j)=>{ if (d>=r[0]) i=j; });
  const tier=i>=0?REWARDS[i]:null, next=REWARDS[i+1]||null, ok=h>=RW_HOURS;
  return { d, h, ok, tier, next, got:ok&&tier?tier:null, missH:Math.max(0,Math.ceil((RW_HOURS-h)*10)/10), missD:next?next[0]-d:0 };
}
function openLiveWhy(){
  const mine=S.me.role==="creator";
  sheet(`<div class="sh"><span class="eyebrow">${ic("i-clock")} Live-Daten</span><h2>Warum ändert sich <em>Live</em> nicht sofort?</h2></div>
    <p>TikTok gibt uns die Live-Daten nicht täglich, sondern nur <b>einmal im Monat</b> als Liste.</p>
    <p>Am <b>1. jedes Monats</b> tragen wir den ganzen Vormonat ein. Dann ${mine?"siehst du deine":"stehen hier die"} Live-Zeit, Diamanten und Live-Belohnung, und ${mine?"du bekommst":"es gibt"} die EP für alle Live-Tage.</p>
    <p class="muted">${mine?"Bis dahin bleibt Live bei dir unverändert, auch wenn du live warst. Keine Sorge: Jedes Live zählt trotzdem schon jetzt. 💜":"Bis dahin bleibt Live unverändert, auch wenn live gegangen wurde."}</p>`, true);
}
const fmtH = h => String(Math.round((h||0)*10)/10).replace(".",",");
const rwBar = (v,max) => `<div class="rwbar"><i style="width:${max?Math.min(100,Math.round(v/max*100)):100}%"></i></div>`;
function rewardCard(email, mine){
  const b=bsRows(email)[0]; if (!b) return "";
  const r=rwOf(b), mon=MONTHS[Number(b.month.slice(5))-1];
  const first=REWARDS[0];
  const msg = r.got ? `<div class="rwgot"><span class="rwem">${r.got[2]}</span><span><small>${mine?"Dir steht zu":"Steht zu"}</small><b>${esc(r.got[1])}</b></span></div>`
    : r.tier ? `<p class="rwmiss">${r.tier[2]} <b>${esc(r.tier[1])}</b> wäre drin gewesen. Es fehlten nur <b>${fmtH(r.missH)} Std.</b> Live-Zeit.</p>`
    : r.ok ? `<p class="rwmiss">Bis zur ersten Belohnung (${first[2]} ${esc(first[1])}) fehlten noch <b>${fmtN(first[0]-r.d)} 💎</b>.</p>`
    : `<p class="rwmiss">Für die erste Belohnung (${first[2]} ${esc(first[1])}) fehlten <b>${fmtH(r.missH)} Std.</b> Live-Zeit und <b>${fmtN(first[0]-r.d)} 💎</b>.</p>`;
  const goal=r.next||r.tier;
  return `<div class="sec"><span>Live-Belohnung · ${esc(mon)}</span><button class="mixinfo sm" data-livewhy="1" aria-label="Warum sich die Live-Zahlen erst am 1. ändern">laut Backstage <em>i</em></button></div>
  <div class="panel rw stack">${msg}
    <div class="rwrow"><span>${ic("i-clock")} Live-Zeit</span><small>${fmtH(r.h)} / ${RW_HOURS} Std.${r.ok?" ✓":""}</small></div>${rwBar(r.h,RW_HOURS)}
    <div class="rwrow"><span>${ic("i-gem")} Diamanten</span><small>${fmtN(r.d)} / ${fmtN(goal[0])}${r.next?` bis ${r.next[2]} ${esc(r.next[1])}`:" · höchste Stufe"}</small></div>${rwBar(r.d,goal[0])}
    ${r.next&&r.got?`<p class="muted rwnext">Bis ${esc(r.next[1])} fehlten ${fmtN(r.missD)} 💎.</p>`:""}
    ${r.got?`<p class="muted rwnext">Die Belohnung kommt im Laufe des nächsten Monats. Ein festes Datum gibt es nicht, aber sie kommt sicher.</p>`:""}
    <button class="btn ghost small" data-rwall="${esc(b.month)}|${r.d}|${r.ok?1:0}">Alle Live-Belohnungen</button></div>`;
}
function rwTable(d, ok){
  return `<h2>Live-<em>Belohnungen</em></h2><p class="muted">Voraussetzung: mindestens ${RW_HOURS} Std. Live-Zeit im Monat. Dann zählt das Diamantenziel. Die Belohnung kommt im Laufe des nächsten Monats, ohne festes Datum, aber sicher.</p>
  <div class="rwtab">${REWARDS.map(r=>`<div class="${d>=r[0]?(ok?"on":"near"):""}"><span>💎 ${fmtN(r[0])}</span><b>${r[2]} ${esc(r[1])}</b></div>`).join("")}</div>`;
}
function rwView(){
  if (S.noUpd9) return `<div class="panel"><p class="err">Dafür zuerst update-9.sql in Supabase ausführen.</p></div>`;
  const months=[...new Set(S.bs.map(b=>b.month))].sort().reverse(), m=months.includes(S.rwm)?S.rwm:months[0];
  const head=`<div class="stack"><span class="eyebrow">Agenturleitung</span><h1>Live-<em>Belohnungen</em></h1>
    <p class="muted">Aus der Backstage-Liste: wer ${RW_HOURS} Std. Live-Zeit geschafft hat und welches Diamantenziel erreicht ist. Neue Liste am 1. unter Teilnehmer hochladen, dann kommt der neue Monat oben dazu. Ältere Monate und eure Haken „verschickt“ bleiben erhalten.</p></div>`;
  if (!m) return head+`<div class="panel"><p class="muted" style="margin:0">Noch keine Backstage-Liste hochgeladen.</p></div>`;
  const byH=new Map(S.members.filter(x=>x.handle).map(x=>[hnorm(x.handle),x]));
  const rows=S.bs.filter(b=>b.month===m).map(b=>({ b, r:rwOf(b), mem:byH.get(hnorm(b.handle)) }));
  const who=x=>`<b>${esc(x.mem?.name||"@"+x.b.handle)}</b><small class="muted">@${esc(x.b.handle)}${x.mem&&member(x.mem.manager_email)?` · ${esc(member(x.mem.manager_email).name)}`:""}</small>`;
  const sentOf=x=>S.me?.role!=="lead" ? null : (S.rwSent||[]).find(s=>s.month===m && hnorm(s.handle)===hnorm(x.b.handle));
  const got=rows.filter(x=>x.r.got).map(x=>({ ...x, sent:sentOf(x) })).sort((a,b)=>(!!a.sent-!!b.sent)||(b.r.d-a.r.d));
  const lead=S.real?.role==="lead" && S.me?.role==="lead", nSent=got.filter(x=>x.sent).length;
  const openOf=mm=>S.bs.filter(b=>b.month===mm).filter(b=>rwOf(b).got && !(S.rwSent||[]).some(s=>s.month===mm && hnorm(s.handle)===hnorm(b.handle))).length;
  const sentBtn=x=>S.noUpd37 || !lead ? "" : `<button class="rwsend ${x.sent?"on":""}" data-rwsent="${esc(m)}|${esc(x.b.handle)}|${esc(x.r.got[1])}" aria-pressed="${x.sent?"true":"false"}"><i>${x.sent?"✓":""}</i><span>${x.sent?`Verschickt${x.sent.sent_at?` am ${esc(new Date(x.sent.sent_at).toLocaleDateString("de-DE",{ day:"numeric", month:"numeric" }))}`:""}`:"Als verschickt abhaken"}</span></button>`;
  const missH=rows.filter(x=>!x.r.ok&&x.r.tier).sort((a,b)=>b.r.d-a.r.d);
  const near=rows.filter(x=>x.r.ok&&!x.r.tier&&x.r.d>=REWARDS[0][0]*0.6).sort((a,b)=>b.r.d-a.r.d);
  const sum=REWARDS.map(rw=>[rw,got.filter(x=>x.r.got===rw).length]).filter(x=>x[1]);
  return head+(lead&&S.noUpd37?`<div class="panel"><p class="err" style="margin:0">Zum Abhaken (verschickt) zuerst update-37-live-belohnungen-verschickt.sql in Supabase ausführen.</p></div>`:"")
  +`<div class="chips">${months.map(x=>{ const o=S.noUpd37||!lead?0:openOf(x); return `<button class="chip ${x===m?"on":""}" data-rwm="${x}">${esc(ymLabel(x))}${o?` <i class="dot">${o}</i>`:""}</button>`; }).join("")}</div>
  <div class="sec"><span>Bekommen eine Belohnung</span><small>${S.noUpd37||!lead||!got.length?got.length:`${got.length-nSent} offen · ${nSent} verschickt`}</small></div>
  ${sum.length?`<div class="mini">${sum.map(([rw,n])=>`<span class="chip ok">${rw[2]} ${n}× ${esc(rw[1])}</span>`).join("")}</div>`:""}
  <div class="list">${got.map(x=>`<div class="row rwli${x.sent?" sent":""}"><div class="head"><span class="rwwho">${who(x)}</span><span class="tag gold">${x.r.got[2]} ${esc(x.r.got[1])}</span></div>
    <div class="mini"><span class="chip">💎 ${fmtN(x.r.d)}</span><span class="chip">${fmtH(x.r.h)} Std.</span></div>${sentBtn(x)}</div>`).join("")||`<div class="panel"><p class="muted" style="margin:0">Diesen Monat niemand.</p></div>`}</div>
  ${missH.length?`<div class="sec"><span>Diamanten geschafft, Live-Zeit fehlt</span><small>${missH.length}</small></div>
  <div class="list">${missH.map(x=>`<div class="row rwli"><div class="head"><span class="rwwho">${who(x)}</span><span class="tag">${x.r.tier[2]} ${esc(x.r.tier[1])}</span></div>
    <div class="mini"><span class="chip warn">${fmtH(x.r.h)} Std. · fehlen ${fmtH(x.r.missH)} Std.</span><span class="chip">💎 ${fmtN(x.r.d)}</span></div></div>`).join("")}</div>`:""}
  ${near.length?`<div class="sec"><span>Knapp unter dem ersten Ziel</span><small>${near.length}</small></div>
  <div class="list">${near.map(x=>`<div class="row rwli"><div class="head"><span class="rwwho">${who(x)}</span><span class="tag">fehlen ${fmtN(REWARDS[0][0]-x.r.d)} 💎</span></div>
    <div class="mini"><span class="chip">💎 ${fmtN(x.r.d)}</span><span class="chip">${fmtH(x.r.h)} Std.</span></div></div>`).join("")}</div>`:""}
  <button class="btn ghost small" data-rwall="${esc(m)}|0|0">Belohnungstabelle</button>`;
}
async function rwToggleSent(btn){
  if (S.real?.role!=="lead" || S.noUpd37) return;
  const [month,handle,reward]=btn.dataset.rwsent.split("|"), cur=(S.rwSent||[]).find(s=>s.month===month && hnorm(s.handle)===hnorm(handle));
  btn.disabled=true;
  if (cur){
    const r=await sb.from("rw_sent").delete().eq("month",month).eq("handle",cur.handle); if (r.error) return fail(r.error);
    S.rwSent=S.rwSent.filter(s=>s!==cur);
  } else {
    const row={ month, handle, reward, sent_by:S.real.email, sent_at:new Date().toISOString() };
    const r=await sb.from("rw_sent").upsert(row); if (r.error) return fail(r.error);
    S.rwSent=[...(S.rwSent||[]), row]; toast("Als verschickt abgehakt ✓");
  }
  render(true);
}
/* Registrierungsliste (nur Leitung): wer sich wann mit welcher E-Mail angemeldet hat */
function regRows(){
  const q=(S.regQ||"").toLowerCase().trim();
  return S.members.filter(m=>m.role==="creator").filter(m=>!q || [m.name,m.handle,m.email].some(x=>String(x||"").toLowerCase().includes(q)))
    .sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||"")));
}
/* ---------- Bootcamp-Bewerbung: Creator ohne Bootcamp bewerben sich, die Leitung entscheidet ---------- */
/* nur Bewerbungen für die laufende Runde zählen (ältere Runden: neu bewerben) */
const bootApp = (e=S.me?.email) => (S.bapps||[]).find(a=>a.creator_email===e && (!a.round || !curRound() || a.round===curRound()));
/* Bewerbungsschluss (settings.bc_apply_until, Datum, gilt bis 24 Uhr) */
const applyUntil = () => { const v=S.settings?.bc_apply_until; if (!/^\d{4}-\d{2}-\d{2}$/.test(v||"")) return null; const [y,m,d]=v.split("-").map(Number); return new Date(y,m-1,d,23,59,59); };
const applyOpen = () => { const u=applyUntil(); return !u || Date.now()<=u.getTime(); };
const fmtLong = d => d.toLocaleDateString("de-DE",{ weekday:"long", day:"numeric", month:"long" });
/* „Nächste Runde: 4. bis 31. Januar 2027“ */
function roundText(){
  const s=startDate(); if (!s) return ""; const e=weekEnds(weeks().at(-1)||4)||s;
  return `${s.getDate()}.${s.getMonth()===e.getMonth()?"":" "+MONTHS[s.getMonth()]} bis ${e.getDate()}. ${MONTHS[e.getMonth()]} ${e.getFullYear()}`;
}
/* Creator kann sich gerade bewerben (nicht im Bootcamp, nicht bestanden, Frist läuft, noch nicht beworben) */
const mayApply = () => S.me?.role==="creator" && !S.me.preview && !S.noUpd21 && !inBootcamp(S.me) && !passed(S.me.email) && applyOpen() && !["offen","ja"].includes(bootApp()?.status);
const BA_Q = [["ba-stand","Wo stehst du gerade?","z. B. seit wann du live gehst, wie oft, wie viele Zuschauer und Follower du hast, was gut läuft und was nicht"],
              ["ba-grund","Warum willst du ins Bootcamp?","z. B. was du lernen willst und was du in 4 Wochen erreichen möchtest"]];
function bootApplyView(){
  const a=bootApp(), rt=roundText(), u=applyUntil(), perks=[["i-play","8 Themen in 4 Wochen","Video, kurzes Quiz und eine Aufgabe pro Thema"],["i-check","Feedback zu jeder Aufgabe","Dein Manager schaut sich jede Abgabe an"],["i-gift","Urkunde und Belohnungen","Ab 10 Punkten: Urkunde, Rahmen und Download-Paket"],["i-people","Kleine Gruppe","Wir nehmen pro Runde nur ausgewählte Creator auf"]];
  const d=S.baDraft||{};
  const form = !applyOpen() ? `<div class="panel bastat"><span class="baic">⏳</span><div><b>Die Bewerbung ist gerade geschlossen</b><p class="muted">Für diese Runde ist die Bewerbungsfrist vorbei. Sobald die nächste Runde geplant ist, kannst du dich hier wieder bewerben.</p></div></div>`
    : `<div class="panel stack">${u?`<p class="baby">${ic("i-clock")} <span>Bewerben bis <b>${esc(fmtLong(u))}</b>, 24 Uhr</span></p>`:""}
    ${BA_Q.map(([id,q,ph])=>`<label class="f" for="${id}">${q}<textarea id="${id}" rows="4" maxlength="1400" placeholder="${esc(ph)}">${esc(d[id]||"")}</textarea></label>`).join("")}
    <button class="btn gold" id="ba-send" ${readOnly()||S.me.preview?"disabled":""}>Jetzt bewerben</button></div>`;
  const st = a?.status==="offen" ? `<div class="panel bastat"><span class="baic">💜</span><div><b>Deine Bewerbung ist da</b><p class="muted">Abgeschickt ${esc(agoTxt(a.created_at))}. Wir schauen uns jede Bewerbung persönlich an und melden uns bei dir. Sobald du angenommen bist, ist das Bootcamp hier freigeschaltet.</p></div></div>`
    : a?.status==="nein" ? `<div class="panel bastat"><span class="baic">🌱</span><div><b>Diesmal hat es nicht geklappt</b><p class="muted">Bleib dran! Du kannst dich für die nächste Runde wieder bewerben.</p></div></div>` : form;
  return `<div class="stack"><span class="eyebrow">LIVEdream Bootcamp</span><h1>Bootcamp: <em>intensiv betreut</em></h1>
    ${rt?`<p class="bart">${ic("i-cal")} <span>Nächste Runde: <b>${esc(rt)}</b></span></p>`:""}
    <p class="muted">Das Bootcamp ist unser Programm für Creator, die richtig durchstarten wollen. Wir schauen uns jede Bewerbung persönlich an und entscheiden, wer dabei ist. Erzähl uns deshalb ehrlich, wo du stehst und warum du mitmachen willst.</p></div>
    <div class="baperks">${perks.map(([i,t,d])=>`<div><span class="tic">${ic(i)}</span><b>${t}</b><small>${d}</small></div>`).join("")}</div>
    <div class="panel">${bcExpect()}</div>${st}`;
}
async function bootApply(){
  const d={}; BA_Q.forEach(([id])=>{ d[id]=($("#"+id)?.value||"").trim(); }); S.baDraft=d;
  if (d["ba-stand"].length<10) return toast("Schreib bitte ein paar Sätze dazu, wo du gerade stehst.");
  if (d["ba-grund"].length<10) return toast("Schreib bitte ein paar Sätze dazu, warum du mitmachen willst.");
  const msg=BA_Q.map(([id,q])=>`${q}\n${d[id]}`).join("\n\n");
  const r=await sb.rpc("apply_bootcamp",{ msg }); if (r.error) return fail(r.error);
  const why={ schon:"Du bist schon im Bootcamp.", fertig:"Du hast das Bootcamp schon bestanden. 🎓", zu:"Die Bewerbungsfrist ist leider vorbei.", text:"Bitte schreib etwas mehr (zusammen mindestens 20 Zeichen).", nein:"Bewerben geht nur als Creator." }[r.data];
  if (why) return toast(why);
  S.baDraft=null; await refresh(); render(true); confetti(); toast("Bewerbung abgeschickt! 💜");
}
function bappsView(){
  const who=a=>{ const m=member(a.creator_email), mg=m&&member(m.manager_email); return `<b>${esc(m?.name||a.creator_email)}</b><small class="muted">${m?.handle?"@"+esc(String(m.handle).replace(/^@/,"")):""}${mg?` · ${esc(mg.name)}`:""} · ${esc(agoTxt(a.created_at))}${a.round?` · Runde ${esc(ymLabel(a.round))}`:""}${m&&m.bc_round&&m.bc_round!==a.round&&!passed(m.email)?` · war schon in ${esc(ymLabel(m.bc_round))} dabei`:""}</small>`; };
  const open=S.bapps.filter(a=>a.status==="offen"), done=S.bapps.filter(a=>a.status!=="offen");
  return `<div class="stack"><span class="eyebrow">Agenturleitung</span><h1>Bootcamp-<em>Bewerbungen</em></h1>
    <p class="muted">Creator ohne Bootcamp-Zugang bewerben sich hier${roundText()?` für die Runde <b>${esc(roundText())}</b>`:""}${applyUntil()?`, Bewerbungsschluss ${esc(fmtLong(applyUntil()))}`:""}. Annehmen schaltet das Bootcamp für sie sofort frei. Wer eine frühere Runde nicht bestanden hat, startet dabei bei null (Erfahrungspunkte bleiben).</p></div>
  <div class="sec"><span>Offen</span><small>${open.length}</small></div>
  <div class="list">${open.map(a=>`<div class="row bapp"><div class="rwwho">${who(a)}</div><p class="banote">„${esc(a.note)}“</p>
    <div class="actions"><button class="btn small" data-bdec="${esc(a.creator_email)}|1">✓ Annehmen</button><button class="btn ghost small" data-bdec="${esc(a.creator_email)}|0">Ablehnen</button></div></div>`).join("")||`<div class="panel"><p class="muted" style="margin:0">Gerade keine offenen Bewerbungen.</p></div>`}</div>
  ${done.length?`<div class="sec"><span>Entschieden</span><small>${done.length}</small></div><div class="list">${done.map(a=>`<div class="row bapp"><div class="head"><span class="rwwho">${who(a)}</span><span class="tag ${a.status==="ja"?"gold":""}">${a.status==="ja"?"Angenommen":"Abgelehnt"}</span></div></div>`).join("")}</div>`:""}`;
}
async function bootDecide(e, ok){
  const r=await sb.rpc("decide_bootcamp",{ c:e, ok }); if (r.error) return fail(r.error);
  await refresh(); render(true); toast(ok?"Angenommen. Das Bootcamp ist jetzt freigeschaltet.":"Abgelehnt.");
}

function regView(){
  const all=S.members.filter(m=>m.role==="creator"), rows=regRows(), wk=Date.now()-7*864e5;
  const fresh=all.filter(m=>new Date(m.created_at)>=wk).length;
  const d=x=>x?new Date(x).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit",year:"2-digit"}):"–";
  return `<div class="stack"><span class="eyebrow">Nur für die Leitung</span><h1>Registrie<em>rungen</em></h1>
    <p class="muted">Alle Creator mit Konto in der App: Name, TikTok-Name und E-Mail-Adresse, die neuesten oben.</p></div>
    <div class="stats"><div><b>${all.length}</b><small>Registriert</small></div><div><b>${fresh}</b><small>Neu in 7 Tagen</small></div><div><b>${all.filter(m=>!m.manager_email).length}</b><small>Ohne Manager</small></div></div>
    <div class="actions"><input id="reg-q" type="text" placeholder="Suchen: Name, TikTok oder E-Mail" value="${esc(S.regQ||"")}" style="flex:1;min-width:0"><button class="btn small ghost" id="reg-csv">${ic("i-list")} Als Excel-Liste</button></div>
    <div class="list">${rows.map(m=>`<button class="row" data-edit-reg="${esc(m.email)}"><div class="head"><b>${esc(m.name||"–")}</b><span class="muted">${d(m.created_at)}</span></div>
      <div class="mini"><span class="chip">@${esc(String(m.handle||"").replace(/^@/,""))}</span><span class="chip">${esc(m.email)}</span><span class="chip ${m.manager_email?"":"warn"}">${esc(member(m.manager_email)?.name||"ohne Manager")}</span></div></button>`).join("")||`<div class="panel"><p class="muted" style="margin:0">Keine Treffer.</p></div>`}</div>`;
}
function regCsv(){
  const c=v=>`"${String(v??"").replace(/"/g,'""')}"`;
  const lines=[["Registriert am","Name","TikTok-Name","E-Mail","Manager","Bootcamp"].map(c).join(";"),
    ...regRows().map(m=>[m.created_at?new Date(m.created_at).toLocaleString("de-DE"):"",m.name,"@"+String(m.handle||"").replace(/^@/,""),m.email,member(m.manager_email)?.name||"",m.bootcamp?"ja":"nein"].map(c).join(";"))];
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob(["\ufeff"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}));
  a.download=`registrierungen-${isoDay(new Date())}.csv`; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500);
}
function mteamView(){
  if (S.noUpd19) return soonUpd16("Manager-","Rangliste");
  const staff=S.members.filter(m=>m.role==="manager" || m.also_manager || (m.role==="lead" && (peopleOf(m.email).length || pendingOf(m.email).length)));
  const rows=staff.map(m=>{ const xp=mxpOf(m.email), team=teamKeys(m.email), s=talkedSet(m.email); return { m, xp, L:mLevel(xp), team:team.length, done:team.filter(k=>s.has(k)).length, stale:staleList(m.email).length, task:!!weekTask(m.email) }; }).sort((a,b)=>b.xp-a.xp);
  const mon=MONTHS[new Date().getMonth()];
  return `<div class="stack"><span class="eyebrow">Nur für die Leitung</span><h1>Manager-<em>Rangliste</em></h1>
    <p class="muted">Punkte, Stufe und Gespräche im ${mon}. Die Manager sehen nur ihre eigene Stufe.</p></div>
    <div class="list">${rows.map((r,i)=>`<button class="row" data-viewmgr="${esc(r.m.email)}"><div class="head"><b>${i+1}. ${esc(r.m.name)}</b><span class="tag gold">${esc(r.L.name)} · ${fmtN(r.xp)}</span></div>
      <div class="mini"><span class="chip ${r.team&&r.done===r.team?"ok":""}">${ic("i-check")} ${r.done}/${r.team} gesprochen</span>${r.stale?`<span class="chip warn">${r.stale} länger nicht betreut</span>`:""}<span class="chip">${r.task?"✓ Wochenaufgabe":"keine Wochenaufgabe"}</span></div></button>`).join("")}</div>
    ${rows.length?"":`<div class="panel"><p class="muted" style="margin:0">Noch keine Manager eingetragen.</p></div>`}`;
}

async function tkAdd(k){
  if (S.viewAs && S.real.role!=="lead") return toast("In der Vorschau wird nichts gespeichert.");
  const day=$("#tk-day").value, tips=$("#tk-tips").value.trim();
  if (!day) return toast("Bitte das Datum wählen.");
  if (tips.length<3) return toast("Schreib kurz 2–3 Stichpunkte zu deinen Tipps.");
  $("#tk-add").disabled=true;
  const r=await sb.from("talks").insert({ creator_key:k, day, tips, manager_email:S.real.email, status:k.startsWith("h:")?"liste":"offen" });
  if (r.error){ $("#tk-add").disabled=false; return fail(/Datum/.test(r.error.message)?"Das Datum geht nicht (höchstens 30 Tage zurück).":r.error); }
  await refresh(); render(true); toast(k.startsWith("h:")?"Gespräch eingetragen.":"Eingetragen. Der Creator bestätigt es in der App.");
}
async function tkDel(id){
  if (S.confirmDelete!=="tk"+id){ S.confirmDelete="tk"+id; return render(true); }
  S.confirmDelete=null; const r=await sb.from("talks").delete().eq("id",id); if (r.error) return fail(r.error);
  await refresh(); render(true); toast("Gelöscht.");
}
async function tkAnswer(id, ok){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const r=await sb.rpc("answer_talk",{ tid:id, ok }); if (r.error) return fail(r.error);
  await refresh(); render(true); if (ok){ toast("Danke! Schön, dass ihr gesprochen habt."); }
}
async function mtAdd(){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const body=$("#mt-body").value.trim(); if (body.length<3) return toast("Schreib kurz, was die Aufgabe ist.");
  $("#mt-add").disabled=true;
  const r=await sb.from("mtasks").insert({ body, manager_email:S.me.email, week:mondayKey() });
  if (r.error){ $("#mt-add").disabled=false; return fail(r.error); }
  await refresh(); render(true); toast("Aufgabe ist bei deinen Creatorn.");
}
async function mtDel(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  if (S.confirmDelete!=="mt"+id){ S.confirmDelete="mt"+id; return render(true); }
  S.confirmDelete=null; const r=await sb.from("mtasks").delete().eq("id",id); if (r.error) return fail(r.error);
  await refresh(); render(true); toast("Aufgabe gelöscht.");
}
async function mtDone(id){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const on=S.md.some(d=>d.task_id===id && d.creator_email===S.me.email);
  const r = on ? await sb.from("mtask_done").delete().eq("task_id",id).eq("creator_email",S.me.email)
               : await sb.from("mtask_done").insert({ task_id:id, creator_email:S.me.email });
  if (r.error) return fail(r.error);
  await refresh(); render(true); if (!on){ xpToast(MXP.cdone); confetti(); checkLevelUp(S.me.email); }
}
async function mrAdd(){
  if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert.");
  const h=$("#mr-handle").value.trim(); if (!h) return toast("Bitte den TikTok-Namen eintragen.");
  const r=await sb.rpc("report_referral",{ rh:h }); if (r.error) return fail(r.error);
  const msg={ ok:"Eingetragen. Die Leitung bestätigt es.", exists:"Diesen Namen hat schon jemand eingetragen.", invalid:"Das ist kein gültiger TikTok-Name.", self:"Das bist du selbst." }[r.data]||"Hat nicht geklappt.";
  if (r.data==="ok"){ await refresh(); render(true); } toast(msg);
}

document.addEventListener("dragover", e => { const z=e.target.closest?.("#bs-drop"); if (z){ e.preventDefault(); z.classList.add("over"); } });
document.addEventListener("dragleave", e => { e.target.closest?.("#bs-drop")?.classList.remove("over"); });
document.addEventListener("drop", e => { const z=e.target.closest?.("#bs-drop"); if (!z) return; e.preventDefault(); z.classList.remove("over"); const f=e.dataTransfer?.files?.[0]; if (f) backstageRead(f); });
document.addEventListener("click", async e => {
  { const g=e.target.closest("[data-goto]"); if (g){ const el=$(g.dataset.goto); if (el){ el.scrollIntoView({ behavior:"smooth", block:"center" }); el.classList.add("flash"); setTimeout(()=>el.classList.remove("flash"),1600); } return; } }
  if (e.target.closest("#cert-png")) { dl(S._cert.url, S._cert.base+".png"); return; }
  if (e.target.closest("#cert-pdf")) { certPdf(); return; }
  if (e.target.closest("#win")) { $("#win").classList.remove("show","keep"); return; }
  if (e.target.id==="sheet" || e.target.closest("#sheet-x")) { closeSheet(); return; }
  { const pf=e.target.closest("[data-prof],[data-profh]"), inner=e.target.closest("button,a");
    if (pf && S.me && (!inner || inner===pf || !pf.contains(inner))) return openProfile(pf.dataset.prof||"", pf.dataset.profh||""); }
  const t = e.target.closest("button,a"); if (!t) return;
  if (t.dataset.creator) S.aDay = t.dataset.aday2 ? { e:t.dataset.creator, d:t.dataset.aday2 } : null;
  if (t.dataset.aday){ S.aDay={ e:S.creator, d:t.dataset.aday }; return render(true); }
  if (t.dataset.dual) return dualSwitch(t.dataset.dual);
  if (t.dataset.dualnews){ closeSheet(); return; }
  if (t.dataset.ampf!==undefined){ S.ampF=t.dataset.ampf; return render(true); }
  if (t.dataset.feedw!==undefined){ S.feedW=t.dataset.feedw; S.feedAll=false; return render(true); }
  if (t.dataset.feedall){ S.feedAll=!S.feedAll; return render(true); }
  if (t.dataset.tdall){ S.tdAll=!S.tdAll; return render(true); }
  if (t.dataset.lpall){ S.lpAll=!S.lpAll; return render(true); }
  if (t.dataset.cheer) return openCheer(t.dataset.cheer);
  if (t.dataset.cheerx){ const k="ldb-cheerx-"+S.me.email, v=t.dataset.cheerx; storeSet(k,[...(storeGet(k)||[]),v].slice(-300)); const m=v.match(/^(.*)\|level:(\d+)$/); if (m) lvDrop(m[1]+"|"+m[2]); return render(true); }
  if (t.dataset.cpick!==undefined){ const x=$("#ch-txt"); if (x) x.value=(S._cheerTxts||[])[+t.dataset.cpick]||x.value; return; }
  if (t.id==="ch-send") return cheerSend();
  if (t.dataset.cheerok) return cheerOk(t.dataset.cheerok);
  if (t.id==="legal-back"){ history.replaceState(null,"",location.pathname+location.search); return showLegal(); }
  if (t.id==="send-link") return sendLink();
  if (t.id==="verify") return verifyCode();
  if (t.id==="pw-login") return pwLogin();
  if (t.id==="pw-open") return openPw();
  if (t.id==="pw-later"){ closeSheet(); return toast("Okay! Du findest „Passwort festlegen“ jederzeit oben beim Werkzeug-Symbol."); }
  if (t.dataset.lway){ S._lway=t.dataset.lway; return loginView($("#email")?.value||"", false, "", "login"); }
  if (t.id==="names-open") return openNames();
  if (t.id==="names-save") return saveNames();
  if (t.id==="pw-save") return pwSave();
  if (t.id==="restart") return loginView();
  if (t.id==="register") return register();
  if (t.id==="to-register"){ S._loginMode="register"; return loginView($("#email")?.value||""); }
  if (t.id==="to-login"){ S._loginMode="login"; return loginView($("#email")?.value||""); }
  if (t.id==="logout"){ S._bye=true; pwAskTried=false; storeSet("ldb-kicked",null); await window.ldaPush?.logout?.(); await sb.auth.signOut({ scope:"local" }); Object.assign(S,{me:null,real:null,viewAs:"",tab:null,creator:null,openArea:null,ringShown:false,localProg:{}}); return loginView(); }
  if (t.dataset.tab){ closeSheet(); S.qz=null; if (t.dataset.gto) S.gTo=t.dataset.gto; S.tab=t.dataset.tab; if (t.dataset.learn) S.learn=t.dataset.learn; S.creator=null; S.pend=null; S.editMember=null; return render(); }
  if (t.dataset.area){
    const st=t.dataset.state;
    if (st==="lock") return toast("Gib zuerst das Thema davor ab.");
    if (st==="time") return toast("Diese Woche öffnet am Montag um 0 Uhr.");
    if (S.me.role==="creator"){ S.tab="lernen"; S.learn="bootcamp"; }
    S.openArea=+t.dataset.area; return render();
  }
  if (t.id==="cert") return certificate();
  if (t.id==="intro-go") return introFinish();
  if (t.id==="intro-again"){ S.showIntro=true; return render(); }
  if (t.id==="qsend") return sendQuestion();
  if (t.id==="kk-fab" || t.id==="kk-open") return openKK();
  if (t.dataset.qz){ const r=S.me.role==="creator" && qzRes(S.me.email,t.dataset.qz); if (r){ const q=QZ().find(x=>x.id===t.dataset.qz); return sheet(quizResult(q, r.result, false, r.scores?._second)); } return quizStart(t.dataset.qz); }
  if (t.dataset.qzAgain){ if (t.dataset.qzAgain==="streamer" && qzRes(S.me.email,"streamer") && !(S.me.quiz_retakes>0)) return toast("Das Streamer-Typ-Quiz machst du nur einmal.");
    closeSheet(); return quizStart(t.dataset.qzAgain); }
  if (t.dataset.lvsheet) return openLvSheet(t.dataset.lvsheet);
  if (t.dataset.gset) return guideSet(t.dataset.who, t.dataset.gset, t.dataset.gst);
  if (t.id==="inv-open" || t.id==="inv-open2") return openInvite();
  if (t.id==="an-new" || t.id==="an-new2") return openAniForm();
  if (t.id==="an-send") return aniSend();
  if (t.id==="an-wa-save") return aniWaSave();
  if (t.dataset.remhide){ const k=t.dataset.remkey, l=storeGet(k)||[]; l.push(t.dataset.remhide); storeSet(k,l); return render(true); }
  if (t.id==="inv-share") return shareInvite();
  if (t.id==="inv-copy") return copyInvite();
  if (t.id==="ref-send") return reportRef();
  if (t.dataset.refok) return refDecide(t.dataset.refok,"ok");
  if (t.dataset.refno) return refDecide(t.dataset.refno,"nein");
  if (t.id==="rf-add") return refAdd();
  if (t.id==="tt-add") return addTikTok();
  if (t.id==="share-app") return openShare();
  if (t.dataset.livewhy) return openLiveWhy();
  if (t.id==="faq-save") return faqSave();
  if (t.id==="faq-cancel"){ S.faqDraft=null; return render(true); }
  if (t.id==="faq-test"){ S.bot=null; return openBot(); }
  if (t.dataset.faqedit){ const x=faqData().items.find(y=>y.id===t.dataset.faqedit); if (x) faqDraftSet({ ...x }); return; }
  if (t.dataset.faqcopy){ const f=(window.LDA_FAQ||[]).find(y=>y.q===t.dataset.faqcopy); if (f) faqDraftSet({ q:f.q, a:f.a, k:f.k.join(", "), who:f.who==="creator"?"creator":"alle" }); return; }
  if (t.dataset.faqdel){ const k="faq"+t.dataset.faqdel; if (S.confirmDelete!==k){ S.confirmDelete=k; return render(true); } S.confirmDelete=null; const D=faqData(); D.items=D.items.filter(y=>y.id!==t.dataset.faqdel); return faqStore(D,"Gelöscht."); }
  if (t.dataset.faqoff){ const D=faqData(), q=t.dataset.faqoff; D.off=D.off.includes(q)?D.off.filter(y=>y!==q):D.off.concat(q); return faqStore(D, D.off.includes(q)?"Ausgeschaltet.":"Wieder an."); }
  if (t.dataset.qtofaq){ const q=S.questions.find(y=>String(y.id)===t.dataset.qtofaq); S.tab="faq"; S.faqDraft={ q:String(q?.body||"").replace(/^Schulungswunsch:\s*/,""), a:$(`#qa-${q?.id}`)?.value.trim()||q?.answer||"", who:"alle" }; return render(); }
  if (t.dataset.qcat) return catQ(t.dataset.qcat);
  if (t.dataset.qf){ S.qFilter=t.dataset.qf; return render(true); }
  if (t.id==="bot-open") return openBot();
  if (t.dataset.looknews){ const k=t.dataset.looknews; document.documentElement.dataset.look=k; try { localStorage.setItem("lda-look", k); } catch {} closeSheet(); toast(k==="mn"?"Du nutzt jetzt „Dunkel“.":"Du nutzt jetzt „Klassisch“."); return; }
  if (t.dataset.rpnews){ closeSheet(); if (t.dataset.rpnews==="go") setTimeout(()=>openRP("rep"),250); else { const b=$("#rp-open"); if (b){ b.classList.add("rppulse"); setTimeout(()=>b.classList.remove("rppulse"),4200); } } return; }
  if (t.id==="rp-open" || t.dataset.rpopen){ S.rpTab=null; return openRP(); }
  if (t.dataset.rptab){ if (S.rpDraft) S.rpDraft.body=$("#rp-body")?.value??S.rpDraft.body; return openRP(t.dataset.rptab); }
  if (t.id==="rp-list"){ closeSheet(); S.tab="meldungen"; S.creator=null; S.pend=null; S.openArea=null; return render(); }
  if (t.closest(".setlist")){
    if (t.id==="tour-open" || t.dataset.tourprev!=null || t.dataset.install!=null) closeSheet();
    if (t.dataset.advsnow!=null || t.dataset.advsnowtest!=null) setTimeout(()=>{ if ($("#sheet.show .setlist")) openRP("set"); },30);
  }
  if (t.dataset.rpk){ if (S.rpDraft){ S.rpDraft.body=$("#rp-body")?.value||""; S.rpDraft.kind=t.dataset.rpk; } return openRP(); }
  if (t.dataset.rpunpend!=null && S.rpDraft){ const i=+t.dataset.rpunpend, x=S.rpDraft.files[i]; if (x) URL.revokeObjectURL(x.url); S.rpDraft.files.splice(i,1); S.rpDraft.body=$("#rp-body")?.value||""; return openRP(); }
  if (t.id==="rp-send") return sendRP();
  if (t.dataset.rpst) return rpSetStatus(t.dataset.rpst, t.dataset.v);
  if (t.dataset.rpans) return rpAnswer(t.dataset.rpans);
  if (t.dataset.rpdel) return rpDelete(t.dataset.rpdel);
  if (t.dataset.rpf){ S.rpF=t.dataset.rpf; return render(true); }
  if (t.dataset.rpkf){ S.rpK=t.dataset.rpkf; return render(true); }
  if (t.id==="bot-send") return botAsk($("#botq")?.value);
  if (t.dataset.botq) return botAsk(t.dataset.botq);
  if (t.id==="bot-all"){ S.bot.push({ html:`<p>Das sind alle Fragen, die ich kenne:</p><div class="bchips">${botList().map(f=>`<button class="chip" data-botq="${esc(f.q)}">${esc(f.q)}</button>`).join("")}</div>` }); return openBot(); }
  if (t.id==="sh-copy") return copyTxt($("#sh-text").value, "Text kopiert ✓");
  if (t.id==="sh-link") return copyTxt(APP_URL(), "Link kopiert ✓");
  if (t.id==="sh-wa"){ const u="https://wa.me/?text="+encodeURIComponent($("#sh-text").value); window.open(u,"_blank","noopener") || (location.href=u); return; }
  if (t.id==="sh-native"){ navigator.share({ title:"LIVEdream Academy", text:$("#sh-text").value }).catch(()=>{}); return; }
  if (t.dataset.partner) return openPartner(t.dataset.partner);
  if (t.id==="pt-save") return savePartner(t.dataset.pk);
  if (t.dataset.ttdel) return ttDelete(t.dataset.ttdel);
  if (t.id==="tk-add") return tkAdd(t.dataset.key);
  if (t.dataset.tkdel) return tkDel(t.dataset.tkdel);
  if (t.dataset.tkok) return tkAnswer(t.dataset.tkok, true);
  if (t.dataset.tkno) return tkAnswer(t.dataset.tkno, false);
  if (t.id==="mt-add") return mtAdd();
  if (t.dataset.mtdel) return mtDel(t.dataset.mtdel);
  if (t.dataset.mtdone) return mtDone(t.dataset.mtdone);
  if (t.id==="mr-add") return mrAdd();
  if (t.id==="reg-csv") return regCsv();
  if (t.id==="ak-wish-send") return sendWish();
  if (t.id==="daily-get") return dailyGet();
  if (t.id==="ba-send") return bootApply();
  if (t.dataset.bdec){ const [em,ok]=t.dataset.bdec.split("|"); return bootDecide(em, ok==="1"); }
  if (t.dataset.editReg){ S.editMember=t.dataset.editReg; S.tab="personen"; render(); return document.getElementById("pm-email")?.scrollIntoView({block:"center"}); }
  if (t.id==="wa-open") return openWa();
  if (t.id==="wa-save") return waSave();
  if (t.dataset.rwm){ S.rwm=t.dataset.rwm; return render(true); }
  if (t.dataset.rwsent) return rwToggleSent(t);
  if (t.dataset.rwall){ const [,d,ok]=t.dataset.rwall.split("|"); return sheet(rwTable(Number(d),ok==="1")); }
  if (t.dataset.viewmgr){ const sel=$("#viewas"); if (sel){ sel.value=t.dataset.viewmgr; sel.dispatchEvent(new Event("change",{ bubbles:true })); } return; }
  if (t.id==="mp-new"){ S.mpForm=true; return render(true); }
  if (t.id==="mp-cancel"){ S.mpForm=false; return render(true); }
  if (t.id==="mp-add") return mpAdd();
  if (t.dataset.mpday){ t.classList.toggle("on"); return; }
  if (t.dataset.mlike) return mpLike(t.dataset.mlike);
  if (t.dataset.mdel) return mpDel(t.dataset.mdel);
  if (t.id==="w-new"){ S.wForm=true; return render(true); }
  if (t.id==="w-cancel"){ S.wForm=false; return render(true); }
  if (t.id==="w-add") return wAdd();
  if (t.dataset.wreact) return wReact(t.dataset.wreact, t.dataset.emo);
  if (t.dataset.wdel) return wDel(t.dataset.wdel);
  if (t.dataset.follow) return doFollow(t.dataset.follow);
  if (t.dataset.mem) return memFlip(+t.dataset.mem);
  if (t.id==="mem-new") return memRound();
  if (t.dataset.gpick){ S.gPick=t.dataset.gpick; const to=$("#g-to")?.value, m=$("#g-msg")?.value; S.gTo=to; render(true); if (m && $("#g-msg")) $("#g-msg").value=m; return; }
  if (t.id==="g-send") return giftSend();
  if (t.dataset.gopen) return giftOpen(t.dataset.gopen);
  if (t.dataset.ext){ window.open(t.dataset.ext, "_blank", "noopener"); return; }
  if (t.dataset.wkind){ S.wKind=t.dataset.wkind; const v=$("#w-text")?.value; render(true); if (v && $("#w-text")) $("#w-text").value=v; return; }
  if (t.dataset.wcsend) return wcSend(t.dataset.wcsend);
  if (t.dataset.wcdel) return wcDel(t.dataset.wcdel);
  if (t.dataset.wcrep) return wcRep(t.dataset.wcrep);
  if (t.dataset.wcok) return wcOk(t.dataset.wcok);
  if (t.dataset.wcmute) return wcMute(t.dataset.wcmute);
  if (t.dataset.lvshare) return lvShare(t.dataset.lvshare);
  if (t.dataset.recapshare) return recapShare(t.dataset.recapshare);
  if (t.dataset.recapx){ storeSet(t.dataset.recapx,1); return render(true); }
  if (t.dataset.jubx){ const k="ldb-jub-"+S.real.email; storeSet(k,[...(storeGet(k)||[]),t.dataset.jubx]); return render(true); }
  if (t.dataset.lvdrop){ lvDrop(t.dataset.lvdrop); return render(true); }
  if (t.id==="av-add") return addRule();
  if (t.id==="sl-book") return bookSlot();
  if (t.id==="rq-open") return openReq();
  if (t.id==="rq-send") return sendReq();
  if (t.dataset.rqcancel) return cancelReq(t.dataset.rqcancel);
  if (t.dataset.rqok) return decideReq(t.dataset.rqok, true);
  if (t.dataset.rqno) return decideReq(t.dataset.rqno, false);
  if (t.dataset.rqlater){ closeSheet(); return; }
  if (t.id==="off-range") return offRange(false);
  if (t.id==="off-range-free") return offRange(true);
  if (t.dataset.tnav){ const m=tMonth(); S.tMonth=new Date(m.getFullYear(), m.getMonth()+ +t.dataset.tnav, 1); return render(true); }
  if (t.dataset.tday){ if (t.dataset.tab2){ S.tab=t.dataset.tab2; S.creator=null; } S.tDay = t.dataset.tday; const d=new Date(t.dataset.tday+"T00:00"); S.tMonth=new Date(d.getFullYear(), d.getMonth(), 1); render(true); return $(".tdayv")?.scrollIntoView({ behavior:"smooth", block:"nearest" }); }
  if (t.dataset.tbook) return openBook(t.dataset.tbook);
  if (t.dataset.bkcancel) return cancelMine(t.dataset.bkcancel);
  if (t.dataset.avdel) return delRule(t.dataset.avdel);
  if (t.dataset.avedit){ S.avEdit=t.dataset.avedit; S.avRep=null; S.confirmDelete=null; render(true); return setTimeout(()=>$("#av-form")?.scrollIntoView({behavior:"smooth",block:"center"}),60); }
  if (t.id==="av-cancel"){ S.avEdit=null; S.avRep=null; return render(true); }
  if (t.dataset.avoff) return toggleOff(t.dataset.avoff);
  if (t.dataset.bkfree) return freeBooking(t.dataset.bkfree);
  if (t.dataset.tt){ akSeen(t.dataset.tt); return; }  if (t.dataset.bd){ try { sheet(badgeInfo(JSON.parse(t.dataset.bd)), true); } catch(_){} return; }
  if (t.dataset.qzshow){ const q=QZ().find(x=>x.id===t.dataset.qzshow), r=qzRes(t.dataset.who||S.me.email, q?.id); if (q&&r) return sheet(quizResult(q, r.result, false, r.scores?._second)); return; }
  if (t.dataset.learn){ S.learn=t.dataset.learn; S.qz=null; return render(); }
  if (t.id==="rw-open" && !S.viewAs) storeSet(myKey("ldb-rwseen"),1);
  if (t.id==="rw-open") return sheet(`<div class="stack">${rewardsBlock(S.me.email)}</div>`);
  if (t.dataset.qza) return quizAnswer(+t.dataset.qza);
  if (t.id==="qz-quit"){ const wasStreamer=S.qz?.id==="streamer"; S.qz=null;
    if (wasStreamer && S.me.role==="creator"){ autoDrawDone=false; autoDraw(); }   /* Quiz abgebrochen: Rookie-Pop-up kommt wieder */
    return render(); }
  if (t.dataset.streak) return openStreak(t.dataset.streak);
  if (t.dataset.sl) return startGo(t.dataset.sl);
  if (t.id==="hook-open") return openHook();
  if (t.id==="hook-copy"){ navigator.clipboard?.writeText(t.dataset.txt).then(()=>toast("Kopiert. Viel Erfolg mit deinem Video!"),()=>toast("Kopieren ging nicht, bitte markieren.")); return; }
  if (t.id==="imp-open") return openImpuls();
  if (t.dataset.iq) return answerImpuls(+t.dataset.iq, +t.dataset.ia);
  if (t.id==="gl-save") return goalProgress();
  if (t.dataset.goalnew){ S.goalOpen=true; return render(true); }
  if (t.id==="g-cancel"){ S.goalOpen=false; return render(true); }
  if (t.dataset.goalsave) return goalSave(t.dataset.goalsave);
  if (t.dataset.goaldone) return goalSet(t.dataset.goaldone,{ done:true });
  if (t.dataset.goalundo) return goalSet(t.dataset.goalundo,{ done:false });
  if (t.dataset.goaldel) return goalDelete(t.dataset.goaldel);
  if (t.id==="bs-save") return backstageSave();
  if (t.id==="bs-cancel"){ S.bsPrev=null; S.bsErr=""; return render(true); }
  if (t.dataset.kk){ S.kkDraft=$("#qbox")?.value||""; S.kkKind=t.dataset.kk; return openKK(); }
  if (t.dataset.cal){ return openCal(t.dataset.cal); }
  if (t.dataset.calnav){ const m=calMonth(); S.calMonth=new Date(m.getFullYear(), m.getMonth()+ +t.dataset.calnav, 1); return render(true); }
  if (t.dataset.caledit){ closeSheet(); S.calEdit=t.dataset.caledit; S.calKeep=null; S.calDraft=null; render(true); $(".calform")?.scrollIntoView({behavior:"smooth",block:"start"}); return; }
  if (t.dataset.calok){ t.disabled=true; return calApprove(t.dataset.calok); }
  if (t.id==="cal-new"){ S.calOpen=true; S.calEdit=null; S.calDraft=null; return render(true); }
  if (t.id==="cf-cancel"){ S.calOpen=false; S.calEdit=null; S.calKeep=null; S.calDraft=null; S.confirmDelete=null; return render(true); }
  if (t.id==="cf-parse"){ const p=parseLark($("#cf-paste").value); if (!p.body) return toast("Bitte zuerst die Nachricht einfügen.");
    const keep=calRead(); S.calDraft={ ...keep, ...Object.fromEntries(Object.entries(p).filter(([,v])=>v)) }; if (!p.ends && p.starts) S.calDraft.ends=p.starts; render(true);
    toast(p.starts?"Erkannt. Bitte kurz prüfen und speichern.":"Titel übernommen. Daten bitte selbst eintragen."); return; }
  if (t.id==="cf-save") return calSave();
  if (t.id==="cf-saveok") return calSave(true);
  if (t.id==="cf-del") return calDelete();
  if (t.id==="t-new"){ S.taskOpen=true; S.taskEdit=null; return render(true); }
  if (t.id==="t-cancel"){ S.taskOpen=false; S.taskEdit=null; return render(true); }
  if (t.id==="t-save") return taskSave();
  if (t.dataset.tedit){ S.taskEdit=t.dataset.tedit; render(true); return; }
  if (t.dataset.tdone) return taskToggle(t.dataset.tdone);
  if (t.dataset.tdel) return taskDelete(t.dataset.tdel);
  if (t.id==="rb-pdf") return berichtPdf();
  if (t.dataset.uday){ S.useDay=t.dataset.uday>todayKey()?todayKey():t.dataset.uday; return render(true); }
  if (t.dataset.ufilter){ S.useFilter=t.dataset.ufilter; return render(true); }
  if (t.dataset.tfilter){ S.taskFilter=t.dataset.tfilter; return render(true); }
  if (t.dataset.star){ keepSurveyDraft(); S.survDraft.rating=+t.dataset.star; return render(true); }
  if (t.id==="sv-send") return sendSurvey();
  if (t.dataset.qpub) return answerQ(t.dataset.qpub, true);
  if (t.dataset.qsave) return answerQ(t.dataset.qsave, null);
  if (t.dataset.qseen) return seenQ(t.dataset.qseen);
  if (t.dataset.qdel) return delQ(t.dataset.qdel);
  if (t.id==="home"){ S.openArea=null; return render(); }
  if (t.dataset.quiz) return answerQuiz(+t.dataset.quiz, +t.dataset.j);
  if (t.dataset.seen) return markStep(+t.dataset.seen,"video_at");
  if (t.dataset.yt){ const x=S.extras.find(y=>y.id===t.dataset.ytx);
    sheet(`<h2>${esc(x?.title||"Video")}</h2><div class="yt169"><iframe src="https://www.youtube-nocookie.com/embed/${esc(t.dataset.yt)}?rel=0&modestbranding=1&playsinline=1" title="${esc(x?.title||"Video")}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>${x?.note?`<p class="muted">${esc(x.note)}</p>`:""}${x?.path && x.path!=="youtube"?`<button type="button" class="btn ghost" data-view="${esc(x.path)}" data-vt="${esc(x?.title||"Präsentation")}">Präsentation ansehen</button>`:""}`);
    hydrate().catch(console.error); akSeen(t.dataset.ytx); return; }
  /* Materialien nur ansehen (ansicht.js, Zofy 9.12.): öffnen im Betrachter in der App, kein Download */
  /* mehrere Fotos (Kampagne, Akademie): Betrachter mit Blättern */
  if (t.dataset.viewset){ e.preventDefault(); window.openView?.(t.dataset.viewset.split("\n").filter(Boolean), t.dataset.vt||"", +t.dataset.vi||0);
    if (t.dataset.extra) akSeen(t.dataset.extra); return; }
  if (t.dataset.cfimgx){ const ed=S.calEdit && S.cal.find(c=>c.id===S.calEdit); if (!ed) return;
    const cur=S.calKeep?.id===ed.id?S.calKeep.list:calImgs(ed); S.calKeep={ id:ed.id, list:cur.filter(p=>p!==t.dataset.cfimgx) };
    t.closest("span")?.remove(); const first=$("#cf-keep span"); if (first && !first.querySelector("em")) first.insertAdjacentHTML("beforeend","<em>Vorschau</em>");
    return toast("Foto wird beim Speichern entfernt."); }
  /* Unterlagen nur auf Anfrage (Zofy 15.12.) */
  if (t.dataset.xreq) return reqSheet(t.dataset.xreq);
  if (t.dataset.xreqgo) return reqSend(t.dataset.xreqgo);
  if (t.dataset.xreqx){ closeSheet(true); return; }
  if (t.dataset.xsim){ const r=(S.prevReqs||[]).find(y=>String(y.extra_id)===String(t.dataset.xsim)); if (r){ r.status="frei"; r.decided_at=new Date().toISOString(); }
    closeSheet(true); render(true); return toast("Vorschau: so sieht es nach deiner Freigabe aus."); }
  if (t.dataset.xdec) return reqDecide(t.dataset.xid, t.dataset.xem, t.dataset.xdec);
  if (t.dataset.xask) return reqAskAnswer(t.dataset.xid, t.dataset.xask);
  if (t.dataset.xfree){ closeSheet(true); const x=S.extras.find(y=>String(y.id)===String(t.dataset.xfree)); if (x) window.openView?.(x.path, x.title, 0, { mark: reqMark() }); return; }
  if (t.dataset.view){ e.preventDefault(); window.openView?.(t.dataset.view, t.dataset.vt||"", 0, t.dataset.vmark ? { mark: reqMark() } : undefined);
    if (t.dataset.extra) akSeen(t.dataset.extra);
    if (t.dataset.n) setTimeout(()=>markStep(+t.dataset.n,"handout_at"),300);
    return; }
  if (t.dataset.unpend){ const n=+t.dataset.unpend; (S.pending[n]||[]).splice(+t.dataset.i,1); $("#pend").innerHTML=pendList(n); return; }
  if (t.id==="submit") return submitArea(+t.dataset.n);
  if (t.dataset.creator){ if (t.dataset.pfclose) closeSheet(); S.creator=t.dataset.creator; return render(); }
  if (t.id==="back"){ S.creator=null; S.pend=null; return render(); }
  if (t.dataset.pend){ S.pend=t.dataset.pend; S.creator=null; return render(); }
  if (t.dataset.rate){
    const id=t.dataset.rate, fb=$(`#fb-${id}`)?.value||"";
    const { error } = await sb.rpc("rate_submission", { sub_id:id, pts:+t.dataset.p, fb });
    if (error) return fail(error);
    await refresh(); render(true); return toast("Punkte gespeichert.");
  }
  if (t.id==="csv") return exportCsv();
  if (t.dataset.edit){ S.editMember=t.dataset.edit; S.confirmDelete=null; return render(); }
  if (t.id==="pm-save") return saveMember();
  if (t.id==="bl-add") return blockAdd();
  if (t.dataset.unblock) return blockRemove(t.dataset.unblock);
  if (t.id==="mt-save") return myTeamSave();
  if (t.dataset.aproof) return openProof(t.dataset.aproof);
  if (t.id==="ap-send") return sendProof(t.dataset.id);
  if (t.dataset.apx!==undefined){ S.apend.splice(+t.dataset.apx,1); $("#ap-pend").innerHTML=apPend(aProof($("#ap-send")?.dataset.id,S.me.email)); return apCheck(); }
  if (t.dataset.anp){ const N=anState(); N.body=$("#an-body")?.value??N.body; N.period=t.dataset.anp; return render(true); }
  if (t.dataset.anw){ const N=anState(); N.body=$("#an-body")?.value??N.body; N.when=t.dataset.anw; return render(true); }
  if (t.dataset.ant){ const N=anState(); N.body=$("#an-body")?.value??N.body; N.target=t.dataset.ant; return render(true); }
  if (t.dataset.ango){ const N=anState(), g=agoto(t.dataset.ango), cur=($("#an-body")?.value||"").trim();
    if (N.goto===g[0]){ N.goto=""; N.body=cur===g[3]?"":cur; } else { const old=agoto(N.goto); N.goto=g[0]; N.body=!cur||cur===old?.[3]?g[3]:cur; } return render(true); }
  if (t.dataset.ansel){ const N=anState(); N.body=$("#an-body")?.value??N.body; if (!N.sel.includes(t.dataset.ansel)) N.sel.push(t.dataset.ansel); N.q=""; render(true); $("#an-q")?.focus(); return; }
  if (t.dataset.angrp){ const N=anState(); N.body=$("#an-body")?.value??N.body; peopleOf(t.dataset.angrp).forEach(c=>{ if (!N.sel.includes(c.email)) N.sel.push(c.email); }); return render(true); }
  if (t.dataset.anrm){ const N=anState(); N.body=$("#an-body")?.value??N.body; N.sel=t.dataset.anrm==="*"?[]:N.sel.filter(x=>x!==t.dataset.anrm); return render(true); }
  if (t.dataset.anvl){ const N=anState(); N.body=$("#an-body")?.value??N.body; return vlSheet(N.period); }
  if (t.dataset.anvp){ const N=anState(), v=(window.LDA_VORLAGEN||[])[+t.dataset.anvp]; if (!v) return; N.body=vlText(v); N.goto=v.go||""; closeSheet(); return render(true); }
  if (t.dataset.vpop) return vpopAct(t.dataset.vpop);
  if (t.id==="an-add") return anAdd();
  if (t.dataset.aok) return aReview(t.dataset.aok, true);
  if (t.dataset.ano) return aReview(t.dataset.ano, false);
  if (t.dataset.adel) return aDelete(t.dataset.adel);
  if (t.id==="tm-edit"){ S.teamEdit=!S.teamEdit; S.confirmDelete=null; return render(true); }
  if (t.dataset.tmsave) return teamSave(t.dataset.tmsave);
  if (t.dataset.tmdel) return teamDelete(t.dataset.tmdel);
  if (t.dataset.tmmove) return teamMove(t.dataset.tmmove, +t.dataset.dir);
  if (t.id==="pm-cancel"){ S.editMember=null; S.confirmDelete=null; return render(); }
  if (t.id==="pm-del"){
    if (S.confirmDelete!==S.editMember){ S.confirmDelete=S.editMember; return render(true); }
    const { error } = await sb.from("members").delete().eq("email", S.editMember); if (error) return fail(error);
    S.editMember=null; S.confirmDelete=null; await refresh(); render(); return toast("Gelöscht.");
  }
  if (t.id==="st-save") return saveStart();
  if (t.id==="st-apply-save") return saveApplyUntil();
  if (t.id==="ex-add") return addExtra("ex");
  if (t.id==="ak-add") return addExtra("ak");
  if (t.dataset.varadd) return addVariant(+t.dataset.varadd);
  if (t.dataset.lvdraw){ const lv=+t.dataset.lvdraw; if (S.me.role==="creator" && !S.viewAs && !S.me.preview && needsQz(lv)) return rookieQzSheet(lv); return drawReward(lv); }
  if (t.dataset.lvdrawNow){ closeSheet(true); return drawReward(+t.dataset.lvdrawNow); }
  if (t.dataset.rkqzGo){ closeSheet(true); S.tab="lernen"; S.learn="quiz"; return quizStart("streamer"); }
  if (t.dataset.frdl) return frameDownload(t.dataset.frdl, t.dataset.frmode);
  if (t.dataset.frpick) return pickFrame(t.dataset.frpick);
  if (t.dataset.devpick){ if (S.me.preview) return pickDevice(t.dataset.devpick); if (S.viewAs) return toast("In der Vorschau wird nichts gespeichert."); return pickDevice(t.dataset.devpick); }
  if (t.dataset.updprev) return window.updNewsPreview?.(t.dataset.updprev);
  if (t.dataset.wdprev) return window.welcomeDocsPreview?.();
  if (t.dataset.bcremprev) return bcRemPreview(t.dataset.bcremprev);
  if (t.dataset.bcapprev) return bcApplyPreview(t.dataset.bcapprev);
  if (t.dataset.brfprev) return window.ldaBriefPreview?.(t.dataset.brfprev, $("#brf-mgr")?.checked ? "manager" : "creator");
  if (t.dataset.fwprev){ const on=(()=>{ try { return localStorage.getItem("lda_fw_test")==="1"; } catch(e){ return false; } })();
    try { localStorage.setItem("lda_fw_test", on?"0":"1"); } catch(e){}
    window.ldaFwRecheck?.(); MF.clear(); render(true); t.textContent=on?"An":"Aus";
    return toast(on?"Silvester-Vorschau aus.":"Silvester-Vorschau an 🎆 Feuerwerk startet gleich. Die Aufgabe siehst du unter Ansicht „Creator: Vorschau“."); }
  if (t.dataset.ovround){ S.ovRound=t.dataset.ovround; render(true); return; }
  if (t.dataset.bcpop){ closeSheet(); if (t.dataset.bcpop==="go"){ S.tab="lernen"; S.learn="bootcamp"; render(); } return; }
  if (t.dataset.frnews){ closeSheet(); if (t.dataset.frnews==="bag" && isTeamRole(S.me.role)){ S.rpTab="set"; openRP("set"); setTimeout(()=>$("#sheet .bag")?.scrollIntoView({ behavior:"smooth", block:"center" }), 200); return; }
    if (t.dataset.frnews==="bag"){ S.tab="profil"; render(); setTimeout(()=>$(".bag")?.scrollIntoView({ behavior:"smooth", block:"center" }), 150); } return; }
  if (t.id==="bs-mgr") return backstageManagersOnly();
  if (t.id==="ro-one-add") return rosterAddOne();
  if (t.id==="ro-showall"){ S.roOpen=!S.roOpen; return render(true); }
  if (t.id==="ro-preview") return rosterPreview();
  if (t.id==="ro-apply") return rosterApply();
  if (t.id==="ro-cancel"){ S.rosterPreview=null; return render(true); }
  if (t.dataset.robc) return rosterToggle(t.dataset.robc);
  if (t.dataset.rodel) return rosterDelete(t.dataset.rodel);
  if (t.dataset.delextra) return delExtra(t.dataset.delextra);
  if (t.id==="ae-save") return saveArea();
});
document.addEventListener("change", e => {
  if (e.target.id==="av-rep"){ S.avRep=e.target.value; return render(true); }
  if (e.target.dataset.vcover) return setVideoCover(e.target.dataset.vcover, e.target.files[0]);
  if (e.target.dataset.ttcover) return ttSetCover(e.target.dataset.ttcover, e.target.files[0]);
  if (e.target.dataset.tmphoto){ const f=e.target.files[0]; e.target.value=""; return teamPhoto(e.target.dataset.tmphoto, f); }
  if (e.target.dataset.up){
    const n=+e.target.dataset.up, fs=[...e.target.files], big=fs.filter(f=>f.size>MAX_FILE);
    if (big.length) toast(`${big.map(f=>f.name).join(", ")} ist größer als 50 MB. Bitte kürzer aufnehmen.`);
    S.pending[n]=[...(S.pending[n]||[]), ...fs.filter(f=>f.size<=MAX_FILE)];
    e.target.value=""; $("#pend").innerHTML=pendList(n);
  }
  if (e.target.id==="rp-file"){ const fs=[...e.target.files]; e.target.value=""; return rpAdd(fs); }
  if (e.target.id==="bs-file") return backstageRead();
  if (e.target.id==="ap-file"){ const fs=[...e.target.files], big=fs.filter(f=>f.size>MAX_FILE); e.target.value="";
    if (big.length) toast(`${big.map(f=>f.name).join(", ")} ist größer als 50 MB.`);
    S.apend=[...(S.apend||[]), ...fs.filter(f=>f.size<=MAX_FILE)]; $("#ap-pend").innerHTML=apPend(aProof($("#ap-send")?.dataset.id,S.me.email)); return apCheck(); }
  if (e.target.dataset.gnote) return guideNote(e.target.dataset.who, e.target.dataset.gnote, e.target.value);
  if (e.target.dataset.refgun) return refGun(e.target.dataset.refgun, e.target.checked);
  if (e.target.id==="av-file"){ const f=e.target.files[0]; e.target.value=""; return avatarUpload(f); }
  if (e.target.id==="viewas"){ S.viewAs=e.target.value; S.quiz={}; S.creator=null; S.pend=null; S.openArea=null; S.editMember=null; S.ringShown=false; S.localProg={}; applyView(); S.tab = S.me.role==="creator"?"start":"uebersicht"; return render(); }
  if (e.target.id==="ro-file"){ const f=e.target.files[0]; if(f) f.text().then(tx=>{ $("#ro-text").value=tx; toast("Datei eingelesen. Jetzt „Vorschau“ tippen."); }); return; }
  if (e.target.dataset.snap) return uploadSnap(e.target.dataset.snap, e.target.files[0]);
  if (e.target.id==="u-date"){ if (e.target.value) S.useDay=e.target.value>todayKey()?todayKey():e.target.value; return render(true); }
  if (e.target.id==="u-mgr"){ S.useMgr=e.target.value; return render(true); }
  if (e.target.id==="rb-month"){ S.rbNotes=$("#rb-notes")?.value??S.rbNotes; S.rbMonth=e.target.value; return render(true); }
  if (e.target.id==="cal-showcamp"){ S.calShowCamp=e.target.checked; return render(true); }
  if (e.target.id==="ae-n"){ S.editArea=+e.target.value; render(true); }
});
document.addEventListener("input", e => { if (e.target.id==="ap-note" || e.target.id==="ap-link") return apCheck();
  if (e.target.id==="an-body"){ anState().body=e.target.value; return; }
  if (e.target.id==="rb-notes"){ S.rbNotes=e.target.value; return; }
  if (e.target.id==="rp-body" && S.rpDraft){ S.rpDraft.body=e.target.value; return; }
  if (e.target.id==="an-q"){ const N=anState(); N.q=e.target.value; N.body=$("#an-body")?.value??N.body; clearTimeout(S._anT); S._anT=setTimeout(()=>{ render(true); const i=$("#an-q"); if (i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } },250); return; }
  if (e.target.id==="reg-q"){ S.regQ=e.target.value; clearTimeout(S._regT); S._regT=setTimeout(()=>{ render(true); const i=$("#reg-q"); if (i){ i.focus(); i.setSelectionRange(i.value.length,i.value.length); } },250); return; } if (e.target.id==="note"){ const c=$("#cnt"); if(c) c.textContent=`${e.target.value.length} / 1000`; } });
/* App-Meldung: Screenshot am PC mit Strg+V einfügen */
document.addEventListener("paste", e => {
  if (!S.rpDraft || !$("#rp-body") || !$("#sheet.show")) return;
  const fs=[...(e.clipboardData?.files||[])].filter(f=>/^image\//.test(f.type));
  if (fs.length){ e.preventDefault(); rpAdd(fs); }
});
document.addEventListener("keydown", e => {
  if (e.key==="Escape"){ $("#win").classList.remove("show"); closeSheet(); }
  if (e.key!=="Enter") return;
  if (e.target.id==="email" && !$("#pw")) (S._loginMode==="register" ? register() : sendLink());
  if (e.target.id==="code") verifyCode();
  if (e.target.id==="an-wa") aniWaSave();
  if (e.target.id?.startsWith("wc-")){ e.preventDefault(); wcSend(e.target.id.slice(3)); }
  if (e.target.id==="botq") botAsk(e.target.value);
});

/* Brücke für tour.js */
window.LDA_APP = { S, goHome:()=>{ if (!S.me) return; closeSheet(); S.openArea=null; S.creator=null; S.pend=null; S.qz=null; S.tab=S.me.role==="creator"?"start":"uebersicht"; render(); }, render:(...x)=>render(...x), closeSheet:()=>closeSheet(), storeGet, storeSet, inBootcamp };
/* Hilfen für lounge.js (Lounge-Chat + Traumwand) */
window.LDA_LIB = { S, get sb(){ return sb; }, $, esc, linkText, ic, sheet, closeSheet, toast, fail, storeGet, storeSet, berlinDay, member, fullLabel, nickOf, cleanH, followBtn,
  avaInner, xpToast, checkLevelUp, confetti, render:(...x)=>render(...x), pickFrame:k=>pickFrame(k), faqData:()=>faqData(), botList:()=>botList(), mgrChances:m=>mgrChances(m),
  frameOf:e=>frameOf(e), rankAva:(...x)=>rankAva(...x), addPeers:ps=>addPeers(ps), frameVids:()=>frameVids(),
  xpOf:e=>xpOf(e), levelOf:x=>levelOf(x), allBadges:e=>allBadges(e), lvColors:i=>LV_STYLE[i]?.c, openProfile:(e,h)=>openProfile(e,h),
  cheerItems:()=>cheerItems(), staleList:m=>staleList(m), lastContact:k=>lastContact(k), pendingOf:m=>pendingOf(m), guideStat:(e,id)=>gStat(e,id), shrinkShot:f=>shrinkShot(f), refresh:()=>refresh() };
window.MF_clear = () => MF.clear();
showLegal();
boot();
})();
