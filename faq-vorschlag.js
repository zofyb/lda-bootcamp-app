/* LIVEdream Academy – Fragen-Bot-Vorschläge von Managern (Zofy 8.12.2026, Variante A).
   Manager trägt Frage + Antwort ein, die App zeigt ähnliche vorhandene Fragen (gleicher Wortvergleich wie der Bot).
   Die Leitung gibt frei (Eintrag geht in settings.faq) oder lehnt mit Notiz ab. +20 Manager-Punkte pro Freigabe.
   Datenbank: supabase/update-53-faq-vorschlag.sql */
(() => {
const L = window.LDA_LIB;
const { S, $, esc, ic, toast, fail } = L;
const FV = window.FV = { list: [], noUpd: true, d: null, busy: false };
const PTS = 20;
const WHO = [["alle","Alle"],["creator","Nur Creator"],["staff","Nur Manager & Leitung"]];
const me = () => S.me || {};
const lead = () => S.real?.role === "lead";
const staff = () => ["manager","lead"].includes(me().role);
const preview = () => !!S.viewAs || !!window.__DEMO;
const norm = s => String(s || "").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
const nameOf = e => { const m = L.member(e); return m?.nick || (m?.name || "").split(" ")[0] || "Manager"; };

window.fvLoad = async () => {
  if (!S.me || !staff()) return;
  if (window.__DEMO) { if (!FV._demo) demoFill(); FV.noUpd = false; return; }
  const r = await L.sb.from("faq_vorschlag").select("*").order("at", { ascending: false });
  FV.noUpd = !!r.error; FV.list = r.data || [];
};
function demoFill(){
  FV._demo = true;
  FV.list.push({ id: "dv1", author_email: "lena@demo", q: "Wie lange muss ich live sein, damit ein Tag zählt?", a: "[Demo] Ein Live-Tag zählt, wenn du an dem Tag mindestens die von TikTok geforderte Zeit live warst. Frag im Zweifel deinen Manager.", k: "live tag, gültig, zählt, stunde", who: "creator", status: "offen", at: new Date(Date.now() - 3600e3).toISOString() },
    { id: "dv2", author_email: "lena@demo", q: "Wo sehe ich meine Diamanten vom letzten Monat?", a: "Im LIVE Center unter Einnahmen.", k: "diamanten, monat", who: "creator", status: "ok", at: new Date(Date.now() - 5 * 864e5).toISOString(), decided_at: new Date(Date.now() - 4 * 864e5).toISOString() });
}
const demoChk = () => { if (window.__DEMO && !FV._demo) { demoFill(); FV.noUpd = false; } };

/* Punkte für mxpParts: freigegebene Vorschläge */
window.fvPoints = mgr => FV.noUpd ? 0 : FV.list.filter(x => x.author_email === mgr && x.status === "ok").length * PTS;
window.fvOpen = () => FV.noUpd ? 0 : FV.list.filter(x => x.status === "offen").length;

/* Ähnliche vorhandene Fragen: Bot-Liste (eigene + Standard + Sag's uns) und offene Vorschläge */
function similar(q, k, skipId){
  const text = (q + " " + (k || "")).trim(); if (norm(q).length < 5) return [];
  /* alle Bot-Einträge, egal für wen sie gedacht sind (eigene, Standard, Sag's uns) */
  const D = L.faqData?.() || { items: [], off: [] };
  const pool = D.items.map(f => ({ q: f.q, a: f.a, k: String(f.k || "").split(/[,;]+/).map(x => x.trim().toLowerCase()).filter(Boolean), src: "Im Bot" }))
    .concat((window.LDA_FAQ || []).filter(f => !D.off.includes(f.q)).map(f => ({ q: f.q, a: f.a, k: f.k || [], src: "Im Bot" })))
    .concat((S.questions || []).filter(q => q.published && q.answer).map(q => ({ q: q.body, a: q.answer, k: [], src: "Im Bot (Sag's uns)" })))
    .concat(FV.list.filter(x => x.status === "offen" && x.id !== skipId).map(x => ({ q: x.q, a: x.a, k: String(x.k || "").split(/[,;]+/).map(s => s.trim()).filter(Boolean), src: "Schon vorgeschlagen" })));
  const same = pool.filter(f => norm(f.q) === norm(q));
  const hits = (window.ldaFaqFind?.(text, pool) || []).filter(f => !same.includes(f));
  return same.map(f => ({ ...f, same: true })).concat(hits).slice(0, 3);
}
const simHtml = (xs, title) => !xs.length ? "" : `<div class="fv-sim"><small><b>${title}</b></small>${xs.map(f => `<div class="fv-simrow"><span class="tag">${esc(f.same ? "Gleiche Frage" : f.src)}</span><b>${esc(f.q)}</b><small class="muted">${esc(String(f.a).slice(0, 140))}${String(f.a).length > 140 ? " …" : ""}</small></div>`).join("")}</div>`;

/* ---------- Manager: Vorschlag eintragen (Tab "fv") ---------- */
window.fvView = () => {
  if (!staff()) return "";
  demoChk();
  if (FV.noUpd) return `<div class="panel"><p class="muted" style="margin:0">Diese Funktion kommt mit dem nächsten Update.</p></div>`;
  const d = FV.d || {}, mine = FV.list.filter(x => x.author_email === me().email);
  const st = x => x.status === "ok" ? `<span class="tag ok">Freigegeben · +${PTS}</span>` : x.status === "nein" ? `<span class="tag">Nicht übernommen</span>` : `<span class="tag">Wartet auf Freigabe</span>`;
  return `<div class="stack"><span class="eyebrow">Fragen-Bot</span><h1>Fragen <em>beantworten</em></h1>
    <p class="muted" style="margin:0">Welche Fragen bekommst du von deinen Creatorn immer wieder? Trag Frage und Antwort hier ein. Die Agenturleitung prüft sie, dann beantwortet der Fragen-Bot (das „?“ oben in der App) sie für alle. Für jeden freigegebenen Eintrag bekommst du <b>+${PTS} Punkte</b>.</p></div>
  <div class="panel stack" id="fv-form">
    <label class="f" for="fv-q">Frage<input id="fv-q" type="text" maxlength="160" placeholder="z. B. Wann wird die Live-Belohnung ausgezahlt?" value="${esc(d.q || "")}"></label>
    <div id="fv-simbox">${simHtml(similar(d.q || "", d.k || ""), "Gibt es vielleicht schon:")}</div>
    <label class="f" for="fv-a">Antwort<textarea id="fv-a" rows="4" maxlength="1200" placeholder="Kurz und klar, so wie du es im Chat erklären würdest.">${esc(d.a || "")}</textarea></label>
    <label class="f" for="fv-k">Stichwörter (optional, mit Komma getrennt)<input id="fv-k" type="text" maxlength="300" placeholder="z. B. auszahlung, belohnung, wann" value="${esc(d.k || "")}"></label>
    <small class="muted" style="margin-top:-6px">Wörter, die Creator benutzen könnten, wenn sie danach fragen.</small>
    <label class="f" for="fv-who">Wer bekommt die Antwort?<select id="fv-who">${WHO.map(([v, l]) => `<option value="${v}" ${(d.who || "creator") === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <button class="btn gold" data-fvsend="1">${ic("i-check")} Zur Freigabe schicken</button></div>
  <div class="sec"><span>Deine Vorschläge</span><small>${mine.length}</small></div>
  ${mine.length ? `<div class="list">${mine.map(x => `<div class="row"><div class="head"><b>${esc(x.q)}</b>${st(x)}</div><p class="feedback">${esc(x.a)}</p>${x.status === "nein" && x.note ? `<small class="muted">Notiz der Leitung: ${esc(x.note)}</small>` : ""}${x.status === "offen" ? `<div class="actions"><button class="btn small ghost" data-fvdel="${esc(x.id)}">${FV.del === x.id ? "Wirklich zurückziehen?" : "Zurückziehen"}</button></div>` : ""}</div>`).join("")}</div>`
    : `<div class="panel"><p class="muted" style="margin:0">Noch keine Vorschläge.</p></div>`}`;
};
async function send(){
  const q = $("#fv-q").value.trim(), a = $("#fv-a").value.trim(), k = $("#fv-k").value.trim(), who = $("#fv-who").value;
  if (q.length < 5 || a.length < 5) return toast("Bitte Frage und Antwort eintragen.");
  const sim = similar(q, k);
  if (sim.some(f => f.same)) return toast("Genau diese Frage gibt es schon. Formulier sie anders oder ergänze die vorhandene.");
  if (FV.busy) return; FV.busy = true;
  let row = { id: "local" + Date.now(), author_email: me().email, q, a, k, who, status: "offen", at: new Date().toISOString() };
  if (!preview()) { const r = await L.sb.from("faq_vorschlag").insert({ q, a, k, who }).select().single(); FV.busy = false; if (r.error) return fail(r.error); row = r.data; }
  FV.busy = false; FV.list.unshift(row); FV.d = null;
  toast(sim.length ? "Geschickt. Die Leitung prüft, ob es die Frage schon gibt." : "Zur Freigabe geschickt ✓"); L.render(true);
}
async function withdraw(id){
  if (FV.del !== id) { FV.del = id; return L.render(true); } FV.del = null;
  if (!preview()) { const r = await L.sb.from("faq_vorschlag").delete().eq("id", id); if (r.error) return fail(r.error); }
  FV.list = FV.list.filter(x => x.id !== id); L.render(true);
}

/* ---------- Leitung: Vorschläge freigeben (im Fragen-Bot-Bereich) ---------- */
window.fvLeadBox = () => {
  if (!lead()) return "";
  demoChk();
  if (FV.noUpd) return "";
  const xs = FV.list.filter(x => x.status === "offen"); if (!xs.length) return "";
  const whoL = w => (WHO.find(x => x[0] === w) || WHO[0])[1];
  return `<div class="sec"><span>Vorschläge der Manager</span><small>${xs.length}</small></div>
  <p class="muted" style="margin:-4px 0 0">Prüf Frage und Antwort. Mit „Freigeben“ steht der Eintrag sofort im Bot, und der Manager bekommt ${PTS} Punkte. Die App zeigt dir ähnliche vorhandene Fragen, damit nichts doppelt drin ist.</p>
  <div class="list">${xs.map(x => `<div class="row fv-row"><div class="head"><b>${esc(x.q)}</b><span class="tag">${esc(whoL(x.who))}</span></div>
    <small class="muted">Von ${esc(nameOf(x.author_email))}</small>
    <textarea id="fv-a-${esc(x.id)}" rows="3" maxlength="1200">${esc(x.a)}</textarea>
    ${x.k ? `<small class="muted">Stichwörter: ${esc(x.k)}</small>` : ""}
    ${simHtml(similar(x.q, x.k, x.id), "Ähnlich, bitte prüfen:")}
    <input id="fv-n-${esc(x.id)}" type="text" maxlength="500" placeholder="Notiz bei Ablehnung (optional), z. B. gibt es schon">
    <div class="actions"><button class="btn small gold" data-fvok="${esc(x.id)}" ${S.viewAs ? "disabled" : ""}>Freigeben</button><button class="btn small ghost" data-fvno="${esc(x.id)}" ${S.viewAs ? "disabled" : ""}>Nicht übernehmen</button></div></div>`).join("")}</div>`;
};
async function decide(id, ok){
  const x = FV.list.find(y => y.id === id); if (!x || FV.busy) return;
  const a = ($("#fv-a-" + id)?.value || x.a).trim(), note = ($("#fv-n-" + id)?.value || "").trim();
  if (ok && a.length < 5) return toast("Die Antwort ist zu kurz.");
  FV.busy = true;
  if (ok) {
    const D = L.faqData(); D.items.unshift({ id: "v" + String(id).slice(0, 12), q: x.q, a, k: x.k || "", who: x.who || "alle", by: x.author_email });
    if (!window.__DEMO) { const r = await L.sb.from("settings").upsert({ key: "faq", value: JSON.stringify(D) }, { onConflict: "key" }); if (r.error) { FV.busy = false; return fail(r.error); } }
    S.settings.faq = JSON.stringify(D);
  }
  const upd = { status: ok ? "ok" : "nein", a, note: ok ? null : (note || null) };
  if (!window.__DEMO) { const r = await L.sb.from("faq_vorschlag").update(upd).eq("id", id); if (r.error) { FV.busy = false; return fail(r.error); } }
  Object.assign(x, upd, { decided_at: new Date().toISOString() }); FV.busy = false;
  toast(ok ? `Freigegeben. ${nameOf(x.author_email)} bekommt ${PTS} Punkte.` : "Nicht übernommen."); L.render(true);
}

/* ---------- Eingaben und Klicks ---------- */
document.addEventListener("input", e => {
  if (!e.target.matches?.("#fv-q,#fv-a,#fv-k")) return;
  FV.d = { q: $("#fv-q")?.value || "", a: $("#fv-a")?.value || "", k: $("#fv-k")?.value || "", who: $("#fv-who")?.value || "creator" };
  if (e.target.id !== "fv-a") { const b = $("#fv-simbox"); if (b) b.innerHTML = simHtml(similar(FV.d.q, FV.d.k), "Gibt es vielleicht schon:"); }
});
document.addEventListener("change", e => { if (e.target.id === "fv-who" && FV.d) FV.d.who = e.target.value; });
document.addEventListener("click", e => {
  const t = e.target.closest?.("[data-fvsend],[data-fvdel],[data-fvok],[data-fvno]"); if (!t) return;
  e.preventDefault(); const d = t.dataset;
  if (d.fvsend) return send();
  if (d.fvdel) return withdraw(d.fvdel);
  if (d.fvok) return decide(d.fvok, true);
  if (d.fvno) return decide(d.fvno, false);
});
})();
