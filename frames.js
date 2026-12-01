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

  /* Ausgearbeitete Quiz-Rahmen (Test 1.12.): Gamer und Ruhepol */
  FR["typ-gamer"] = { name:"Der Gamer", svg:(u)=>{
    const ticks=[...Array(60)].map((_,k)=>{ const a=k*6; if (a>238&&a<302) return ""; const [x1,y1]=P(81.5,a), [x2,y2]=P(k%5?83.5:85,a);
      return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#7ff6ff" stroke-opacity="${k%5?.35:.8}" stroke-width="${k%5?.8:1.4}"/>`; }).join("");
    const seg=[...Array(8)].map((_,k)=>`<rect x="${f(81.5+k*5.2)}" y="191.6" width="4.2" height="5.2" rx=".8" fill="url(#${u}hp)"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${f(k*.1)};${f(k*.1+.02)};.92;1" dur="3.2s" repeatCount="indefinite"/></rect>`).join("");
    const btn=(x,y,c,d)=>`<circle cx="${x}" cy="${y}" r="2.7" fill="${c}"><animate attributeName="r" values="2.7;2.7;1.9;2.7;2.7" keyTimes="0;.${d};.${d+1};.${d+2};1" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;.45;1;1" keyTimes="0;.${d};.${d+1};.${d+2};1" dur="2.4s" repeatCount="indefinite"/></circle>`;
    return `<defs>
        <linearGradient id="${u}n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ff3ff"/><stop offset=".5" stop-color="#8a5bff"/><stop offset="1" stop-color="#ff3fd0"/></linearGradient>
        <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a5c"/><stop offset=".5" stop-color="#140a33"/><stop offset="1" stop-color="#0a0620"/></linearGradient>
        <linearGradient id="${u}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2378"/><stop offset="1" stop-color="#160b38"/></linearGradient>
        <linearGradient id="${u}hp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5ff3ff"/><stop offset="1" stop-color="#b98bff"/></linearGradient>
        <filter id="${u}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="${u}s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>
      <circle cx="100" cy="100" r="89" fill="none" stroke="#05030f" stroke-opacity=".7" stroke-width="24"/>
      <circle cx="100" cy="100" r="89" fill="none" stroke="url(#${u}b)" stroke-width="19"/>
      <circle cx="100" cy="100" r="79.6" fill="none" stroke="#5ff3ff" stroke-opacity=".55" stroke-width="1"/>
      <circle cx="100" cy="100" r="98.4" fill="none" stroke="#8a5bff" stroke-opacity=".6" stroke-width="1"/>
      ${ticks}
      <g filter="url(#${u}g)"><circle cx="100" cy="100" r="91.5" fill="none" stroke="url(#${u}n)" stroke-width="2.6"/></g>
      <g filter="url(#${u}s)"><circle cx="100" cy="100" r="91.5" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="26 549">${spin(4.5,-90,270)}</circle></g>
      <g transform="translate(100 4)">
        <ellipse cx="0" cy="3" rx="34" ry="16" fill="#5ff3ff" opacity=".18" filter="url(#${u}s)"/>
        <path d="M-25 -5C-25 -13 -18 -15 -10 -13.5L10 -13.5C18 -15 25 -13 25 -5L28.5 10C29.6 17.5 21.5 21 16.5 14.5L11.5 8.5L-11.5 8.5L-16.5 14.5C-21.5 21 -29.6 17.5 -28.5 10Z" fill="url(#${u}c)" stroke="url(#${u}n)" stroke-width="1.8" filter="url(#${u}g)"/>
        <path d="M-21 -9C-14 -11.5 14 -11.5 21 -9" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-17.5 -5.5h3v-3h3v3h3v3h-3v3h-3v-3h-3z" fill="#d6e4ff"/>
        ${btn(14,-7,"#5ff3ff",1)}${btn(18.5,-2.5,"#ff3fd0",3)}${btn(14,2,"#FFB017",5)}${btn(9.5,-2.5,"#7dff9a",7)}
        <circle cx="-5.5" cy="3.5" r="3.2" fill="#0a0620" stroke="#8a5bff" stroke-width=".9"/><circle cx="5.5" cy="3.5" r="3.2" fill="#0a0620" stroke="#8a5bff" stroke-width=".9"/>
        <rect x="-2.2" y="-8.5" width="4.4" height="1.8" rx=".9" fill="#5ff3ff"><animate attributeName="opacity" values="1;.3;1" dur="1.2s" repeatCount="indefinite"/></rect>
      </g>
      <g>
        <rect x="68" y="188" width="64" height="12" rx="3" fill="#0a0620" stroke="url(#${u}n)" stroke-width="1.3" filter="url(#${u}g)"/>
        <path d="M72.2 191.2h1.4v-1h1.4v1h1.4v-1h1.4v1h1v2.8h-1v1h-1v1h-1v1h-1.4v-1h-1v-1h-1v-1h-1v-2.8z" fill="#ff3fd0"/>
        ${seg}
      </g>`; } };

  FR["typ-ruhepol"] = { name:"Der Ruhepol", svg:(u)=>{
    const stars=[[20,3,0],[62,2.4,1.4],[118,2.8,.7],[160,2.2,2.1],[205,3.2,1],[338,2.4,2.6]].map(([a,s,d])=>{ const [x,y]=P(88,a); return `<path d="${star4(x,y,s)}" fill="#fff6dc"><animate attributeName="opacity" values=".25;1;.25" dur="4.5s" begin="${d}s" repeatCount="indefinite"/></path>`; }).join("");
    const dots=[0,120,240].map(a=>{ const [x,y]=P(104,a); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.5" fill="#d9d2ff" opacity=".8"/>`; }).join("");
    const cloud=(x,y,s,dx,dur)=>`<g transform="translate(${x} ${y}) scale(${s})"><g><animateTransform attributeName="transform" type="translate" values="0 0;${dx} 0;0 0" dur="${dur}s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>
        <path d="M-22 6C-27 6 -28 -2 -22 -3C-22 -10 -13 -12 -10 -7C-7 -14 5 -14 7 -6C12 -10 20 -7 19 -1C25 -1 26 6 20 6Z" fill="url(#${u}cl)" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>
        <path d="M-18 -2C-16 -6 -11 -6 -9 -3" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/></g></g>`;
    return `<defs>
        <linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f77e8"/><stop offset=".4" stop-color="#4a2aa6"/><stop offset="1" stop-color="#170a3d"/></linearGradient>
        <linearGradient id="${u}sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
        <radialGradient id="${u}m" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#ffe2a8"/><stop offset="1" stop-color="#e8a868"/></radialGradient>
        <linearGradient id="${u}cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f1ff"/><stop offset="1" stop-color="#a99be8"/></linearGradient>
                <filter id="${u}g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
        <filter id="${u}s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#06041a" stroke-opacity=".7" stroke-width="25"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}r)" stroke-width="15"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}sh)" stroke-width="15"/>
      <circle cx="100" cy="100" r="80" fill="none" stroke="#e9c27a" stroke-opacity=".9" stroke-width="1.1"/>
      <circle cx="100" cy="100" r="96" fill="none" stroke="#e9c27a" stroke-opacity=".7" stroke-width="1"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1" stroke-dasharray="1 5"/>
      ${stars}
      <g>${spin(40)}${dots}</g>
      ${cloud(32,176,1.15,4,7)}${cloud(176,150,.9,-3,6)}
      <g><animateTransform attributeName="transform" type="rotate" values="-7 100 6;7 100 6;-7 100 6" dur="6s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>
        <path d="M100.1 -25.0A21 21 0 1 0 118.6 5.8A18 18 0 0 1 100.1 -25.0Z" fill="#ffd89a" opacity=".55" filter="url(#${u}g)"/>
        <path d="M100.1 -25.0A21 21 0 1 0 118.6 5.8A18 18 0 0 1 100.1 -25.0Z" fill="url(#${u}m)"/>
        <circle cx="94" cy="2" r="2" fill="#e0a970" opacity=".45"/><circle cx="88" cy="-8" r="1.4" fill="#e0a970" opacity=".4"/>
        </g>
      <g>${spin(18,0,360,100,-4)}<path d="${star4(124,-18,3.2)}" fill="#fff6dc" opacity=".9"/></g>`; } };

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
