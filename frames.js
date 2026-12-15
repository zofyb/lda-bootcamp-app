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
      <circle cx="100" cy="100" r="88" fill="none" stroke="#07030f" stroke-opacity=".72" stroke-width="${w+11}"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}r)" stroke-width="${w}"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}sh)" stroke-width="${w}"/>
      <circle cx="100" cy="100" r="${88-w/2-.6}" fill="none" stroke="${edge}" stroke-opacity=".9" stroke-width="1.1"/>
      <circle cx="100" cy="100" r="${88+w/2+.6}" fill="none" stroke="${edge}" stroke-opacity=".7" stroke-width="1"/>`;
  const sweep=(u,dur=6)=>`<g filter="url(#${u}bl)"><circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="8" stroke-linecap="round" stroke-dasharray="30 523">${spin(dur,-90,270)}</circle></g>`;
  const pulse=(attr,vals,dur,begin=0,kt)=>`<animate attributeName="${attr}" values="${vals}"${kt?` keyTimes="${kt}"`:""} dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
  const sway=(a,cx,cy,dur,begin=0)=>`<animateTransform attributeName="transform" type="rotate" values="${-a} ${cx} ${cy};${a} ${cx} ${cy};${-a} ${cx} ${cy}" dur="${dur}s" begin="${begin}s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>`;
  const heart=(s=1)=>`M0 ${f(9*s)}C${f(-14*s)} ${f(-1*s)} ${f(-12*s)} ${f(-12*s)} ${f(-5*s)} ${f(-11*s)}C${f(-2*s)} ${f(-11*s)} 0 ${f(-8*s)} 0 ${f(-7*s)}C0 ${f(-8*s)} ${f(2*s)} ${f(-11*s)} ${f(5*s)} ${f(-11*s)}C${f(12*s)} ${f(-12*s)} ${f(14*s)} ${f(-1*s)} 0 ${f(9*s)}Z`;
  const gearPath=(r,n=8,t=3)=>{ let d=""; for (let k=0;k<n*2;k++){ const a=k/(n*2)*2*PI, rr=k%2?r:r+t; d+=(k?"L":"M")+f(rr*Math.cos(a))+" "+f(rr*Math.sin(a))+"L"+f(rr*Math.cos(a+PI/n))+" "+f(rr*Math.sin(a+PI/n)); } return d+"Z"; };

  /* Matcher: Feuerring mit züngelnden Flammen, Wappenschild mit gekreuzten Schwertern (Klirren + Funkenstoß), VS-Plakette */
  FR["typ-matcher"] = { name:"Der Matcher", svg:(u)=>{
    const flames=[...Array(20)].map((_,k)=>{ const a=k*18+9; if (a>250&&a<290) return ""; const [x,y]=P(95,a), h=8+(k%3)*3;
      return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a+90})"><path d="M-4.5 2C-6 -3 -1.5 -${h} 0 -${h+4}C1.5 -${h} 6 -3 4.5 2Z" fill="url(#${u}fl)">${`<animateTransform attributeName="transform" type="scale" values="1 1;.85 1.3;1.1 .85;1 1" dur="${(.8+(k%4)*.17).toFixed(2)}s" begin="${(k*.09).toFixed(2)}s" repeatCount="indefinite"/>`}</path></g>`; }).join("");
    const notch=[...Array(24)].map((_,k)=>{ const a=k*15; if (a>240&&a<300) return ""; const [x,y]=P(88,a); return `<rect x="${f(x-1.6)}" y="${f(y-4)}" width="3.2" height="8" rx="1" transform="rotate(${a+90} ${f(x)} ${f(y)})" fill="#1a0510" opacity=".55"/>`; }).join("");
    const sword=(s)=>`<g>${`<animateTransform attributeName="transform" type="rotate" values="0 100 22;${s*10} 100 22;0 100 22;0 100 22" keyTimes="0;.12;.22;1" dur="2.6s" repeatCount="indefinite"/>`}
        <g transform="rotate(${s*42} 100 22)"><path d="M100 -24L103.4 -18L103.4 20L100 23L96.6 20L96.6 -18Z" fill="url(#${u}bd)" stroke="#5a1a2e" stroke-width=".6"/><line x1="100" y1="-17" x2="100" y2="18" stroke="#8a84a0" stroke-width=".7"/>
          <path d="M90 20H110L108 24H92Z" fill="#FFB017" stroke="#5a1a2e" stroke-width=".6"/><rect x="98" y="24" width="4" height="10" rx="1.2" fill="#5a1a2e"/><circle cx="100" cy="36" r="2.8" fill="#FFB017" stroke="#5a1a2e" stroke-width=".6"/></g></g>`;
    const rays=[...Array(8)].map((_,k)=>{ const a=k*45; return `<line x1="${f(4*Math.cos(rad(a)))}" y1="${f(4*Math.sin(rad(a)))}" x2="${f(13*Math.cos(rad(a)))}" y2="${f(13*Math.sin(rad(a)))}" stroke="#ffe7a8" stroke-width="1.6" stroke-linecap="round"/>`; }).join("");
    return `<defs><linearGradient id="${u}bd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#e6e2f0"/><stop offset="1" stop-color="#9a94aa"/></linearGradient>
        <linearGradient id="${u}fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c8204a"/><stop offset=".5" stop-color="#ff7a3a"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
        <linearGradient id="${u}sd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8284f"/><stop offset="1" stop-color="#4a0626"/></linearGradient>
        <linearGradient id="${u}vs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset="1" stop-color="#ffb017"/></linearGradient>${qRing(u,["#ff7a5a","#c0143e","#3a0418"],"#ffb347")}
      <g opacity=".95">${flames}</g>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}r)" stroke-width="15"/><circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}sh)" stroke-width="15"/>
      <circle cx="100" cy="100" r="79.4" fill="none" stroke="#ffb347" stroke-opacity=".9" stroke-width="1.1"/>
      ${notch}${sweep(u,4.5)}
      <circle cx="100" cy="6" r="26" fill="#ff3a3a" opacity=".35" filter="url(#${u}bl)"/>
      <path d="M78 -12H122V4C122 18 110 27 100 32C90 27 78 18 78 4Z" fill="url(#${u}sd)" stroke="#ffb347" stroke-width="1.8"/>
      <path d="M82 -8H118V3C118 15 108 22.5 100 27C92 22.5 82 15 82 3Z" fill="none" stroke="#ffb347" stroke-opacity=".45" stroke-width=".8"/>
      <path d="M80 -10H120V-4C108 -7 92 -7 80 -4Z" fill="#fff" opacity=".14"/>
      ${sword(1)}${sword(-1)}
      <g transform="translate(100 -4)" opacity="0">${pulse("opacity","0;0;1;0;0",2.6,0,"0;.1;.13;.3;1")}
        <g>${`<animateTransform attributeName="transform" type="scale" values=".3;.3;1.2;1.5;1.5" keyTimes="0;.1;.16;.3;1" dur="2.6s" repeatCount="indefinite"/>`}${rays}<path d="${star4(0,0,8)}" fill="#fff6dc" filter="url(#${u}gl)"/></g></g>
      <g transform="translate(100 193)"><circle r="16" fill="#ff3a3a" opacity=".3" filter="url(#${u}bl)">${pulse("opacity",".15;.45;.15",1.6)}</circle>
        <path d="M-17 -8H17L21 0L17 8H-17L-21 0Z" fill="#2a0612" stroke="#ffb347" stroke-width="1.4"/>
        <text x="0" y="4.4" text-anchor="middle" font-family="Impact,Arial Black,sans-serif" font-weight="900" font-size="12.5" font-style="italic" fill="url(#${u}vs)" letter-spacing=".5">VS</text></g>`; } };

  /* Gastgeber: Samtring mit Lichterkette, großes schlagendes Herz mit Funkeln, unten zwei Gläser, die anstoßen; kleine Herzen steigen auf */
  FR["typ-gastgeber"] = { name:"Der Gastgeber", svg:(u)=>{
    const bulbs=[...Array(13)].map((_,k)=>{ const a=192+k*13, [x,y]=P(102,a), c=["#ffe7a8","#ff9fcf","#ffd0a8"][k%3];
      return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a+90})"><rect x="-1.6" y="-1" width="3.2" height="3" rx=".6" fill="#5a3a4e"/><ellipse cx="0" cy="5.4" rx="3.2" ry="4.2" fill="${c}" filter="url(#${u}gl)">${pulse("opacity",".35;1;.35",2.2,(k*.17).toFixed(2))}</ellipse></g>`; }).join("");
    const wire=(()=>{ let d=""; for (let k=0;k<=48;k++){ const a=190+k*3.33, r=101+Math.abs(Math.sin(k/48*PI*12))*-2.4, [x,y]=P(r,a); d+=(k?"L":"M")+f(x)+" "+f(y); } return d; })();
    const rise=[[22,150,0],[178,128,1.4],[30,112,2.8]].map(([x,y,b])=>`<g transform="translate(${x} ${y})"><path d="${heart(.42)}" fill="#ff9fcf" opacity="0">${pulse("opacity","0;.9;0",4.2,b)}${`<animateTransform attributeName="transform" type="translate" values="0 6;0 -16" dur="4.2s" begin="${b}s" repeatCount="indefinite"/>`}</path></g>`).join("");
    const glass=(s)=>`<g>${`<animateTransform attributeName="transform" type="rotate" values="0 ${100+s*9} 206;${-s*12} ${100+s*9} 206;${-s*12} ${100+s*9} 206;0 ${100+s*9} 206;0 ${100+s*9} 206" keyTimes="0;.18;.28;.42;1" dur="3.6s" repeatCount="indefinite"/>`}
        <path d="M${100+s*9-6} 182H${100+s*9+6}L${100+s*9+5} 195C${100+s*9+4} 198 ${100+s*9-4} 198 ${100+s*9-5} 195Z" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-opacity=".85" stroke-width="1"/>
        <path d="M${100+s*9-5.4} 187H${100+s*9+5.4}L${100+s*9+4.8} 195C${100+s*9+3.6} 197.2 ${100+s*9-3.6} 197.2 ${100+s*9-4.8} 195Z" fill="#ff8cc6" opacity=".85"/>
        <line x1="${100+s*9}" y1="198" x2="${100+s*9}" y2="205" stroke="#fff" stroke-opacity=".85" stroke-width="1.2"/><ellipse cx="${100+s*9}" cy="206" rx="5" ry="1.4" fill="#fff" fill-opacity=".8"/></g>`;
    return `<defs><radialGradient id="${u}h" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#fff0f6"/><stop offset=".55" stop-color="#ff7ab8"/><stop offset="1" stop-color="#a8186a"/></radialGradient>${qRing(u,["#ff8cc6","#b0246e","#3e0a30"],"#ffd08a")}
      <circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="10" stroke-dasharray=".6 3.2"/>
      ${sweep(u,8)}${rise}
      <path d="${wire}" fill="none" stroke="#3a1a2e" stroke-width="1.1"/>${bulbs}
      <g transform="translate(100 4)"><circle r="24" fill="#ff5aa8" opacity=".4" filter="url(#${u}bl)">${pulse("r","20;27;20",1.2)}</circle>
        <g>${`<animateTransform attributeName="transform" type="scale" values="1;1.14;1;1.08;1;1" keyTimes="0;.1;.2;.3;.42;1" dur="1.2s" repeatCount="indefinite"/>`}
          <path d="${heart(1.7)}" fill="url(#${u}h)" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
          <path d="M-14 -9C-12 -14 -7 -15 -4 -13" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/></g>
        ${[[-24,-10,0],[25,-6,.6],[-19,12,1.1],[21,14,.3]].map(([x,y,b])=>`<path d="${star4(x,y,3.4)}" fill="#fff6dc" opacity="0">${pulse("opacity","0;1;0",1.8,b)}</path>`).join("")}</g>
      <g transform="translate(100 190) scale(1.45) translate(-100 -196)"><circle cx="100" cy="190" r="15" fill="#ff8cc6" opacity=".22" filter="url(#${u}bl)"/>${glass(-1)}${glass(1)}
        <path d="${star4(100,180,3.6)}" fill="#fff6dc" opacity="0">${pulse("opacity","0;0;1;0;0",3.6,0,"0;.16;.2;.32;1")}</path></g>`; } };

  /* Entertainer: Lauflichter-Ring, oben ein Volant mit zwei gerafften Vorhängen direkt auf dem Ring (stehen nur leicht über), Maske zwinkert, Bühnenstern unten */
  FR["typ-entertainer"] = { name:"Der Entertainer", svg:(u)=>{
    const drape=(()=>{ let d=`M${P(103,-97).map(f).join(" ")}A103 103 0 0 0 ${P(103,-158).map(f).join(" ")}L${P(95,-166).map(f).join(" ")}`;
      for (let a=-162;a<=-97;a+=5){ const t=(a+97)/-69, r=80.6+12*t*t; d+=`L${P(r,a).map(f).join(" ")}`; } return d+"Z"; })();
    const folds=[-106,-118,-130,-142].map(a=>`<path d="M${P(101,a).map(f).join(" ")}Q${P(92,(a-160)/2).map(f).join(" ")} ${P(93,-160).map(f).join(" ")}" fill="none" stroke="#2a0418" stroke-opacity=".45" stroke-width="1.8"/>`).join("");
    const tie=P(94,-160);
    const curtain=`<g><path d="${drape}" fill="url(#${u}cu)" stroke="#ffc35a" stroke-opacity=".8" stroke-width="1.1"/>${folds}
        <path d="M${P(101,-104).map(f).join(" ")}Q${P(94,-128).map(f).join(" ")} ${P(97,-150).map(f).join(" ")}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.4" stroke-linecap="round"/>
        <g transform="translate(${f(tie[0])} ${f(tie[1])}) rotate(-70)"><rect x="-6" y="-2" width="12" height="4" rx="2" fill="#ffc35a"/>
          <g>${sway(10,0,2,2.6)}<line x1="0" y1="2" x2="0" y2="9" stroke="#ffc35a" stroke-width="1.4"/><path d="M-2.6 9H2.6L3.4 15H-3.4Z" fill="#ffc35a"/></g></g></g>`;
    const val=(()=>{ let d=`M${P(104,-131).map(f).join(" ")}A104 104 0 0 1 ${P(104,-49).map(f).join(" ")}`; for (let a=-49;a>=-131;a-=1){ const k=((-49-a)%10.25)/10.25, r=93-Math.sin(k*PI)*4.6; d+=`L${P(r,a).map(f).join(" ")}`; } return d+"Z"; })();
    return `<defs><linearGradient id="${u}cu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0407a"/><stop offset=".6" stop-color="#8a124a"/><stop offset="1" stop-color="#4a0628"/></linearGradient>
        <linearGradient id="${u}va" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b01e5a"/><stop offset="1" stop-color="#5a0830"/></linearGradient>
        <linearGradient id="${u}mk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#ffc861"/></linearGradient>${qRing(u,["#ffb04a","#d0308c","#4a0e5a"],"#fff0c0")}
      ${[...Array(36)].map((_,k)=>{ const [x,y]=P(88,k*10); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#fff6dc" filter="url(#${u}gl)">${pulse("opacity",".15;1;.15",1.5,((k%6)*.25).toFixed(2))}</circle>`; }).join("")}
      ${sweep(u,6)}
      ${curtain}<g transform="translate(200 0) scale(-1 1)">${curtain}</g>
      <path d="${val}" fill="url(#${u}va)" stroke="#ffc35a" stroke-width="1.1"/>
      ${[...Array(7)].map((_,k)=>{ const [x,y]=P(99,-123+k*12.3); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.3" fill="#ffc35a"/>`; }).join("")}
      <g transform="translate(100 2) scale(1.45)"><circle r="18" fill="#ffd27a" opacity=".4" filter="url(#${u}bl)"/>
        <path d="M-15 -11C-8 -15 8 -15 15 -11C16 2 10 13 0 15C-10 13 -16 2 -15 -11Z" fill="url(#${u}mk)" stroke="#8a3a1a" stroke-width="1"/>
        <path d="M-12 -9C-6 -12 6 -12 12 -9" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-9.5 -4Q-6 -8 -2.5 -4Q-6 -2 -9.5 -4Z" fill="#3a1030"/>
        <path d="M2.5 -4Q6 -8 9.5 -4Q6 -2 2.5 -4Z" fill="#3a1030">${`<animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1 1;1 .1;1 1;1 1" keyTimes="0;.6;.66;.72;1" dur="3s" repeatCount="indefinite"/>`}</path>
        <circle cx="-10" cy="2" r="2.4" fill="#ff7aa8" opacity=".55"/><circle cx="10" cy="2" r="2.4" fill="#ff7aa8" opacity=".55"/>
        <path d="M-7 4Q0 11 7 4Q0 7 -7 4Z" fill="#c2275a"/><path d="M-15 -11L-21 -17L-16 -5Z" fill="#d6409f"/><path d="M15 -11L21 -17L16 -5Z" fill="#d6409f"/>
        <circle cx="-21" cy="-17" r="1.8" fill="#FFB017"/><circle cx="21" cy="-17" r="1.8" fill="#FFB017"/></g>
      <g transform="translate(100 193)"><ellipse rx="18" ry="5" fill="#ffc35a" opacity=".25" filter="url(#${u}bl)"/>
        <path d="${star5(0,0,10,4.2)}" fill="#FFB017" stroke="#5a1a2e" stroke-width=".9">${`<animateTransform attributeName="transform" type="rotate" values="-10;10;-10" dur="3s" repeatCount="indefinite"/>`}</path>
        <path d="${star4(9,-8,3)}" fill="#fff6dc" opacity="0">${pulse("opacity","0;1;0",1.4)}</path></g>`; } };

  /* Künstler: Farbring mit tropfender Farbe unten, Pinsel malt den Ring nach, Farbtropfen kreisen, große Palette links unten */
  FR["typ-kuenstler"] = { name:"Der Künstler", svg:(u)=>{
    const C=2*PI*88;
    const drips=[[58,"#ff6fae",9,0],[72,"#ffd27a",14,.8],[88,"#7fd6ff",11,1.6],[104,"#b98bff",16,.4],[118,"#ff6fae",10,1.2],[130,"#7fe6c8",8,2]].map(([a,c,l,b])=>{ const [x,y]=P(94,a);
      return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a-90})"><path d="M-2.6 -3V${l-2}C-2.6 ${l+1.6} 2.6 ${l+1.6} 2.6 ${l-2}V-3Z" fill="${c}" stroke="#2a0a30" stroke-opacity=".35" stroke-width=".6">${`<animateTransform attributeName="transform" type="scale" values="1 .55;1 1.15;1 .55" dur="3.4s" begin="${b}s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>`}</path>
        <circle cx="0" cy="${l+5}" r="1.8" fill="${c}" opacity="0">${pulse("opacity","0;0;1;0",3.4,b,"0;.45;.55;1")}${`<animate attributeName="cy" values="${l+2};${l+2};${l+12}" keyTimes="0;.45;1" dur="3.4s" begin="${b}s" repeatCount="indefinite"/>`}</circle></g>`; }).join("");
    const splat=(x,y,c,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -6C3 -7 4 -3 6 -3C9 -3 8 1 6 2C7 5 3 7 1 5C-1 8 -5 6 -4 3C-8 2 -7 -2 -4 -2C-5 -5 -2 -7 0 -6Z" fill="${c}"/><circle cx="8" cy="-6" r="1.2" fill="${c}"/><circle cx="-7" cy="5" r=".9" fill="${c}"/></g>`;
    const orbit=[["#ff6fae",0],["#ffd27a",120],["#7fd6ff",240]].map(([c,a])=>`<g>${spin(10,a,a+360)}<circle cx="100" cy="12" r="3.6" fill="${c}" stroke="#fff" stroke-opacity=".7" stroke-width=".8"/></g>`).join("");
    return `<defs><linearGradient id="${u}rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7aa8"/><stop offset=".35" stop-color="#d0308c"/><stop offset=".65" stop-color="#7a2aa8"/><stop offset="1" stop-color="#1e5a8a"/></linearGradient>${qRing(u,["#ff9f8a","#c8487a","#52186a"],"#ffe0c8",15)}
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}rb)" stroke-width="15" opacity=".75"/><circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}sh)" stroke-width="15"/>
      ${drips}
      ${splat(156,40,"#ffd27a",1.1)}${splat(22,98,"#7fd6ff",.9)}${splat(170,128,"#ff6fae",.8)}
      <circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${f(C)}" transform="rotate(-90 100 100)">${`<animate attributeName="stroke-dashoffset" values="${f(C)};0;0;${f(-C)}" keyTimes="0;.5;.75;1" dur="6s" repeatCount="indefinite"/>`}</circle>
      ${orbit}
      <g>${`<animateTransform attributeName="transform" type="rotate" values="0 100 100;360 100 100;360 100 100" keyTimes="0;.5;1" dur="6s" repeatCount="indefinite"/>`}
        <g transform="translate(100 12) rotate(35) scale(1.6)"><rect x="-2.2" y="-30" width="4.4" height="20" rx="2" fill="#6a2a8e"/><rect x="-1.2" y="-29" width="1" height="18" rx=".5" fill="#fff" opacity=".35"/><rect x="-2.6" y="-11" width="5.2" height="5" fill="#c9c2d6"/><path d="M-2.6 -6C-3.5 0 -1 3 0 6C1 3 3.5 0 2.6 -6Z" fill="#ff6fae"/></g></g>
      <g transform="translate(18 168) rotate(-18) scale(1.65)"><path d="M-17 -2C-17 -11 -6 -14 4 -12C15 -10 19 -2 16 5C14 10 7 7 4 10C1 13 -4 12 -9 10C-15 8 -17 4 -17 -2Z" fill="#f4e2c8" stroke="#7a2a7e" stroke-width="1"/>
        <ellipse cx="7" cy="3.5" rx="3" ry="2.4" fill="#2a0a30" opacity=".85"/>
        ${[[-10,-3,"#ff6fae"],[-4,-8,"#ffd27a"],[4,-8,"#7fd6ff"],[10,-4,"#b98bff"],[-9,4,"#7fe6c8"]].map(([x,y,c],k)=>`<circle cx="${x}" cy="${y}" r="2.8" fill="${c}">${pulse("r","2.8;3.3;2.8",2,(k*.4).toFixed(1))}</circle>`).join("")}</g>`; } };

  /* Begleiter: gemütlicher Ring mit Steppnaht und Strickschal, oben schaut eine Katze über den Rand (blinzelt, Ohr zuckt, Herzchen),
     Schwanz wedelt rechts hinter dem Ring hervor, unten eine dampfende Tasse */
  FR["typ-begleiter"] = { name:"Der Begleiter", svg:(u)=>{
    const steam=[-6,0,6].map((x,k)=>`<path d="M${x} -14C${x-2.4} -16.5 ${x+2.4} -18.5 ${x} -21C${x-2.4} -23.5 ${x+2.4} -25.5 ${x} -28" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0">${pulse("opacity","0;.85;0",2.6,(k*.8).toFixed(1))}${`<animateTransform attributeName="transform" type="translate" values="0 4;0 -2" dur="2.6s" begin="${(k*.8).toFixed(1)}s" repeatCount="indefinite"/>`}</path>`).join("");
    const arc=(r,a1,a2)=>{ const [x1,y1]=P(r,a1), [x2,y2]=P(r,a2); return `M${f(x1)} ${f(y1)}A${r} ${r} 0 0 1 ${f(x2)} ${f(y2)}`; };
    const [ex,ey]=P(88,192);
    const hearts=[[-24,-22,0],[22,-26,1.6]].map(([x,y,b])=>`<g transform="translate(${x} ${y})"><path d="${heart(.4)}" fill="#ff8cb0" opacity="0">${pulse("opacity","0;0;1;0",3.2,b,"0;.5;.62;1")}${`<animateTransform attributeName="transform" type="translate" values="0 4;0 4;0 -6" keyTimes="0;.5;1" dur="3.2s" begin="${b}s" repeatCount="indefinite"/>`}</path></g>`).join("");
    const ear=(s,anim)=>`<g>${anim}<path d="M${s*7} -14L${s*15} -26L${s*16.5} -9Z" fill="url(#${u}ct)" stroke="#7a3a2a" stroke-width="1" stroke-linejoin="round"/><path d="M${s*9.4} -13L${s*14.4} -21L${s*15} -11Z" fill="#ffb0b8"/></g>`;
    const eye=(x)=>`<g><ellipse cx="${x}" cy="-4" rx="2.6" ry="3.4" fill="#2a1420">${`<animate attributeName="ry" values="3.4;3.4;.4;3.4;3.4" keyTimes="0;.55;.6;.65;1" dur="3.4s" repeatCount="indefinite"/>`}</ellipse><circle cx="${x+.9}" cy="-5.4" r=".9" fill="#fff">${pulse("opacity","1;1;0;1;1",3.4,0,"0;.55;.6;.65;1")}</circle></g>`;
    const paw=(x)=>`<g transform="translate(${x} 11)"><ellipse rx="7.4" ry="5" fill="url(#${u}ct)" stroke="#7a3a2a" stroke-width="1"/><path d="M-2.4 1.6V4.4M2.4 1.6V4.4" stroke="#7a3a2a" stroke-width=".8" stroke-linecap="round"/></g>`;
    return `<defs><linearGradient id="${u}cp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff4ea"/><stop offset=".6" stop-color="#f2d6c0"/><stop offset="1" stop-color="#c89a88"/></linearGradient>
        <radialGradient id="${u}ct" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#ffe6c8"/><stop offset=".6" stop-color="#f4b27a"/><stop offset="1" stop-color="#d0804a"/></radialGradient>
        <linearGradient id="${u}sc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e06a7a"/><stop offset="1" stop-color="#8a2a5a"/></linearGradient>${qRing(u,["#e8a880","#9a4466","#3a1230"],"#ffe0b8")}
      <g transform="translate(158 30)"><g>${`<animateTransform attributeName="transform" type="rotate" values="-14;16;-14" dur="2.4s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>`}
        <path d="M0 0C10 -6 20 -14 18 -28C17 -36 24 -40 28 -36" fill="none" stroke="#7a3a2a" stroke-width="8.4" stroke-linecap="round"/>
        <path d="M0 0C10 -6 20 -14 18 -28C17 -36 24 -40 28 -36" fill="none" stroke="url(#${u}ct)" stroke-width="6.4" stroke-linecap="round"/>
        <path d="M15 -12L21 -14M17 -22L23 -22" stroke="#c0703a" stroke-width="2" stroke-linecap="round"/></g></g>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}r)" stroke-width="15"/><circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}sh)" stroke-width="15"/>
      <circle cx="100" cy="100" r="79.4" fill="none" stroke="#ffe0b8" stroke-opacity=".9" stroke-width="1.1"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-dasharray="3 3"/>
      ${sweep(u,9)}
      <path d="${arc(88,100,196)}" fill="none" stroke="#07030f" stroke-opacity=".5" stroke-width="22"/>
      <path d="${arc(88,100,196)}" fill="none" stroke="url(#${u}sc)" stroke-width="17"/>
      <path d="${arc(88,100,196)}" fill="none" stroke="#ffd0b8" stroke-opacity=".55" stroke-width="17" stroke-dasharray="2.4 5.6"/>
      <path d="${arc(83,100,196)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="1.6 1.6"/><path d="${arc(93,100,196)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-dasharray="1.6 1.6"/>
      <g>${sway(6,f(ex),f(ey),4)}<path d="M${f(ex-8)} ${f(ey-2)}L${f(ex+8)} ${f(ey+2)}L${f(ex+2)} ${f(ey+34)}L${f(ex-12)} ${f(ey+30)}Z" fill="url(#${u}sc)"/>
        <path d="M${f(ex-9)} ${f(ey+10)}L${f(ex+6)} ${f(ey+13)}M${f(ex-10.5)} ${f(ey+20)}L${f(ex+4)} ${f(ey+23)}" stroke="#ffd0b8" stroke-opacity=".7" stroke-width="2.4"/>
        ${[...Array(6)].map((_,k)=>`<line x1="${f(ex-11+k*2.6)}" y1="${f(ey+30.5+k*.7)}" x2="${f(ex-11.6+k*2.6)}" y2="${f(ey+37+k*.7)}" stroke="#e06a7a" stroke-width="1.3" stroke-linecap="round"/>`).join("")}</g>
      <g transform="translate(100 2) scale(1.15)"><circle cy="-2" r="24" fill="#ffc9a0" opacity=".35" filter="url(#${u}bl)"/>
        ${ear(-1,"")}${ear(1,`<animateTransform attributeName="transform" type="rotate" values="0 10 -12;0 10 -12;-12 10 -12;0 10 -12;0 10 -12" keyTimes="0;.3;.34;.4;1" dur="4s" repeatCount="indefinite"/>`)}
        <ellipse cx="0" cy="-1" rx="18" ry="14.5" fill="url(#${u}ct)" stroke="#7a3a2a" stroke-width="1"/>
        <path d="M-4 -15C-3 -11 -3 -9 -2 -8M0 -15.4V-8.6M4 -15C3 -11 3 -9 2 -8" stroke="#c0703a" stroke-width="1.6" stroke-linecap="round" fill="none"/>
        ${eye(-7)}${eye(7)}
        <path d="M-1.8 1.6H1.8L0 3.6Z" fill="#e0587a"/><path d="M0 3.6Q-1.6 6.4 -4 5.2M0 3.6Q1.6 6.4 4 5.2" fill="none" stroke="#7a3a2a" stroke-width=".9" stroke-linecap="round"/>
        <circle cx="-11.5" cy="3" r="2.6" fill="#ff8cb0" opacity=".45"/><circle cx="11.5" cy="3" r="2.6" fill="#ff8cb0" opacity=".45"/>
        <path d="M-10 1.5L-22 -.5M-10 3.5L-21 5M10 1.5L22 -.5M10 3.5L21 5" stroke="#fff" stroke-opacity=".75" stroke-width=".7" stroke-linecap="round"/>
        <path d="M-14 9.4C-6 13.6 6 13.6 14 9.4L13 14C6 17 -6 17 -13 14Z" fill="url(#${u}sc)"/><path d="M-10 11.6V15.4M-4 12.8V16.4M2 12.8V16.4M8 12V15.8" stroke="#ffd0b8" stroke-opacity=".7" stroke-width="1.4"/>
        ${paw(-11)}${paw(11)}
        ${hearts}</g>
      <g transform="translate(100 198) scale(1.05)"><circle r="16" fill="#ffc9a0" opacity=".3" filter="url(#${u}bl)"/>${steam}
        <path d="M-12 -12H12L10 6C9.6 9 7.5 11 4.5 11H-4.5C-7.5 11 -9.6 9 -10 6Z" fill="url(#${u}cp)" stroke="#8a4a5e" stroke-width="1"/>
        <path d="M-12 -12H12L11.6 -8.5H-11.6Z" fill="#7a3a2a"/>
        <path d="M12 -7C19.5 -7 19.5 4 10.5 4" fill="none" stroke="#e8c8b0" stroke-width="3.2"/>
        <path d="${heart(.42)}" fill="#e0587a" opacity=".9"/>
        <ellipse cx="0" cy="12.5" rx="16" ry="2.8" fill="#f2d6c0" stroke="#8a4a5e" stroke-width=".8"/></g>`; } };

  /* Experte: Uhrwerk-Ring mit römischen Ziffern und tickendem Zeiger, große Zahnräder hinter dem Ring, Glühbirne geht an (Strahlen), Bücherstapel unten */
  FR["typ-experte"] = { name:"Der Experte", svg:(u)=>{
    const lines=[...Array(60)].map((_,k)=>{ if (k%15===0) return ""; const a=k*6, [x1,y1]=P(k%5?84:82.5,a), [x2,y2]=P(k%5?86:88,a); return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#ffe7b0" stroke-opacity="${k%5?.35:.85}" stroke-width="${k%5?.7:1.3}"/>`; }).join("");
    const nums=[["III",0],["VI",90],["IX",180]].map(([t,a])=>{ const [x,y]=P(88,a); return `<text x="${f(x)}" y="${f(y+2.6)}" text-anchor="middle" font-family="Georgia,serif" font-size="7.5" font-weight="700" fill="#ffe0a0">${t}</text>`; }).join("");
    const gear=(x,y,r,dir,dur,c="#c9a24a")=>`<g transform="translate(${x} ${y})"><g>${`<animateTransform attributeName="transform" type="rotate" from="0" to="${dir*360}" dur="${dur}s" repeatCount="indefinite"/>`}<path d="${gearPath(r,Math.round(r/1.6),r*.28)}" fill="${c}" stroke="#4a2e08" stroke-width=".9"/><circle r="${f(r*.62)}" fill="none" stroke="#4a2e08" stroke-opacity=".5" stroke-width="1"/>${[0,60,120].map(a=>`<line x1="${f(r*.62*Math.cos(rad(a)))}" y1="${f(r*.62*Math.sin(rad(a)))}" x2="${f(-r*.62*Math.cos(rad(a)))}" y2="${f(-r*.62*Math.sin(rad(a)))}" stroke="#4a2e08" stroke-opacity=".55" stroke-width="1.6"/>`).join("")}<circle r="${f(r*.22)}" fill="#2a1240" stroke="#4a2e08" stroke-width=".8"/></g></g>`;
    const tick=[...Array(60)].map((_,k)=>`${k*6} 100 100`).join(";");
    const rays=[...Array(9)].map((_,k)=>{ const a=-160+k*17.5; return `<line x1="${f(20*Math.cos(rad(a)))}" y1="${f(20*Math.sin(rad(a)))}" x2="${f(25*Math.cos(rad(a)))}" y2="${f(25*Math.sin(rad(a)))}" stroke="#ffe08a" stroke-width="1.8" stroke-linecap="round"/>`; }).join("");
    return `<defs><radialGradient id="${u}lb" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#ffe48a"/><stop offset="1" stop-color="#f0a830"/></radialGradient>
        <linearGradient id="${u}gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a0"/><stop offset=".5" stop-color="#c9963a"/><stop offset="1" stop-color="#6a4410"/></linearGradient></defs>
      ${gear(18,34,22,1,14,"url(#"+u+"gd)")}${gear(182,150,15,-1,9,"url(#"+u+"gd)")}
      <defs>${qRing(u,["#a88af0","#3e2380","#120830"],"#e9c27a",16)}
      <circle cx="100" cy="100" r="88" fill="none" stroke="#e9c27a" stroke-opacity=".3" stroke-width=".8" stroke-dasharray="1 2.2"/>
      ${lines}${nums}
      <g>${`<animateTransform attributeName="transform" type="rotate" values="${tick}" dur="60s" calcMode="discrete" repeatCount="indefinite"/>`}<path d="M100 8L103.4 15H96.6Z" fill="#ffd25a" filter="url(#${u}gl)"/></g>
      ${gear(32,176,10,-1,5,"url(#"+u+"gd)")}${gear(50,192,7,1,3.5,"url(#"+u+"gd)")}
      <g transform="translate(100 4) scale(1.32)"><circle r="24" fill="#ffd25a" opacity="0" filter="url(#${u}bl)">${pulse("opacity","0;0;.75;.75;0",3.5,0,"0;.3;.36;.9;1")}</circle>
        <g opacity="0">${pulse("opacity","0;0;1;1;0",3.5,0,"0;.3;.36;.9;1")}${rays}</g>
        <path d="M0 -16C9 -16 14 -9 13 -2C12.5 3 8 6 7 10H-7C-8 6 -12.5 3 -13 -2C-14 -9 -9 -16 0 -16Z" fill="url(#${u}lb)" stroke="#8a5a10" stroke-width="1" opacity=".4">${pulse("opacity",".4;.4;1;1;.4",3.5,0,"0;.3;.36;.9;1")}</path>
        <path d="M-7 -10C-5 -13 -2 -14 1 -14" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M-4 9L-3 -1L0 3L3 -1L4 9" fill="none" stroke="#8a5a10" stroke-width="1"/>
        <rect x="-6.5" y="10" width="13" height="3.2" rx="1" fill="#c9c2d6"/><rect x="-5.5" y="13.6" width="11" height="3" rx="1" fill="#9a94aa"/><path d="M-3 16.6H3L1.5 19H-1.5Z" fill="#6a6480"/></g>
      <g transform="translate(100 196)"><rect x="-20" y="-3" width="40" height="7" rx="1.5" fill="#6a2aa8" stroke="#2a1240" stroke-width=".8"/><rect x="-18" y="-1" width="36" height="1" fill="#e9c27a" opacity=".7"/>
        <rect x="-16" y="-10" width="33" height="7" rx="1.5" fill="#c2408f" stroke="#2a1240" stroke-width=".8"/><rect x="-14" y="-8" width="29" height="1" fill="#ffe0a0" opacity=".7"/>
        <rect x="-18" y="-17" width="30" height="7" rx="1.5" fill="#2f7fa0" stroke="#2a1240" stroke-width=".8"/><rect x="-16" y="-15" width="26" height="1" fill="#ffe0a0" opacity=".7"/>
        <g transform="translate(4 -21)"><circle cx="-5" r="3.6" fill="none" stroke="#e9c27a" stroke-width="1.2"/><circle cx="5" r="3.6" fill="none" stroke="#e9c27a" stroke-width="1.2"/><path d="M-1.4 -.5Q0 -1.6 1.4 -.5" fill="none" stroke="#e9c27a" stroke-width="1.1"/>
          <path d="M-7 -1.6L-5 -2.6" stroke="#fff" stroke-width=".8" opacity="0">${pulse("opacity","0;0;1;0",3.5,0,"0;.36;.45;.6")}</path></g></g>`; } };

  /* Talkmaster: Studio-Ring mit Equalizer-Balken rundum, großes Studiomikro mit Schallwellen, Ring pulsiert, ON-AIR-Schild blinkt */
  FR["typ-talkmaster"] = { name:"Der Talkmaster", svg:(u)=>{
    const eq=[...Array(56)].map((_,k)=>{ const a=k*360/56; if ((a>320||a<40)||(a>150&&a<210)) return ""; const h=[5,9,7,12,6,10,8][k%7], dur=(.7+(k%5)*.13).toFixed(2), b=((k*.11)%1).toFixed(2);
      return `<g transform="rotate(${f(a)} 100 100)"><rect x="98.9" y="${f(4-h)}" width="2.2" height="${h}" rx="1.1" fill="url(#${u}eq)">${`<animate attributeName="height" values="${h*.35};${h};${h*.55};${h*.9};${h*.35}" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="y" values="${f(4-h*.35)};${f(4-h)};${f(4-h*.55)};${f(4-h*.9)};${f(4-h*.35)}" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/>`}</rect></g>`; }).join("");
    const wave=(s,k)=>`<path d="M${100+s*(24+k*8)} ${-6-k*5}Q${100+s*(31+k*10)} 8 ${100+s*(24+k*8)} ${22+k*5}" fill="none" stroke="#f0b2ff" stroke-width="2.2" stroke-linecap="round" opacity="0">${pulse("opacity","0;1;0",1.6,(k*.35).toFixed(2))}</path>`;
    return `<defs><linearGradient id="${u}mc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a849a"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#6a6480"/></linearGradient>
        <linearGradient id="${u}eq" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#b03ae0"/><stop offset="1" stop-color="#ffb0f0"/></linearGradient>
        <pattern id="${u}mesh" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".55" fill="#3a1a5e" opacity=".55"/></pattern>${qRing(u,["#d07aff","#7a1ab0","#22063e"],"#f6d2ff",14)}
      <circle cx="100" cy="100" r="88" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="4"/><circle cx="100" cy="100" r="88" fill="none" stroke="#f0b2ff" stroke-opacity=".6" stroke-width=".8"/>
      ${eq}
      <circle cx="100" cy="100" r="88" fill="none" stroke="#f0b2ff" stroke-width="2" opacity="0">${pulse("r","88;106",2)}${pulse("opacity",".7;0",2)}</circle>
      ${sweep(u,6)}
      ${[0,1,2].map(k=>wave(-1,k)+wave(1,k)).join("")}
      <g transform="translate(100 4) scale(1.5)"><circle r="18" fill="#c25ae0" opacity=".45" filter="url(#${u}bl)"/>
        <path d="M-12 -2C-12 10 12 10 12 -2" fill="none" stroke="#c9c2d6" stroke-width="2.2"/><circle cx="-12" cy="-2" r="1.6" fill="#8a849a"/><circle cx="12" cy="-2" r="1.6" fill="#8a849a"/>
        <rect x="-8" y="-21" width="16" height="25" rx="8" fill="url(#${u}mc)" stroke="#3a1a5e" stroke-width="1"/>
        <rect x="-8" y="-21" width="16" height="13" rx="8" fill="url(#${u}mesh)"/>
        <rect x="-8.4" y="-8.6" width="16.8" height="2.6" rx="1" fill="#b03ae0"/>
        <path d="M-5 -18C-4 -19.5 -2 -20 0 -20" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>
        <line x1="0" y1="7" x2="0" y2="13.5" stroke="#c9c2d6" stroke-width="2.4"/><rect x="-7.5" y="13.2" width="15" height="3.2" rx="1.6" fill="#c9c2d6"/>
        <circle cx="0" cy="0" r="1.3" fill="#ff3f6e">${pulse("opacity","1;.3;1",1.2)}</circle></g>
      <g transform="translate(100 193)"><rect x="-21" y="-8" width="42" height="15" rx="3.5" fill="#1a0612" stroke="#5a1a2e" stroke-width="1.2"/>
        <rect x="-18" y="-5.5" width="36" height="10" rx="2" fill="#ff2a50" filter="url(#${u}gl)">${pulse("opacity","1;1;.35;1",2.4,0,"0;.7;.8;1")}</rect>
        <text x="0" y="2.6" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="7.6" fill="#fff" letter-spacing=".8">ON AIR</text></g>`; } };

  /* Abenteurer: Landkarten-Ring mit wandernder gestrichelter Route, Kompassrose oben (Nadel pendelt), Berge links unten, Papierflieger kreist, Schatz-X unten */
  FR["typ-abenteurer"] = { name:"Der Abenteurer", svg:(u)=>{
    const ticks=[...Array(72)].map((_,k)=>{ const a=k*5, [x1,y1]=P(81,a), [x2,y2]=P(k%2?82.5:84,a); return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#fff" stroke-opacity=".4" stroke-width=".6"/>`; }).join("");
    const pts=[0,180].map(a=>{ const [x,y]=P(99,a), [l1x,l1y]=P(90,a-6), [l2x,l2y]=P(90,a+6); return `<path d="M${f(x)} ${f(y)}L${f(l1x)} ${f(l1y)}L${f(l2x)} ${f(l2y)}Z" fill="#fff3c4"/>`; }).join("");
    const rose=[...Array(8)].map((_,k)=>{ const a=k*45-90, L=k%2?17:25, w=k%2?3.2:4.6, [tx,ty]=[L*Math.cos(rad(a)),L*Math.sin(rad(a))], [lx,ly]=[w*Math.cos(rad(a-90)),w*Math.sin(rad(a-90))];
      return `<path d="M0 0L${f(lx)} ${f(ly)}L${f(tx)} ${f(ty)}Z" fill="${k%2?"#b08850":"#f0dca8"}"/><path d="M0 0L${f(-lx)} ${f(-ly)}L${f(tx)} ${f(ty)}Z" fill="${k%2?"#7a5a30":"#c9a86a"}"/>`; }).join("");
    return `<defs><linearGradient id="${u}mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ab8a8"/><stop offset="1" stop-color="#14404a"/></linearGradient>${qRing(u,["#7fe6c8","#1e8088","#0a2a40"],"#f0dca8",16)}
      <circle cx="100" cy="100" r="88" fill="none" stroke="#f0dca8" stroke-opacity=".75" stroke-width="1.4" stroke-dasharray="4 3.2">${`<animate attributeName="stroke-dashoffset" values="0;-72.0" dur="3s" repeatCount="indefinite"/>`}</circle>
      ${ticks}${pts}
      <g transform="translate(14 166)"><path d="M-30 30L-6 -10L4 4L14 -16L38 30Z" fill="url(#${u}mt)" stroke="#0a2a30" stroke-width="1"/>
        <path d="M-6 -10L-1 -2L-4 0L-8 -6ZM14 -16L20 -5L16 -3L12 -8L9 -6Z" fill="#f4f8ff"/>
        <path d="M24 30L26 18L28 30Z" fill="#1e5a4a"/><path d="M26 12L30 22H22Z" fill="#2f7a5a"/><path d="M26 16L31 26H21Z" fill="#2f7a5a"/></g>
      <g transform="translate(100 196)"><path d="M-6 -6L6 6M6 -6L-6 6" stroke="#ff4a6a" stroke-width="3.4" stroke-linecap="round" filter="url(#${u}gl)">${pulse("opacity","1;.5;1",1.6)}</path></g>
      <g>${spin(10)}<g transform="translate(100 -8) scale(1.5)"><path d="M-9 0L10 -5L-2 1Z" fill="#fff"/><path d="M-9 0L10 -5L-1 4Z" fill="#d6e8f0"/><path d="M-2 1L-1 4L1 2Z" fill="#9ab8c8"/></g>
        <path d="M84 -7Q70 -6 58 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1" stroke-dasharray="2 2.4"/></g>
      <g transform="translate(100 5) scale(1.35)"><circle r="22" fill="#6ff0c8" opacity=".3" filter="url(#${u}bl)"/>
        <g>${`<animateTransform attributeName="transform" type="rotate" values="0;8;0" dur="8s" repeatCount="indefinite"/>`}${rose}</g>
        <circle r="12" fill="#0f2a3a" stroke="#d8b56a" stroke-width="2.4"/><circle r="9.4" fill="none" stroke="#d8b56a" stroke-opacity=".5" stroke-width=".6"/>
        <text y="-5.2" text-anchor="middle" font-family="Georgia,serif" font-size="4.4" font-weight="700" fill="#f0dca8">N</text>
        <g>${`<animateTransform attributeName="transform" type="rotate" values="0;40;-25;12;-5;0;0" keyTimes="0;.15;.3;.45;.6;.7;1" dur="4s" repeatCount="indefinite"/>`}
          <path d="M0 -8.4L2.4 0L-2.4 0Z" fill="#ff5f7a"/><path d="M0 8.4L2.4 0L-2.4 0Z" fill="#e8f0f4"/></g><circle r="1.4" fill="#d8b56a"/></g>`; } };

  /* Adventskalender (Dezember 2026): zwei Winter-Rahmen, edel in Nachtlila und Gold, ohne Kitsch. Bleiben nach Weihnachten im Rucksack. */
  const flake=(x,y,s,col,op,dur,b)=>{ let d=""; for (let k=0;k<6;k++){ const a=rad(k*60-90), c=Math.cos(a), si=Math.sin(a), bx=x+c*s*.55, by=y+si*s*.55;
      d+=`M${f(x)} ${f(y)}L${f(x+c*s)} ${f(y+si*s)}`;
      [-1,1].forEach(q=>{ const a2=a+q*rad(42); d+=`M${f(bx)} ${f(by)}L${f(bx+Math.cos(a2)*s*.34)} ${f(by+Math.sin(a2)*s*.34)}`; }); }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(Math.max(.7,s*.13))}" stroke-linecap="round" opacity="${op}">${pulse("opacity",`${op};1;${op}`,dur,b)}</path>`; };
  const star8=(x,y,R)=>{ let d=""; for (let k=0;k<16;k++){ const a=rad(-90+k*22.5), rr=k%2?R*.36:(k%4?R*.62:R); d+=(k?"L":"M")+f(x+rr*Math.cos(a))+" "+f(y+rr*Math.sin(a)); } return d+"Z"; };

  /* Winterstern (Türchen 6): Nachtlila-Ring mit feinen Goldlinien, Schneeflocken funkeln nacheinander, goldener Stern oben atmet */
  FR["advent-winterstern"] = { name:"Winterstern", wear:false, svg:(u,R)=>{
    const fl=[[-50,5.2],[-20,3.6],[10,5],[38,3.4],[66,4.6],[114,4.6],[142,3.4],[170,5],[200,3.6],[230,5.2]].map(([a,s],k)=>{ const [x,y]=P(88,a); return flake(x,y,R?s*.9:s,k%3?"#f4ecff":"#ffe7a3",".45",(3+k%3*.6).toFixed(1),(k*.37).toFixed(2)); }).join("");
    const [sx,sy]=P(R?88:94,-90), sr=R?11:16;
    return `<defs><linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a2a8e"/><stop offset=".45" stop-color="#2a0f4e"/><stop offset="1" stop-color="#10061f"/></linearGradient>
        <radialGradient id="${u}s" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff6d6"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#d99a3a"/></radialGradient>
        <filter id="${u}bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter></defs>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#07030f" stroke-opacity=".72" stroke-width="25"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}r)" stroke-width="14"/>
      <circle cx="100" cy="100" r="80.6" fill="none" stroke="#e9c27a" stroke-opacity=".9" stroke-width="1.2"/>
      <circle cx="100" cy="100" r="95.4" fill="none" stroke="#e9c27a" stroke-opacity=".5" stroke-width=".8"/>
      ${sweep(u,8)}
      ${fl}
      <circle cx="${f(sx)}" cy="${f(sy)}" r="${sr*1.5}" fill="#ffd27a" opacity=".35" filter="url(#${u}bl)">${pulse("opacity",".2;.55;.2",3.6)}</circle>
      <path d="${star8(sx,sy,sr)}" fill="url(#${u}s)" stroke="#7a4a10" stroke-width=".6">${sway(6,f(sx),f(sy),6)}</path>
      <circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr*.16)}" fill="#fff"/>`; } };

  /* Heilige Nacht (Türchen 24): dunkles Pflaume, goldener Draht mit warmen Lichtern (leuchten nacheinander auf), zwei Tannenzweige unten, Komet oben mit Schweif */
  FR["advent-heiligenacht"] = { name:"Heilige Nacht", wear:false, svg:(u,R)=>{
    const lights=[...Array(24)].map((_,k)=>{ const a=-90+15*k; if (Math.abs(((a+90)%360+360)%360)<40 || Math.abs(((a+90)%360+360)%360)>320) return ""; if (a>40&&a<140) return "";
      const [x,y]=P(88,a); return `<circle cx="${f(x)}" cy="${f(y)}" r="2.3" fill="#ffd27a" filter="url(#${u}gl)" opacity=".5">${pulse("opacity",".35;1;.35",2.4,(k*.2).toFixed(2))}</circle>`; }).join("");
    const twig=(a,s)=>{ const [x,y]=P(90,a), rot=a+90*s; let n="";
      for (let k=1;k<=7;k++){ const t=k*3.2; [-1,1].forEach(q=>{ n+=`M${f(t)} 0L${f(t+4.2)} ${f(q*5.8*(1-k*.06))}`; }); }
      return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${R?1.1:1.4})"><g>${sway(3,0,0,5,s>0?0:1.4)}<path d="M0 0L26 0" stroke="#5a3a20" stroke-width="1.4"/><path d="${n}" fill="none" stroke="#2f6a52" stroke-width="1.5" stroke-linecap="round"/><path d="${n}" fill="none" stroke="#9ad0b0" stroke-opacity=".35" stroke-width=".5" stroke-linecap="round"/></g></g>`; };
    const [cx,cy]=P(R?88:92,-90), cr=R?10:14, [tx,ty]=P(88,-158);
    return `<defs><linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a2060"/><stop offset=".45" stop-color="#2e0b34"/><stop offset="1" stop-color="#12041a"/></linearGradient>
        <linearGradient id="${u}t" gradientUnits="userSpaceOnUse" x1="${f(cx)}" y1="${f(cy)}" x2="${f(tx)}" y2="${f(ty)}"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".95"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></linearGradient>
        <radialGradient id="${u}s" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#ffd27a"/><stop offset="1" stop-color="#d99a3a"/></radialGradient>
        <filter id="${u}gl" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="${u}bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter></defs>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#07030f" stroke-opacity=".72" stroke-width="25"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="url(#${u}r)" stroke-width="14"/>
      <circle cx="100" cy="100" r="80.6" fill="none" stroke="#e9c27a" stroke-opacity=".85" stroke-width="1.1"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#c9a35a" stroke-opacity=".7" stroke-width=".7"/>
      ${lights}
      ${twig(42,1)}${twig(138,-1)}
      <path d="M${f(cx)} ${f(cy)}A88 88 0 0 0 ${f(tx)} ${f(ty)}" fill="none" stroke="url(#${u}t)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${f(cx)}" cy="${f(cy)}" r="${cr*1.5}" fill="#ffd27a" opacity=".35" filter="url(#${u}bl)">${pulse("opacity",".25;.6;.25",3)}</circle>
      <path d="${star5(cx,cy,cr,cr*.45)}" fill="url(#${u}s)" stroke="#7a4a10" stroke-width=".6">${sway(5,f(cx),f(cy),7)}</path>`; } };

  /* Datei-Rahmen aus Kling (Greenscreen, von Claude ausgestanzt mit bootcamp/app/profilrahmen/werkzeug/frame_key.py). Ordner frames/:
     <key>.webp     App-Standbild (Bild mit Tier), transparent, 1080 px. Bild deckt x -100..300, y -150..250 ab
                    (Loch r=78 um 100,100), also viel Platz oben für das Tier; ragt über das Rahmen-Feld hinaus
     <key>-s.webp   dasselbe klein (360 px) für Listen, Ranglisten, Chat
     <key>.mp4      Endlosschleife als gestapeltes Alpha (oben Farbe, unten Maske): leerer Ring -> Tier -> leerer Ring.
                    Läuft nur in großen Ansichten, startet bei st Sekunden (= Standbild), damit nichts springt
     tiktok-<tt>.png TikTok-Version (rund, mit Schrift), nur wenn tt gesetzt ist; sonst gibt es keinen Download.
                    tiktok-rookie.png = DER TikTok-Rahmen (Violettmetall, für alle Rookie-Themen gleich, Zofy 1.12.)
                    tiktok-bootcamp.png = Bootcamp-Rahmen (Abzeichen Bestanden, Zofy 2.12.)
                    tiktok-rauchglas.png = grauer Rauchglas-Rahmen für den Adventskalender (später, über advent.js)
     Eintrag: "rookie-feuer": { name:"Feuerfuchs", lv:2, st:5 }
     oy: optional, Bild um oy Einheiten nach unten versetzt (deckt dann y -150+oy..250+oy), wenn unten mehr Platz nötig ist */
  const FILE_FR = {
    "rookie-feuer":    { name:"Feuerfuchs",    lv:2, st:5, tt:"rookie" },
    "rookie-eis":      { name:"Schneeleopard", lv:2, st:5, tt:"rookie" },
    "rookie-schatten": { name:"Schattenrabe",  lv:2, st:7.25, tt:"rookie" },
    "rookie-natur":    { name:"Katta",         lv:2, st:3, tt:"rookie" },
    /* Rising Star (Stufe 3, Zofy 8.12.): Ring wie beim Rookie, Stein-Amulett unten, aus dem zwei Flügel wachsen, Rookie-Tier oben
       eine Stufe mächtiger. Kling 15 s Dauer-Action ohne Ruhebild. Schatten mit Faktor 0,955 und Natur (Bluescreen) mit 0,93
       freigestellt (Amulett ragte unten raus). Standbilder: Eis 5 s, Feuer 5 s, Schatten 3 s (Rabe krächzt), Natur 7 s (Hände an
       der Scheibe, Speichelperlen im Standbild entfernt). Kein TikTok-Rahmen. */
    "rising-feuer":    { name:"Glutschwinge",   lv:3, st:5 },
    "rising-eis":      { name:"Frostschwinge",  lv:3, st:5 },
    "rising-schatten": { name:"Silberschwinge", lv:3, st:3 },
    "rising-natur":    { name:"Waldschwinge",   lv:3, st:7 },
    /* Bootcamp bestanden (Abzeichen): Schatzkammer-Ruine mit Torbogen, Kristall, Pangolin (Zofy 2.12.), nur App */
    "bootcamp-ruine":  { name:"Schatzkammer", st:1.7 },
    /* Abzeichen Wunderkammer (4 verschiedene Geschenke bekommen): schwebende Regale, Baku auf der Wolke, nur App (Zofy 2.12.).
       oy:40 = Bild sitzt 40 Einheiten tiefer (deckt y -110..290), weil Schlüssel-Podest und Flügel unten weiter reichen */
    "abz-regal":       { name:"Wunderkammer", st:2, oy:40 },
    /* Abzeichen Großes Herz (50 Geschenke verschickt): Schenk-Drache, verknoteter Schlangendrache mit Geschenken, nur App (Zofy 2.12.).
       Loch am runden Moment (2,17 s) gemessen, im Ruhezustand liegt die obere Windung etwas tiefer (so gewollt) */
    "abz-herz":        { name:"Schenk-Drache", st:2.17, oy:40 },
    /* Advent Türchen 6 (Nikolaus): Schneeballschlacht, zwei Schneemänner links/rechts vor dem Fell-Silberring (Zofy 2.12.), nur App.
       Standbild = Ruhebild (beide wurfbereit), Ränder links/rechts weich ausgeblendet, weil die Schneemänner minimal überstehen */
    "advent-schneeball": { name:"Schneeballschlacht", advent:6, st:0, snow:true },
    /* Advent Türchen 24 (Heiligabend): Santa hebt das gestickte Banner "Frohe Weihnachten" hoch, Rentier links (Zofy 2.12.), Bluescreen, nur App.
       Standbild bei 5 s = Banner lesbar hochgehalten */
    "advent-santa":     { name:"Frohe Weihnachten", advent:24, st:5 },
    /* Silvester-Aufgabe (Zofy 8.12.): Art-déco-Tresorring „Mitternacht“, Great-Gatsby-Party (Fächer, Sektpyramide, Flaschen),
       Grammophon, Shaker, Karten, Mikrofon. Kling 15 s, Loch bei y 0,575 -> oy:20. clock:true = goldene Uhrzeiger
       (frames/silvester-zeiger-h/-m.webp) laufen in der App über dem Bild auf 12, passend zum Clip (app.js frameClock) */
    "silvester":        { name:"Mitternacht", st:7.5, oy:20, clock:true },
    /* flat: runder Rahmen ohne Tier, in der App <key>.webp (640 px) und <key>-s.webp (360 px), verkleinert aus tiktok-<tt>.png */
    "bootcamp":        { name:"Bootcamp-Absolvent", tt:"bootcamp", flat:true, video:false, wear:false }   /* NUR Download bei Urkunde/Belohnungen, nicht in der App tragbar (Zofy 2.12.) */
  };
  for (const [k,v] of Object.entries(FILE_FR)) FR[k]={ ...v, file:true };

  /* Leichter Schneefall um einen Datei-Rahmen (F.snow, z. B. Schneeballschlacht, Zofy 2.12.). Eigenes SVG über dem Video,
     damit die Kling-Schleife sauber bleibt. Flocken blenden oben ein und unten aus, nichts verschwindet hart am Rand. */
  function snowSvg(size){
    const fl=[[-80,1.8,7.5,0],[-45,1.2,9,3.1],[-10,2.2,8,5.4],[25,1.4,10,1.2],[60,1.9,8.5,6.6],[95,1.1,9.5,2.4],[130,2.4,7,4.3],
              [165,1.3,10.5,.6],[200,2,8,3.7],[235,1.5,9,6],[270,2.1,7.8,1.8],[-60,1,11,4.9],[115,1.6,9.2,7.4],[250,1.2,10,5.2]];
    const c=fl.map(([x,r,d,b])=>`<circle cx="${x}" cy="-40" r="${r}" fill="#fff" opacity="0"><animate attributeName="cy" values="-40;225" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x+8};${x-4};${x+5}" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;.85;0" keyTimes="0;.15;.8;1" dur="${d}s" begin="-${b}s" repeatCount="indefinite"/></circle>`).join("");
    return `<svg class="frsnow" xmlns="http://www.w3.org/2000/svg" viewBox="-30 -30 260 260" width="${size}" height="${size}" aria-hidden="true" style="overflow:visible">${c}</svg>`;
  }

  let uid=0;
  /* still=true: ohne Animation (für PNG) */
  /* once=true: Video auch in kleiner Größe, läuft aber nur einmal durch (z. B. neueste Nachricht in der Lounge) */
  /* round=true: TikTok-Version, alles im Kreis. Sonst App-Version: Loch = 60 % der Fläche, Elemente dürfen überstehen */
  /* anim=true: Video auch unter 120 px in Endlosschleife (Startseite, Zofy 2.12.) */
  function frameSvg(key, size, still, round, once, anim){
    const F=FR[key]; if (!F) return "";
    if (F.file){
      if (round) return F.tt ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true"><image href="frames/tiktok-${F.tt}.png" x="0" y="0" width="200" height="200"/></svg>` : "";
      if (F.flat) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -30 260 260" width="${size}" height="${size}" aria-hidden="true"><image href="frames/${key}${size>=120?"":"-s"}.webp" x="-20" y="-20" width="240" height="240"/></svg>`;
      const vid=!still && (size>=120 || once || anim) && F.video!==false, img=`frames/${key}${size>=100?"":"-s"}.webp`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -30 260 260" width="${size}" height="${size}" aria-hidden="true" style="overflow:visible"${vid?` data-frvid="frames/${key}.mp4#t=${F.st||0}"${F.oy?` data-froy="${F.oy}"`:""}${F.clock?` data-frclock="1"`:""}${once?` data-fronce="1"`:""}`:""}><image href="${img}" x="-100" y="${-150+(F.oy||0)}" width="400" height="400"/></svg>${F.snow && vid && !once && size>=120 ? snowSvg(size) : ""}`; }
    /* Team-Rahmen klein (unter 70 px: Kopfzeile, Listen, Lounge): kompakte Form mit Eck-Sternen statt Flügeln, sonst ragt er zu weit raus (Zofy 15.12.) */
    const compact=!!F.team && size<70;
    let s=F.svg("fr"+(uid++)+"_", !!round, compact);
    if (still) s=s.replace(/<animate[^>]*\/>/g,"");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${round?"0 0 200 200":"-30 -30 260 260"}" width="${size}" height="${size}" aria-hidden="true"${F.team?` style="overflow:visible"`:""}>${s}</svg>`;   /* Team-Rahmen: Flügel und Sterne ragen etwas über */
  }
  /* Rahmen komplett in ein Quadrat eingepasst (Kopfzeile): nichts ragt heraus. Gibt das SVG plus Lage des Lochs in % zurück. */
  window.frameFit = key => {
    const F=FR[key]; if (!F) return null;
    if (F.file && F.flat) return { svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -30 260 260" aria-hidden="true"><image href="frames/${key}-s.webp" x="-20" y="-20" width="240" height="240"/></svg>`, cx:50, cy:50, d:60 };
    if (F.file){ const oy=F.oy||0, y=-150+oy;
      return { svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 ${y} 400 400" aria-hidden="true"><image href="frames/${key}-s.webp" x="-100" y="${y}" width="400" height="400"/></svg>`, cx:50, cy:+((100-y)/4).toFixed(2), d:39 }; }
    return { svg:frameSvg(key, 60, true), cx:50, cy:50, d:60 };
  };
  /* Pfad der runden TikTok-Datei eines Datei-Rahmens (für den Download) */
  window.frameRoundSrc = k => FR[k]?.file ? (FR[k].tt ? `frames/tiktok-${FR[k].tt}.png` : null) : null;
  /* Startliste „Neu dabei“ (Zofy 6.12.): 14 Tage nach der Startliste. Violetter Neon-Ring, Glühbirnen laufen rundherum,
     5 Neon-Pfeile bewegen sich rein und raus und zeigen auf das Bild, goldenes NEU-Schild oben rechts flackert. Nur App. */
  FR["neu-dabei"] = { name:"Neu dabei", svg:(u)=>{
    const FONT=`font-family="Michroma,Orbitron,Poppins,sans-serif" font-weight="700"`;
  const [SX,SY]=P(84,-45), n=22;
  const bulbs=[...Array(n)].map((_,k)=>{ const a=-20+k*(320/(n-1)); if (a>-80&&a<-8) return ""; const [x,y]=P(89,a);
    return `<circle cx="${f(x)}" cy="${f(y)}" r="3.3" fill="${k%2?"#fff1cc":"#FFC94A"}" filter="url(#${u}n)"><animate attributeName="opacity" values="1;.35;.35;1" keyTimes="0;.33;.66;1" dur="1.2s" begin="${(k%3)*.4}s" repeatCount="indefinite"/></circle>`; }).join("");
  const arrow=(a,c,d)=>{ const [x,y]=P(75,a); return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a+180}) scale(1.75)" filter="url(#${u}n)"><g><animateTransform attributeName="transform" type="translate" values="-1 0;5 0;-1 0" dur="1.6s" begin="${d}s" calcMode="spline" keySplines=".5 0 .5 1;.5 0 .5 1" repeatCount="indefinite"/>
     <path d="M-8 0 H5 M0 -5 L6 0 L0 5" fill="none" stroke="${c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; };
  return `<defs><filter id="${u}n" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
   <linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b48cff"/><stop offset="1" stop-color="#6a2fd9"/></linearGradient></defs>
   <circle cx="100" cy="100" r="89" fill="none" stroke="#1a0618" stroke-opacity=".6" stroke-width="20"/>
   <circle cx="100" cy="100" r="89" fill="none" stroke="url(#${u}a)" stroke-width="2.5" filter="url(#${u}n)"/>
   <circle cx="100" cy="100" r="80.5" fill="none" stroke="#FFB017" stroke-opacity=".5" stroke-width="1"/>${bulbs}
   ${arrow(140,"#7fe8ff",0)}${arrow(180,"#FFC94A",.35)}${arrow(40,"#7fe8ff",.7)}${arrow(95,"#FFC94A",1.05)}${arrow(-150,"#b48cff",.5)}
   <g transform="translate(${f(SX)} ${f(SY)}) rotate(-12) scale(1.2)" filter="url(#${u}n)"><animate attributeName="opacity" values="1;1;.3;1;.15;1;1;.6;1" keyTimes="0;.42;.44;.46;.48;.5;.8;.82;1" dur="4s" repeatCount="indefinite"/>
     <rect x="-25" y="-12" width="50" height="24" rx="5" fill="#1a0618" fill-opacity=".85" stroke="#FFC94A" stroke-width="1.6"/>
     <text x="0" y="4.6" text-anchor="middle" font-size="13" ${FONT} fill="#fff1cc" stroke="#FFB017" stroke-width=".4" letter-spacing="1.5">NEU</text></g>`; } };
  /* Team-Rahmen (Zofy 14.12.): nur für Manager und Agenturleitung, automatisch über die Rolle (app.js TEAM_FRAMES), nur App.
     Abgerundetes Sechseck wie im LIVEdream-Logo aus Schwarzmetall mit Goldrand, drehende Kompass-Skala, Bolzen leuchten nacheinander,
     Licht läuft die Kante entlang, Metallflügel mit Glanz, drei Vier-Zack-Sterne oben, Militär-Schild „TEAM“ unten.
     TEAM_PLATE: 1 = Rangleiste mit Rang-Streifen, 2 = Wappenschild mit Spitze */
  const TEAM_PLATE = 1;
  const rhex=(R,rc,cx=100,cy=100)=>{ const V=[...Array(6)].map((_,k)=>{ const [x,y]=P(R,-90+60*k); return [x+cx-100, y+cy-100]; }); let d="";
    V.forEach((v,k)=>{ const a=V[(k+5)%6], b=V[(k+1)%6], t=rc/Math.hypot(v[0]-a[0],v[1]-a[1]);
      d+=(k?"L":"M")+f(v[0]+(a[0]-v[0])*t)+" "+f(v[1]+(a[1]-v[1])*t)+"Q"+f(v[0])+" "+f(v[1])+" "+f(v[0]+(b[0]-v[0])*t)+" "+f(v[1]+(b[1]-v[1])*t); });
    return d+"Z"; };
  const holeC=r=>`M${100-r} 100a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
  FR["team"] = { name:"Team", team:true, svg:(u,R,compact)=>{
    const TF=`font-family="Michroma,Orbitron,sans-serif"`, G=`url(#${u}gd)`;
    const wing=s=>{ let g=""; for (let k=0;k<5;k++){ const y=72+k*13, len=58-k*8, x0=100+s*92-s*k*2, x1=x0+s*len;
        g+=`<path d="M${f(x0)} ${y}L${f(x1)} ${y-6+k*1.5}L${f(x1-s*6)} ${y+9}L${f(x0)} ${y+10}Z" fill="url(#${u}mt)" stroke="${G}" stroke-width="1"/>`; } return g; };
    const bolts=[...Array(6)].map((_,k)=>{ const [x,y]=P(98,-90+60*k); return `<circle cx="${f(x)}" cy="${f(y)}" r="3.2" fill="#0b070e" stroke="${G}" stroke-width="1"/><circle cx="${f(x)}" cy="${f(y)}" r="1.5" fill="#FFC94A" opacity=".2"><animate attributeName="opacity" values=".2;1;.2;.2" keyTimes="0;.08;.3;1" dur="4.8s" begin="${(k*.8).toFixed(1)}s" repeatCount="indefinite"/></circle>`; }).join("");
    const ticks=[...Array(36)].map((_,k)=>{ const a=k*10, l=k%3?3:6, [x1,y1]=P(83,a), [x2,y2]=P(83+l,a); return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${k%9?"#a98bd0":"#FFC94A"}" stroke-opacity="${k%9?.45:.9}" stroke-width="${k%3?.8:1.3}"/>`; }).join("");
    /* Stern mit Glanz-Schicht (der Glanz läuft über Sterne, Flügel und Rand, Zofy 14.12.) */
    const st4=(x,y,sz,b)=>`<path d="${star4(x,y,sz)}" fill="${G}" stroke="#5a3d12" stroke-width=".5" opacity=".75"><animate attributeName="opacity" values=".75;1;1;.75" keyTimes="0;.15;.5;1" dur="3.6s" begin="${b}s" repeatCount="indefinite"/></path><path d="${star4(x,y,sz)}" fill="url(#${u}sg)"/>`;
    const stars=[[0,-27,15,.5],[-27,-15,10,0],[27,-15,10,1]].map(([dx,y,sz,b])=>st4(100+dx,y,sz,b)).join("");
    /* Ablauf in 10 s (Zofy 14.12.): erst Sternengruppen an den 4 freien Ecken, die ziehen sich zusammen, dann klappen die Flügel aus, halten, klappen ein, Sterne kommen zurück.
       Ruhebild (PNG/klein ohne Animation) = Flügel offen, Eck-Sterne weg */
    const SPL=n=>` calcMode="spline" keySplines="${Array(n).fill(".45 0 .2 1").join(";")}"`;
    const corner=a=>{ const [x,y]=P(124,a); return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a+90})"><g transform="scale(.01)"><animateTransform attributeName="transform" type="scale" values="1;1;.01;.01;1" keyTimes="0;.3;.38;.92;1" dur="10s"${SPL(4)} repeatCount="indefinite"/>
        ${st4(0,0,13,0)}${st4(-24,11,8.5,.6)}${st4(24,11,8.5,1.2)}</g></g>`; };
    /* kompakt: Sterne fest an den Ecken (etwas näher und kleiner, damit alles im Bild bleibt), keine Flügel */
    const cornerC=a=>{ const [x,y]=P(117,a); return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a+90}) scale(.8)">${st4(0,0,13,0)}${st4(-24,11,8.5,.6)}${st4(24,11,8.5,1.2)}</g>`; };
    const corners=[-30,30,150,210].map(compact?cornerC:corner).join("");
    const wingA=sd=>{ const px=100+sd*90; return `<g transform="translate(${px} 100)"><g transform="scale(1 1)"><animateTransform attributeName="transform" type="scale" values=".01 1;.01 1;1 1;1 1;.01 1;.01 1" keyTimes="0;.38;.48;.85;.92;1" dur="10s"${SPL(5)} repeatCount="indefinite"/>
        <g transform="translate(${-px} -100)">${wing(sd)}<g clip-path="url(#${u}wc)"><rect x="-40" y="55" width="280" height="80" fill="url(#${u}sh)" opacity=".8"/></g></g></g></g>`; };
    let plate; const y=202;
    if (TEAM_PLATE===1){ const x0=33, x1=167, c=9, y0=y-16, y1=y+16;
      const st=s=>[0,1,2].map(k=>{ const x=100+s*(59-k*5); const d=`M${f(x-3)} ${y+8}L${f(x+1)} ${y-8}H${f(x+3.6)}L${f(x-.4)} ${y+8}Z`; return `<path d="${d}" fill="${G}" opacity=".45"/><path d="${d}" fill="#fff3c8" opacity="0"><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.12;.35;1" dur="2.8s" begin="${(k*.25).toFixed(2)}s" repeatCount="indefinite"/></path>`; }).join("");
      plate=`<path d="M${x0+c} ${y0}H${x1-c}L${x1} ${y0+c}V${y1-c}L${x1-c} ${y1}H${x0+c}L${x0} ${y1-c}V${y0+c}Z" fill="#0f0913" stroke="${G}" stroke-width="2"/>
        <path d="M${x0+c+1} ${y0+3}H${x1-c-1}L${x1-3} ${y0+c+1}V${y1-c-1}L${x1-c-1} ${y1-3}H${x0+c+1}L${x0+3} ${y1-c-1}V${y0+c+1}Z" fill="none" stroke="#7b3fc4" stroke-width=".9"/>${st(-1)}${st(1)}
        <text x="100" y="${y+5.6}" text-anchor="middle" font-size="16" ${TF} fill="${G}" letter-spacing="4">TEAM</text>
        <clipPath id="${u}pc"><text x="100" y="${y+5.6}" text-anchor="middle" font-size="16" ${TF} letter-spacing="4">TEAM</text></clipPath>
        <g clip-path="url(#${u}pc)"><rect x="40" y="${y0}" width="120" height="32" fill="url(#${u}ps)"/></g>`; }
    else { const x0=38, x1=162, y0=y-17;
      plate=`<path d="M${x0} ${y0}H${x1}L${x1-6} ${y+9}L100 ${y+24}L${x0+6} ${y+9}Z" fill="#0f0913" stroke="${G}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M${x0+7} ${y0+4}H${x1-7}L${x1-11} ${y+7}L100 ${y+19.5}L${x0+11} ${y+7}Z" fill="none" stroke="#7b3fc4" stroke-width=".9" stroke-linejoin="round"/>
        <text x="100" y="${y+3.4}" text-anchor="middle" font-size="16.5" ${TF} fill="${G}" letter-spacing="5.6">TEAM</text>
        <path d="M92 ${y+10}L100 ${y+14.5}L108 ${y+10}" fill="none" stroke="${G}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${x0+6}" cy="${y0+5}" r="1.6" fill="${G}"/><circle cx="${x1-6}" cy="${y0+5}" r="1.6" fill="${G}"/>`; }
    return `<defs><linearGradient id="${u}gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dc9e"/><stop offset=".5" stop-color="#c9a45c"/><stop offset="1" stop-color="#8a6a2c"/></linearGradient>
       <linearGradient id="${u}mt" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#3a2a44"/><stop offset=".45" stop-color="#1c1222"/><stop offset="1" stop-color="#0b070e"/></linearGradient>
       <linearGradient id="${u}sh" gradientUnits="userSpaceOnUse" x1="-60" y1="0" x2="-20" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" values="0 0;300 0;300 0" keyTimes="0;.45;1" dur="5s" repeatCount="indefinite"/></linearGradient>
       <linearGradient id="${u}sg" gradientUnits="userSpaceOnUse" x1="-60" y1="0" x2="-20" y2="0"><stop offset="0" stop-color="#fff8e0" stop-opacity="0"/><stop offset=".5" stop-color="#fff8e0" stop-opacity=".9"/><stop offset="1" stop-color="#fff8e0" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" values="0 0;300 0;300 0" keyTimes="0;.45;1" dur="5s" repeatCount="indefinite"/></linearGradient>
       <linearGradient id="${u}ps" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="62" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff8e0" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" values="-30 0;110 0;110 0" keyTimes="0;.4;1" dur="4.2s" begin="1s" repeatCount="indefinite"/></linearGradient>
       <clipPath id="${u}wc">${wing(-1)}${wing(1)}</clipPath></defs>
     ${compact?"":wingA(-1)+wingA(1)}
     <path d="${rhex(112,21,100,102)} ${holeC(79)}" fill="#07040a" fill-opacity=".55" fill-rule="evenodd"/>
     <path d="${rhex(109,20)} ${holeC(79)}" fill="url(#${u}mt)" fill-rule="evenodd"/>
     <path d="${rhex(102,17)}" fill="none" stroke="#7b3fc4" stroke-width="1"/>
     <path d="${rhex(109,20)}" fill="none" stroke="${G}" stroke-width="2.6"/><path d="${rhex(109,20)}" fill="none" stroke="url(#${u}sg)" stroke-width="2.6"/>
     <path d="${rhex(109,20)}" fill="none" stroke="#fff3c8" stroke-width="2" stroke-linecap="round" stroke-dasharray="30 600" opacity=".9"><animate attributeName="stroke-dashoffset" values="0;-630" dur="6s" repeatCount="indefinite"/></path>
     <g>${ticks}${spin(40)}</g>
     <circle cx="100" cy="100" r="80" fill="none" stroke="${G}" stroke-width="1.6"/>
     ${bolts}${stars}${corners}${plate}`; } };
  window.FRAMES=FR; window.frameSvg=frameSvg;
})();
