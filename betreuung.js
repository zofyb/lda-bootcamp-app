/* LIVEdream Academy – Betreuungsplan (persönliches Mini-Bootcamp) + Manager-Tagesplan (Zofy 7.12.2026, gebaut 8.12.)
   Betreuungsplan: Manager wählt pro Creator Rhythmus (Zahl + Intervall: z. B. 2× am Tag, 3× pro Woche, 1× im Monat), Wochentage, Start und die Reihenfolge
   der Leitfaden-Kapitel. An jedem geplanten Tag steht die nächste Lektion im Tagesplan. Erledigt = 15 Punkte
   (pro Creator und Tag höchstens so viele, wie der Rhythmus erlaubt), ganzer Plan fertig = 100 Bonus.
   Tagesplan: höchstens 3 Aufgaben am Tag (Lektion, Glückwunsch, Kontakt nach 14 Tagen, Creator noch nicht in der App),
   je 10 Punkte, höchstens 30 am Tag. Datenbank: supabase/update-51-betreuung.sql. Nur @handle zeigen, nie Klarnamen. */
(() => {
const L = window.LDA_LIB;
const { S, $, esc, ic, toast, fail, storeGet, storeSet, berlinDay } = L;
const BT = window.BT = { v:"", plans:[], lek:[], tp:[], posts:[], noUpd:true, noPost:true, f:null, busy:new Set(), open:new Set() };
const PTS = { lektion:15, fertig:100, aufgabe:10, maxTag:3, app:10 };
const WD = ["Mo","Di","Mi","Do","Fr","Sa","So"];
const IV = [["tag","am Tag",3],["woche","pro Woche",7],["monat","im Monat",4]];
/* Rhythmus "N/intervall", z. B. "2/tag", "3/woche", "1/monat" (alte Werte taeglich/2x/1x werden mitgelesen) */
const rhOf = r => { const m = /^(\d)\/(tag|woche|monat)$/.exec(r || ""); if (m) return { n: +m[1], iv: m[2] };
  return r === "taeglich" ? { n: 1, iv: "tag" } : r === "2x" ? { n: 2, iv: "woche" } : { n: 1, iv: "woche" }; };
const rhText = r => { const x = rhOf(r); return `${x.n}× ${IV.find(i => i[0] === x.iv)[1]}`; };
const lekMax = p => { const x = rhOf(p.rhythmus); return x.iv === "tag" ? x.n : 1; };
/* Wie viele Wochentage der Manager wählt: pro Woche = N (bei 7 alle), im Monat = 1 Lieblingstag, am Tag = keiner */
const needDays = (n, iv) => iv === "woche" ? (n >= 7 ? 0 : n) : iv === "monat" ? 1 : 0;
const GUIDE = () => window.LDA_GUIDE || [];
const me = () => S.me || {};
const myMail = () => S.real?.email || me().email;
const staff = () => ["manager","lead"].includes(me().role);
const preview = () => !!S.viewAs || !!window.__DEMO;
const today = () => berlinDay(new Date());
const addDays = (ds, n) => { const d = new Date(ds + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const wd = ds => (new Date(ds + "T12:00:00Z").getUTCDay() + 6) % 7;
const dShort = ds => { const d = new Date(ds + "T12:00:00Z"); return `${WD[wd(ds)]} ${d.getUTCDate()}.${d.getUTCMonth() + 1}.`; };
const hOf = e => { const m = L.member(e); return m?.handle ? "@" + L.cleanH(m.handle) : (L.nickOf?.(e) || "Creator"); };
const chap = id => GUIDE().find(c => c.id === id);
const go = v => { BT.v = v; S.tab = "bt"; L.render(); scrollTo(0, 0); };
const myCreators = () => S.members.filter(m => m.role === "creator" && m.manager_email === me().email);

/* ---------- Daten laden (aus refresh in app.js) ---------- */
window.btLoad = async () => {
  if (!S.me) return;
  if (window.__DEMO) { BT.noUpd = false; BT.noPost = false; if (!BT._demo) demoFill(); return; }
  const po = await L.sb.from("betreuung_post").select("*");
  BT.noPost = !!po.error; BT.posts = po.data || [];
  if (!staff()) return;
  const q = t => L.sb.from(t).select("*");
  const [p, l, t] = await Promise.all([ q("betreuungsplan"), q("betreuung_lektion"), q("mgr_tagesplan").gte("day", addDays(today(), -400)) ]);
  BT.noUpd = !!(p.error || l.error || t.error);
  BT.plans = p.data || []; BT.lek = l.data || []; BT.tp = t.data || [];
};
function demoFill(){
  BT._demo = true;
  const c = S.members.filter(m => m.role === "creator" && m.manager_email === "lena@demo");
  if (c[0]) { BT.plans.push({ creator_email: c[0].email, manager_email: "lena@demo", rhythmus: "2/woche", tage: [0, 3], start: addDays(today(), -10), reihenfolge: ["start","app","video","anlauf","licht","zeit"], verschoben_bis: null });
    BT.lek.push({ creator_email: c[0].email, chapter: "start", status: "ok", day: addDays(today(), -10), by_email: "lena@demo" }, { creator_email: c[0].email, chapter: "app", status: "ok", day: addDays(today(), -7), by_email: "lena@demo" });
    BT.posts.push({ id: "dp1", creator_email: c[0].email, manager_email: "lena@demo", chapter: "app", kind: "lektion", body: (window.LDA_LEKTION_WA || {}).app || "", status: "antwort", antwort: "Hab die 2-Schritt-Verifizierung jetzt an. Wo genau finde ich das LIVE Center?", at: new Date(Date.now() - 6 * 864e5).toISOString(), answered_at: new Date(Date.now() - 864e5).toISOString() }); }
  /* Demo-Creator bekommt eine Lektion und eine Einladung von seinem Manager */
  const me0 = S.members.find(m => m.role === "creator" && m.manager_email);
  if (me0 && me0.email !== c[0]?.email) BT.posts.push({ id: "dp2", creator_email: me0.email, manager_email: me0.manager_email, chapter: "video", kind: "lektion", body: (window.LDA_LEKTION_WA || {}).video || "", status: "offen", at: new Date().toISOString() },
    { id: "dp3", creator_email: me0.email, manager_email: me0.manager_email, chapter: "video", kind: "einladung", body: "", status: "offen", at: new Date().toISOString() });
}

/* ---------- Plan-Logik ---------- */
const planOf = e => BT.plans.find(p => p.creator_email === e);
const lekOf = e => BT.lek.filter(x => x.creator_email === e);
const daysOf = p => { const x = rhOf(p.rhythmus); return x.iv === "tag" || (x.iv === "woche" && x.n >= 7) ? [0,1,2,3,4,5,6] : (p.tage || []); };
function planState(p){
  const ls = lekOf(p.creator_email), doneCh = new Set(ls.map(x => x.chapter));
  const order = (p.reihenfolge || []).filter(id => chap(id));
  const open = order.filter(id => !doneCh.has(id));
  const okN = order.filter(id => ls.some(x => x.chapter === id && x.status === "ok")).length;
  const doneN = order.length - open.length;
  if (!open.length) return { order, open, doneN, okN, next: null, due: null, fertig: order.length > 0 };
  let base = p.start || today();
  const lastDay = ls.map(x => x.day).sort().pop(), rh = rhOf(p.rhythmus);
  if (lastDay) { const sameDay = ls.filter(x => x.day === lastDay).length;
    const nx = rh.iv === "monat" ? addDays(lastDay, Math.round(30 / rh.n)) : rh.iv === "tag" && sameDay < rh.n ? lastDay : addDays(lastDay, 1);
    if (nx > base) base = nx; }
  if (p.verschoben_bis && p.verschoben_bis > base) base = p.verschoben_bis;
  const ds = daysOf(p); let due = base;
  for (let i = 0; i < 14 && ds.length && !ds.includes(wd(due)); i++) due = addDays(due, 1);
  return { order, open, doneN, okN, next: open[0], due, fertig: false };
}
const dueToday = () => BT.plans.filter(p => p.manager_email === me().email || (me().role === "manager" && L.member(p.creator_email)?.manager_email === me().email))
  .map(p => ({ p, s: planState(p) })).filter(x => x.s.next && x.s.due <= today());

/* ---------- Punkte (für mxpParts in app.js) ---------- */
window.btPoints = mgr => {
  if (BT.noUpd) return 0;
  const cnt = {}; BT.lek.filter(x => x.by_email === mgr && x.status === "ok").forEach(x => { const k = x.creator_email + "|" + x.day; cnt[k] = (cnt[k] || 0) + 1; });
  const lek = Object.entries(cnt).reduce((a, [k, n]) => { const p = planOf(k.slice(0, k.lastIndexOf("|"))); return a + Math.min(n, p ? lekMax(p) : 1); }, 0) * PTS.lektion;
  const fertig = BT.plans.filter(p => p.manager_email === mgr && planState(p).fertig && planState(p).okN > 0).length * PTS.fertig;
  const perDay = {}; BT.tp.filter(x => x.manager_email === mgr).forEach(x => { perDay[x.day] = Math.min(PTS.maxTag, (perDay[x.day] || 0) + 1); });
  /* 1:1-Gespräch bringt nur die normalen Gesprächspunkte (mxpParts), hier nichts extra. Lektion in der App mit Antwort = 10 */
  const app = BT.posts.filter(x => x.manager_email === mgr && x.kind === "lektion" && (x.status === "antwort" || x.status === "gelesen")).length * PTS.app;
  return lek + fertig + app + Object.values(perDay).reduce((a, b) => a + b, 0) * PTS.aufgabe;
};

/* ---------- Tagesplan ---------- */
function candidates(){
  const out = [], mgr = me().email;
  for (const { p, s } of dueToday()) { const c = chap(s.next); if (!c) continue;
    out.push({ k: `lek:${p.creator_email}:${s.next}`, ic: c.icon || "i-list", t: `Lektion ${c.title} mit ${hOf(p.creator_email)}`, go: `data-btlek="${esc(p.creator_email)}"`, btn: "Öffnen" }); }
  for (const x of BT.posts.filter(x => x.manager_email === mgr && x.status === "antwort").slice(0, 2))
    out.push({ k: `antw:${x.id}`, ic: "i-chat", t: `${hOf(x.creator_email)} hat dir zur Lektion ${chap(x.chapter)?.title || ""} geantwortet`, go: `data-btgo="1"`, btn: "Lesen" });
  try { for (const x of (L.cheerItems?.() || []).slice(0, 2)) out.push({ k: `cheer:${x.e}|${x.ref}`, ic: "i-star", t: `${hOf(x.e)} ${x.what}`, go: `data-cheer="${esc(x.e + "|" + x.ref)}"`, btn: "Gratulieren" }); } catch (e) { console.warn(e); }
  try { const st = L.staleList?.(mgr) || []; const x = st[0];
    if (x) out.push({ k: `kontakt:${x.k}`, ic: "i-chat", t: `Seit über 14 Tagen kein Kontakt mit ${x.k.startsWith("h:") ? "@" + x.k.slice(2) : hOf(x.k)}`, go: x.k.startsWith("h:") ? `data-pend="${esc(x.k.slice(2))}"` : `data-creator="${esc(x.k)}"`, btn: "Ansehen" }); } catch (e) { console.warn(e); }
  try { const pd = L.pendingOf?.(mgr) || []; const r = pd[0];
    if (r) out.push({ k: `app:${L.cleanH(r.handle)}`, ic: "i-user", t: `@${L.cleanH(r.handle)} ist noch nicht in der App. Schreib kurz an.`, go: `data-pend="${esc(L.cleanH(r.handle))}"`, btn: "Ansehen", self: true }); } catch (e) { console.warn(e); }
  return out;
}
function isDone(k){
  if (BT.tp.some(x => x.manager_email === me().email && x.day === today() && x.k === k)) return true;
  const [type, rest] = [k.slice(0, k.indexOf(":")), k.slice(k.indexOf(":") + 1)];
  if (type === "lek") { const [e, ch] = [rest.slice(0, rest.lastIndexOf(":")), rest.slice(rest.lastIndexOf(":") + 1)]; return BT.lek.some(x => x.creator_email === e && x.chapter === ch && x.status === "ok" && x.day === today()); }
  if (type === "cheer") { const [e, ref] = [rest.slice(0, rest.indexOf("|")), rest.slice(rest.indexOf("|") + 1)];
    return (S.cheers || []).some(x => x.from_email === myMail() && x.to_email === e && x.ref === ref); }
  if (type === "antw") return BT.posts.some(x => x.id === rest && x.status === "gelesen");
  if (type === "kontakt") { const at = L.lastContact?.(rest) || 0; return at && berlinDay(new Date(at)) === today(); }
  return false;
}
function todayTasks(){
  const key = "ldb-tp-" + me().email + "-" + today();
  let keep = storeGet(key);
  const cand = candidates();
  if (!Array.isArray(keep)) { keep = cand.slice(0, PTS.maxTag); storeSet(key, keep); }
  else if (keep.length < PTS.maxTag) { const have = new Set(keep.map(x => x.k)); const add = cand.filter(x => !have.has(x.k)).slice(0, PTS.maxTag - keep.length); if (add.length) { keep = keep.concat(add); storeSet(key, keep); } }
  return keep.map(x => ({ ...x, done: isDone(x.k) }));
}
async function markDone(k){
  if (BT.busy.has(k) || BT.tp.some(x => x.manager_email === me().email && x.day === today() && x.k === k)) return;
  if (BT.tp.filter(x => x.manager_email === me().email && x.day === today()).length >= PTS.maxTag) return;
  BT.busy.add(k);
  const row = { manager_email: me().email, day: today(), k };
  if (!preview()) { const r = await L.sb.from("mgr_tagesplan").insert({ k }); if (r.error && !/duplicate|unique|3 Aufgaben/i.test(r.error.message || "")) { BT.busy.delete(k); return console.warn(r.error); } }
  BT.tp.push(row); BT.busy.delete(k);
  L.xpToast?.(PTS.aufgabe); L.render(true);
}
function tpCard(){
  if (S.viewAs && S.real?.role !== "lead") return "";
  const xs = todayTasks(), ch = chances(xs); if (!xs.length && !ch.length) return "";
  xs.filter(x => x.done && !x.self).forEach(x => { if (!BT.tp.some(y => y.manager_email === me().email && y.day === today() && y.k === x.k)) setTimeout(() => markDone(x.k), 0); });
  const n = xs.filter(x => x.done).length;
  return `<div class="panel stack bt-tp"><div class="bt-head"><div><span class="eyebrow">Dein Tagesplan</span><h2>${n === xs.length ? "Alles erledigt für heute" : "Heute für dich"}</h2></div><span class="bt-cnt">${n}/${xs.length}</span></div>
    ${xs.map(x => `<div class="bt-task ${x.done ? "done" : ""}"><span class="bt-ic">${x.done ? "✓" : ic(x.ic)}</span><span class="bt-t">${esc(x.t)}</span>
      ${x.done ? `<small class="muted">+${PTS.aufgabe}</small>` : `<span class="bt-bt"><button class="btn small" ${x.go}>${esc(x.btn)}</button>${x.self ? `<button class="btn ghost small" data-btself="${esc(x.k)}">Angeschrieben</button>` : ""}</span>`}</div>`).join("")}
    ${xs.length ? `<small class="muted">Jede erledigte Aufgabe bringt ${PTS.aufgabe} Punkte, höchstens ${PTS.maxTag} am Tag.</small>` : ""}
    ${ch.length ? `<div class="bt-chance"><span class="eyebrow">Heute noch möglich</span>${ch.map(c => `<button class="bt-crow" ${c.go}><span class="bt-ic">${ic(c.ic)}</span><span class="bt-t">${esc(c.t)}</span><span class="bt-pts">${esc(c.pts)}</span></button>`).join("")}</div>` : ""}</div>`;
}

/* „Heute noch möglich“: alles, was gerade offen ist und Punkte bringt (ohne das, was schon im Tagesplan steht) */
function chances(xs){
  const out = [], inPlan = new Set(xs.map(x => x.k));
  const due = dueToday().filter(({ p, s }) => !inPlan.has(`lek:${p.creator_email}:${s.next}`)).length;
  if (due) out.push({ ic: "i-cal", t: `${due} weitere ${due === 1 ? "Lektion" : "Lektionen"} fällig`, pts: `+${PTS.lektion} je Lektion`, go: `data-btgo="1"` });
  try { out.push(...(L.mgrChances?.(me().email) || [])); } catch (e) { console.warn(e); }
  const without = myCreators().filter(c => !planOf(c.email)).length;
  if (without) out.push({ ic: "i-list", t: `Betreuungsplan für ${without} ${without === 1 ? "Creator" : "Creator"} einrichten`, pts: `+${PTS.lektion} je Lektion`, go: `data-btgo="1"` });
  if (window.fvView) out.push({ ic: "i-chat", t: "Häufige Frage für den Fragen-Bot eintragen", pts: "+20 nach Freigabe", go: `data-tab="fv"` });
  return out;
}

/* ---------- Start-Karten (Manager) ---------- */
const demoChk = () => { if (window.__DEMO && !BT._demo) { BT.noUpd = false; BT.noPost = false; demoFill(); } };
window.btStart = () => {
  if (me().role !== "manager") return "";
  demoChk();
  if (BT.noUpd && !window.__DEMO) return "";
  const without = myCreators().filter(c => !planOf(c.email));
  const setup = without.length ? `<button class="panel bt-setup" data-btgo="1"><span class="bt-ic">${ic("i-cal")}</span><span><b>Betreuungsplan einrichten</b><small class="muted">${without.length} ${without.length === 1 ? "Creator hat" : "Creator haben"} noch keinen Plan. Strukturiert betreuen und jeden Schritt für Schritt voranbringen.</small></span>${ic("i-chev")}</button>` : "";
  return tpCard() + setup;
};

/* ---------- Ansicht (Tab "bt") ---------- */
window.btView = () => {
  if (!staff()) return "";
  demoChk();
  if (BT.noUpd && !window.__DEMO) return `<div class="panel"><p class="muted" style="margin:0">Der Betreuungsplan kommt mit dem nächsten Update.</p></div>`;
  if (BT.v.startsWith("edit:")) return editView(BT.v.slice(5));
  if (BT.v.startsWith("lek:")) return lekView(BT.v.slice(4));
  const cs = myCreators().sort((a, b) => hOf(a.email).localeCompare(hOf(b.email)));
  const row = c => { const p = planOf(c.email);
    if (!p) return `<div class="bt-row"><span style="flex:1"><b>${esc(hOf(c.email))}</b><small class="muted">Noch kein Plan</small></span><button class="btn small gold" data-btedit="${esc(c.email)}">Einrichten</button></div>`;
    const s = planState(p), n = s.order.length, pct = n ? Math.round(s.doneN / n * 100) : 0;
    return `<div class="bt-row"><span style="flex:1"><b>${esc(hOf(c.email))}</b><small class="muted">${s.fertig ? "Plan fertig 🎉" : `${esc(rhText(p.rhythmus))} · ${s.doneN} von ${n} Lektionen · nächste: ${esc(chap(s.next)?.title || "")}, ${s.due <= today() ? "heute" : dShort(s.due)}`}</small>
      <span class="lvbar"><i style="width:${pct}%"></i></span></span><span class="bt-bt">${!s.fertig && s.due <= today() ? `<button class="btn small" data-btlek="${esc(c.email)}">Lektion</button>` : ""}<button class="btn ghost small" data-btedit="${esc(c.email)}">Ändern</button></span></div>`; };
  return `<div class="stack"><span class="eyebrow">Betreuung</span><h1>Dein <em>Betreuungsplan</em></h1>
    <p class="muted" style="margin:0">Für eine feste, strukturierte Betreuung: Du legst Rhythmus und Themen fest, die App sagt dir, wann welche Lektion dran ist. So bringst du jeden Creator Schritt für Schritt voran. Jede Lektion bringt ${PTS.lektion} Punkte, ein fertiger Plan ${PTS.fertig} extra.</p></div>
    ${answersBox()}
    <div class="panel stack bt-list">${cs.length ? cs.map(row).join("") : `<p class="muted" style="margin:0">Dir sind noch keine Creator zugeordnet.</p>`}</div>`;
};
function defOrder(e){
  const st = id => L.guideStat?.(e, id);
  return GUIDE().filter(c => c.items.some(([id]) => !st(id))).map(c => c.id);
}
function editView(e){
  const p = planOf(e);
  if (!BT.f || BT.f.e !== e) { const x = rhOf(p?.rhythmus || "1/woche"); BT.f = { e, n: x.n, iv: x.iv, tage: new Set(p?.tage?.length < 7 ? p.tage : [wd(today())]), start: p?.start || today(), order: p ? [...p.reihenfolge] : defOrder(e) }; }
  const f = BT.f, need = needDays(f.n, f.iv), maxN = IV.find(i => i[0] === f.iv)[2];
  const all = GUIDE(), inOrder = f.order.map(chap).filter(Boolean), rest = all.filter(c => !f.order.includes(c.id));
  const nm = esc(hOf(e));
  return `<div class="stack bt-intro"><span class="eyebrow">Betreuungsplan einrichten</span><h1>${nm}</h1>
    <p class="muted" style="margin:0">Hier legst du fest, wie du ${nm} in den nächsten Wochen betreust. Jedes Treffen ist eine <b>Lektion</b> zu einem Thema aus dem Leitfaden, zum Beispiel Licht oder Anlaufvideo. Du besprichst die Punkte im Gespräch, per Sprachnachricht oder Video-Call und hakst sie ab.</p>
    <p class="muted" style="margin:0">Am geplanten Tag erinnert dich dein Tagesplan auf der Startseite: „Lektion … mit ${nm}“.</p></div>
    <div class="panel stack bt-form"><div class="bt-q"><b>1. Wie oft machst du eine Lektion mit ${nm}?</b><div class="bt-pick"><label class="f"><select id="bt-n" aria-label="Wie oft">${Array.from({ length: maxN }, (_, i) => `<option value="${i + 1}" ${f.n === i + 1 ? "selected" : ""}>${i + 1}×</option>`).join("")}</select></label>
        <label class="f"><select id="bt-iv" aria-label="Zeitraum">${IV.map(([k, t]) => `<option value="${k}" ${f.iv === k ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
        <small class="muted">${f.iv === "tag" ? (f.n > 1 ? `Jeden Tag bis zu ${f.n} Lektionen.` : "Jeden Tag eine Lektion.") : f.iv === "monat" ? `Etwa alle ${Math.round(30 / f.n)} Tage eine Lektion, immer an deinem Wochentag.` : f.n >= 7 ? "Jeden Tag eine Lektion." : `${f.n} Lektion${f.n > 1 ? "en" : ""} pro Woche, an festen Tagen.`}</small></div>
      ${need ? `<div class="bt-q"><b>2. ${f.iv === "monat" ? "An welchem Wochentag am liebsten?" : need > 1 ? `An welchen Wochentagen? (${need} Tage wählen)` : "An welchem Wochentag?"}</b><div class="chips">${WD.map((t, i) => `<button class="chip ${f.tage.has(i) ? "on" : ""}" data-btwd="${i}">${t}</button>`).join("")}</div></div>` : ""}
      <div class="bt-q"><b>${need ? "3" : "2"}. Ab wann?</b><label class="f" for="bt-start"><input id="bt-start" type="date" value="${esc(f.start)}"></label></div></div>
    <div class="panel stack bt-form"><b>${need ? "4" : "3"}. Welche Themen, in welcher Reihenfolge?</b><small class="muted">Eine Lektion pro Thema. Vorausgewählt sind alle Kapitel aus dem Leitfaden, die bei ${nm} noch nicht ganz abgehakt sind. Mit den Pfeilen änderst du die Reihenfolge, mit ✕ nimmst du ein Thema raus.</small>
      ${inOrder.map((c, i) => `<div class="bt-ord"><span class="bt-ic">${ic(c.icon)}</span><span style="flex:1">${i + 1}. ${esc(c.title)}</span>
        <button class="rx" data-btup="${i}" aria-label="Nach oben" ${i ? "" : "disabled"}>↑</button><button class="rx" data-btdn="${i}" aria-label="Nach unten" ${i < inOrder.length - 1 ? "" : "disabled"}>↓</button><button class="rx" data-btrm="${c.id}" aria-label="Entfernen">✕</button></div>`).join("") || `<p class="muted" style="margin:0">Noch kein Thema gewählt.</p>`}
      ${rest.length ? `<small class="muted">Dazunehmen:</small><div class="chips">${rest.map(c => `<button class="chip" data-btadd="${c.id}">+ ${esc(c.title)}</button>`).join("")}</div>` : ""}</div>
    <button class="btn gold" data-btsave="1">${ic("i-check")} Plan speichern</button>
    ${p ? `<button class="btn ghost" data-btdel="${esc(e)}">Plan löschen</button>` : ""}
    <button class="btn ghost" data-btback="1">Zurück</button>`;
}
function lekView(e){
  const p = planOf(e); if (!p) return `<p class="muted">Kein Plan gefunden.</p>`;
  const s = planState(p), c = chap(s.next);
  if (!c) return `<div class="panel"><h2>Plan fertig 🎉</h2><p class="muted" style="margin:0">Alle Lektionen mit ${esc(hOf(e))} sind durch.</p></div><button class="btn ghost" data-btback="1">Zurück</button>`;
  const st = id => L.guideStat?.(e, id);
  return `<div class="stack bt-intro"><span class="eyebrow">Lektion ${s.doneN + 1} von ${s.order.length} · ${esc(hOf(e))}</span><h1>${esc(c.title)}</h1>
    <p class="muted" style="margin:0">Geh die Punkte mit ${esc(hOf(e))} durch, im Gespräch, per Sprachnachricht oder Video-Call. Hak ab, was besprochen ist (★ = wusste es schon).</p></div>
    <div class="panel stack"><span class="lvbar"><i style="width:${Math.round(s.doneN / Math.max(1, s.order.length) * 100)}%"></i></span>
    ${c.items.map(([id, t]) => { const v = st(id);
      return `<div class="gi ${v || ""}"><span>${esc(t)}</span><span class="gbtns"><button class="gb ${v === "done" ? "on" : ""}" data-gset="${id}" data-gst="done" data-who="${esc(e)}" aria-label="besprochen">✓</button><button class="gb k ${v === "known" ? "on" : ""}" data-gset="${id}" data-gst="known" data-who="${esc(e)}" aria-label="wusste es schon">★</button></span></div>`; }).join("")}</div>
    ${waBox(c.id, e)}
    <div class="bt-actions"><button class="btn gold" data-btok="${esc(e)}">${ic("i-check")} Lektion erledigt · +${PTS.lektion}</button>
      <div class="bt-two"><button class="btn ghost" data-btlater="${esc(e)}">Auf morgen</button><button class="btn ghost" data-btskip="${esc(e)}">Überspringen</button></div></div>`;
}

/* Fertige WhatsApp-Nachricht zur Lektion (lektion-wa.js): bearbeitbar, kopieren oder direkt in WhatsApp öffnen */
function waBox(id, e){
  const t = (window.LDA_LEKTION_WA || {})[id]; if (!t) return "";
  const gaps = /\[[^\]]+\]/.test(t), nm = esc(hOf(e));
  const inv = postOf(e, id, "einladung"), lp = postOf(e, id, "lektion");
  const invState = !inv ? "" : invBooked(inv) ? `<small class="bt-ok">${ic("i-check")} ${nm} hat einen Termin gebucht.</small>`
    : `<small class="bt-ok">${ic("i-check")} In der App eingeladen am ${dShort(L.berlinDay(new Date(inv.at)))} Wartet, bis ${nm} einen Termin bucht.</small>`;
  const lekState = !lp ? "" : lp.status === "offen" ? `<small class="bt-ok">${ic("i-check")} In der App geschickt. Wartet auf die Antwort von ${nm}.</small>`
    : `<div class="bt-ans"><small class="muted">Antwort von ${nm}:</small><p>${esc(lp.antwort || "")}</p>${lp.status === "antwort" ? `<button class="btn small ghost" data-btread="${esc(lp.id)}">Gelesen</button>` : ""}</div>`;
  const app = !BT.noPost && (!S.viewAs || !!window.__DEMO);
  return `<div class="stack bt-wege"><span class="eyebrow">Wähl einen Weg</span>
    <p class="muted" style="margin:0">Entweder ein 1:1-Gespräch oder du schickst die Lektion direkt. Alles, was über die App läuft, bringt mehr Punkte.</p>
    <div class="panel stack bt-wa"><div class="bt-weg"><b>Weg 1: 1:1-Gespräch</b><span class="bt-pts">meiste Punkte</span></div>
      <small class="muted">Du erklärst das Thema per Anruf oder Video-Call. So merkst du, ob alles verstanden ist und welche Fragen es gibt.</small>
      ${invState || (app ? `<button class="btn gold" data-btpost="einladung" data-btid="${esc(id)}" data-bte="${esc(e)}">${ic("i-clock")} In der App einladen</button>
      <small class="muted">${nm} bekommt die Einladung auf die Startseite und bucht einen Termin bei dir.</small>` : "")}
      <button class="btn ghost" data-btinvite="${esc(id)}">${ic("i-chat")} Per WhatsApp vereinbaren</button>
      <small class="bt-info">${ic("i-star")}<span>Für das Gespräch gibt es die normalen Gesprächspunkte, keine Extrapunkte. Trag es wie immer als Gespräch ein: <b>50</b>, wenn ${nm} es in der App bestätigt, sonst <b>20</b> (einmal pro Creator und Monat).</span></small></div>
    <div class="bt-or"><span>oder</span></div>
    <div class="panel stack bt-wa"><div class="bt-weg"><b>Weg 2: Lektion direkt schicken</b></div>
      <small class="muted">Die wichtigsten Punkte zum Lesen. Du kannst den Text hier noch ändern.${gaps ? " <b>Ergänze vorher die Stellen in [eckigen Klammern].</b>" : ""}</small>
      <textarea id="bt-wa" rows="9">${esc(lp?.body || t)}</textarea>
      ${lekState || (app ? `<button class="btn" data-btpost="lektion" data-btid="${esc(id)}" data-bte="${esc(e)}">${ic("i-learn")} In der App schicken · +${PTS.app}</button>
      <small class="muted">${nm} muss dir dazu schreiben, was verstanden ist oder welche Frage es noch gibt. Erst mit dieser Antwort bekommst du die Punkte.</small>` : "")}
      <div class="bt-two"><button class="btn ghost" data-btwacopy="1">${ic("i-list")} Kopieren</button><button class="btn ghost" data-btwaopen="1">${ic("i-chat")} WhatsApp</button></div></div>
    <small class="muted">Per WhatsApp gibt es keine Extrapunkte, weil die App nicht sieht, ob etwas angekommen ist. Wenn die Lektion besprochen ist, tippst du unten auf „Lektion erledigt“ (+${PTS.lektion}).</small></div>`;
}
/* 1:1 über die App: zählt, wenn der Creator nach der Einladung einen Termin beim Manager gebucht hat */
const invBooked = x => (S.bk || []).some(b => b.creator_email === x.creator_email && b.owner_email === x.manager_email && b.created_at && b.created_at > x.at);
const postOf = (e, ch, kind) => BT.posts.find(x => x.creator_email === e && x.chapter === ch && x.kind === kind);
async function sendPost(kind, ch, e){
  const k = kind + ch + e; if (BT.busy.has(k) || postOf(e, ch, kind)) return; BT.busy.add(k);
  const row = { creator_email: e, chapter: ch, kind, body: kind === "lektion" ? ($("#bt-wa")?.value || "").slice(0, 4000) : "" };
  let saved = { ...row, id: "local" + Date.now(), manager_email: me().email, status: "offen", at: new Date().toISOString() };
  if (!preview()) { const r = await L.sb.from("betreuung_post").insert(row).select().single(); if (r.error) { BT.busy.delete(k); return fail(r.error); } saved = r.data; }
  BT.posts.push(saved); BT.busy.delete(k);
  toast(kind === "lektion" ? `Lektion an ${hOf(e)} geschickt.` : `${hOf(e)} ist zum 1:1 eingeladen.`); L.render(true);
}
async function markRead(id){
  const x = BT.posts.find(p => p.id === id); if (!x) return;
  if (!preview()) { const r = await L.sb.from("betreuung_post").update({ status: "gelesen" }).eq("id", id); if (r.error) return fail(r.error); }
  x.status = "gelesen"; L.render(true);
}
/* Antworten der Creator (Übersicht im Tab Betreuungsplan) */
function answersBox(){
  const xs = BT.posts.filter(x => x.kind === "lektion" && x.status === "antwort" && (x.manager_email === me().email || L.member(x.creator_email)?.manager_email === me().email));
  if (!xs.length) return "";
  return `<div class="panel stack bt-list"><span class="eyebrow">Antworten deiner Creator</span>${xs.map(x => `<div class="bt-ans"><small class="muted">${esc(hOf(x.creator_email))} zur Lektion ${esc(chap(x.chapter)?.title || "")}:</small><p>${esc(x.antwort || "")}</p><button class="btn small ghost" data-btread="${esc(x.id)}">Gelesen</button></div>`).join("")}</div>`;
}

/* ---------- Creator: Lektion und 1:1-Einladung vom Manager auf der Startseite ---------- */
const waFmt = t => esc(t).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/(^|\s)_([^_\n]+)_/g, "$1<i>$2</i>").replace(/\n/g, "<br>");
const TRIVIAL = /^(ok(ay)?|erledigt|verstanden|gelesen|danke|ja|passt|alles klar|super|top|gut)[\s.!👍]*$/i;
window.btCreatorStart = () => {
  if (me().role !== "creator" || BT.noPost) return "";
  if (window.__DEMO && !BT._demo) { BT.noUpd = false; BT.noPost = false; demoFill(); }
  const mine = BT.posts.filter(x => x.creator_email === me().email && x.status === "offen");
  const mgrName = x => { const m = L.member(x.manager_email); return esc(m?.nick || (m?.name || "").split(" ")[0] || "Dein Manager"); };
  const booked = x => (S.bk || []).some(b => b.creator_email === me().email && b.created_at && b.created_at > x.at);
  const hidden = x => storeGet("ldb-btinv-" + x.id);
  return mine.filter(x => x.kind === "einladung" && !booked(x) && !hidden(x)).map(x => `<div class="panel stack bt-cpost"><span class="eyebrow">Einladung zum 1:1</span>
      <b>${mgrName(x)} möchte mit dir über <em>${esc(chap(x.chapter)?.title || "dein nächstes Thema")}</em> sprechen.</b>
      <small class="muted">Etwa 15 Minuten, per Anruf oder Video-Call. Du kannst alle Fragen stellen.</small>
      <div class="bt-two"><button class="btn" data-tab="termine">${ic("i-clock")} Termin buchen</button><button class="btn ghost" data-btinvhide="${esc(x.id)}">Schreib ich direkt</button></div></div>`).join("")
  + mine.filter(x => x.kind === "lektion").map(x => { const op = BT.open.has(x.id);
    return `<div class="panel stack bt-cpost"><span class="eyebrow">Lektion von ${mgrName(x) === "Dein Manager" ? "deinem Manager" : mgrName(x)}</span><b>${esc(chap(x.chapter)?.title || "")}</b>
      ${op ? `<div class="bt-body">${waFmt(x.body)}</div>` : `<button class="btn ghost small" data-btopen="${esc(x.id)}">Lektion lesen</button>`}
      ${op ? `<label class="f"><span>Deine Antwort an ${mgrName(x) === "Dein Manager" ? "deinen Manager" : mgrName(x)}</span><textarea id="bt-ans-${esc(x.id)}" rows="3" placeholder="Was nimmst du mit? Oder welche Frage hast du noch?"></textarea></label>
      <small class="muted">Schreib ein, zwei Sätze. Nur „ok“ oder „erledigt“ reicht nicht.</small>
      <button class="btn gold" data-btans="${esc(x.id)}">Antwort senden</button>` : ""}</div>`; }).join("");
};
async function sendAnswer(id){
  const x = BT.posts.find(p => p.id === id); const a = $("#bt-ans-" + id); if (!x || !a) return;
  const t = a.value.trim();
  if (t.length < 15 || TRIVIAL.test(t)) return toast("Schreib deinem Manager ein, zwei Sätze: Was hast du verstanden, oder welche Frage hast du?");
  if (!preview()) { const r = await L.sb.from("betreuung_post").update({ status: "antwort", antwort: t.slice(0, 1000) }).eq("id", id); if (r.error) return fail(r.error); }
  x.status = "antwort"; x.antwort = t; x.answered_at = new Date().toISOString(); BT.open.delete(id);
  toast("Danke! Deine Antwort ist bei deinem Manager."); L.render(true);
}

async function waCopy(){
  const a = $("#bt-wa"); if (!a) return;
  try { await navigator.clipboard.writeText(a.value); toast("Nachricht kopiert. Jetzt in WhatsApp einfügen."); }
  catch { a.select(); document.execCommand?.("copy"); toast("Nachricht markiert. Bitte kopieren."); }
}
const inviteText = id => `Ich möchte mit dir in einem kurzen 1:1-Gespräch über *${chap(id)?.title || "dein nächstes Thema"}* sprechen (ca. 15 Minuten). Ich erkläre dir das Wichtigste und du kannst alle Fragen stellen.

Buch dir einfach einen Termin bei mir in der App: *Start > 1:1-Termin*
https://lda-bootcamp.netlify.app

Oder schreib mir, wann es dir passt.`;
const waInvite = id => window.open("https://wa.me/?text=" + encodeURIComponent(inviteText(id)), "_blank", "noopener");
const waOpen = () => { const a = $("#bt-wa"); if (a) window.open("https://wa.me/?text=" + encodeURIComponent(a.value), "_blank", "noopener"); };

/* ---------- Speichern ---------- */
async function savePlan(){
  const f = BT.f; if (!f) return;
  const need = needDays(f.n, f.iv);
  if (need && f.tage.size !== need) return toast(need > 1 ? `Wähl genau ${need} Tage.` : "Wähl genau 1 Tag.");
  if (!f.order.length) return toast("Wähl mindestens ein Thema.");
  f.start = $("#bt-start")?.value || f.start;
  const row = { creator_email: f.e, manager_email: planOf(f.e)?.manager_email || me().email, rhythmus: `${f.n}/${f.iv}`, tage: need ? [...f.tage].sort() : [0,1,2,3,4,5,6], start: f.start, reihenfolge: f.order, verschoben_bis: null };
  if (!preview()) { const r = await L.sb.from("betreuungsplan").upsert(row, { onConflict: "creator_email" }).select().single(); if (r.error) return fail(r.error); Object.assign(row, r.data); }
  BT.plans = BT.plans.filter(p => p.creator_email !== f.e).concat(row); BT.f = null;
  toast("Plan gespeichert."); go("");
}
async function lekSet(e, status){
  const p = planOf(e), s = p && planState(p); if (!s?.next) return;
  if (status === "ok" && BT.lek.filter(x => x.creator_email === e && x.day === today() && x.status === "ok").length >= lekMax(p)) return toast("Für heute sind die Lektionen mit diesem Creator geschafft. Die nächste kommt am nächsten Plantag.");
  const row = { creator_email: e, chapter: s.next, status, day: today(), by_email: myMail() };
  if (!preview()) { const r = await L.sb.from("betreuung_lektion").insert({ creator_email: e, chapter: s.next, status, day: today(), by_email: myMail() }); if (r.error) return fail(r.error); }
  BT.lek.push(row);
  if (status === "ok") { L.xpToast?.(PTS.lektion); L.confetti?.();
    const k = `lek:${e}:${s.next}`; if (todayTasks().some(x => x.k === k)) await markDone(k);
    if (planState(p).fertig) toast(`Plan mit ${hOf(e)} fertig! +${PTS.fertig} Bonus`); }
  else toast("Übersprungen.");
  go("");
}
async function later(e){
  const p = planOf(e); if (!p) return;
  const tm = addDays(today(), 1);
  if (!preview()) { const r = await L.sb.from("betreuungsplan").update({ verschoben_bis: tm }).eq("creator_email", e); if (r.error) return fail(r.error); }
  p.verschoben_bis = tm;
  const s = planState(p); toast(`Verschoben auf ${dShort(s.due)}.`); go("");
}
async function delPlan(e){
  if (!confirmDel(e)) return;
  if (!preview()) { const r = await L.sb.from("betreuungsplan").delete().eq("creator_email", e); if (r.error) return fail(r.error); }
  BT.plans = BT.plans.filter(p => p.creator_email !== e); BT.f = null; toast("Plan gelöscht."); go("");
}
function confirmDel(e){ if (BT._del === e) { BT._del = null; return true; } BT._del = e; toast("Zum Löschen nochmal tippen."); return false; }

/* ---------- Klicks ---------- */
document.addEventListener("click", e => { const t = e.target.closest?.("[data-btv]"); if (t) BT.v = t.dataset.btv; }, true);
document.addEventListener("click", async e => {
  const t = e.target.closest?.("[data-btgo],[data-btedit],[data-btlek],[data-btback],[data-btwd],[data-btup],[data-btdn],[data-btrm],[data-btadd],[data-btsave],[data-btdel],[data-btok],[data-btskip],[data-btlater],[data-btself],[data-btwacopy],[data-btwaopen],[data-btinvite],[data-btpost],[data-btread],[data-btans],[data-btopen],[data-btinvhide]");
  if (!t) return; const d = t.dataset; e.preventDefault();
  if (BT.f && $("#bt-start")) BT.f.start = $("#bt-start").value || BT.f.start;
  if (d.btgo) return go("");
  if (d.btedit) { BT.f = null; return go("edit:" + d.btedit); }
  if (d.btlek) return go("lek:" + d.btlek);
  if (d.btback) { BT.f = null; return go(""); }
  if (d.btself) return markDone(d.btself);
  if (d.btsave) return savePlan();
  if (d.btdel) return delPlan(d.btdel);
  if (d.btok) return lekSet(d.btok, "ok");
  if (d.btskip) return lekSet(d.btskip, "skip");
  if (d.btlater) return later(d.btlater);
  if (d.btwacopy) return waCopy();
  if (d.btwaopen) return waOpen();
  if (d.btinvite) return waInvite(d.btinvite);
  if (d.btpost) return sendPost(d.btpost, d.btid, d.bte);
  if (d.btread) return markRead(d.btread);
  if (d.btans) return sendAnswer(d.btans);
  if (d.btopen) { BT.open.add(d.btopen); return L.render(true); }
  if (d.btinvhide) { storeSet("ldb-btinv-" + d.btinvhide, 1); return L.render(true); }
  const f = BT.f; if (!f) return;
  if (d.btwd != null) { const i = +d.btwd, need = Math.max(1, needDays(f.n, f.iv)); if (f.tage.has(i)) f.tage.delete(i); else { f.tage.add(i); while (f.tage.size > need) f.tage.delete([...f.tage][0]); } }
  if (d.btup != null) { const i = +d.btup; if (i > 0) [f.order[i - 1], f.order[i]] = [f.order[i], f.order[i - 1]]; }
  if (d.btdn != null) { const i = +d.btdn; if (i < f.order.length - 1) [f.order[i + 1], f.order[i]] = [f.order[i], f.order[i + 1]]; }
  if (d.btrm) f.order = f.order.filter(x => x !== d.btrm);
  if (d.btadd) f.order.push(d.btadd);
  L.render(true);
});
document.addEventListener("change", e => {
  const f = BT.f; if (!f || !e.target.matches?.("#bt-n,#bt-iv")) return;
  if ($("#bt-start")) f.start = $("#bt-start").value || f.start;
  if (e.target.id === "bt-n") f.n = +e.target.value;
  else { f.iv = e.target.value; f.n = Math.min(f.n, IV.find(i => i[0] === f.iv)[2]); }
  const need = Math.max(1, needDays(f.n, f.iv)); while (f.tage.size > need) f.tage.delete([...f.tage][0]);
  L.render(true);
});
})();
