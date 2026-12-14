// Dimanche, première scène. Les pièces de papier proviennent de personnages.hpp.
// Les courbes sont évaluées à la position de la voix, y compris après une pause.
(() => {
  'use strict';
  const {sin, cos, PI} = Math;
  const nacre = '#ffedba', soleil = '#ffda8f', nuit = '#082836', sauge = '#8cba9f';
  const formes = {
    mur:[0,0,1600,900], toits:[630,330,690,240], fenetre:[500,0,910,630],
    robinet:[900,300,320,440], profil:[0,90,650,810], profilNu:[0,90,650,810], revers:[-120,480,860,548],
    assiette:[-128,-128,256,256], manche:[210,500,390,340], pouce:[-190,-90,136,94],
    eponge:[-112,-54,174,108], evier:[0,556,1600,344],
    feuilles:[0,296,252,604], tulipes:[1240,296,360,604]
  };
  const images = {};
  const decor=Object.keys(formes).filter(n=>n!=='profilNu');
  const chargements={};
  function charger(nom) {
    if(!chargements[nom]){
      const image=new Image();
      image.src=window.ressource((nom==='profilNu'?'integrale/ouverture/':'vivant/cuisine/')+nom+'.webp');
      const pret=image.decode().then(()=>{
        if(chargements[nom]===pret)images[nom]=image;
      }).catch(err=>{
        if(chargements[nom]===pret)delete chargements[nom];
        throw err;
      });
      chargements[nom]=pret;
    }
    return chargements[nom]
  }
  function liberer(nom){delete images[nom];delete chargements[nom]}
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x);
  const palette = (a,b,p) => {
    const u = k => Math.round(((a>>k)&255)*(1-p)+((b>>k)&255)*p);
    return 'rgb('+u(16)+','+u(8)+','+u(0)+')';
  };
  const chemins = new Map();
  function motif(d) {
    if (!chemins.has(d)) chemins.set(d, new Path2D(d));
    return chemins.get(d);
  }
  // Paramètres stables des bulles, tirés du générateur de la prise française.
  const mousse = [
    [1055.4911,643.262,16.6685,"#f2e9bb"],
    [908.0083,654.042,13.517,"#dfe4bc"],
    [756.3621,646.1795,27.7074,"#c4dcbe"],
    [705.7285,672.5753,19.5481,"#b7d8bf"],
    [1004.7182,659.1933,18.0081,"#f0e9bb"],
    [742.9134,663.9458,11.0722,"#afd6bf"],
    [984.2534,641.7697,11.2129,"#b1d7bf"],
    [895.5839,663.6868,21.6386,"#f3e9bb"],
    [991.6268,671.3496,15.1023,"#e3e5bc"],
    [797.4125,653.3189,29.2604,"#e4e5bc"],
    [937.7699,645.24,25.3907,"#e7e6bb"],
    [604.9442,661.2208,9.4538,"#e9e7bb"],
    [743.7035,650.3319,21.9494,"#ccdebd"],
    [942.2156,667.0653,25.7801,"#c9ddbd"],
    [1058.3408,652.5631,31.1601,"#cbdebd"],
    [849.3428,667.6285,31.73,"#bddabe"],
    [829.8959,657.4761,17.0448,"#f4eabb"],
    [1030.3769,649.9958,13.6962,"#feedba"],
    [778.5541,647.6484,19.8605,"#c0dbbe"],
    [653.468,667.265,25.6797,"#ccdebd"],
    [866.2249,672.9042,12.6001,"#fdecba"],
    [961.3861,658.4474,12.8028,"#f0e9bb"],
    [941.5603,663.8055,14.9628,"#b7d8bf"],
    [945.3155,662.064,11.9653,"#b5d8bf"],
    [600.075,641.0042,13.0614,"#d2e0bd"],
    [1047.5449,656.4643,15.4932,"#d6e1bd"],
    [980.4928,653.7263,17.5596,"#cedfbd"],
    [810.7662,664.8603,13.3329,"#dbe3bc"],
    [660.5494,654.0799,9.0378,"#b4d7bf"],
    [805.8449,640.2218,9.8927,"#cfdfbd"],
    [936.3302,650.1087,24.624,"#eee8bb"],
    [657.3944,659.617,21.3113,"#bfdbbe"],
    [1045.0322,665.3535,25.9693,"#b4d7bf"],
    [1032.8704,673.757,16.5301,"#f5eabb"],
    [991.1354,642.9668,29.0852,"#dbe3bc"],
    [659.5988,657.2546,9.4005,"#d1e0bd"],
    [794.5359,656.852,18.274,"#ffedba"],
    [746.558,651.3097,9.8202,"#e0e4bc"]
  ];
  const air = [
    [0.222,899.1871,12.1943],
    [0.7812,818.7471,15.9754],
    [0.7539,915.0848,17.7653],
    [0.9587,716.8904,14.273],
    [0.9888,872.3595,21.9494],
    [0.6922,812.1366,6.174],
    [0.6828,836.3526,14.2863],
    [0.1069,744.4438,10.3747],
    [0.3986,880.2231,14.6562],
    [0.7891,925.815,8.2412]
  ];
  function draw(ctx, t, {lang='fr',audio=t,tempsBulles}={}) {
    const ramp = (a,b) => ease((t-a)/(b-a));
    const bell = (a,b,c) => ramp(a,b)*(1-ramp(b,c));
    const couche = nom => ctx.drawImage(images[nom], ...formes[nom]);
    const opacite = ctx.globalAlpha;
    function remplir(c,d,a=1) {
      ctx.globalAlpha = opacite*a;
      ctx.fillStyle = c;
      if (d) ctx.fill(motif(d)); else ctx.fill();
      ctx.globalAlpha = opacite;
    }
    function trait(c,l,a=1,d) {
      ctx.globalAlpha = opacite*a;
      ctx.strokeStyle = c;
      ctx.lineWidth = l;
      if (d) ctx.stroke(motif(d)); else ctx.stroke();
      ctx.globalAlpha = opacite;
    }
    function ovale(x,y,rx,ry,c,a=1) {
      ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,2*PI);
      remplir(c,null,a);
    }
    function cercle(x,y,r,c,l,a=1) {
      ctx.beginPath(); ctx.arc(x,y,r,0,2*PI);
      trait(c,l,a);
    }
    function ligne(x,y,X,Y,c,l,a=1) {
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(X,Y);
      trait(c,l,a);
    }
    const arret = ramp(22.6,26.1) - .25*ramp(48.3,52.3);
    // Les jeux de visage suivent les syllabes propres à chaque prise.
    const it=lang==='it', en=lang==='en';
    const inflexion=(a,b,c,d)=>ease((audio-a)/(b-a))*(1-ease((audio-c)/(d-c)));
    const joie=it?inflexion(11.97,12.77,13.17,14.68):0;
    const merci=it?inflexion(37.08,38.12,39.36,41.36):en?inflexion(34.64,35.61,36.52,39.03):0;
    const malice=.24*joie+merci;
    const releve=it?.37*joie+inflexion(34.67,37.84,39.37,41.47):en?inflexion(32.62,35.31,36.61,39.18):0;
    const sourcil=it?.82*joie+inflexion(34.53,35.25,35.84,36.87):en?inflexion(32.39,32.97,33.38,34.5):0;
    const jour = ramp(44.4,50.1);
    function fenetre() {
      couche('mur');
      ctx.save();
      ctx.beginPath(); ctx.rect(643,52,636,515); ctx.clip();
      const ciel = ctx.createLinearGradient(736,52,799,483);
      ciel.addColorStop(0,palette(0x455b78,0x92ccbe,jour));
      ciel.addColorStop(.62,palette(0xb67267,0xffecb2,jour));
      ciel.addColorStop(1,palette(0xf39a61,0xffc26b,jour));
      ctx.fillStyle=ciel; ctx.fillRect(624,35,690,565);
      const sx=875-63*jour, sy=412-178*jour;
      ovale(sx,sy,71,71,palette(0xfaa256,0xffef9c,jour)); cercle(sx,sy,77,nacre,1.4,.74);
      remplir(palette(0x855962,0xb19873,jour),'M582 386 C764 410 780 318 912 392 C1017 409 1155 266 1327 328 L1366 615 572 624Z');
      ctx.translate(-26*jour,0); couche('toits'); ctx.restore();
      couche('fenetre');
      // Les aiguilles remontent de cinq à quatre heures au retour de la lumière.
      const angle = (5-jour)*PI/6;
      ligne(1430,227,1430+45.57*sin(angle),227-45.57*cos(angle),'#04373f',6);
      ligne(1430,227,1430+60.45*sin(12*angle),227-60.45*cos(12*angle),'#04373f',3);
      ovale(1430,227,6,6,'#cb5444');
      if (jour>0) {
        remplir('#ffeb9a','M665 65 L956 65 1349 686 345 694Z',jour*.15);
        remplir('#ffe899','M992 65 L1255 65 1671 692 1378 692Z',jour*.14);
      }
    }
    function cordes() {
      const timbre = bell(9,12.48,16.77)+ramp(33.4,37.52)*(1-ramp(47.5,52.15));
      if (timbre>0) {
        const fil=t<20?1:ramp(36.84,41.28);
        for (let j=0;j<4;j++) {
          const f=t<20?1:ease(fil*1.29-.09*j),y=638-14*j;
          ctx.beginPath(); ctx.moveTo(956,y);
          ctx.bezierCurveTo(1051+8*j-249*f,y+28-291*f+25*f*sin(t*2.2+j*.54),
             1060+54*j*f,y-44-229*f+51*f*cos(t*1.9+j*.41),956+832*f,y-47-328*f+29*j*f);
          trait(nacre,2.7,timbre*.92);
          if (f<1) {
            ctx.beginPath(); ctx.moveTo(956,y);
            ctx.bezierCurveTo(873-14*j,y+19,866-11*j,y-38,956,y-47);
            trait(soleil,2.8,timbre*(1-f));
          }
        }
      }
      couche('robinet');
      const debit=1-ramp(24.2,26.6);
      if (debit>.02) {
        ligne(977,452,977,673,'#c5eedb',13*debit,.74);
        for (let i=0;i<7;i++) {
          const y=454+(t*294+i*29)%199;
          ligne(974,y,974,y+9,nacre,3*debit);
        }
      }
    }
    function paupieres(s,instants) {
      for (const a of instants) {
        const delta = s-a;
        if (delta>=0 && delta<.33) return 1-ease(delta/.107)*(1-ease((delta-.107)/.223));
      }
      return 1;
    }
    function visage(oeil,sourire,dx,dy) {
      ctx.translate(-355,-680);
      oeil=Math.min(1,oeil);sourire=Math.min(1,sourire);
      if(releve>0) {
        couche('profilNu');
        ctx.save();ctx.translate(505,497);ctx.rotate(.235*releve);ctx.translate(-505,-497);
        remplir('#e7e2bb','M503 489 C476 470 465 490 439 512 L453 506 444 520 C466 517 481 504 490 509 L510 511 502 502 516 505Z');
        trait('#618879',1.8,1,'M461 509 C480 487 489 491 499 493 M483 495 L468 508');
        ctx.restore();
      } else couche('profil');
      // Le revers suit le souffle de l'épaule et non celui de la joue.
      const u=t-39.3;
      const prise=ease((u+1.44)/.98)-ease((u+.14)/3.32);
      const attend=ease((u+1.42)/1.02)-ease((u-4)/1.5);
      const respiration=(.81*sin(1.54*t+.26*sin(t*.56))+.19*sin(3.08*t))*(1-.84*attend);
      ctx.save(); ctx.translate(346+1.3*respiration,622-4.9*respiration-4.8*prise);
      ctx.rotate(.036*prise+.018*respiration); ctx.translate(-346,-622); couche('revers'); ctx.restore();
      const h=393-31*oeil,b=393+10*oeil-6*malice,x=438+dx,y=382+dy;
      ctx.save();ctx.beginPath();ctx.moveTo(383,381);
      ctx.bezierCurveTo(403,h-2,436,h-1,468,383);ctx.bezierCurveTo(443,b+2*oeil,409,b+oeil,383,381);
      ctx.clip();remplir(nacre,null,Math.min(1,oeil*4));
      const alpha=Math.min(1,oeil*6);
      ovale(x,y,14,16,'#104045',alpha);ovale(x+2,y,9,12,nuit,alpha);ovale(x+6,y-4,3.15,3,nacre,alpha);
      ctx.restore();ctx.beginPath();ctx.moveTo(380,380);
      ctx.bezierCurveTo(407,h+1,435,h,469,383);ctx.bezierCurveTo(437,h+7,406,h+7,380,380);
      remplir(palette(0xffda8f,0x082836,oeil));
      ctx.save();ctx.translate(0,-4*oeil-5*sourire);
      ctx.translate(457,358-2*malice);ctx.rotate(.094*sourcil+.045*malice);ctx.translate(-457,-358);
      remplir('#e7e2bb','M373 364 C391 345 421 341 464 358 L452 357 467 366 C439 361 404 353 373 364Z');
      const coin=455-5*sourire-9*malice,bord=523-14*sourire-1.5*malice;
      ctx.restore();ctx.beginPath();ctx.moveTo(coin,bord);
      ctx.bezierCurveTo(469-13*malice,524-4*malice,488,524,506,520);
      ctx.bezierCurveTo(489,526+3*malice,467-8*malice,531+3*malice,coin,bord);
      remplir(soleil);
      if(malice>0){
        trait(nacre,2.6,.78*malice,'M386 402 C395 412 415 418 429 413');
        trait(sauge,2.5,.92*malice,'M435 510 C438 502 443 498 451 497');
      }
    }
    function pere() {
      const envol=ramp(20.5,26)-.13*bell(30.5,32,35.4);
      const reprise=ramp(45.5,49.8),premier=1-ramp(28.4,35);
      ctx.save();ctx.translate(406+15*arret,542+2.8*sin(t*1.55)*premier);ctx.scale(.84,.84);
      ctx.rotate((.175-.19*envol+.014*sin(t))*premier-.08*reprise);
      if (t>=35) {
        const u=t-39.3;
        const vague=(a,b,c)=>ease((u-a)/(b-a))*(1-ease((u-b)/(c-b)));
        const baisse=vague(-1.91,-.64,.23),leve=vague(-.7,.9,5.43);
        const cherche=vague(-2.28,-1.22,-.46),fixe=vague(-.54,.11,5.18),attend=vague(2.49,3.16,4.24);
        ctx.translate(11*leve-5*baisse,6*baisse+1.7*sin(u*1.6)*vague(-2.5,.7,5.8));
        const idee=it?inflexion(34.39,35.28,35.72,36.9):en?inflexion(32.29,33.05,33.36,34.6):0;
        const salut=it?inflexion(37.28,37.82,37.91,38.81):en?inflexion(35.05,35.55,35.61,36.47):0;
        ctx.rotate(.015+.076*baisse-.069*leve-.021*idee+.046*salut-.026*merci);
        visage((.89+.09*leve-.16*baisse-.086*merci+.055*idee)*paupieres(u,[-.53,4.87]),
                .09+.81*vague(-.8,2.4,5.7)+.91*merci,
                1-10*cherche+9*fixe+6*merci,1+8*cherche-4.6*fixe+(en||it?-3*(idee+merci):3*attend));
      } else {
        ctx.rotate(.015*ramp(32.15,35)-.026*joie);
        const leve=bell(19.13,20.42,25.52),evite=bell(29.7,30.4,33.33);
        visage((.62+.27*envol+.073*leve+.15*joie)*paupieres(t,[11.77,17.2,23.71,31.46]),
                .09+.46*bell(18.2,23,32.6)+.31*joie,1+(4-5*envol)*premier+7*leve-6*evite+5*joie,
                1+(4.9-7.2*envol)*premier-8*leve+9*evite-6*joie);
      }
      ctx.restore();
    }
    function laver() {
      const energie=1-arret, phase=2.16*t;
      const balancement=(sin(phase)+.21*sin(4.27*t))*energie;
      const centre=832+12*balancement,hauteur=602+8*balancement;
      // Main gauche derrière la faïence. Le pouce passe devant le bord.
      function soutien() {
        ctx.beginPath();ctx.moveTo(442,564);
        ctx.bezierCurveTo(525,567,centre-237,hauteur-1,centre-189,hauteur-32);
        ctx.bezierCurveTo(centre-152,hauteur-55,centre-122,hauteur-112,centre-87,hauteur-90);
      }
      soutien();ctx.lineTo(centre-76,hauteur+45);ctx.lineTo(463,691);remplir('#23675f');
      soutien();trait(sauge,3);
      remplir('#783935','M379 566 C437 532 489 557 521 579 L515 620 422 625Z');
      remplir('#b4693d','M473 555 L511 560 541 641 491 641Z');
      ligne(500,564,527,639,'#f0b867',3);
      ctx.save();ctx.translate(centre,hauteur);
      ctx.save();ctx.rotate(.13*balancement-.08*Math.min(t,22.6));couche('assiette');ctx.restore();
      couche('pouce');ctx.restore();
      // Le poignet et la paume pivotent autour du même centre que l'éponge.
      const x=centre+44+21*energie*sin(phase+.53),y=hauteur-13-18*energie*cos(phase);
      const angle=-.05+.16*energie*sin(phase-.77),coude=6*energie*sin(phase-.38);
      function poignet() { ctx.save();ctx.translate(x,y);ctx.rotate(angle) }
      poignet();couche('eponge');ctx.restore();
      function bras() {
        ctx.beginPath();ctx.moveTo(463,605+coude);
        ctx.bezierCurveTo(590,632+coude,x-176,y+11-119*sin(angle),
                           x-119*cos(angle)+6*sin(angle),y-119*sin(angle)-6*cos(angle));
        poignet();ctx.bezierCurveTo(-92,-14,-84,-34,-52,-37);
        ctx.bezierCurveTo(-31,-39,-11,-40,5,-35);ctx.restore();
      }
      bras();
      poignet();
      ctx.bezierCurveTo(19,-32,17,-17,5,-17);ctx.bezierCurveTo(-4,-17,-11,-20,-19,-19);
      ctx.bezierCurveTo(-9,-19,5,-19,14,-16);ctx.bezierCurveTo(29,-11,26,4,13,4);
      ctx.lineTo(-14,2);ctx.lineTo(9,6);ctx.bezierCurveTo(24,9,21,25,6,24);
      ctx.lineTo(-24,21);ctx.lineTo(-7,25);ctx.bezierCurveTo(9,30,3,45,-10,43);
      ctx.lineTo(-46,39);ctx.bezierCurveTo(-75,39,-89,53,-114,54);ctx.restore();
      ctx.bezierCurveTo(x-177,y+72,620,719,466,720);ctx.closePath();remplir('#0b4449');
      bras();trait('#8eb8a0',2.9);
      poignet();
      trait('#82b198',2.75,1,'M-51 -15 C-32 -21 -5 -20 13 -16 M-44 4 C-27 0 -12 1 10 6 M-47 21 C-34 19 -20 21 -6 26');
      trait('#60988a',2.15,.72,'M-105 -1 C-87 -5 -78 -15 -62 -19 M-93 14 C-82 12 -77 8 -68 7');
      trait(nuit,1.85,.75,'M-20 -32 L-22 -27 M-13 -12 L-14 -7 M-21 8 L-22 13');
      ctx.restore();
      ctx.save();ctx.translate(357,584);ctx.rotate(.006*coude);ctx.translate(-357,-584);
      couche('manche');ctx.restore();
    }
    function ecume() {
      for (let i=0;i<mousse.length;i++) {
        const [x,y,rayon,c]=mousse[i], r=rayon+1.6*sin(i+t);
        ovale(x,y,r,r,c,.9);trait('#fff1c6',1.8,.81);
      }
    }
    function bulles(instant) {
      for (let i=0;i<air.length;i++) {
        const [base,cx,r]=air[i],phase=(instant*.139+base)%1;
        const x=cx+24*sin(i+phase*3.8),y=649-292*phase;
        const a=sin(PI*phase)*(1-.49*arret);
        ovale(x,y,r,r,'#c1f2db',a*.3);trait(nacre,2.2,a);
        ovale(x-r*.37,y-r*.48,r*.25,r*.15,'white',a);
      }
    }
    // Dans la pose finale, conserver le fond sans les bulles en suspension.
    // La fenêtre de dessin englobe les dix trajectoires, entre les feuillages.
    function preparerBoucle(){
      const vue=ctx.getTransform();
      const x=Math.floor(vue.a*660+vue.e),y=Math.floor(vue.d*320+vue.f);
      const fond=document.createElement('canvas');
      fond.width=Math.ceil(vue.a*980+vue.e)-x;
      fond.height=Math.ceil(vue.d*690+vue.f)-y;
      fond.getContext('2d').drawImage(ctx.canvas,-x,-y);
      return instant=>{
        ctx.save();
        ctx.resetTransform();
        ctx.drawImage(fond,x,y);
        ctx.setTransform(vue);
        bulles(instant);
        ctx.restore()
      }
    }
    ctx.save();
    ctx.lineJoin='round';ctx.lineCap='round';
    // Le visage d'abord. « Les deux mains » fait entrer l'évier dans le cadre.
    const detail=bell(13.6,17.7,24.9),proche=ramp(22,32.6)-ramp(44.72,52.2);
    const debut=1-ramp(13.72,16.94),z=1+.25*detail+.26*proche+.86*debut;
    ctx.translate(800,450);ctx.scale(z,z);ctx.translate(-800+205*debut,-450-98*detail+65*proche+129*debut);
    fenetre();cordes();pere();laver();couche('evier');ecume();
    const boucle=tempsBulles===undefined?null:preparerBoucle();
    bulles(tempsBulles??t);
    ctx.translate(0,4*sin(t*.57));couche('feuilles');couche('tulipes');
    ctx.restore();
    return boucle
  }
  window.Vivant.cuisine={
    load:()=>Promise.all(decor.map(charger)),draw,
    release:()=>decor.forEach(liberer)
  };
  // Seules les prises anglaise et italienne font bouger ce sourcil.
  window.Vivant.sourcil={
    load:()=>charger('profilNu'),release:()=>liberer('profilNu')
  };
})();
