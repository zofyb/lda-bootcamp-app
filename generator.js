/* LIVEdream Animations-Generator: Credits kaufen, Animation per KI erstellen lassen, Vorschau prüfen, herunterladen.
   Eigenständige Seite, damit sie auch auf der Agentur-Webseite laufen kann (Login per E-Mail-Code, auch für Externe).
   Alle Buchungen und KI-Schritte laufen über die Supabase Edge Function "ani". */
(() => {
  const CFG = window.BOOTCAMP_CONFIG;
  const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" } });
  const FN = `${CFG.SUPABASE_URL}/functions/v1/ani`;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#${n}"/></svg>`;
  const eur = (c) => (c / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
  const view = $("#g-view");

  const ARTS = [["match", "Match-Booster", "x2, x3, x5 für Battles"], ["logo", "Logo / Name", "dein Name groß inszeniert"], ["danke", "Danke & Geschenk", "für Gifts, Follows, Ziele"], ["loop", "Loop", "läuft endlos weiter"], ["frei", "Etwas anderes", "deine eigene Idee"]];
  const FORMATS = [["9:16", "TikTok hochkant"], ["1:1", "Quadrat"], ["16:9", "Quer / PC"]];
  const REASONS = ["Stil & Farben", "Schrift", "Zu wenig Action", "Effekte wirken billig", "Idee / Motiv", "Bildfehler"];
  const STEPS = [["konzept", "Konzept"], ["design", "Design"], ["animation", "Animation"], ["freistellen", "Freistellen"]];
  const RUNNING = ["konzept", "design", "animation", "freistellen", "finalisieren"];
  const S = { user: null, info: null, jobs: [], all: [], form: { art: "match", format: "9:16", seconds: 10, schrift: "", wish: "", ref: null }, poll: null, tab: "neu", pub: null };
  const GKEY = "lda-ani-gast";
  const gList = () => { try { return JSON.parse(localStorage.getItem(GKEY) || "[]"); } catch { return []; } };
  const gSave = (id, t) => { try { const l = gList().filter((x) => x.id !== id); l.unshift({ id, t }); localStorage.setItem(GKEY, JSON.stringify(l.slice(0, 30))); } catch {} };
  const gTok = (id) => (gList().find((x) => x.id === id) || {}).t;
  const jcall = (action, id, extra = {}) => S.user ? call(action, { id, ...extra }) : call("guest_" + action, { id, t: gTok(id), ...extra });
  const reload = () => (S.user ? load() : gload());

  function toast(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 3800); }
  let call = async function (action, body = {}) {
    const { data: { session } } = await sb.auth.getSession();
    const r = await fetch(FN, { method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${session?.access_token ?? ""}`, apikey: CFG.SUPABASE_ANON_KEY }, body: JSON.stringify({ action, ...body }) });
    const j = await r.json().catch(() => ({ error: "Keine Antwort vom Server." }));
    if (!r.ok || j.error) throw new Error(j.error || `Fehler ${r.status}`);
    return j;
  }

  // ---------- Login ----------
  function loginView(step = "mail", email = "") {
    const box = $("#g-tab") || view;
    box.innerHTML = `
      <div class="panel stack" id="g-login">
        <h2>Anmelden</h2>
        ${step === "mail" ? `<p class="muted">Gib deine E-Mail ein. Du bekommst einen Code, ganz ohne Passwort. Als Creator der LIVEdream Agency nimm die E-Mail, mit der du in der Academy bist.</p>
          <label class="f" for="g-mail">E-Mail<input id="g-mail" type="email" autocomplete="email" placeholder="du@beispiel.de" value="${esc(email)}"></label>
          <button class="btn" id="g-send">${ic("i-mail")} Code schicken</button>
          <p class="muted gsmall">Mit Konto kannst du Guthaben-Pakete kaufen und siehst alle deine Animationen auf jedem Gerät. Für eine einzelne Animation brauchst du kein Konto.</p>`
        : `<p class="muted">Wir haben dir einen Code an <b>${esc(email)}</b> geschickt. Schau auch im Spam-Ordner.</p>
          <label class="f" for="g-code">Code aus der E-Mail<input id="g-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label>
          <button class="btn" id="g-verify">Anmelden</button><button class="btn ghost" id="g-back">Andere E-Mail</button>`}
      </div>`;
    if (step === "mail") $("#g-send").onclick = async (e) => {
      const m = $("#g-mail").value.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(m)) return toast("Bitte eine gültige E-Mail eingeben.");
      e.target.disabled = true;
      const { error } = await sb.auth.signInWithOtp({ email: m, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
      if (error) { e.target.disabled = false; return toast(/rate|limit/i.test(error.message) ? "Gerade wurden zu viele Codes verschickt. Bitte in ein paar Minuten nochmal." : error.message); }
      loginView("code", m);
    };
    else {
      $("#g-back").onclick = () => loginView("mail", email);
      $("#g-verify").onclick = async (e) => {
        e.target.disabled = true;
        const { error } = await sb.auth.verifyOtp({ email, token: $("#g-code").value.trim(), type: "email" });
        if (error) { e.target.disabled = false; return toast("Der Code stimmt nicht oder ist abgelaufen."); }
      };
    }
  }
  function hero() {
    return `<div class="stack ghero"><span class="eyebrow">Animations-Generator</span><h1>Deine Animation.<br><em>Automatisch erstellt.</em></h1>
      <p class="muted">Schreib, was du dir wünschst. Die KI entwirft, animiert und stellt deine Animation frei, fertig für OBS, TikTok LIVE Studio oder CapCut. Gefällt sie dir nicht, machst du sie zweimal kostenlos neu.</p>
      <div class="gsteps"><span>1 Wünschen</span><span>2 Zusehen</span><span>3 Prüfen</span><span>4 Herunterladen</span></div></div>`;
  }

  // ---------- Hauptansicht ----------
  async function load() {
    try {
      const [info, jobs] = await Promise.all([call("info"), sb.from("ani_jobs").select("*").eq("uid", S.user.id).order("created_at", { ascending: false }).limit(30)]);
      S.info = info; S.jobs = jobs.data ?? [];
      if (info.lead) { const a = await sb.from("ani_jobs").select("*").order("created_at", { ascending: false }).limit(60); S.all = a.data ?? []; }
    } catch (e) { toast(e.message); }
    render(); schedule();
  }
  async function gload() {
    try {
      if (!S.pub) S.pub = await call("public");
      const res = await Promise.all(gList().map((g) => call("guest_get", { id: g.id, t: g.t }).then((r) => r.job).catch(() => null)));
      S.jobs = res.filter(Boolean);
    } catch (e) { toast(e.message); }
    render(); schedule();
  }
  function schedule() {
    clearTimeout(S.poll);
    if (S.jobs.some((j) => RUNNING.includes(j.status) || j.status === "bezahlung")) S.poll = setTimeout(refreshJobs, 4000);
  }
  async function refreshJobs() {
    if (!S.user) {
      const res = await Promise.all(S.jobs.map((j) => call("guest_get", { id: j.id, t: gTok(j.id) }).then((r) => r.job).catch(() => j)));
      S.jobs = res; const box = $("#g-jobs"); if (box) box.innerHTML = jobsHtml(); bindJobs(); return schedule();
    }
    const { data } = await sb.from("ani_jobs").select("*").eq("uid", S.user.id).order("created_at", { ascending: false }).limit(30);
    if (data) { S.jobs = data; const box = $("#g-jobs"); if (box) box.innerHTML = jobsHtml(); bindJobs(); }
    schedule();
  }
  function who() {
    $("#g-who").innerHTML = S.user ? `<span class="chip gbal" title="Dein Guthaben">${ic("i-clock")} <b>${S.info?.balance ?? "…"} s</b></span><button class="chip" id="g-out" title="Abmelden">${ic("i-out")}</button>` : "";
    const o = $("#g-out"); if (o) o.onclick = () => sb.auth.signOut();
  }
  function render() {
    who();
    if (!S.user) return guestRender();
    const i = S.info ?? { balance: 0, packs: [] };
    const tabs = [["neu", "Neu"], ["meine", `Meine${S.jobs.length ? ` (${S.jobs.length})` : ""}`], ["guthaben", "Guthaben"], ...(i.lead ? [["leitung", "Leitung"]] : [])];
    view.innerHTML = `<div class="stack ghero"><span class="eyebrow">Animations-Generator</span><h1>Deine <em>Animation</em></h1></div>
      ${i.ready === false ? `<div class="panel gwarn">Der Generator wird gerade eingerichtet. Bestellen geht in Kürze.</div>` : ""}
      <div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button data-tab="${k}" aria-pressed="${S.tab === k}">${esc(t)}</button>`).join("")}</div>
      <div id="g-tab">${S.tab === "neu" ? formHtml(i) : S.tab === "meine" ? `<div id="g-jobs" class="stack">${jobsHtml()}</div>` : S.tab === "guthaben" ? creditsHtml(i) : leadHtml()}</div>`;
    view.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { S.tab = b.dataset.tab; render(); }));
    if (S.tab === "neu") bindForm(); else if (S.tab === "meine") bindJobs(); else if (S.tab === "guthaben") bindCredits(); else bindLead();
  }

  function guestRender() {
    const p = S.pub ?? { single: {}, ready: true };
    const tabs = [["neu", "Neu"], ...(S.jobs.length ? [["meine", `Meine (${S.jobs.length})`]] : []), ["konto", "Anmelden"]];
    if (!tabs.some(([k]) => k === S.tab)) S.tab = "neu";
    view.innerHTML = `${hero()}
      ${p.ready === false ? `<div class="panel gwarn">Der Generator wird gerade eingerichtet. Bestellen geht in Kürze.</div>` : ""}
      <div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button data-tab="${k}" aria-pressed="${S.tab === k}">${esc(t)}</button>`).join("")}</div>
      <div id="g-tab">${S.tab === "neu" ? formHtml(null) : S.tab === "meine" ? `<div id="g-jobs" class="stack">${jobsHtml()}</div>` : ""}</div>`;
    view.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { S.tab = b.dataset.tab; render(); }));
    if (S.tab === "neu") bindForm(); else if (S.tab === "meine") bindJobs(); else loginView();
  }

  // ---------- Bestellen ----------
  function formHtml(i) {
    const f = S.form, guest = !i, enough = guest || i.balance >= f.seconds;
    const price = guest ? (S.pub?.single ?? {})[f.seconds] : null;
    const pill = (name, val, label, sub = "") => `<button class="gpill" data-${name}="${esc(val)}" aria-pressed="${String(f[name]) === String(val)}"><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</button>`;
    return `<div class="stack">
      <div class="panel stack"><span class="gstep">1</span><h2>Art &amp; Format</h2>
        <div class="gpills">${ARTS.map(([k, n, s]) => pill("art", k, n, s)).join("")}</div>
        <div class="sec"><span>Format</span></div><div class="gpills three">${FORMATS.map(([k, s]) => pill("format", k, k, s)).join("")}</div>
        <div class="sec"><span>Länge</span>${guest ? "" : `<small>Verfügbar: ${i.balance} s</small>`}</div><div class="gpills three">${[5, 10].map((s) => pill("seconds", s, `${s} s`, guest && S.pub?.single?.[s] ? eur(S.pub.single[s]) : "")).join("")}</div>
      </div>
      <div class="panel stack"><span class="gstep">2</span><h2>Dein Wunsch</h2>
        <label class="f" for="g-schrift">Schriftzug, genau so geschrieben (optional)<input id="g-schrift" type="text" maxlength="40" placeholder="z. B. X2 oder TEAM NOVA" value="${esc(f.schrift)}"></label>
        <label class="f" for="g-wish">Was soll passieren? Stil, Farben, Stimmung<textarea id="g-wish" maxlength="1200" placeholder="z. B. X2 mit Lilien und italienischen Elementen, Gold und Marmor, edel, nicht kitschig">${esc(f.wish)}</textarea></label>
        <label class="gref"><input type="file" id="g-ref" accept="image/png,image/jpeg,image/webp" hidden>
          ${f.ref ? `<img src="${esc(f.ref)}" alt="Referenzbild"><span>Referenzbild ✓ <u>ändern</u></span>` : `${ic("i-img")}<span>Logo, Farbvorlage oder Beispiel hinzufügen (optional)</span>`}</label>
        <label class="chk gconsent"><input type="checkbox" id="g-consent"> <span>Ich möchte, dass die Erstellung sofort beginnt. Mir ist klar, dass ich damit mein Widerrufsrecht für diese Animation verliere. <a href="agb-animationen.html" target="_blank">AGB</a></span></label>
        ${guest ? `<button class="btn gold" id="g-gbuy">${ic("i-spark")} Zahlungspflichtig bestellen${price ? ` · ${eur(price)}` : ""}</button>
          <p class="muted gsmall">Ohne Konto: Du bezahlst über Stripe (Karte, PayPal, Apple Pay, Google Pay, Klarna), danach startet deine Animation sofort. Preis inkl. 19 % MwSt., 2 neue Versuche inklusive. Den Link zu deiner Animation bekommst du mit der Rechnung per E-Mail.</p>`
        : enough ? `<button class="btn gold" id="g-order">${ic("i-spark")} Animation erstellen · ${f.seconds} s</button>
          <p class="muted gsmall">Die Sekunden werden beim Start von deinem Guthaben abgezogen. 2 neue Versuche sind inklusive.</p>`
        : `<button class="btn" id="g-tobuy">${ic("i-gem")} Guthaben aufladen</button><p class="muted gsmall">Für ${f.seconds} s brauchst du ${f.seconds - i.balance} s mehr Guthaben.</p>`}
      </div></div>`;
  }
  function bindForm() {
    const f = S.form;
    view.querySelectorAll("[data-art],[data-format],[data-seconds]").forEach((b) => (b.onclick = () => {
      keepText();
      if (b.dataset.art) f.art = b.dataset.art; if (b.dataset.format) f.format = b.dataset.format; if (b.dataset.seconds) f.seconds = Number(b.dataset.seconds);
      render();
    }));
    $("#g-ref").onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      if (file.size > 10e6) return toast("Bitte ein Bild unter 10 MB.");
      keepText(); toast("Bild wird hochgeladen …");
      if (!S.user) {
        if (file.size > 6e6) return toast("Bitte ein Bild unter 6 MB.");
        const data = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.readAsDataURL(file); });
        try { f.ref = (await call("guest_ref", { type: file.type, data })).url; render(); } catch (er) { toast(er.message); }
        return;
      }
      const ext = (file.type.split("/")[1] || "png").replace("jpeg", "jpg");
      const path = `${S.user.id}/ref/${Date.now()}.${ext}`;
      const { error } = await sb.storage.from("ki-animationen").upload(path, file, { contentType: file.type });
      if (error) return toast("Hochladen hat nicht geklappt: " + error.message);
      f.ref = sb.storage.from("ki-animationen").getPublicUrl(path).data.publicUrl; render();
    };
    const gb = $("#g-gbuy"); if (gb) gb.onclick = async () => {
      keepText();
      if (f.wish.trim().length < 5) return toast("Beschreib kurz, was du dir wünschst.");
      if (!$("#g-consent").checked) return toast("Bitte bestätige den Hinweis zum Widerrufsrecht.");
      gb.disabled = true; gb.textContent = "Öffnet die Bezahlung …";
      try {
        const r = await call("guest_checkout", { art: f.art, format: f.format, seconds: f.seconds, schrift: f.schrift, wish: f.wish, ref_img: f.ref, consent: true, back: location.origin + location.pathname });
        gSave(r.id, r.t); location.href = r.url;
      } catch (e) { toast(e.message); gb.disabled = false; gb.textContent = "Zahlungspflichtig bestellen"; }
    };
    const tb = $("#g-tobuy"); if (tb) tb.onclick = () => { keepText(); S.tab = "guthaben"; render(); };
    const ob = $("#g-order"); if (ob) ob.onclick = async () => {
      keepText();
      if (f.wish.trim().length < 5) return toast("Beschreib kurz, was du dir wünschst.");
      if (!$("#g-consent").checked) return toast("Bitte bestätige den Hinweis zum Widerrufsrecht.");
      ob.disabled = true; ob.textContent = "Startet …";
      try {
        await call("order", { art: f.art, format: f.format, seconds: f.seconds, schrift: f.schrift, wish: f.wish, ref_img: f.ref, consent: true });
        S.form = { ...f, schrift: "", wish: "", ref: null }; S.tab = "meine"; await load(); toast("Deine Animation entsteht jetzt ✓");
      } catch (e) { toast(e.message); ob.disabled = false; ob.textContent = `Animation erstellen · ${f.seconds} s`; }
    };
  }
  function keepText() { const s = $("#g-schrift"), w = $("#g-wish"); if (s) S.form.schrift = s.value; if (w) S.form.wish = w.value; }

  // ---------- Aufträge ----------
  const ARTN = Object.fromEntries(ARTS.map(([k, n]) => [k, n]));
  function shownProgress(j) {
    if (j.status === "animation") { const t = (Date.now() - new Date(j.updated_at).getTime()) / 1000; return Math.min(80, 40 + Math.round(40 * (1 - Math.exp(-t / 90)))); }
    return j.progress ?? 0;
  }
  function stepState(j, k) {
    const order = STEPS.map((s) => s[0]), cur = order.indexOf(j.status);
    if (["vorschau", "finalisieren", "fertig"].includes(j.status)) return "done";
    const me = order.indexOf(k); return me < cur ? "done" : me === cur ? "cur" : "";
  }
  function jobsHtml() {
    if (!S.jobs.length) return `<div class="panel"><p class="muted">Noch keine Animationen. Leg unter „Neu“ los.</p></div>`;
    return S.jobs.map((j) => {
      const head = `<div class="gjh"><span class="tag">${esc(j.format)} · ${j.seconds} s</span><small>#${j.id.slice(0, 5)}</small></div>
        <h3>${esc(ARTN[j.art] || "Animation")}${j.schrift ? ` · „${esc(j.schrift)}“` : ""}</h3><p class="muted gsmall">${esc(j.wish)}</p>`;
      let body = "";
      if (["konzept", "design", "animation", "freistellen"].includes(j.status)) {
        const p = shownProgress(j), label = { konzept: "Konzept entsteht", design: "Design wird gezeichnet", animation: "Video wird animiert", freistellen: "Wird freigestellt" }[j.status];
        body = `<div class="gprog"><div class="gpl"><span>${label}</span><b>${p} %</b></div><div class="gbar"><i style="width:${p}%"></i></div>
          <div class="gchips">${STEPS.map(([k, n]) => `<span class="${stepState(j, k)}">${stepState(j, k) === "done" ? ic("i-check") : ""}${n}</span>`).join("")}</div></div>
          ${j.start_img || j.end_img ? `<div class="gframes">${j.start_img ? `<figure><img src="${esc(j.start_img)}" alt=""><figcaption>Startbild</figcaption></figure>` : ""}${j.end_img ? `<figure><img src="${esc(j.end_img)}" alt=""><figcaption>Endbild</figcaption></figure>` : ""}</div>` : ""}
          <p class="muted gsmall">Dauert meist 3 bis 6 Minuten. Du kannst die Seite schließen, deine Animation wartet hier auf dich.</p>`;
      } else if (j.status === "vorschau") {
        body = `${player(j.preview, j.raw_video, j.format)}
          <button class="btn gold" data-accept="${j.id}">${ic("i-check")} Akzeptieren</button>
          ${j.tries_left > 0 ? `<button class="btn ghost" data-retry="${j.id}">${ic("i-redo")} Gefällt mir nicht</button><p class="muted gsmall">Noch ${j.tries_left}× kostenlos neu erstellen.</p>` : `<p class="muted gsmall">Die kostenlosen neuen Versuche sind aufgebraucht.</p>`}`;
      } else if (j.status === "finalisieren") {
        body = `<div class="gprog"><div class="gpl"><span>Wird fertiggestellt (flüssigere Bewegung, freistellen)</span><b>${j.progress} %</b></div><div class="gbar"><i style="width:${Math.max(10, j.progress)}%"></i></div></div>`;
      } else if (j.status === "fertig") {
        const nm = `LIVEdream-${(j.schrift || ARTN[j.art] || "Animation").replace(/[^\wäöüÄÖÜß-]+/g, "-")}`;
        body = `${player(j.final_webm, j.final_mp4, j.format)}
          <a class="btn gold" href="${esc(j.final_webm)}?download=${encodeURIComponent(nm)}.webm">${ic("i-down")} Herunterladen (freigestellt, WebM)</a>
          <a class="btn ghost" href="${esc(j.final_mp4)}?download=${encodeURIComponent(nm)}-greenscreen.mp4">${ic("i-down")} Als MP4 auf Greenscreen (für CapCut &amp; Handy)</a>`;
      } else if (j.status === "bezahlung") {
        body = `<div class="gwarn">Die Zahlung ist noch nicht angekommen. Wenn du gerade bezahlt hast, warte ein paar Sekunden. Sonst kannst du die Animation einfach neu bestellen.</div>`;
      } else if (j.status === "abgelehnt") {
        body = `<div class="gwarn">${esc(j.error || "Dieser Wunsch lässt sich leider nicht umsetzen.")} Deine Sekunden sind wieder gutgeschrieben.</div>`;
      } else if (j.status === "fehler") {
        body = `<div class="gwarn">Hier ist technisch etwas schiefgelaufen. Das kostet dich nichts extra.</div><button class="btn" data-restart="${j.id}">${ic("i-redo")} Nochmal starten</button>`;
      }
      return `<article class="panel stack gjob">${head}${body}</article>`;
    }).join("");
  }
  function player(webm, mp4, format) {
    const ar = format.replace(":", " / ");
    return `<div class="gplay" style="aspect-ratio:${ar}"><video autoplay loop muted playsinline>${webm ? `<source src="${esc(webm)}" type='video/webm; codecs="vp9"'>` : ""}${mp4 ? `<source src="${esc(mp4)}" type="video/mp4">` : ""}</video></div>`;
  }
  function bindJobs() {
    view.querySelectorAll("[data-accept]").forEach((b) => (b.onclick = async () => {
      b.disabled = true; try { await jcall("accept", b.dataset.accept); await reload(); toast("Super! Deine Animation wird jetzt fertiggestellt."); } catch (e) { toast(e.message); b.disabled = false; }
    }));
    view.querySelectorAll("[data-restart]").forEach((b) => (b.onclick = async () => {
      b.disabled = true; try { await jcall("restart", b.dataset.restart); await reload(); } catch (e) { toast(e.message); b.disabled = false; }
    }));
    view.querySelectorAll("[data-retry]").forEach((b) => (b.onclick = () => retrySheet(b.dataset.retry)));
  }
  function retrySheet(id) {
    const j = S.jobs.find((x) => x.id === id);
    const el = document.createElement("div"); el.className = "gsheet";
    el.innerHTML = `<div class="panel stack"><button class="gx" aria-label="Schließen">✕</button><span class="eyebrow">Neue Version · noch ${j.tries_left}× kostenlos</span><h2>Was gefällt dir nicht?</h2>
      <p class="muted">Wir bauen komplett neue Start- und Endbilder und ein neues Video. Dein Feedback hilft, es besser zu machen.</p>
      <div class="gpills">${REASONS.map((r) => `<button class="gpill" data-r="${esc(r)}" aria-pressed="false"><b>${esc(r)}</b></button>`).join("")}</div>
      <label class="f" for="g-note">Was genau soll anders werden?<textarea id="g-note" maxlength="600" placeholder="z. B. mehr Gold statt Silber, Schrift größer, mehr Bewegung"></textarea></label>
      <button class="btn" id="g-redo">${ic("i-redo")} Neu erstellen</button></div>`;
    document.body.appendChild(el);
    const close = () => el.remove();
    el.querySelector(".gx").onclick = close; el.onclick = (e) => { if (e.target === el) close(); };
    el.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true")));
    el.querySelector("#g-redo").onclick = async (e) => {
      const reasons = [...el.querySelectorAll('[data-r][aria-pressed="true"]')].map((b) => b.dataset.r), note = el.querySelector("#g-note").value.trim();
      if (!reasons.length && !note) return toast("Wähl mindestens einen Grund oder schreib kurz, was anders sein soll.");
      e.target.disabled = true;
      try { await jcall("retry", id, { reasons, note }); close(); await reload(); toast("Neue Version entsteht ✓"); } catch (er) { toast(er.message); e.target.disabled = false; }
    };
  }

  // ---------- Guthaben ----------
  function creditsHtml(i) {
    const back = new URLSearchParams(location.search).get("kauf");
    return `<div class="stack">
      ${back === "ok" ? `<div class="panel gok">${ic("i-check")} Danke für deinen Kauf! Dein Guthaben ist in wenigen Sekunden da. Die Rechnung kommt per E-Mail.</div>` : ""}
      <div class="panel gbalbig"><span class="eyebrow">Dein Guthaben</span><b>${i.balance} Sekunden</b><small>1 Credit = 1 Sekunde Animation. Credits verfallen nicht.</small></div>
      <div class="sec"><span>Pakete${i.member ? " · Preis für Agentur-Creator" : ""}</span></div>
      <div class="gpacks">${(i.packs || []).map((p) => `<div class="panel gpack"><b>${p.sec} s</b><span class="ap">${eur(p.cent)}</span>${p.cent < p.normal ? `<small><s>${eur(p.normal)}</s></small>` : `<small>${eur(p.cent / p.sec)} / s</small>`}
        <button class="btn small" data-buy="${esc(p.id)}" ${i.pay ? "" : "disabled"}>Zahlungspflichtig kaufen</button></div>`).join("")}</div>
      <p class="muted gsmall">Alle Preise inkl. 19 % MwSt. Bezahlen mit Karte, PayPal, Apple Pay, Google Pay oder Klarna über Stripe. ${i.pay ? "" : "<b>Bezahlen wird gerade eingerichtet.</b>"}
        Nicht genutzte Credits erstatten wir innerhalb von 14 Tagen nach dem Kauf auf Wunsch zurück. <a href="agb-animationen.html" target="_blank">AGB &amp; Widerruf</a></p>
    </div>`;
  }
  function bindCredits() {
    view.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = async () => {
      b.disabled = true; b.textContent = "Öffnet …";
      try { const { url } = await call("checkout", { pack: b.dataset.buy, back: location.origin + location.pathname }); location.href = url; }
      catch (e) { toast(e.message); b.disabled = false; b.textContent = "Zahlungspflichtig kaufen"; }
    }));
  }

  // ---------- Vorschau ohne Server (?demo) ----------
  function demo() {
    const now = new Date().toISOString(), id = (n) => `d${n}000000-0000-0000-0000-000000000000`;
    S.user = { id: "demo" };
    S.info = { balance: 25, member: true, lead: q.get("demo") === "lead", pay: true, ready: true, packs: [{ id: "s10", sec: 10, cent: 1300, normal: 1300 }, { id: "s30", sec: 30, cent: 3600, normal: 4500 }, { id: "s60", sec: 60, cent: 6800, normal: 8500 }, { id: "s120", sec: 120, cent: 12800, normal: 15900 }] };
    S.pub = { single: { 5: 990, 10: 1790 }, ready: true };
    S.jobs = [
      { id: id(1), art: "match", format: "9:16", seconds: 10, schrift: "X2", wish: "X2 mit Lilien und italienischen Elementen, Gold und Marmor", status: "animation", progress: 40, updated_at: new Date(Date.now() - 50000).toISOString(), start_img: "gifts/schluessel.png", end_img: "ani/gs-x2.jpg", tries_left: 2 },
      { id: id(2), art: "danke", format: "9:16", seconds: 10, schrift: "DANKE", wish: "Goldenes Danke mit Herz, edel", status: "vorschau", preview: null, raw_video: "ani/gs-thankyou.mp4", tries_left: 2, updated_at: now },
      { id: id(3), art: "logo", format: "9:16", seconds: 5, schrift: "TEAM NOVA", wish: "Logo-Reveal in Chrom und Lila", status: "fertig", final_webm: null, final_mp4: "ani/gs-logo.mp4", tries_left: 1, updated_at: now },
    ];
    S.all = S.jobs.map((j) => ({ ...j, email: "creator@beispiel.de", attempt: 1 }));
    S.tab = q.get("tab") || "neu";
    if (q.get("demo") === "gast") S.user = null;
    call = async () => { throw new Error("Das ist nur die Vorschau."); };
    render();
  }

  // ---------- Leitung ----------
  function leadHtml() {
    const st = { vorschau: "Vorschau", fertig: "Fertig", fehler: "Fehler", abgelehnt: "Abgelehnt" };
    return `<div class="stack">
      <div class="panel stack"><h2>Sekunden gutschreiben</h2><p class="muted">Zum Beispiel als Geschenk, Gewinn oder Erstattung. Mit Minus ziehst du Sekunden ab. Die Person muss sich einmal im Generator angemeldet haben.</p>
        <label class="f" for="g-gm">E-Mail<input id="g-gm" type="email"></label>
        <div class="actions"><input id="g-gs" type="number" step="1" placeholder="Sekunden, z. B. 10" style="flex:1;min-width:0"><button class="btn small" id="g-grant">Buchen</button></div>
        <label class="f" for="g-gn">Notiz (optional)<input id="g-gn" type="text" maxlength="120"></label></div>
      <div class="sec"><span>Alle Aufträge</span><small>${S.all.length}</small></div>
      ${S.all.map((j) => `<div class="panel glead"><div class="gjh"><b>${esc(j.email)}</b><span class="tag">${esc(st[j.status] || "läuft")}</span></div>
        <p class="gsmall">${esc(ARTN[j.art] || "")} · ${j.format} · ${j.seconds} s · Versuch ${j.attempt}${j.schrift ? ` · „${esc(j.schrift)}“` : ""}</p><p class="muted gsmall">${esc(j.wish)}</p>
        ${j.error ? `<p class="gsmall gerr">${esc(j.error)}</p>` : ""}
        ${j.final_webm || j.preview ? `<a class="gsmall" href="${esc(j.final_webm || j.preview)}" target="_blank">Video ansehen</a>` : ""}</div>`).join("")}
    </div>`;
  }
  function bindLead() {
    $("#g-grant").onclick = async (e) => {
      e.target.disabled = true;
      try { await call("grant", { email: $("#g-gm").value, sec: Number($("#g-gs").value), note: $("#g-gn").value }); toast("Gebucht ✓"); $("#g-gm").value = $("#g-gs").value = $("#g-gn").value = ""; }
      catch (er) { toast(er.message); }
      e.target.disabled = false;
    };
  }

  // ---------- Start ----------
  const q = new URLSearchParams(location.search);
  if (q.has("demo")) { demo(); return; }
  if (q.get("kauf")) S.tab = "guthaben";
  if (q.get("job") && q.get("t")) { gSave(q.get("job"), q.get("t")); S.tab = "meine"; }
  sb.auth.onAuthStateChange((_ev, session) => {
    const u = session?.user ?? null;
    if (u?.id === S.user?.id) return;
    S.user = u; S.info = null;
    if (u) load(); else gload();
  });
  // nach dem Kauf das Guthaben ein paar Mal neu holen (Stripe meldet sich nach wenigen Sekunden)
  if (q.get("kauf") === "ok") [3000, 7000, 15000].forEach((t) => setTimeout(async () => { if (S.user) { try { S.info = await call("info"); render(); } catch {} } }, t));
  sb.auth.getSession().then(({ data }) => { if (!data.session) gload(); });
})();
