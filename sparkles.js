/* Funkelnde Lichter im Hintergrund: schweben langsam, weichen Maus/Finger aus, Spur aus kleinen Funken */
(() => {
  const host = document.querySelector(".bg"); if (!host) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Selbstheilung: Wenn die Grafik des Handys überlastet ist (viele Videos/Rahmen) oder die App lange im Hintergrund war,
     kann Android die Zeichenfläche wegwerfen. Dann waren die Punkte weg und es blieb ein Grafikfehler, bis die App neu
     geladen wurde. Jetzt merkt die App das und baut die Zeichenfläche (und die Leuchtflecken dahinter) selbst neu auf. */
  let cv, cx;
  function mkCanvas(){
    cv?.remove();
    cv = document.createElement("canvas"); cv.className = "sparkles"; host.appendChild(cv);
    cx = cv.getContext("2d");
    cv.addEventListener("contextlost", () => setTimeout(heal, 300));
    cv.addEventListener("contextrestored", () => heal());
  }
  mkCanvas();
  let healT = 0;
  function heal(){
    const now = performance.now(); if (now - healT < 1000) return; healT = now;
    sprites = mkSprites(); mkCanvas(); size();
    // Leuchtflecken im Hintergrund neu einhängen, damit der Browser sie frisch zeichnet
    host.querySelectorAll(".glow").forEach(g => g.replaceWith(g.cloneNode(true)));
    last = performance.now(); if (run && !looping){ looping = true; requestAnimationFrame(frame); }
  }
  window.LDA_BG_HEAL = heal;
  const COLORS = ["194,79,224", "155,47,201", "214,150,245", "170,90,230"];
  let W = 0, H = 0, dpr = 1, parts = [], trail = [], mouse = { x: -999, y: -999, on: false, t: 0, touch: false }, glow = { x: -999, y: -999, a: 0 }, lastScroll = -1e9, dim = 1;

  // vorgerenderte Leuchtpunkte je Farbe
  const mkSprites = () => COLORS.map(c => {
    const s = document.createElement("canvas"); s.width = s.height = 64; const g = s.getContext("2d");
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, `rgba(240,215,255,.9)`); r.addColorStop(.18, `rgba(${c},.95)`); r.addColorStop(.45, `rgba(${c},.28)`); r.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s;
  });
  let sprites = mkSprites();

  const rnd = (a, b) => a + Math.random() * (b - a);
  function make(){
    const ci = Math.floor(rnd(0, COLORS.length)), big = Math.random() < .18;
    return { x: rnd(0, W), y: rnd(0, H), vx: rnd(-.12, .12), vy: rnd(-.18, -.03), ox: 0, oy: 0, s: big ? rnd(16, 26) : rnd(4, 12), ci, ph: rnd(0, 6.28), sp: rnd(.6, 1.8) };
  }
  function size(){
    dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(170, Math.max(60, W * H / 8500)) * (reduce ? .5 : 1));
    while (parts.length < n) parts.push(make()); parts.length = n;
  }
  size(); addEventListener("resize", size, { passive: true });

  // Beim Scrollen: Lichter abdunkeln, keine Spur und kein Ausweichen
  let scrollT = 0;
  addEventListener("scroll", () => { lastScroll = performance.now(); if (mouse.touch) mouse.on = false;
    host.classList.add("scrolling"); clearTimeout(scrollT); scrollT = setTimeout(() => host.classList.remove("scrolling"), 500); }, { passive: true });
  const move = (x, y) => {
    const now = performance.now();
    if (now - lastScroll < 300){ if (mouse.touch){ mouse.on = false; return; } }
    if (mouse.on && !reduce){ const d = Math.hypot(x - mouse.x, y - mouse.y), k = Math.min(6, Math.floor(d / 7));
      for (let i = 0; i < k; i++){ const f = i / k; trail.push({ x: mouse.x + (x - mouse.x) * f + rnd(-4, 4), y: mouse.y + (y - mouse.y) * f + rnd(-4, 4), vx: rnd(-.4, .4), vy: rnd(-.6, .2), l: 1, s: rnd(9, 20), ci: Math.floor(rnd(0, COLORS.length)) }); } }
    mouse.x = x; mouse.y = y; mouse.on = true; mouse.t = now;
    if (trail.length > 220) trail.splice(0, trail.length - 220);
  };
  addEventListener("pointermove", e => { mouse.touch = e.pointerType !== "mouse"; move(e.clientX, e.clientY); }, { passive: true });
  addEventListener("touchmove", e => { const t = e.touches[0]; mouse.touch = true; if (t) move(t.clientX, t.clientY); }, { passive: true });
  addEventListener("touchstart", e => { const t = e.touches[0]; mouse.touch = true; if (t){ mouse.on = false; move(t.clientX, t.clientY); glow.x = t.clientX; glow.y = t.clientY; } }, { passive: true });
  addEventListener("pointerdown", e => move(e.clientX, e.clientY), { passive: true });
  document.addEventListener("pointerleave", () => { mouse.on = false; });

  let last = performance.now(), run = true, looping = false;
  const lost = () => !cx || (cx.isContextLost && cx.isContextLost());
  const wake = () => { run = !document.hidden; if (!run) return; last = performance.now();
    if (lost()) heal(); else if (!looping){ looping = true; requestAnimationFrame(frame); } };
  document.addEventListener("visibilitychange", wake);
  addEventListener("pageshow", wake);
  // Falls die Schleife trotzdem einmal stehen bleibt: alle 3 Sekunden nachsehen und neu starten
  let beat = performance.now();
  setInterval(() => { if (!document.hidden && (lost() || performance.now() - beat > 3000)){ looping = false; heal(); } }, 3000);

  function frame(now){
    if (!run){ looping = false; return; }
    beat = performance.now();
    if (lost()){ looping = false; setTimeout(heal, 300); return; }
    try { draw(now); } catch(e){ console.warn(e); }
    requestAnimationFrame(frame);
  }
  function draw(now){
    const dt = Math.min(3, (now - last) / 16.7); last = now;
    cx.clearRect(0, 0, W, H);
    if (document.documentElement.dataset.look === "mn") return; // Optik „Dunkel“: ruhiger Hintergrund ohne Funkeln
    cx.globalCompositeOperation = "lighter";
    // Leuchtfleck an Maus oder Finger: folgt weich, verblasst nach dem Loslassen
    const want = mouse.on && (mouse.touch ? now - mouse.t < 700 : true) ? 1 : 0;
    glow.a += (want - glow.a) * Math.min(1, .08 * dt);
    if (glow.x < -900){ glow.x = mouse.x; glow.y = mouse.y; }
    glow.x += (mouse.x - glow.x) * Math.min(1, .25 * dt); glow.y += (mouse.y - glow.y) * Math.min(1, .25 * dt);
    /* Zofy 3.12.: Leuchtpunkt unter Maus/Finger kleiner und weniger intensiv */
    if (glow.a > .01){ const GR = 90, gr = cx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, GR);
      gr.addColorStop(0, `rgba(170,80,220,${.16 * glow.a})`); gr.addColorStop(.45, `rgba(140,50,190,${.06 * glow.a})`); gr.addColorStop(1, "rgba(140,50,190,0)");
      cx.globalAlpha = 1; cx.fillStyle = gr; cx.fillRect(glow.x - GR, glow.y - GR, GR * 2, GR * 2); }
    dim += ((now - lastScroll < 500 ? .35 : 1) - dim) * Math.min(1, (dim > .5 ? .25 : .06) * dt);
    const active = mouse.on && now - mouse.t < 1500, R = 130;
    for (const p of parts){
      if (active){ const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < R * R){ const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 2.4; p.ox += dx / d * f * dt; p.oy += dy / d * f * dt; } }
      p.ox *= Math.pow(.92, dt); p.oy *= Math.pow(.92, dt);
      p.x += (p.vx + p.ox) * dt; p.y += (p.vy + p.oy) * dt;
      if (p.y < -20){ p.y = H + 20; p.x = rnd(0, W); } if (p.y > H + 20) p.y = -20;
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      const tw = reduce ? .7 : .45 + .55 * Math.abs(Math.sin(now / 1000 * p.sp + p.ph)), s = p.s * (.75 + tw * .4);
      cx.globalAlpha = tw * .6 * dim; cx.drawImage(sprites[p.ci], p.x - s / 2, p.y - s / 2, s, s);
    }
    for (let i = trail.length - 1; i >= 0; i--){ const t = trail[i];
      t.l -= .018 * dt; if (t.l <= 0){ trail.splice(i, 1); continue; }
      t.x += t.vx * dt; t.y += t.vy * dt; t.vy += .01 * dt;
      const s = t.s * (.5 + t.l * .9); cx.globalAlpha = Math.min(1, t.l * 1.1); cx.drawImage(sprites[t.ci], t.x - s / 2, t.y - s / 2, s, s);
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
  }
  looping = true; requestAnimationFrame(frame);

  // Funken sprühen beim Tippen auf einen Knopf der Navigationsleiste nach oben, oberhalb der Leiste
  const nav = document.getElementById("bnav");
  if (nav && false){ // Zofy 4.12.: keine Funken mehr beim Tippen auf die untere Leiste
    const nc = document.createElement("canvas"); nc.className = "navfx"; document.body.appendChild(nc); const nx = nc.getContext("2d");
    const UP = 260; let bits = [], going = false, NW = 0, NH = 0;
    const fit = () => { const r = nav.getBoundingClientRect(); NW = innerWidth; NH = r.height + UP;
      nc.style.height = NH + "px"; nc.width = NW * dpr; nc.height = NH * dpr; nx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    function loop(){
      nx.clearRect(0, 0, NW, NH); nx.globalCompositeOperation = "lighter";
      for (let i = bits.length - 1; i >= 0; i--){ const b = bits[i]; b.l -= .02; if (b.l <= 0){ bits.splice(i, 1); continue; }
        b.x += b.vx; b.y += b.vy; b.vx *= .97; b.vy = b.vy * .97 + .06;
        const s = b.s * (.45 + b.l * .7); nx.globalAlpha = Math.min(1, b.l * 1.3); nx.drawImage(sprites[b.ci], b.x - s / 2, b.y - s / 2, s, s); }
      nx.globalAlpha = 1;
      if (bits.length) requestAnimationFrame(loop); else { going = false; nx.clearRect(0, 0, NW, NH); }
    }
    nav.addEventListener("pointerdown", e => {
      const btn = e.target.closest("button"); if (!btn || reduce) return;
      fit();
      const r = nav.getBoundingClientRect(), bi = (btn.querySelector(".bi") || btn).getBoundingClientRect();
      const x = bi.left + bi.width / 2, y = UP + (bi.top - r.top) + 2;
      for (let i = 0; i < 40; i++){ const a = -Math.PI / 2 + rnd(-.55, .55), v = rnd(2.5, 7.5);
        bits.push({ x: x + rnd(-10, 10), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(.75, 1), s: rnd(8, 20), ci: Math.floor(rnd(0, COLORS.length)) }); }
      if (!going){ going = true; requestAnimationFrame(loop); }
    }, { passive: true });
  }

  // Logo-Wolke: antippen = Boing, festhalten und ziehen = Wolke mitnehmen und dehnen, loslassen = springt zurück
  const lg = document.getElementById("toplogo");
  /* Wolke oben: kurz tippen = Startseite, gedrückt halten und ziehen = Wolke wegziehen, federt zurück.
     Gilt für die animierte Wolke (Klassisch) und die Linien-Wolke (Dunkel, Zofy 4.12.: ohne Funken). */
  const wire = cl => {
    let drag = null;
    cl.addEventListener("pointerdown", e => {
      e.preventDefault(); cl.setPointerCapture(e.pointerId);
      drag = { x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, t0: Date.now() };
      cl.style.transition = "none"; lg.classList.add("drag");
    });
    cl.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0, vx = e.clientX - drag.lx, vy = e.clientY - drag.ly;
      drag.lx = e.clientX; drag.ly = e.clientY; if (Math.hypot(dx, dy) > 6) drag.moved = true;
      const st = Math.min(.35, Math.hypot(vx, vy) / 40), ang = Math.atan2(vy, vx) * 180 / Math.PI;
      cl.style.transform = `translate(${dx}px,${dy}px) rotate(${ang}deg) scale(${1 + st},${1 - st * .6}) rotate(${-ang}deg)`;
    });
    const end = () => {
      if (!drag) return; const moved = drag.moved, quick = Date.now() - drag.t0 < 450; drag = null;
      cl.style.transition = "transform .7s cubic-bezier(.34,1.56,.64,1)"; cl.style.transform = "";
      setTimeout(() => { lg.classList.remove("drag"); cl.style.transition = ""; }, 720);
      if (!moved){ lg.classList.remove("boing"); void lg.offsetWidth; lg.classList.add("boing"); setTimeout(() => lg.classList.remove("boing"), 750); if (quick) window.LDA_APP?.goHome?.(); }
    };
    cl.addEventListener("pointerup", end); cl.addEventListener("pointercancel", () => { if (drag) drag.moved = true; end(); });
  };
  if (lg){
    lg.querySelectorAll(".cloud, .lline").forEach(wire);
    // Kurz auf den Schriftzug tippen = zurück zur Startseite
    lg.querySelector(".ltxt")?.addEventListener("click", () => window.LDA_APP?.goHome?.());
  }
})();