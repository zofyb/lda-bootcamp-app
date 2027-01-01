/* Materialien nur ansehen, nicht herunterladen (Zofy 9.12.)
   PDFs, Bilder und Videos aus Akademie, Infos und Bootcamp (Handouts, Extras) öffnen in diesem Betrachter in der App,
   nicht mehr als Datei in einem neuen Tab. Es gibt keinen Download-Knopf, kein „Bild speichern“, kein Drucken.
   PDFs zeichnet pdf.js (vendor/pdfjs, Apache-2.0) Seite für Seite auf Leinwände, Bilder ebenfalls (Leinwand statt <img>,
   damit langes Drücken kein „Bild sichern“ anbietet). Videos laufen ohne Download-Menü.
   Ehrlich: Bildschirmfotos und Bildschirmaufnahmen kann keine Web-App verhindern, und wer sich mit Entwicklerwerkzeugen
   auskennt, kann Dateien trotzdem abgreifen. Das hier verhindert das einfache Herunterladen und Weiterschicken der Originaldatei.
   Belohnungen (Stufen-Downloads, Rahmen, Logos & Overlays, Bootcamp-Paket) laufen bewusst NICHT hierüber, die sollen geladen werden. */
(() => {
  const V = "vendor/pdfjs/";
  let lib = null, cur = null;
  const kindOf = p => /\.(mp4|mov|webm|m4v)$/i.test(p || "") ? "video" : /\.pdf$/i.test(p || "") ? "pdf" : /\.(png|jpe?g|webp|gif)$/i.test(p || "") ? "img" : "other";
  async function pdfjs(){
    if (!lib){
      lib = await import(new URL(V + "pdf.min.mjs", location.href).href);
      lib.GlobalWorkerOptions.workerSrc = new URL(V + "pdf.worker.min.mjs", location.href).href;
    }
    return lib;
  }
  const isLead = () => window.LDA_APP?.S?.me?.role === "lead";
  /* Supabase-Verbindung kommt aus app.js (dort seit 13.12. in einer eigenen Hülle, daher nicht mehr global) */
  const db = () => { const c = window.LDA_LIB?.sb; if (!c) throw new Error("keine Verbindung"); return c; };
  const no = e => { e.preventDefault(); return false; };

  function close(){
    if (!cur) return;
    const c = cur; cur = null;
    c.io?.disconnect(); c.doc?.destroy?.().catch?.(() => {});
    const v = c.el.querySelector("video"); if (v){ v.pause(); v.removeAttribute("src"); v.load(); }
    c.el.classList.remove("show"); setTimeout(() => c.el.remove(), 250);
    if (!document.querySelector("#sheet.show")) document.body.classList.remove("noscroll");
  }

  async function signed(path, sec){
    const { data, error } = await db().storage.from("unterlagen").createSignedUrl(path, sec || 600);
    if (error || !data?.signedUrl) throw error || new Error("kein Link");
    return data.signedUrl;
  }

  /* PDF: Seiten erst zeichnen, wenn sie in Sichtweite kommen. Zoom 1×–3× über die Knöpfe oben. */
  async function showPdf(c, url){
    const P = await pdfjs();
    const doc = await P.getDocument({ url, standardFontDataUrl: new URL(V + "standard_fonts/", location.href).href, isEvalSupported: false }).promise;
    if (cur !== c) { doc.destroy(); return; }
    c.doc = doc; c.zoom = 1;
    const body = c.el.querySelector(".vw-body"); body.innerHTML = "";
    c.el.querySelector(".vw-sub").textContent = doc.numPages === 1 ? "1 Seite" : `${doc.numPages} Seiten`;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++){
      const w = document.createElement("div"); w.className = "vw-page"; w.dataset.p = i; w.style.aspectRatio = "1 / 1.414";
      body.appendChild(w); pages.push(w);
    }
    const draw = async w => {
      if (w._z === c.zoom || w._busy) return; w._busy = true;
      try {
        const pg = await doc.getPage(+w.dataset.p); if (cur !== c) return;
        const vp1 = pg.getViewport({ scale: 1 });
        w.style.aspectRatio = `${vp1.width} / ${vp1.height}`;
        const cssW = w.clientWidth || body.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const scale = Math.min(cssW * dpr / vp1.width, 4000 / Math.max(vp1.width, vp1.height));
        const vp = pg.getViewport({ scale });
        const cv = document.createElement("canvas"); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
        await pg.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
        if (cur !== c) return;
        w.replaceChildren(cv); w._z = c.zoom;
      } catch (e) { console.warn(e); } finally { w._busy = false; }
    };
    c.vis = new Set();
    c.io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting){ c.vis.add(e.target); draw(e.target); }
      else { c.vis.delete(e.target);
        /* weit weg: Leinwand freigeben, spart Speicher auf dem Handy */
        const r = e.boundingClientRect; if (Math.abs(r.top) > innerHeight * 4 && e.target.firstChild){ e.target.replaceChildren(); e.target._z = null; } }
    }), { root: body, rootMargin: "120% 0px" });
    pages.forEach(p => c.io.observe(p));
    c.redraw = () => { body.style.setProperty("--vwz", c.zoom); pages.forEach(p => { p._z = null; }); c.vis.forEach(draw); };
  }

  async function showImg(c, url, tok){
    const res = await fetch(url); if (!res.ok) throw new Error("Bild " + res.status);
    const bmp = await createImageBitmap(await res.blob()); if (cur !== c || (tok != null && c.tok !== tok)) { bmp.close?.(); return; }
    const cv = document.createElement("canvas"); cv.width = bmp.width; cv.height = bmp.height;
    cv.getContext("2d").drawImage(bmp, 0, 0); bmp.close?.();
    const w = document.createElement("div"); w.className = "vw-page img"; w.appendChild(cv);
    const body = c.el.querySelector(".vw-body"); body.replaceChildren(w);
    c.zoom = 1; c.redraw = () => body.style.setProperty("--vwz", c.zoom);
  }

  function showVideo(c, url){
    const body = c.el.querySelector(".vw-body"); body.classList.add("vid");
    body.innerHTML = `<video controls playsinline preload="metadata" controlslist="nodownload noremoteplayback" disablepictureinpicture disableremoteplayback></video>`;
    const v = body.querySelector("video"); v.src = url; v.addEventListener("contextmenu", no);
    c.el.querySelector(".vw-zoom").hidden = true;
  }

  /* Mehrere Fotos (z. B. Kampagne mit 3 Bildern, Zofy 9.12.): openView([pfad1, pfad2, …], titel, start).
     Blättern mit ‹ ›, Pfeiltasten oder Wischen. Alles bleibt „nur ansehen“. */
  /* opts.mark: Wasserzeichen (z. B. „@name · nur für dich“) für Unterlagen nur auf Anfrage (Zofy 15.12.) */
  window.openView = async function(path, title, start, opts){
    close();
    const list = Array.isArray(path) ? path.filter(Boolean) : null;
    if (list && !list.length) return;
    if (list && list.length === 1) path = list[0];
    const gal = list && list.length > 1 ? list : null;
    let gi = gal ? Math.max(0, Math.min(gal.length - 1, +start || 0)) : 0;
    if (gal) path = gal[gi];
    const kind = kindOf(path), esc_ = typeof esc === "function" ? esc : (s => String(s ?? "").replace(/[&<>"']/g, ch => "&#" + ch.charCodeAt(0) + ";"));
    const el = document.createElement("div"); el.id = "viewer"; el.className = "viewer"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.innerHTML = `<div class="vw-top"><div class="vw-t"><b>${esc_(title || "Ansehen")}</b><small class="vw-sub muted">${kind === "pdf" ? "PDF" : kind === "img" ? "Bild" : kind === "video" ? "Video" : "Datei"}</small></div>
      <div class="vw-zoom" ${kind === "pdf" || kind === "img" ? "" : "hidden"}><button type="button" data-vz="-1" aria-label="Kleiner">−</button><button type="button" data-vz="1" aria-label="Größer">+</button></div>
      <button type="button" class="vw-x" aria-label="Schließen">✕</button></div>
      ${opts?.mark ? `<div class="vw-wrap">` : ""}<div class="vw-body"><div class="vw-load"><span class="spin"></span><small class="muted">Wird geladen …</small></div></div>${opts?.mark ? `<div class="vw-mark" aria-hidden="true">${Array(40).fill(`<span>${esc_(opts.mark)}</span>`).join("")}</div></div>` : ""}
      ${gal ? `<button type="button" class="vw-nav prev" data-vnav="-1" aria-label="Vorheriges Foto">‹</button><button type="button" class="vw-nav next" data-vnav="1" aria-label="Nächstes Foto">›</button>
      <div class="vw-dots" aria-hidden="true">${gal.map((_, i) => `<i class="${i === gi ? "on" : ""}"></i>`).join("")}</div>` : ""}
      <div class="vw-foot muted">Nur zum Ansehen in der App. Bitte nicht abfotografieren oder weitergeben.${isLead() ? ` <button type="button" class="chip vw-dl">Original herunterladen (nur Leitung)</button>` : ""}</div>`;
    el.addEventListener("contextmenu", no);
    el.addEventListener("dragstart", no);
    el.addEventListener("click", async e => {
      if (e.target.closest(".vw-x")) return close();
      const nv = e.target.closest("[data-vnav]"); if (nv && cur?.go) return cur.go(+nv.dataset.vnav);
      const z = e.target.closest("[data-vz]");
      if (z && cur?.redraw){ const steps = [1, 1.5, 2, 3], i = steps.indexOf(cur.zoom); cur.zoom = steps[Math.max(0, Math.min(steps.length - 1, i + +z.dataset.vz))]; cur.redraw(); return; }
      if (e.target.closest(".vw-dl")){
        try { const { data } = await db().storage.from("unterlagen").createSignedUrl(cur?.path || path, 300, { download: true }); if (data?.signedUrl) location.href = data.signedUrl; } catch (_) {}
      }
    });
    document.body.appendChild(el); document.body.classList.add("noscroll");
    requestAnimationFrame(() => el.classList.add("show"));
    const c = cur = { el, path, tok: 0 };
    if (gal){
      const sub = () => { el.querySelector(".vw-sub").textContent = `Foto ${gi + 1} von ${gal.length}`;
        el.querySelectorAll(".vw-dots i").forEach((d, i) => d.classList.toggle("on", i === gi));
        el.querySelector(".prev").disabled = gi === 0; el.querySelector(".next").disabled = gi === gal.length - 1; };
      c.go = async d => {
        const ni = gi + d; if (ni < 0 || ni >= gal.length || cur !== c) return;
        gi = ni; c.path = gal[gi]; const tok = ++c.tok; sub();
        const body = el.querySelector(".vw-body"); body.style.removeProperty("--vwz");
        body.innerHTML = `<div class="vw-load"><span class="spin"></span></div>`;
        try { const url = await signed(c.path, 300); if (cur !== c || c.tok !== tok) return; await showImg(c, url, tok); }
        catch (er) { console.warn(er); if (cur === c && c.tok === tok) body.innerHTML = `<div class="vw-load"><p class="muted">Dieses Foto lädt gerade nicht. Prüf dein Internet und versuch es gleich nochmal.</p></div>`; }
      };
      /* Wischen nach links/rechts (nur ohne Zoom, damit Verschieben beim Vergrößern geht) */
      let sx = null, sy = 0;
      el.addEventListener("touchstart", e => { if (e.touches.length === 1 && (c.zoom || 1) === 1){ sx = e.touches[0].clientX; sy = e.touches[0].clientY; } else sx = null; }, { passive: true });
      el.addEventListener("touchend", e => { if (sx == null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) c.go(dx < 0 ? 1 : -1); }, { passive: true });
      sub();
    }
    try {
      if (kind === "other") throw Object.assign(new Error("typ"), { typ: 1 });
      const url = await signed(path, kind === "video" ? 6 * 3600 : 300);
      if (cur !== c) return;
      if (kind === "pdf") await showPdf(c, url);
      else if (kind === "img") await showImg(c, url);
      else showVideo(c, url);
    } catch (e) {
      console.warn(e);
      if (cur !== c) return;
      el.querySelector(".vw-zoom").hidden = true;
      el.querySelector(".vw-body").innerHTML = `<div class="vw-load"><p class="muted">${e.typ
        ? (isLead() ? "Diese Datei kann die App nicht anzeigen. Lade sie bitte als PDF, Bild oder Video hoch, dann können sie alle in der App ansehen (ohne Download)." : "Diese Datei kann die App leider nicht anzeigen. Sag bitte der Leitung Bescheid.")
        : "Das hat nicht geklappt. Prüf dein Internet und versuch es gleich nochmal."}</p></div>`;
    }
  };
  window.closeView = close;
  window.viewOpen = () => !!cur;

  /* Strg+S / Strg+P im Betrachter abfangen, Esc schließt */
  addEventListener("keydown", e => {
    if (!cur) return;
    if (e.key === "Escape") { close(); return; }
    if (cur.go && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); cur.go(e.key === "ArrowLeft" ? -1 : 1); return; }
    if ((e.ctrlKey || e.metaKey) && /^[sp]$/i.test(e.key)) e.preventDefault();
  }, true);
  /* Drucken zeigt nichts vom Betrachter */
  addEventListener("beforeprint", () => { if (cur) cur.el.classList.add("noprint"); });
  /* Videos in der App allgemein (Lehrvideos, Begrüßung): Download-Menü ausblenden, kein Rechtsklick-Menü */
  const tame = v => { if (v._tame) return; v._tame = 1; v.setAttribute("controlslist", "nodownload noremoteplayback"); v.disablePictureInPicture = true; v.addEventListener("contextmenu", no); };
  new MutationObserver(() => document.querySelectorAll("video[controls]").forEach(tame)).observe(document.documentElement, { childList: true, subtree: true });
})();
