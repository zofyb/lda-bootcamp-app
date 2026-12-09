/* Drag & Drop für jedes Upload-Feld in der App (Zofy 9.12.: „bei allem, was ich hochladen möchte“).
   Statt für jedes Feld eigenen Code: Zieht man Dateien über die App, leuchten alle Stellen auf, an denen man sie ablegen kann.
   Abgelegt wird in das Dateifeld dieser Stelle, danach läuft genau derselbe Ablauf wie beim normalen Auswählen
   (das Feld bekommt die Dateien und meldet „change“). So funktionieren Kalender-Bilder, Akademie-Inhalte, Extras, Handouts,
   Lehrvideos, Profilbilder, Nachweise, App-Meldungen, Backstage-/TikTok-Listen usw. ohne Sonderfälle.
   Ablagestelle = das Label (Knopf/Feld) mit einem Dateifeld darin oder per for="…" verbunden. Für Formular-Felder (label.f)
   zählt auch das ganze Kästchen (Panel/Pop-up) drumherum, wenn dort nur dieses eine Dateifeld ist.
   Daneben fallen gelassene Dateien öffnet der Browser nicht mehr (sonst wäre die App weg). */
(() => {
  const toast = m => (window.LDA_LIB?.toast ? window.LDA_LIB.toast(m) : console.log(m));
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes("Files");
  const fileIn = lab => {
    if (!lab) return null;
    const i = lab.querySelector('input[type="file"]') || (lab.htmlFor && document.getElementById(lab.htmlFor));
    return i && i.type === "file" && !i.disabled ? i : null;
  };
  /* Ablagestelle + Dateifeld zum Element unter der Maus */
  function zoneOf(el){
    if (!el?.closest || el.closest("#bs-drop")) return null;          /* Backstage-Upload hat schon sein eigenes Ablegen */
    const lab = el.closest("label"), i = fileIn(lab);
    if (i) return { z: lab, i };
    const box = el.closest(".panel, #sheet .sheet-in, #sheet .card, .calform");
    if (box){
      const ins = [...box.querySelectorAll('input[type="file"]')].filter(x => !x.disabled);
      if (ins.length === 1 && ins[0].closest("label.f, label.drop")) return { z: ins[0].closest("label") || box, i: ins[0] };
    }
    return null;
  }
  /* passt die Datei zu accept="image/*,video/*,.pdf" usw.? */
  function fits(f, acc){
    if (!acc) return true;
    const n = (f.name || "").toLowerCase(), t = (f.type || "").toLowerCase();
    return acc.split(",").map(a => a.trim().toLowerCase()).filter(Boolean).some(a =>
      a.startsWith(".") ? n.endsWith(a) : a.endsWith("/*") ? t.startsWith(a.slice(0, -1)) : t === a);
  }
  let marked = false, over = null, leaveT = null;
  function mark(on){
    if (on === marked) return; marked = on;
    document.body.classList.toggle("dragfiles", on);
    document.querySelectorAll(".dz").forEach(x => x.classList.remove("dz", "over"));
    if (on) document.querySelectorAll('input[type="file"]').forEach(i => {
      if (i.disabled || i.closest("#bs-drop")) return;
      const lab = i.closest("label") || (i.id && document.querySelector(`label[for="${CSS.escape(i.id)}"]`));
      if (lab && lab.offsetParent !== null) lab.classList.add("dz");
    });
  }
  function setOver(z){ if (over === z) return; over?.classList.remove("over"); over = z; z?.classList.add("over"); }

  addEventListener("dragenter", e => { if (!hasFiles(e)) return; clearTimeout(leaveT); mark(true); }, true);
  addEventListener("dragover", e => {
    if (!hasFiles(e)) return;
    clearTimeout(leaveT); mark(true);
    if (e.target.closest?.("#bs-drop")) return;                          /* dort entscheidet der Backstage-Code */
    e.preventDefault();                                                    /* nie die Datei im Browser öffnen */
    const zz = zoneOf(e.target);
    e.dataTransfer.dropEffect = zz ? "copy" : "none";
    setOver(zz?.z || null);
  });
  addEventListener("dragleave", () => { clearTimeout(leaveT); leaveT = setTimeout(() => { setOver(null); mark(false); }, 120); });
  addEventListener("drop", e => {
    if (!hasFiles(e)) return;
    clearTimeout(leaveT); setOver(null); mark(false);
    if (e.target.closest?.("#bs-drop")) return;
    e.preventDefault();
    const zz = zoneOf(e.target);
    if (!zz) return toast("Hier kann man nichts ablegen. Zieh die Datei auf ein Upload-Feld.");
    const all = [...e.dataTransfer.files], acc = zz.i.getAttribute("accept") || "";
    let fs = all.filter(f => fits(f, acc));
    if (!fs.length) return toast(all.length > 1 ? "Diese Dateien passen hier nicht." : "Diese Datei passt hier nicht.");
    if (!zz.i.multiple && fs.length > 1){ toast("Hier geht nur eine Datei. Ich nehme die erste."); fs = fs.slice(0, 1); }
    else if (fs.length < all.length) toast(`${all.length - fs.length} Datei${all.length - fs.length > 1 ? "en passen" : " passt"} hier nicht und ${all.length - fs.length > 1 ? "wurden" : "wurde"} weggelassen.`);
    try {
      const dt = new DataTransfer(); fs.forEach(f => dt.items.add(f));
      zz.i.files = dt.files;
    } catch (_) { return toast("Dein Browser kann hier nichts ablegen. Bitte die Datei auswählen."); }
    zz.i.dispatchEvent(new Event("input", { bubbles: true }));
    zz.i.dispatchEvent(new Event("change", { bubbles: true }));
    /* sichtbare Formularfelder zeigen den Namen selbst; bei versteckten Feldern kurz bestätigen */
    if (zz.i.hidden || getComputedStyle(zz.i).display === "none") return;
    zz.z.classList.add("flash"); setTimeout(() => zz.z.classList.remove("flash"), 900);
  });
  /* Hinweis „oder hierher ziehen“ an Formular-Uploadfeldern (nur am Computer sichtbar, per CSS) */
  const hint = () => document.querySelectorAll('label.f > input[type="file"]').forEach(i => {
    const lab = i.parentElement; if (lab.querySelector(".dzhint")) return;
    const s = document.createElement("small"); s.className = "dzhint"; s.textContent = i.multiple ? "Auswählen oder Dateien hierher ziehen" : "Auswählen oder Datei hierher ziehen";
    lab.insertBefore(s, i);
  });
  let hq = 0; new MutationObserver(() => { if (!hq) hq = requestAnimationFrame(() => { hq = 0; hint(); }); }).observe(document.getElementById("view") || document.body, { childList: true, subtree: true });
  addEventListener("click", () => setTimeout(hint, 60), true);
})();
