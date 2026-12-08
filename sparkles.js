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
    if (document.documentElement.dataset.look === "mn"){ // Optik „Dunkel“: ruhiger Hintergrund ohne Funkeln (nur Silvester-Feuerwerk)
      if (FW.on()){ cx.globalCompositeOperation = "lighter"; FW.draw(now, dt, true); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; }
      return; }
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
      if (p.fw) continue;
      const tw = reduce ? .7 : .45 + .55 * Math.abs(Math.sin(now / 1000 * p.sp + p.ph)), s = p.s * (.75 + tw * .4);
      cx.globalAlpha = tw * .6 * dim; cx.drawImage(sprites[p.ci], p.x - s / 2, p.y - s / 2, s, s);
    }
    for (let i = trail.length - 1; i >= 0; i--){ const t = trail[i];
      t.l -= .018 * dt; if (t.l <= 0){ trail.splice(i, 1); continue; }
      t.x += t.vx * dt; t.y += t.vy * dt; t.vy += .01 * dt;
      const s = t.s * (.5 + t.l * .9); cx.globalAlpha = Math.min(1, t.l * 1.1); cx.drawImage(sprites[t.ci], t.x - s / 2, t.y - s / 2, s, s);
    }
    if (FW.on()) FW.draw(now, dt, false);
    cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
  }

  /* Silvester-Feuerwerk (Zofy 8.12.): 27.12. bis 1.1. steigen ab und zu einzelne Hintergrund-Lichter als kleine Rakete
     auf und explodieren oben. Dezent: alle paar Sekunden eine, nur kurz vor/nach Mitternacht am 31.12. etwas öfter.
     Testen außerhalb der Zeit: Adresse mit ?feuerwerk öffnen (bleibt auf dem Gerät an, ?feuerwerk=aus schaltet ab). */
  const FW = (() => {
    const q = new URLSearchParams(location.search);
    if (q.has("feuerwerk")) { try { localStorage.setItem("lda_fw_test", q.get("feuerwerk") === "aus" ? "0" : "1"); } catch(e){} }
    const test = () => { try { return localStorage.getItem("lda_fw_test") === "1"; } catch(e){ return false; } };
    const inTime = () => { const d = new Date(), m = d.getMonth(), t = d.getDate(); return (m === 11 && t >= 27) || (m === 0 && t === 1); };
    const peak = () => { const d = new Date(), m = d.getMonth(), t = d.getDate(), h = d.getHours(), mi = d.getMinutes();
      return (m === 11 && t === 31 && h === 23 && mi >= 55) || (m === 0 && t === 1 && h === 0 && mi < 20); };
    let active = false, chk = -1e9;
    window.ldaFwRecheck = () => { chk = -1e9; };
    const on = () => { const n = performance.now(); if (n - chk > 30000){ chk = n; active = !reduce && (inTime() || test());
      document.documentElement.toggleAttribute("data-fw", active); } return active; };
    // Farben der App: Gold, Lila, Flieder, Weiß, ein kühles Silberblau (kein Pink-Übermaß)
    const PAL = { gold: [255, 200, 110], lila: [190, 90, 235], flieder: [220, 170, 255], weiss: [255, 244, 250], silber: [175, 195, 255], rosa: [240, 120, 200] };
    const SETS = [["gold"], ["lila", "flieder"], ["weiss", "silber"], ["gold", "lila"], ["flieder"], ["silber", "lila"], ["gold", "weiss"], ["rosa", "flieder"]];
    const dot = {}; Object.entries(PAL).forEach(([k, c]) => { const s = document.createElement("canvas"); s.width = s.height = 32; const g = s.getContext("2d");
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.25, `rgba(${c},1)`);
      r.addColorStop(.6, `rgba(${c},.25)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 32, 32); dot[k] = s; });
    let rockets = [], sparks = [], flashes = [], nextT = performance.now() + 1500;
    const G = .045;
    function launch(dark){
      // Startpunkt: ein vorhandenes Hintergrund-Licht in der unteren Hälfte (in „Dunkel“ vom unteren Rand)
      let p = null;
      if (!dark){ const cand = parts.filter(q => !q.fw && q.y > H * .5 && q.y < H - 10 && q.x > W * .08 && q.x < W * .92); if (cand.length) p = cand[Math.floor(Math.random() * cand.length)]; }
      const x = p ? p.x : rnd(W * .12, W * .88), y = p ? p.y : H + 5;
      if (p) p.fw = true;
      const ty = rnd(H * .1, H * .38), dist = Math.max(80, y - ty), vy = -Math.sqrt(2 * G * dist);
      rockets.push({ x, y, vx: rnd(-.25, .25), vy, p, wob: rnd(0, 6.28), col: SETS[Math.floor(Math.random() * SETS.length)] });
    }
    function burst(r){
      const sc = Math.max(.8, Math.min(1.35, Math.min(W, H) / 420)), roll = Math.random();
      const type = roll < .42 ? "kugel" : roll < .6 ? "weide" : roll < .75 ? "ring" : roll < .9 ? "doppel" : "glitzer";
      const n = Math.round((type === "ring" ? 40 : type === "weide" ? 55 : 70) * (W < 500 ? .8 : 1));
      const tilt = rnd(0, 6.28), tc = Math.cos(tilt), ts = Math.sin(tilt);
      for (let i = 0; i < n; i++){
        let dx, dy;
        if (type === "ring"){ const a = i / n * 6.283; dx = Math.cos(a); dy = Math.sin(a) * .45; const ex = dx * tc - dy * ts, ey = dx * ts + dy * tc; dx = ex; dy = ey; }
        else { // Punkt auf einer Kugel, flach projiziert: dichter Rand wie bei echten Kugelbomben
          const z = rnd(-1, 1), a = rnd(0, 6.283), k = Math.sqrt(1 - z * z); dx = Math.cos(a) * k; dy = Math.sin(a) * k; }
        const weide = type === "weide", sp = (weide ? 3.6 : type === "ring" ? 4.6 : 5) * sc * rnd(.9, 1.04);
        const col = weide ? "gold" : type === "doppel" ? (i % 2 ? r.col[0] : r.col[r.col.length - 1] === r.col[0] ? "weiss" : r.col[r.col.length - 1]) : r.col[i % r.col.length];
        sparks.push({ x: r.x, y: r.y, vx: dx * sp + r.vx * .5, vy: dy * sp + r.vy * .3, col, hist: [],
          life: weide ? rnd(130, 170) : rnd(75, 100), age: 0, drag: weide ? .965 : .958, g: weide ? .02 : .028,
          glitz: type === "glitzer" || (type === "kugel" && Math.random() < .25), len: weide ? 14 : 10, s: weide ? 2.2 : 2.6 });
      }
      // innerer Kern in anderer Farbe (wie bei echten Bomben)
      if (type === "doppel" || type === "kugel"){ const k = r.col.includes("weiss") ? "gold" : "weiss";
        for (let i = 0; i < 16; i++){ const a = rnd(0, 6.283), sp = rnd(1.2, 2.2) * sc;
          sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col: k, hist: [], life: rnd(40, 55), age: 0, drag: .93, g: .02, glitz: true, len: 3, s: 2.2 }); } }
      flashes.push({ x: r.x, y: r.y, a: 1, R: 70 * sc });
    }
    function draw(now, dt, dark){
      if (now > nextT && !document.hidden){
        launch(dark); if (Math.random() < .22) setTimeout(() => launch(dark), rnd(250, 700));
        nextT = now + (peak() ? rnd(700, 1800) : rnd(4000, 9000));
      }
      const D = dark ? 1 : dim;
      cx.lineCap = "round";
      // Raketen: helle Spitze, Funkenschweif, leichtes Schlingern
      for (let i = rockets.length - 1; i >= 0; i--){ const r = rockets[i];
        r.wob += .25 * dt; r.x += (r.vx + Math.sin(r.wob) * .12) * dt; r.y += r.vy * dt; r.vy += G * dt;
        if (Math.random() < .9) sparks.push({ x: r.x + rnd(-1, 1), y: r.y + 2, vx: rnd(-.25, .25), vy: rnd(.2, .8), col: "gold", hist: [], life: rnd(14, 26), age: 0, drag: .9, g: .02, glitz: false, len: 2, s: 1.6, tail: true });
        cx.globalAlpha = .9 * D; cx.drawImage(dot.weiss, r.x - 4, r.y - 4, 8, 8);
        if (r.vy > -.35){ rockets.splice(i, 1); burst(r); if (r.p){ r.p.fw = false; r.p.y = H + 20; r.p.x = rnd(0, W); } }
      }
      // Lichtblitz beim Zerplatzen
      for (let i = flashes.length - 1; i >= 0; i--){ const f = flashes[i]; f.a -= .09 * dt; if (f.a <= 0){ flashes.splice(i, 1); continue; }
        const gr = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.R); gr.addColorStop(0, `rgba(255,235,215,${.32 * f.a * D})`); gr.addColorStop(1, "rgba(255,235,215,0)");
        cx.globalAlpha = 1; cx.fillStyle = gr; cx.fillRect(f.x - f.R, f.y - f.R, f.R * 2, f.R * 2); }
      // Sterne: Schweif als Linie, Kopf als Leuchtpunkt, Schwerkraft + Luftwiderstand, am Ende Glitzern
      for (let i = sparks.length - 1; i >= 0; i--){ const s = sparks[i];
        s.age += dt; if (s.age >= s.life){ sparks.splice(i, 1); continue; }
        s.hist.push(s.x, s.y); if (s.hist.length > s.len * 2) s.hist.splice(0, 2);
        const fd = Math.pow(s.drag, dt); s.vx *= fd; s.vy = s.vy * fd + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        const t = s.age / s.life; let a = t < .65 ? 1 : 1 - (t - .65) / .35;
        if (s.glitz && t > .45) a *= Math.random() < .5 ? 1 : .15;
        a *= (s.tail ? .55 : .85) * D; if (a <= .01) continue;
        const c = PAL[s.col], h = s.hist;
        if (h.length >= 4){ cx.lineWidth = s.tail ? 1 : 1.5;
          for (let j = 2; j < h.length; j += 2){ cx.globalAlpha = a * (j / h.length) * .7; cx.strokeStyle = `rgb(${c})`;
            cx.beginPath(); cx.moveTo(h[j - 2], h[j - 1]); cx.lineTo(h[j], h[j + 1] ?? s.y); cx.stroke(); } }
        const z = s.s * (t < .1 ? 2.2 : 1.6) * (1 - t * .4);
        cx.globalAlpha = a; cx.drawImage(dot[s.col], s.x - z * 2, s.y - z * 2, z * 4, z * 4);
      }
      if (sparks.length > 900) sparks.splice(0, sparks.length - 900);
    }
    window.LDA_FW = { fire: () => launch(document.documentElement.dataset.look === "mn"), count: () => sparks.length + rockets.length };
    return { on, draw };
  })();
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