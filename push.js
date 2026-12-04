/* Push-Benachrichtigungen (Zofy 3.12.): Anmelden pro Gerät, Arten einzeln an/aus beim Werkzeug, freundliche Nachfrage.
   Verschickt wird über die Datenbank (update-42-push.sql) und die Edge Function "push".
   iPhone: geht nur, wenn die App auf dem Home-Bildschirm installiert ist (iOS 16.4 oder neuer). */
(function(){
  const L = () => window.LDA_LIB;
  const CFG = window.BOOTCAMP_CONFIG || {};
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  /* Zofy 4.12.: Auf Android kann Notification.permission „denied“ melden, obwohl die installierte App Benachrichtigungen darf
     (Browser-Erlaubnis und App-Erlaubnis sind getrennt). Darum zählt „erlaubt“, sobald EINE Quelle es sagt,
     und „blockiert“ nur, wenn alle es sagen. */
  async function permNow(){
    if (!supported()) return "default";
    const a = [Notification.permission];
    try { const reg = await navigator.serviceWorker.ready; a.push(await reg.pushManager.permissionState({ userVisibleOnly:true })); } catch(e){}
    try { const q = await navigator.permissions?.query({ name:"notifications" }); if (q) a.push(q.state === "prompt" ? "default" : q.state); } catch(e){}
    P.raw = a.join("/");
    P.perm = a.includes("granted") ? "granted" : a.every(x => x === "denied") ? "denied" : "default";
    return P.perm;
  }
  const KINDS = {
    aufgabe:      ["Neue Aufgaben", "Wenn die Agenturleitung oder dein Manager dir eine Aufgabe stellt."],
    nachweis:     ["Nachweis geprüft", "Wenn dein Nachweis genehmigt ist (mit EP) oder ein Bootcamp-Thema bewertet wurde."],
    glueckwunsch: ["Glückwünsche", "Wenn dir dein Manager oder die Agenturleitung gratuliert."],
    neu:          ["Kalender & Adventskalender", "Neue Kampagnen im Kalender und jeden Morgen das neue Türchen."],
    bootcamp:     ["Bootcamp", "Bewerbung, neue Woche offen und eine Erinnerung, bevor eine Woche endet."],
    pause:        ["Erinnerung nach Pause", "Nach 5 Tagen ohne App: „Dein Tagesbonus wartet“."],
    pruefen:      ["Nachweise zum Prüfen", "Neue Aufgaben-Nachweise und Bootcamp-Abgaben deiner Creator."],
    meldung:      ["App-Meldungen", "Neue Probleme und Wünsche für die App."],
    stufe:        ["Stufenaufstiege", "Wenn ein Creator eine neue Stufe erreicht."],
    termin:       ["Termine & 1:1", "Am Abend vorher und eine Stunde vor deinem 1:1, neue Buchungen und Absagen, eigene Termine im Kalender."],
  };
  const KINDS_OF = { creator:["termin","aufgabe","nachweis","glueckwunsch","neu","bootcamp","pause"], manager:["termin","pruefen","stufe","neu"], lead:["termin","pruefen","meldung","stufe"] };
  const P = { perm:"default", ready:false, missing:false, on:false, off:[], busy:false, me:null };
  let pendingGo = null;

  // ---------- Hilfen ----------
  const flagKey = e => "ldb-push-" + e;
  const get = k => L()?.storeGet(k), set = (k,v) => L()?.storeSet(k,v);
  function b64uToU8(s){ s=s.replace(/-/g,"+").replace(/_/g,"/"); while (s.length%4) s+="="; return Uint8Array.from(atob(s), c=>c.charCodeAt(0)); }
  function u8ToB64u(b){ let s=""; new Uint8Array(b).forEach(x=>s+=String.fromCharCode(x)); return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
  const device = () => (ios ? "iPhone/iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac/.test(ua) ? "Mac" : "Gerät")
    + (standalone() ? " · App" : " · Browser");
  const real = () => { const S=L()?.S; return S && S.real && !S.viewAs && !S.me?.preview && !window.__DEMO ? S.real : null; };

  async function publicKey(){
    const { data, error } = await L().sb.rpc("push_public_key");
    if (error) throw error;
    if (data) return data;
    // Noch kein Schlüssel: die Funktion legt ihn beim ersten Aufruf an
    const r = await fetch(CFG.SUPABASE_URL + "/functions/v1/push?key=1");
    const j = await r.json().catch(()=>({}));
    if (!j.key) throw new Error("push-key");
    return j.key;
  }
  async function subscription(create){
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!create) return sub;
    const key = await publicKey();
    if (sub){ const k = sub.options?.applicationServerKey; if (k && u8ToB64u(k) !== key){ await sub.unsubscribe().catch(()=>{}); sub = null; } }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:b64uToU8(key) });
    return sub;
  }
  async function save(sub){
    const j = sub.toJSON();
    const { data, error } = await L().sb.rpc("push_save", { ep:j.endpoint, k:j.keys.p256dh, a:j.keys.auth, dev:device() });
    if (error) throw error;
    return data === "ok";
  }

  // ---------- Deep Link aus einer Benachrichtigung ----------
  function applyGo(url){
    let u; try { u = new URL(url, location.origin); } catch(e){ return false; }
    const go = u.searchParams.get("go"); if (!go) return false;
    const S = L()?.S; if (!S) return false;
    L().closeSheet(); S.creator=null; S.pend=null; S.openArea=null; S.qz=null;
    S.tab = go; if (u.searchParams.get("learn")) S.learn = u.searchParams.get("learn");
    return true;
  }
  try {
    const q = new URLSearchParams(location.search);
    if (q.get("go")){ pendingGo = location.href; q.delete("go"); q.delete("learn");
      history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash); }
  } catch(e){}
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => {
    if (e.data?.type !== "lda-go" || !L()?.S?.me) return;
    if (applyGo(e.data.url)) L().render();
  });

  // ---------- Nach dem Anmelden ----------
  async function sync(me){
    P.me = me.email;
    const { data, error } = await L().sb.rpc("push_prefs_get");
    if (error){ P.missing = true; return; }
    P.off = data || []; P.ready = true;
    if (!supported()) return;
    await permNow();
    const want = get(flagKey(me.email)) === "on";
    if (want && P.perm === "granted"){
      try { const sub = await subscription(true); P.on = await save(sub); } catch(e){ console.warn("push", e); }
    } else if (want && P.perm === "denied") set(flagKey(me.email), null);
  }
  function login(me){
    if (pendingGo){ const u=pendingGo; pendingGo=null; applyGo(u); }
    if (window.__DEMO) return;
    P.ready=false; P.on=false; P.off=[]; P.missing=false;
    sync(me).catch(e=>console.warn("push", e)).finally(()=>{ paint(); setTimeout(()=>ask(me.email, 0), 7000); });
  }
  async function logout(){
    try { if (!supported() || !P.on) return; const sub = await subscription(false); if (sub) await L().sb.rpc("push_remove", { ep:sub.endpoint }); } catch(e){}
    P.on=false;
  }

  // ---------- Einschalten / Ausschalten ----------
  async function enable(){
    if (P.busy) return; P.busy = true; paint();
    // Erlaubnis direkt beim Tippen fragen (Safari verlangt das)
    let perm = Notification.permission;
    try { if (perm !== "granted") perm = await Notification.requestPermission(); } catch(e){}
    if (perm !== "granted") perm = await permNow();
    try {
      let sub = null;
      if (perm !== "granted"){
        // Trotzdem versuchen: klappt das Anmelden beim Push-Dienst, ist es erlaubt
        try { sub = await subscription(true); } catch(e){}
        if (!sub){ if (perm==="denied") guide(); else L().toast("Okay, dann vielleicht später."); return false; }
      }
      if (!sub) sub = await subscription(true);
      P.on = await save(sub);
      if (P.on){ set(flagKey(P.me), "on"); L().toast("Benachrichtigungen sind an 💜"); }
      return P.on;
    } catch(e){
      console.warn("push", e);
      L().toast("Das hat gerade nicht geklappt. Bitte später nochmal versuchen.");
      return false;
    } finally { P.busy=false; paint(); }
  }
  async function disable(){
    if (P.busy) return; P.busy = true; paint();
    try {
      const sub = await subscription(false);
      if (sub){ await L().sb.rpc("push_remove", { ep:sub.endpoint }); await sub.unsubscribe().catch(()=>{}); }
      set(flagKey(P.me), "off"); P.on=false; L().toast("Benachrichtigungen auf diesem Gerät sind aus.");
    } catch(e){ console.warn("push", e); }
    finally { P.busy=false; paint(); }
  }
  async function toggleKind(k, on){
    const off = new Set(P.off); on ? off.delete(k) : off.add(k);
    const { data, error } = await L().sb.rpc("push_prefs_set", { o:[...off] });
    if (error){ L().toast("Speichern ging nicht. Bitte nochmal versuchen."); return paint(); }
    P.off = data || [...off];
  }
  async function test(){
    const { data, error } = await L().sb.rpc("push_test");
    L().toast(error ? "Das ging gerade nicht." : data ? "Probe ist unterwegs. Kommt gleich!" : "Gerade erst geschickt. Probier es in einer Minute nochmal.");
  }

  // ---------- Einstellungen beim Werkzeug ----------
  function inner(){
    const ic = L().ic, esc = L().esc, me = real();
    if (!me) return "";
    const row=(t,x,ctl)=>`<div class="setrow"><span class="kic">${ic("i-bell")}</span><span class="dt"><b>${t}</b>${x?`<small class="muted">${x}</small>`:""}</span>${ctl?`<span class="setctl">${ctl}</span>`:""}</div>`;
    if (!supported()){
      if (ios && !standalone()) return row("Benachrichtigungen", "Auf dem iPhone gehen sie nur, wenn die App auf deinem Home-Bildschirm ist. Danach hier einschalten.", `<button class="btn ghost small" data-install>App installieren</button>`);
      return row("Benachrichtigungen", "Dieser Browser kann leider keine Benachrichtigungen. Tipp: die App installieren oder Chrome nutzen.", "");
    }
    if (!P.ready) return row("Benachrichtigungen", "Lädt …", "");
    if (P.perm === "denied")
      return row("Benachrichtigungen blockiert", "Sie sind in den Einstellungen deines Handys aus. So schaltest du sie in einer Minute ein:", `<button class="btn gold small" data-push="guide">Anleitung</button>`);
    const h = [row("Auf diesem Gerät", P.on ? "Die App sagt dir Bescheid, auch wenn sie zu ist." : "Lass dir Bescheid geben, wenn es etwas Neues für dich gibt.",
      P.on ? `<button class="btn ghost small" data-push="off" ${P.busy?"disabled":""}>Ausschalten</button>` : `<button class="btn gold small" data-push="on" ${P.busy?"disabled":""}>${P.busy?"Einen Moment …":"Einschalten"}</button>`)];
    if (P.on){
      for (const k of KINDS_OF[me.role]||[]){ const [t,x]=KINDS[k];
        h.push(`<div class="setrow pushkind"><span class="dt"><label class="setchk"><input type="checkbox" data-pushkind="${k}" ${P.off.includes(k)?"":"checked"}><b>${esc(t)}</b></label><small class="muted">${esc(x)}</small></span></div>`); }
      h.push(`<div class="pushtest"><button class="btn ghost small" data-push="guide">Kommt nichts an?</button><button class="btn ghost small" data-push="test">Probe schicken</button></div>`);
    }
    return h.join("");
  }
  function settings(){
    if (window.__DEMO || P.missing || !real()) return [];
    return [`<div class="sec"><span>Benachrichtigungen</span></div>`, `<div class="pushset" id="pushset">${inner()}</div>`];
  }
  function paint(){ const el=document.getElementById("pushset"); if (el) el.innerHTML = inner(); }

  // ---------- Freundliche Nachfrage (einmal, „Später“ fragt nach 7 Tagen wieder) ----------
  function ask(email, tries){
    const me = real(); if (!me || me.email !== email || P.missing || !P.ready || P.on) return;
    const k = "ldb-pushask-" + email, until = +(get(k) || 0);
    if (Date.now() < until || get(flagKey(email)) === "off") return;
    const iosHint = ios && !standalone();
    if (!iosHint && !supported()) return;
    if (document.querySelector("#sheet.show") || document.querySelector(".tour")){ if (tries < 10) setTimeout(()=>ask(email, tries+1), 6000); return; }
    if (!iosHint && P.perm === "denied"){ set(k, Date.now() + 7*864e5); return guide(true); }
    const what = me.role==="creator" ? "wenn es eine neue Aufgabe gibt, dein Nachweis geprüft ist oder dir dein Manager gratuliert"
      : me.role==="manager" ? "wenn ein Nachweis zum Prüfen da ist oder einer deiner Creator eine Stufe aufsteigt"
      : "wenn ein Nachweis zum Prüfen da ist, eine App-Meldung reinkommt oder ein Creator aufsteigt";
    L().sheet(`<div class="pushask stack"><span class="pushbell">${L().ic("i-bell")}</span><span class="eyebrow">Neu</span><h2>Nichts mehr <em>verpassen</em></h2>
      <p class="muted">Soll dir die App Bescheid geben, ${what}? Jede Art kannst du später beim Werkzeug einzeln abschalten.</p>
      ${iosHint ? `<p class="muted pushios">Auf dem iPhone geht das, sobald die App auf deinem Home-Bildschirm ist. Danach öffnest du sie dort und tippst hier auf „Ja“.</p>
        <button class="btn gold" data-install data-pushlater="${esc(email)}">App installieren</button>`
        : `<button class="btn gold" data-push="ask">Ja, gib mir Bescheid</button>`}
      <button class="btn ghost" data-pushlater="${esc(email)}">Später</button></div>`);
    function esc(s){ return L().esc(s); }
    set(k, Date.now() + 7*864e5);
  }

  // ---------- Pop-up: Benachrichtigungen sind in den Handy-Einstellungen aus (Zofy 4.12.) ----------
  // Eine Web-App darf die Handy-Einstellungen nicht selbst öffnen, darum führt eine kurze Schritt-für-Schritt-Anleitung hin.
  function guide(first){
    const ic = L().ic, android = /Android/.test(ua), app = standalone();
    const br = /SamsungBrowser/.test(ua) ? "Samsung Internet" : /EdgA/.test(ua) ? "Edge" : /Firefox/.test(ua) ? "Firefox" : /OPR|Opera/.test(ua) ? "Opera" : "Chrome";
    const st = (n, txt) => `<li><span class="pgn">${n}</span><span>${txt}</span></li>`;
    const ui = t => `<span class="pgui">${t}</span>`;
    let steps;
    if (ios) steps = [
      st(1, `Öffne die ${ui("⚙️ Einstellungen")} deines iPhones (das graue Zahnrad).`),
      st(2, `Tippe auf ${ui("Mitteilungen")}.`),
      st(3, `Scrolle zu ${ui("LIVEdream")} und tippe darauf.`),
      st(4, `Schalte ${ui("Mitteilungen erlauben")} ein (grün).`),
      st(5, `Zurück in die App wechseln und unten auf „Fertig, nochmal prüfen“ tippen.`)];
    else if (android && br === "Samsung Internet") steps = [
      st(1, `Öffne die ${ui("Handy-Einstellungen")} › ${ui("Apps")} › ${ui("Samsung Internet")} › ${ui("Benachrichtigungen")} und schalte sie ein.`),
      st(2, `Öffne ${ui("Samsung Internet")} und tippe unten rechts auf ${ui("☰")} › ${ui("Einstellungen")}.`),
      st(3, `Tippe auf ${ui("Websites und Downloads")} › ${ui("Website-Berechtigungen")} › ${ui("Benachrichtigungen")}.`),
      st(4, `Schalte dort ganz oben den Schalter ein, damit Websites fragen dürfen. Steht ${ui("lda-bootcamp.netlify.app")} in der Liste, stelle sie auf ${ui("Zulassen")}. Steht sie nicht drin, ist das okay: die Frage kommt im nächsten Schritt.`),
      st(5, `Zurück in die App wechseln, auf „Fertig, nochmal prüfen“ tippen und bei der Frage ${ui("Zulassen")} wählen.`),
      st(6, `Bleibt der Schalter grau? Dann klappt es am sichersten über Chrome: App-Symbol entfernen, ${ui("lda-bootcamp.netlify.app")} in ${ui("Chrome")} öffnen › ${ui("⋮")} › ${ui("App installieren")}, dort anmelden und einschalten.`)];
    else if (android && app) steps = [
      st(1, `Halte das ${ui("LIVEdream")}-Symbol auf deinem Startbildschirm kurz gedrückt.`),
      st(2, `Tippe auf ${ui("ⓘ App-Info")}.`),
      st(3, `Tippe auf ${ui("Benachrichtigungen")} und schalte sie ein.`),
      st(4, `Ist dort schon alles an? Dann prüfe noch ${ui(br)} selbst: ${ui("Handy-Einstellungen")} › ${ui("Apps")} › ${ui(br)} › ${ui("Benachrichtigungen")} einschalten. Die App läuft über ${br}.`),
      st(5, `Zurück in die App wechseln und unten auf „Fertig, nochmal prüfen“ tippen.`)];
    else if (android) steps = [
      st(1, `Tippe oben in Chrome links neben der Adresse auf das ${ui("Einstellungs-Symbol")} (Schloss oder zwei Regler).`),
      st(2, `Tippe auf ${ui("Berechtigungen")} oder ${ui("Benachrichtigungen")}.`),
      st(3, `Stelle es auf ${ui("Zulassen")}.`),
      st(4, `Kommt trotzdem nichts? In den ${ui("Handy-Einstellungen")} unter ${ui("Apps")} › ${ui("Chrome")} › ${ui("Benachrichtigungen")} einschalten.`)];
    else steps = [
      st(1, `Klicke oben links neben der Adresse auf das ${ui("Schloss")} bzw. das ${ui("Einstellungs-Symbol")}.`),
      st(2, `Stelle ${ui("Benachrichtigungen")} auf ${ui("Zulassen")}.`),
      st(3, `Seite neu laden und hier auf „Fertig, nochmal prüfen“ klicken.`)];
    const blocked = P.perm === "denied";
    L().sheet(`<div class="pushask pushguide stack"><span class="pushbell">${ic("i-bell")}</span><span class="eyebrow">Benachrichtigungen</span>
      <h2>${blocked ? "Gerade <em>ausgeschaltet</em>" : "Kommt <em>nichts an?</em>"}</h2>
      <p class="muted">${blocked ? "Dein Handy blockiert die Benachrichtigungen der App. Dann verpasst du neue Aufgaben, geprüfte Nachweise und Glückwünsche." : "Dann sind die Benachrichtigungen vermutlich in den Einstellungen deines Handys aus."} So schaltest du sie ein:</p>
      <ol class="pgsteps">${steps.join("")}</ol>
      <button class="btn gold" data-push="recheck">Fertig, nochmal prüfen</button>
      <button class="btn ghost" data-pushlater="">${first ? "Später" : "Schließen"}</button>
      <small class="muted pgdiag">Technik-Info: ${L().esc(br)} · ${app ? "installierte App" : "Browser"} · ${L().esc(P.raw || Notification.permission)}</small></div>`);
  }
  async function recheck(){
    // Zuerst direkt beim Tippen fragen (sonst zeigt der Browser die Frage nicht)
    try { if (Notification.permission !== "granted") await Notification.requestPermission(); } catch(e){}
    await permNow();
    if (P.perm === "granted"){ const ok = P.on || await enable(); if (ok){ L().closeSheet(); L().toast("Benachrichtigungen sind an 💜"); paint(); } return; }
    { const ok = await enable(); if (ok){ L().closeSheet(); return; } }
    if (P.perm !== "denied") return;
    L().toast("Noch blockiert. Schau nochmal in die Einstellungen, ob es grün ist.");
  }
  // Zurück aus den Handy-Einstellungen: automatisch nachsehen
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible" || !supported()) return;
    const was = P.perm; await permNow();
    if (was !== P.perm) paint();
    if (!document.querySelector(".pushguide") || P.perm === "denied" || P.on) return;
    recheck();
  });

  document.addEventListener("click", async e => {
    const t = e.target.closest?.("[data-push],[data-pushlater]"); if (!t) return;
    if (t.dataset.pushlater !== undefined && !t.hasAttribute("data-install")) return L().closeSheet();
    if (t.dataset.pushlater !== undefined) return; // install.js öffnet die Anleitung
    const a = t.dataset.push;
    if (a === "on") return enable();
    if (a === "off") return disable();
    if (a === "test") return test();
    if (a === "guide") return guide(false);
    if (a === "recheck") return recheck();
    if (a === "ask"){ const ok = await enable(); if (ok) L().closeSheet(); }
  });
  document.addEventListener("change", e => {
    const k = e.target.dataset?.pushkind; if (!k) return;
    toggleKind(k, e.target.checked);
  });

  // Stufe melden (I): die Datenbank merkt sich beim ersten Mal nur den Stand und meldet danach jeden Aufstieg einmal
  function level(email, n){
    const me = real(); if (!me || me.email !== email || me.role !== "creator" || P.missing) return;
    const k = "ldb-pushlv-" + email; if (get(k) === n) return;
    L().sb.rpc("push_level", { n }).then(r => { if (!r.error) set(k, n); });
  }

  window.ldaPush = { login, logout, settings, level };
})();
