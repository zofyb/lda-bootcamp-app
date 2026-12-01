/* Profilrahmen (Stufen-Belohnung). Jeder Rahmen ist ein SVG 200×200:
   Loch für das Profilbild bis Radius 78, Rahmen zwischen 76 und 99, alles innerhalb des Kreises,
   damit TikTok (rundes Profilbild) nichts abschneidet. In der App animiert (SMIL), als PNG ruhend. */
(function(){
  const PI=Math.PI, rad=d=>d*PI/180, P=(r,a)=>[100+r*Math.cos(rad(a)), 100+r*Math.sin(rad(a))], f=n=>n.toFixed(1);
  const star4=(x,y,s)=>`M${f(x)} ${f(y-s)}Q${f(x+s*.18)} ${f(y-s*.18)} ${f(x+s)} ${f(y)}Q${f(x+s*.18)} ${f(y+s*.18)} ${f(x)} ${f(y+s)}Q${f(x-s*.18)} ${f(y+s*.18)} ${f(x-s)} ${f(y)}Q${f(x-s*.18)} ${f(y-s*.18)} ${f(x)} ${f(y-s)}Z`;
  const star5=(x,y,R,r)=>{ let d=""; for (let k=0;k<10;k++){ const a=-90+k*36, rr=k%2?r:R; d+=(k?"L":"M")+f(x+rr*Math.cos(rad(a)))+" "+f(y+rr*Math.sin(rad(a))); } return d+"Z"; };
  const spin=(dur,from=0,to=360,cx=100,cy=100)=>`<animateTransform attributeName="transform" type="rotate" from="${from} ${cx} ${cy}" to="${to} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;

  const FR = {
    /* 1 · Morgenrot: breiter Verlauf Pfirsich → Rosé → Pflaume, ein weiches Licht wandert einmal herum */
    "rookie-morgenrot": { name:"Morgenrot", lv:2, svg:(u,R)=>`
      <defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd2c0"/><stop offset=".45" stop-color="#e0708c"/><stop offset="1" stop-color="#7a2a9e"/></linearGradient>
        <filter id="${u}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#1a0618" stroke-opacity=".55" stroke-width="22"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}a)" stroke-width="15"/>
      <g filter="url(#${u}b)"><circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="12" stroke-linecap="round" stroke-dasharray="70 483">${spin(7,-90,270)}</circle></g>
      <circle cx="100" cy="100" r="79.6" fill="none" stroke="#FFB017" stroke-opacity=".85" stroke-width="1.3"/>
      <circle cx="100" cy="100" r="96.6" fill="none" stroke="#ffd2c0" stroke-opacity=".45" stroke-width="1"/>
      <path d="${R?star4(100,188,6.5):star4(100,190,11)}" fill="#FFB017"><animate attributeName="opacity" values="1;.55;1" dur="3.5s" repeatCount="indefinite"/></path>` },

    /* 2 · Mondschaukel: schmaler Ring, Mondsichel oben rechts schaukelt, drei Sterne atmen langsam */
    "rookie-mondschaukel": { name:"Mondschaukel", lv:2, svg:(u,R)=>{
      const [mx,my]=P(R?89:98,-48), mr=R?14:21, stars=[[150,4.5,0],[200,3.6,1.2],[245,5,2.4]];
      return `<defs><linearGradient id="${u}a" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#6a2394"/><stop offset=".6" stop-color="#c2408f"/><stop offset="1" stop-color="#ffb9a3"/></linearGradient>
        <radialGradient id="${u}m" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#fff6dc"/><stop offset=".7" stop-color="#ffd59a"/><stop offset="1" stop-color="#f0a46a"/></radialGradient>
        <mask id="${u}k"><rect x="0" y="0" width="200" height="200" fill="#fff"/><circle cx="${f(mx+mr*.5)}" cy="${f(my-mr*.36)}" r="${f(mr*.93)}" fill="#000"/></mask>
        <filter id="${u}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
      <circle cx="100" cy="100" r="89" fill="none" stroke="#1a0618" stroke-opacity=".55" stroke-width="18"/>
      <circle cx="100" cy="100" r="89" fill="none" stroke="url(#${u}a)" stroke-width="7"/>
      <circle cx="100" cy="100" r="81" fill="none" stroke="#ffb9a3" stroke-opacity=".5" stroke-width="1.2"/>
      ${stars.map(([a,s,d])=>{ const [x,y]=P(89,a); return `<path d="${star4(x,y,s)}" fill="#ffe6d6"><animate attributeName="opacity" values=".35;1;.35" dur="4s" begin="${d}s" repeatCount="indefinite"/></path>`; }).join("")}
      <g><animateTransform attributeName="transform" type="rotate" values="-9 ${f(mx)} ${f(my-mr)};9 ${f(mx)} ${f(my-mr)};-9 ${f(mx)} ${f(my-mr)}" dur="4.5s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>
        <circle cx="${f(mx)}" cy="${f(my)}" r="${f(mr+1)}" fill="#ffd59a" opacity=".55" filter="url(#${u}g)" mask="url(#${u}k)"/>
        <circle cx="${f(mx)}" cy="${f(my)}" r="${mr}" fill="url(#${u}m)" mask="url(#${u}k)"/></g>`; } },

    /* 3 · Umlaufbahn: Rookie-Rakete kreist mit kurzer Spur um das Bild */
    "rookie-umlaufbahn": { name:"Umlaufbahn", lv:2, svg:(u,R)=>{
      const ob=R?90:108, rs=R?1.35:1.8;
      const trail=[...Array(7)].map((_,k)=>{ const [x,y]=P(ob,-90-6-k*5.2); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3.4-k*.38)}" fill="${k<2?"#FFB017":"#ff9ec0"}" opacity="${f(.9-k*.12)}"/>`; }).join("");
      return `<defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc2ad"/><stop offset="1" stop-color="#b8358a"/></linearGradient>
        <linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6c7d6"/><stop offset="1" stop-color="#fff4ee"/></linearGradient></defs>
      <circle cx="100" cy="100" r="89" fill="none" stroke="#1a0618" stroke-opacity=".6" stroke-width="20"/>
      <circle cx="100" cy="100" r="81" fill="none" stroke="url(#${u}a)" stroke-width="3"/>
      <circle cx="100" cy="100" r="${R?96.5:ob}" fill="none" stroke="#e0708c" stroke-opacity=".7" stroke-width="1.6" stroke-dasharray="1.5 6" stroke-linecap="round">${spin(60,0,-360)}</circle>
      <g>${spin(9)}${trail}
        <g transform="translate(100 ${100-ob}) scale(${rs})">
          <path d="M-9 0C-6 -5 4 -6 12 0C4 6 -6 5 -9 0Z" fill="url(#${u}r)"/>
          <path d="M-6 -3.2L-11 -8L-3 -4ZM-6 3.2L-11 8L-3 4Z" fill="#d0607a"/>
          <circle cx="3" cy="0" r="2.1" fill="#7a2a9e"/>
          <path d="M-9 -2.4L-15 0L-9 2.4Z" fill="#FFB017"><animate attributeName="d" values="M-9 -2.4L-15 0L-9 2.4Z;M-9 -2.4L-18 0L-9 2.4Z;M-9 -2.4L-15 0L-9 2.4Z" dur=".5s" repeatCount="indefinite"/></path>
        </g></g>`; } },

    /* 4 · Lorbeer: zwei Zweige in Rosé und Pflaume, eine Lichtwelle läuft durch die Blätter, goldener Stern oben */
    "rookie-lorbeer": { name:"Lorbeer", lv:2, svg:(u,R)=>{
      let leaves="";
      [-1,1].forEach(s=>{ for (let k=0;k<13;k++){ const a=90+s*(10+k*11), out=k%2===0, sz=1-k*.035;
        const dir=a+s*90, rot=dir+(out?-s:s)*32, [bx,by]=P(89,a), L=7.6*sz;
        const x=bx+Math.cos(rad(rot))*L*.85, y=by+Math.sin(rad(rot))*L*.85, d=(k*.2+(s>0?0:.1)).toFixed(2);
        leaves+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(L)}" ry="${f(3.3*sz)}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" fill="url(#${u}${out?"l":"d"})"><animate attributeName="opacity" values=".72;1;.72" dur="3s" begin="${d}s" repeatCount="indefinite"/></ellipse>`; } });
      const [sx,sy]=P(R?90:100,-90), sr=R?8:13;
      return `<defs><linearGradient id="${u}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc9b6"/><stop offset="1" stop-color="#d0607a"/></linearGradient>
        <linearGradient id="${u}d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e07ab8"/><stop offset="1" stop-color="#7a2a9e"/></linearGradient></defs>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#1a0618" stroke-opacity=".55" stroke-width="20"/>
      <circle cx="100" cy="100" r="81" fill="none" stroke="#d0607a" stroke-width="2.4"/>
      
      <path d="M${f(P(90,98)[0])} ${f(P(90,98)[1])}A90 90 0 0 1 ${f(P(90,236)[0])} ${f(P(90,236)[1])}M${f(P(90,82)[0])} ${f(P(90,82)[1])}A90 90 0 0 0 ${f(P(90,-56)[0])} ${f(P(90,-56)[1])}" fill="none" stroke="#d99a3a" stroke-opacity=".9" stroke-width="1.4"/>
      ${leaves}
      <path d="${star5(sx,sy,sr,sr*.43)}" fill="#FFB017" stroke="#1a0618" stroke-width=".8"><animateTransform attributeName="transform" type="rotate" values="-8 ${f(sx)} ${f(sy)};8 ${f(sx)} ${f(sy)};-8 ${f(sx)} ${f(sy)}" dur="5s" repeatCount="indefinite"/></path>`; } }
  };

  /* Basic-Rahmen fürs Streamer-Typ-Quiz (nur App): schlichter Ring in Typ-Farben, oben ein Medaillon mit dem Typ-Symbol */
  const TYPES = { matcher:["Der Matcher","#ff9a7a","#c2275a","i-sword"], gastgeber:["Der Gastgeber","#ffc0de","#c2408f","i-heart"],
    entertainer:["Der Entertainer","#ffd27a","#d6409f","i-spark"], gamer:["Der Gamer","#9fdcff","#7a3bd9","i-game"],
    kuenstler:["Der Künstler","#ffc9b6","#b8358a","i-palette"], begleiter:["Der Begleiter","#f3c9a0","#9a4a6e","i-cup"],
    ruhepol:["Der Ruhepol","#c7c2ff","#4b2a9e","i-moon"], experte:["Der Experte","#ffe08a","#8a3ab0","i-bulb"],
    talkmaster:["Der Talkmaster","#f0b2ff","#9b2fc9","i-mic"], abenteurer:["Der Abenteurer","#a8f0d8","#2f7fa0","i-compass"] };
  for (const [k,[nm,a,b,icn]] of Object.entries(TYPES)) FR["typ-"+k] = { name:"Basic · "+nm.replace(/^Der /,""), basic:true, svg:(u)=>`
      <defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
        <filter id="${u}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>
      <circle cx="100" cy="100" r="87" fill="none" stroke="#1a0618" stroke-opacity=".5" stroke-width="16"/>
      <circle cx="100" cy="100" r="87" fill="none" stroke="url(#${u}a)" stroke-width="8"/>
      <g filter="url(#${u}b)"><circle cx="100" cy="100" r="87" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round" stroke-dasharray="40 507">${spin(9,-90,270)}</circle></g>
      <circle cx="100" cy="11" r="15" fill="#1a0618" stroke="url(#${u}a)" stroke-width="3"/>
      <use href="#${icn}" x="90" y="1" width="20" height="20" fill="none" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` };

  let uid=0;
  /* still=true: ohne Animation (für PNG) */
  /* round=true: TikTok-Version, alles im Kreis. Sonst App-Version: Loch = 60 % der Fläche, Elemente dürfen überstehen */
  function frameSvg(key, size, still, round){
    const F=FR[key]; if (!F) return "";
    let s=F.svg("fr"+(uid++)+"_", !!round);
    if (still) s=s.replace(/<animate[^>]*\/>/g,"");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${round?"0 0 200 200":"-30 -30 260 260"}" width="${size}" height="${size}" aria-hidden="true">${s}</svg>`;
  }
  window.FRAMES=FR; window.frameSvg=frameSvg;
})();
