/* Handy-Zurück-Taste (Android-Zurück, iPhone-Wischgeste) bleibt in der App (Zofy 8.12.):
   1. offenes Fenster / Pop-up / Tour schließen
   2. sonst wie der „← Zurück“-Knopf der Seite
   3. sonst zum Start
   Erst auf dem Start (ohne offenes Fenster) verlässt Zurück die App.
   Technik: Solange es in der App noch „zurück“ gibt, liegt genau EIN Merk-Eintrag ({ldaG:1}) oben im Browser-Verlauf.
   Zurück entfernt ihn, wir machen den Schritt in der App und legen ihn neu an, falls noch nötig. */
(() => {
  const A = () => window.LDA_APP, $ = s => document.querySelector(s);
  const onTop = () => !!(history.state && history.state.ldaG);
  let skipPop = false, skipT = null, syncT = null;

  // Nach einem Neuladen kann der alte Merk-Eintrag noch oben liegen: zu einem normalen Eintrag machen.
  if (onTop()) try { history.replaceState(null, ""); } catch (_) {}

  const homeTab = S => S.me.role === "creator" ? "start" : "uebersicht";
  function overlay(){
    return $("#viewer.show") || $(".tour") || $(".gshow") || $("#win.show") || $("#sheet.show");
  }
  function pageBack(){
    const b = [...document.querySelectorAll("#view .back")].find(x => x.offsetParent !== null);
    return b || null;
  }
  function atHome(){
    const S = A()?.S;
    if (!S || !S.me) return true;   // Anmeldung: nichts, wohin man zurück könnte
    return S.tab === homeTab(S) && !S.openArea && !S.creator && !S.pend && !S.qz && !pageBack();
  }
  const need = () => !!overlay() || !atHome();

  function sync(){
    clearTimeout(syncT); syncT = null;
    if (skipPop) return;
    if (need() && !onTop()) { try { history.pushState({ ldaG: 1 }, ""); } catch (_) {} }
    else if (!need() && onTop()) {
      // Merk-Eintrag wird nicht mehr gebraucht (z. B. Fenster per ✕ geschlossen): still entfernen,
      // damit Zurück auf dem Start sofort die App verlässt.
      skipPop = true; clearTimeout(skipT); skipT = setTimeout(() => { skipPop = false; }, 800);
      history.back();
    }
  }
  const later = () => { clearTimeout(syncT); syncT = setTimeout(sync, 80); };

  function step(){
    const S = A()?.S;
    if (window.viewOpen?.()) { window.closeView(); return; }
    const tour = $(".tour");
    if (tour) { (tour.querySelector('[data-tour="back"]') || tour.querySelector('[data-tour="end"]'))?.click(); return; }
    const g = $(".gshow"); if (g) { (g.querySelector(".gx") || g).click(); if (g.isConnected) g.remove(); return; }
    const w = $("#win.show"); if (w) { w.classList.remove("show", "keep"); return; }
    if ($("#sheet.show")) { A()?.closeSheet?.(); return; }
    const b = pageBack(); if (b) { b.click(); return; }
    if (S && S.me && !atHome()) A()?.goHome?.();
  }

  addEventListener("popstate", () => {
    if (skipPop) { skipPop = false; clearTimeout(skipT); later(); return; }
    if (onTop()) return;                 // nur ein Eintrag darüber (z. B. Impressum-Link) wurde verlassen
    if (location.hash && $("#legalpage")) return;   // Impressum/Datenschutz regelt das selbst
    step();
    sync();
  });

  // Nach jeder Aktion prüfen, ob der Merk-Eintrag gebraucht wird
  document.addEventListener("click", later);
  const start = () => {
    const mo = new MutationObserver(later);
    mo.observe(document.body, { childList: true, attributes: true, attributeFilter: ["class"] });
    const v = $("#view"); if (v) mo.observe(v, { childList: true });
    later();
  };
  if (document.body) start(); else addEventListener("DOMContentLoaded", start);
})();
