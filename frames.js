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

  /* Gemeinsamer Ring der Quiz-Rahmen: dunkle Basis, Verlaufsband mit Licht oben/Schatten unten, feine Kanten */
  const qRing=(u,c,edge,w=15)=>`
      <linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".3" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
      <linearGradient id="${u}sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
      <filter id="${u}gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="${u}bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter></defs>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#07030f" stroke-opacity=".7" stroke-width="${w+10}"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}r)" stroke-width="${w}"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}sh)" stroke-width="${w}"/>
      <circle cx="100" cy="100" r="${88-w/2-.6}" fill="none" stroke="${edge}" stroke-opacity=".9" stroke-width="1.1"/>
      <circle cx="100" cy="100" r="${88+w/2+.6}" fill="none" stroke="${edge}" stroke-opacity=".7" stroke-width="1"/>`;
  const sweep=(u,dur=6)=>`<g filter="url(#${u}bl)"><circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="8" stroke-linecap="round" stroke-dasharray="30 523">${spin(dur,-90,270)}</circle></g>`;
  const pulse=(attr,vals,dur,begin=0)=>`<animate attributeName="${attr}" values="${vals}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
  const sway=(a,cx,cy,dur)=>`<animateTransform attributeName="transform" type="rotate" values="${-a} ${cx} ${cy};${a} ${cx} ${cy};${-a} ${cx} ${cy}" dur="${dur}s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>`;

  FR["typ-matcher"] = { name:"Der Matcher", svg:(u)=>{
    const notch=[...Array(24)].map((_,k)=>{ const a=k*15; if (a>240&&a<300) return ""; const [x,y]=P(88,a); return `<rect x="${f(x-1.6)}" y="${f(y-4)}" width="3.2" height="8" rx="1" transform="rotate(${a+90} ${f(x)} ${f(y)})" fill="#1a0510" opacity=".55"/>`; }).join("");
    const sword=(s)=>`<g>${`<animateTransform attributeName="transform" type="rotate" values="0 100 18;${s*9} 100 18;0 100 18;0 100 18" keyTimes="0;.12;.24;1" dur="2.6s" repeatCount="indefinite"/>`}
        <g transform="rotate(${s*40} 100 18)"><path d="M100 -18L102.8 -13L102.8 20L100 23L97.2 20L97.2 -13Z" fill="url(#${u}bd)"/><rect x="93" y="20" width="14" height="3" rx="1.5" fill="#FFB017"/><rect x="98.5" y="23" width="3" height="8" rx="1" fill="#5a1a2e"/><circle cx="100" cy="32.5" r="2.2" fill="#FFB017"/></g></g>`;
    return `<defs><linearGradient id="${u}bd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9b3c9"/></linearGradient>${qRing(u,["#ff8a7a","#c8204a","#4a0626"],"#ffcf8a")}
      ${notch}${sweep(u,5)}
      <circle cx="100" cy="12" r="20" fill="#e03a5f" opacity=".35" filter="url(#${u}bl)"/>
      <g transform="translate(100 16) scale(1.3) translate(-100 -16)">${sword(1)}${sword(-1)}
      <g transform="translate(100 4)"><path d="${star4(0,0,9)}" fill="#ffe7a8" filter="url(#${u}gl)" opacity="0">${`<animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.1;.13;.3;1" dur="2.6s" repeatCount="indefinite"/>`}</path></g></g>
      <path d="M86 186L100 198L114 186L100 191Z" fill="#FFB017" stroke="#5a1a2e" stroke-width=".8"/>`; } };

  FR["typ-gastgeber"] = { name:"Der Gastgeber", svg:(u)=>{
    const bulbs=[...Array(11)].map((_,k)=>{ const a=198+k*14.4, [x,y]=P(101,a); const c=["#ffe7a8","#ffb3d6","#ffd0a8"][k%3];
      return `<line x1="${f(x)}" y1="${f(y-3)}" x2="${f(x)}" y2="${f(y)}" stroke="#3a1a2e" stroke-width="1"/><ellipse cx="${f(x)}" cy="${f(y+2.6)}" rx="2.6" ry="3.4" fill="${c}" filter="url(#${u}gl)">${pulse("opacity",".35;1;.35",2.2,(k*.2).toFixed(1))}</ellipse>`; }).join("");
    const wire=(()=>{ let d=""; for (let k=0;k<=40;k++){ const a=196+k*3.7, r=101+Math.sin(k/40*Math.PI*10)*1.6, [x,y]=P(r,a); d+=(k?"L":"M")+f(x)+" "+f(y-3); } return d; })();
    return `<defs><radialGradient id="${u}h" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff0f6"/><stop offset=".6" stop-color="#ff8cc6"/><stop offset="1" stop-color="#c2408f"/></radialGradient>${qRing(u,["#ff9fcf","#c23a8a","#4e0f42"],"#ffd6a8")}
      ${sweep(u,8)}
      <path d="${wire}" fill="none" stroke="#3a1a2e" stroke-width="1"/>${bulbs}
      <g transform="translate(100 5) scale(1.5)"><circle r="16" fill="#ff8cc6" opacity=".4" filter="url(#${u}bl)">${pulse("r","14;18;14",2.4)}</circle>
        <path d="M0 9C-14 -1 -12 -12 -5 -11C-2 -11 0 -8 0 -7C0 -8 2 -11 5 -11C12 -12 14 -1 0 9Z" fill="url(#${u}h)" stroke="#fff" stroke-opacity=".6" stroke-width=".8">${`<animateTransform attributeName="transform" type="scale" values="1;1.12;1;1.08;1" keyTimes="0;.12;.24;.36;1" dur="2.4s" repeatCount="indefinite"/>`}</path></g>`; } };

  FR["typ-entertainer"] = { name:"Der Entertainer", svg:(u)=>{
    const beam=(x,s)=>`<g>${sway(14,x,205,4+s)}<path d="M${x} 205L${x-10} 120L${x+10} 120Z" fill="url(#${u}bm)" opacity=".55"/><rect x="${x-6}" y="200" width="12" height="9" rx="2.5" fill="#2a1030" stroke="#FFB017" stroke-width="1"/></g>`;
    return `<defs><linearGradient id="${u}bm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></linearGradient>
        <linearGradient id="${u}mk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#ffc861"/></linearGradient>${qRing(u,["#ffc35a","#d0308c","#4a0e5a"],"#fff0c0")}
      ${[...Array(36)].map((_,k)=>{ const [x,y]=P(88,k*10); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.3" fill="#fff6dc">${pulse("opacity",".2;1;.2",1.8,((k%6)*.3).toFixed(1))}</circle>`; }).join("")}
      ${beam(36,0)}${beam(164,.7)}
      <g transform="translate(100 2) scale(1.35)"><circle r="18" fill="#ffd27a" opacity=".35" filter="url(#${u}bl)"/>
        <path d="M-15 -11C-8 -15 8 -15 15 -11C16 2 10 13 0 15C-10 13 -16 2 -15 -11Z" fill="url(#${u}mk)" stroke="#8a3a1a" stroke-width="1"/>
        <path d="M-9.5 -4Q-6 -8 -2.5 -4Q-6 -2 -9.5 -4Z" fill="#3a1030"/>
        <path d="M2.5 -4Q6 -8 9.5 -4Q6 -2 2.5 -4Z" fill="#3a1030">${`<animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1 1;1 .1;1 1;1 1" keyTimes="0;.6;.66;.72;1" dur="3s" repeatCount="indefinite"/>`}</path>
        <path d="M-7 4Q0 11 7 4Q0 7 -7 4Z" fill="#c2275a"/><path d="M-15 -11L-21 -16L-16 -6Z" fill="#d6409f"/><path d="M15 -11L21 -16L16 -6Z" fill="#d6409f"/></g>`; } };

  FR["typ-kuenstler"] = { name:"Der Künstler", svg:(u)=>{
    const C=2*Math.PI*88, drops=[["#ff6fae",0],["#ffd27a",120],["#7fd6ff",240]].map(([c,a])=>{ const [x,y]=P(88,a);
      return `<g>${spin(10,a,a+360)}<circle cx="${f(P(88,-90)[0])}" cy="${f(P(88,-90)[1])}" r="3.6" fill="${c}" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/></g>`; }).join("");
    return `<defs>${qRing(u,["#ff9f8a","#c8487a","#52186a"],"#ffe0c8",13)}
      <circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" stroke-dasharray="${f(C)}" transform="rotate(-90 100 100)">${`<animate attributeName="stroke-dashoffset" values="${f(C)};0;0;${f(-C)}" keyTimes="0;.5;.75;1" dur="6s" repeatCount="indefinite"/>`}</circle>
      <g>${`<animateTransform attributeName="transform" type="rotate" values="0 100 100;360 100 100;360 100 100" keyTimes="0;.5;1" dur="6s" repeatCount="indefinite"/>`}
        <g transform="translate(100 12) rotate(35) scale(1.3)"><rect x="-2.2" y="-30" width="4.4" height="20" rx="2" fill="#6a2a8e"/><rect x="-2.6" y="-11" width="5.2" height="5" fill="#c9c2d6"/><path d="M-2.6 -6C-3.5 0 -1 3 0 6C1 3 3.5 0 2.6 -6Z" fill="#ff6fae"/></g></g>
      ${drops}
      <g transform="translate(100 197) scale(1.4)"><ellipse rx="16" ry="7" fill="#f4e6d8" stroke="#7a2a7e" stroke-width="1"/><circle cx="-8" cy="-1" r="2.2" fill="#ff6fae"/><circle cx="-2" cy="-3" r="2.2" fill="#ffd27a"/><circle cx="4" cy="-2" r="2.2" fill="#7fd6ff"/><circle cx="9" cy="1" r="2.2" fill="#b98bff"/></g>`; } };

  FR["typ-begleiter"] = { name:"Der Begleiter", svg:(u)=>{
    const steam=[-5,0,5].map((x,k)=>`<path d="M${x} -16C${x-3} -20 ${x+3} -23 ${x} -27C${x-3} -31 ${x+3} -34 ${x} -38" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0">${pulse("opacity","0;.8;0",2.6,(k*.8).toFixed(1))}${`<animateTransform attributeName="transform" type="translate" values="0 4;0 -4" dur="2.6s" begin="${(k*.8).toFixed(1)}s" repeatCount="indefinite"/>`}</path>`).join("");
    return `<defs><linearGradient id="${u}cp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4ea"/><stop offset="1" stop-color="#e8c2a8"/></linearGradient>${qRing(u,["#e8a880","#9a4466","#3a1230"],"#ffe0b8")}
      ${sweep(u,9)}
      <g transform="translate(100 5) scale(1.45)"><circle r="18" fill="#ffc9a0" opacity=".35" filter="url(#${u}bl)"/>${steam}
        <path d="M-12 -12H12L10 6C9.6 9 7.5 11 4.5 11H-4.5C-7.5 11 -9.6 9 -10 6Z" fill="url(#${u}cp)" stroke="#8a4a5e" stroke-width="1"/>
        <path d="M12 -8C19 -8 19 3 10.5 3" fill="none" stroke="url(#${u}cp)" stroke-width="3"/><path d="M-6 -4C-3 -7 3 -7 6 -4C3 -1 -3 -1 -6 -4Z" fill="#d6589f" opacity=".8"/>
        <ellipse cx="0" cy="12.5" rx="16" ry="2.6" fill="#e8c2a8" stroke="#8a4a5e" stroke-width=".8"/></g>
      <g transform="translate(176 158) scale(1.6)"><rect x="-3.5" y="-2" width="7" height="14" rx="1.5" fill="#fff0e0" stroke="#8a4a5e" stroke-width=".8"/>
        <path d="M0 -12C3 -8 3 -4 0 -2C-3 -4 -3 -8 0 -12Z" fill="#FFB017" filter="url(#${u}gl)">${`<animateTransform attributeName="transform" type="scale" values="1 1;.9 1.12;1.05 .95;1 1" dur=".9s" repeatCount="indefinite" additive="sum"/>`}</path></g>`; } };

  FR["typ-experte"] = { name:"Der Experte", svg:(u)=>{
    const lines=[...Array(60)].map((_,k)=>{ const a=k*6, [x1,y1]=P(k%5?84:82.5,a), [x2,y2]=P(k%5?86:87.5,a); return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#fff3c4" stroke-opacity="${k%5?.35:.8}" stroke-width="${k%5?.7:1.3}"/>`; }).join("");
    const gear=(x,y,r,dir,dur)=>{ let d=""; const n=8; for (let k=0;k<n*2;k++){ const a=k/(n*2)*2*PI, rr=k%2?r:r+3; d+=(k?"L":"M")+f(x+rr*Math.cos(a))+" "+f(y+rr*Math.sin(a))+"L"+f(x+rr*Math.cos(a+PI/n))+" "+f(y+rr*Math.sin(a+PI/n)); }
      return `<g>${spin(dur,0,dir*360,x,y)}<path d="${d}Z" fill="#c9a24a" stroke="#5a3a10" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="${f(r*.4)}" fill="#2a1240"/></g>`; };
    return `<defs><radialGradient id="${u}lb" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffd25a"/></radialGradient>${qRing(u,["#ffd36a","#7e32a8","#22093e"],"#ffe08a")}
      ${lines}
      ${gear(27,168,12,1,6)}${gear(46,190,8,-1,4)}
      <g transform="translate(100 3) scale(1.4)"><circle r="20" fill="#ffd25a" opacity="0" filter="url(#${u}bl)">${pulse("opacity","0;0;.7;.7;0",3.5)}</circle>
        <path d="M0 -16C9 -16 14 -9 13 -2C12.5 3 8 6 7 10H-7C-8 6 -12.5 3 -13 -2C-14 -9 -9 -16 0 -16Z" fill="url(#${u}lb)" stroke="#8a5a10" stroke-width="1" opacity=".35">${pulse("opacity",".35;.35;1;1;.35",3.5)}</path>
        <path d="M-4 9L-3 -1L0 3L3 -1L4 9" fill="none" stroke="#8a5a10" stroke-width="1"/>
        <rect x="-6.5" y="10" width="13" height="3.2" rx="1" fill="#b9b3c9"/><rect x="-5.5" y="13.6" width="11" height="3" rx="1" fill="#9a94aa"/></g>`; } };

  FR["typ-talkmaster"] = { name:"Der Talkmaster", svg:(u)=>{
    const wave=(s,k)=>`<path d="M${100+s*(18+k*7)} ${-2-k*5}Q${100+s*(24+k*9)} 10 ${100+s*(18+k*7)} ${22+k*5}" fill="none" stroke="#f0b2ff" stroke-width="2" stroke-linecap="round" opacity="0">${pulse("opacity","0;1;0",1.6,(k*.35).toFixed(2))}</path>`;
    return `<defs><linearGradient id="${u}mc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9d2e6"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#9a94aa"/></linearGradient>${qRing(u,["#e49cff","#8e24c4","#2a0848"],"#f6d2ff")}
      <circle cx="100" cy="100" r="88" fill="none" stroke="#f0b2ff" stroke-width="2" opacity="0">${pulse("r","88;104",2)}${pulse("opacity",".7;0",2)}</circle>
      ${sweep(u,6)}
      ${[0,1,2].map(k=>wave(-1,k)+wave(1,k)).join("")}
      <g transform="translate(100 4) scale(1.4)"><circle r="17" fill="#c25ae0" opacity=".4" filter="url(#${u}bl)"/>
        <rect x="-7" y="-18" width="14" height="22" rx="7" fill="url(#${u}mc)" stroke="#5a2a7e" stroke-width="1"/>
        ${[-12,-8,-4,0].map(y=>`<line x1="-6" y1="${y}" x2="6" y2="${y}" stroke="#5a2a7e" stroke-opacity=".45" stroke-width=".8"/>`).join("")}
        <path d="M-11 -2C-11 9 11 9 11 -2" fill="none" stroke="#e6b8ff" stroke-width="2"/><line x1="0" y1="7" x2="0" y2="14" stroke="#e6b8ff" stroke-width="2"/><rect x="-7" y="13.5" width="14" height="3" rx="1.5" fill="#e6b8ff"/></g>`; } };

  FR["typ-abenteurer"] = { name:"Der Abenteurer", svg:(u)=>{
    const pts=[0,90,180,270].map(a=>{ const [x,y]=P(97,a), [l1x,l1y]=P(88,a-6), [l2x,l2y]=P(88,a+6); return a===270?"":`<path d="M${f(x)} ${f(y)}L${f(l1x)} ${f(l1y)}L${f(l2x)} ${f(l2y)}Z" fill="#fff3c4"/>`; }).join("");
    return `<defs>${qRing(u,["#7fe6c8","#1e8088","#0a2a40"],"#d8ffe8")}
      ${[...Array(72)].map((_,k)=>{ const a=k*5, [x1,y1]=P(84,a), [x2,y2]=P(k%2?85.5:87,a); return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#fff" stroke-opacity=".35" stroke-width=".6"/>`; }).join("")}
      ${pts}
      <g>${spin(12)}<g transform="translate(100 -6) rotate(0)"><path d="M-9 0L10 -5L-2 1Z" fill="#fff"/><path d="M-9 0L10 -5L-1 4Z" fill="#d6e8f0"/><path d="M-2 1L-1 4L1 2Z" fill="#9ab8c8"/></g></g>
      <g transform="translate(100 4) scale(1.45)"><circle r="17" fill="#6ff0c8" opacity=".3" filter="url(#${u}bl)"/>
        <circle r="13" fill="#0f2a3a" stroke="#d8b56a" stroke-width="2.4"/><circle r="10" fill="none" stroke="#d8b56a" stroke-opacity=".5" stroke-width=".6"/>
        <g>${`<animateTransform attributeName="transform" type="rotate" values="0;40;-25;12;-5;0;0" keyTimes="0;.15;.3;.45;.6;.7;1" dur="4s" repeatCount="indefinite"/>`}
          <path d="M0 -9L2.6 0L-2.6 0Z" fill="#ff5f7a"/><path d="M0 9L2.6 0L-2.6 0Z" fill="#e8f0f4"/></g><circle r="1.5" fill="#d8b56a"/>
        <circle cy="-14.5" r="2.2" fill="none" stroke="#d8b56a" stroke-width="1.4"/></g>`; } };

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
