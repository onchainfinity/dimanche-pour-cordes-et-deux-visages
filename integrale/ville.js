// IV à VI · Le courrier, l'escalier, la traversée du pont et les petits opéras.
// Le dessin de référence est abondance.hpp de Dimanche V4.2, en 1 600 × 900.
// Le temps absolu permet de revenir à n'importe quel instant de la lecture.
(() => {
  'use strict';
  const boites = {
    pupitre: [0,0,1600,900],
    hautPupitre: [0,-60,1620,62],
    palier: [-72,0,80,900],
    recto: [0,0,1600,900],
    verso: [0,0,1600,900],
    stylo: [-4,-28,380,62],
    frise: [-780,-414,1560,45],
    vestibule: [0,0,1600,900],
    marches: [0,0,1600,900],
    abatjour: [-100,-85,200,145],
    collines: [0,350,1600,340],
    cite: [0,300,1710,390],
    vitre: [0,0,1600,900],
    poignee: [-65,-10,130,180],
    garcon: [0,60,900,950],
    echarpe: [0,430,300,240],
    bras: [365,580,520,405],
    scene: [-125,-220,250,255],
    rideau: [-3,-170,100,186],
    perspective: [240,-100,1120,1160],
    vase0: [205,290,270,625],
    vase1: [205,290,270,625],
    broderie: [0,0,450,600],
    cour0: [-155,-280,310,550],
    tenue0: [-245,-285,490,835],
    symbole0: [-50,-55,100,110],
    feuille0: [725,385,320,245],
    cour1: [-155,-280,310,550],
    tenue1: [-245,-285,490,835],
    symbole1: [-50,-55,100,110],
    feuille1: [775,385,320,245],
    cour2: [-155,-280,310,550],
    tenue2: [-245,-285,490,835],
    symbole2: [-50,-55,100,110],
    feuille2: [825,385,320,245],
    salutfr: [111,151,733,213],
    saluten: [111,151,733,213],
    salutit: [111,151,733,213],
  };
  // L'escalier et le paysage restent en mémoire tant que l'une des deux
  // scènes les utilise, y compris pendant le préchargement de l'autre.
  const communs = ['vestibule','marches','abatjour','collines','cite','vitre','poignee'];
  const cartes = ['pupitre','hautPupitre','palier','recto','verso','stylo','frise','salutfr','saluten','salutit'];
  const tram = Object.keys(boites).filter(k => !cartes.includes(k) && !communs.includes(k));
  const plans = {}, promesses = {}, actifs = new Map();
  async function charger(nom) {
    if (!promesses[nom]) {
      const image = new Image();
      image.src = window.ressource('integrale/ville/' + nom + '.webp');
      const decodage = image.decode().then(() => {
        // Un décodage achevé après un saut ne doit pas réinstaller le calque.
        if (promesses[nom] === decodage) plans[nom] = image;
      });
      promesses[nom] = decodage;
    }
    await promesses[nom];
  }
  function liberer(lot) {
    if (!actifs.delete(lot)) return;
    for (const nom of actifs.size ? lot : [...lot,...communs]) {
      delete plans[nom];
      delete promesses[nom];
    }
  }
  function preparer(lot) {
    if (!actifs.has(lot)) {
      const demande = Promise.all([...communs,...lot].map(charger)).catch(err => {
        if (actifs.get(lot) === demande) liberer(lot);
        throw err;
      });
      actifs.set(lot,demande);
    }
    return actifs.get(lot);
  }
  const { cos, sin, max, min, PI, exp } = Math;
  const lerp = (a,b,q) => a+(b-a)*q;
  function rampe(t,a,b) {
    const q = min(1,max(0,(t-a)/(b-a)));
    return q*q*(3-2*q);
  }
  const onde = (t,a,b,d) => rampe(t,a,b)*(1-rampe(t,b,d));
  const nuit='#082836', foret='#04373f', jade='#288476', vert='#075154', menthe='#62aa94',
        rose='#cb5444', ivoire='#ffedbe', blanc='#ffefc5', cuivre='#b74e3a', or='#ffda8f';
  const cache = new Map();
  function courbe(path) {
    if (!cache.has(path)) cache.set(path,new Path2D(path));
    return cache.get(path);
  }
  function cadre(c,nom) {
    const [x,y,w,h] = boites[nom];
    c.drawImage(plans[nom],x,y,w,h);
  }
  function place(c,x,y,k=1,a=0) { c.translate(x,y); if(a)c.rotate(a); if(k!==1)c.scale(k,k); }
  function forme(c,path,color) { c.fillStyle=color; c.fill(courbe(path)); }
  function trait(c,path,color,w) { c.strokeStyle=color; c.lineWidth=w; c.stroke(courbe(path)); }
  function rect(c,x,y,w,h,col) { c.fillStyle=col; c.fillRect(x,y,w,h); }
  function rond(c,x,y,rx,ry,col) {
    c.fillStyle=col; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,PI*2); c.fill();
  }
  function ligne(c,x,y,x1,y1,col,w) {
    c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(x1,y1); c.stroke();
  }
  function halo(c,x,y,r,k) {
    if(k<=.001)return;
    const h=c.createRadialGradient(x,y,0,x,y,r);
    h.addColorStop(0,'rgba(255,223,130,'+k+')');
    h.addColorStop(.33,'rgba(255,186,61,'+k*.65+')');
    h.addColorStop(1,'rgba(255,170,55,0)');
    rect(c,x-r,y-r,2*r,2*r,h);
  }

  const maison=[[374,591],[374,452],[486,362],[601,448],[601,588],[374,591],[451,590],
    [451,510],[500,510],[500,593],[601,588],[609,450],[356,455],[486,362],[540,410],
    [540,331],[569,335],[569,434],[641,460]];
  // Les mêmes contours de Cochin italique sur chaque appareil.
  const salutations={fr:'salutfr',en:'saluten',it:'salutit'};
  function stylo(c,t,lang) {
    const avance=rampe(t,83.65,86.6), main=rampe(t,86.6,87.55), fin=rampe(t,90.18,91.15);
    const mot=salutations[lang]||salutations.fr;
    const largeur=lang==='fr'?530:685;
    if(avance>0){
      c.save(); c.beginPath(); c.rect(97,104,(largeur+44)*avance,244); c.clip();
      cadre(c,mot); c.restore();
    }
    const parcours=18*rampe(t,87.55,90.4), i=min(17,Math.floor(parcours)), p=parcours-i;
    const x=lerp(maison[i][0],maison[i+1][0],p), y=lerp(maison[i][1],maison[i+1][1],p);
    if(parcours>0){
      c.beginPath(); c.moveTo(...maison[0]);
      for(let j=1;j<=i;j++)c.lineTo(...maison[j]);
      c.lineTo(x,y); c.lineWidth=6; c.strokeStyle='#cb5444e0'; c.stroke();
      const l=rampe(t,90.07,90.48);
      if(l>0){
        c.save(); c.globalAlpha*=l; rect(c,455,513,41,74,'#ffb84ea3'); halo(c,475,549,84,.5);
        ligne(c,472,516,472,585,cuivre,2); ligne(c,455,543,495,543,cuivre,2); c.restore();
      }
    }
    c.save();
    place(c,lerp(98+(largeur+44)*avance,x,main)+550*fin,
        lerp(303-728*(1-rampe(t,83.06,83.77)),y,main)+410*fin,1.17,
        -.60+.63*onde(t,86.54,87.08,87.83)+.76*main+.072*sin(t*3.2));
    cadre(c,'stylo'); c.restore();
  }
  function courrier(c,t,lang) {
    cadre(c,'pupitre');
    for(let j=0;j<3;j++){
      const q=rampe(t,77.28+.7*j,79.3+.56*j);
      if(q<=0)continue;
      c.save(); place(c,778+(1-q)*(j%2?-1520:1520)+j*18,393-11*j-77*sin(PI*q),.594,
                      .19*(j%2?1:-1)+.078*j+.26*(1-q));
      rect(c,-804,-436,1629,905,'#08172565'); rect(c,-810,-450,1620,900,ivoire);
      rect(c,-777,-414,1554,828,[rose,menthe,'#e88750'][j]); cadre(c,'frise'); c.restore();
    }
    const ouvrir=rampe(t,75.48,80.16), tour=rampe(t,81.68,83.47), lire=rampe(t,83.77,87);
    const angle=cos(tour*PI);
    c.save();
    place(c,800-43*ouvrir+52*lire,450-73*ouvrir+12*lire,1.012-.416*ouvrir+.097*lire,
       -.073*ouvrir+.105*tour-.099*lire);
    c.scale(max(.003,Math.abs(angle)),1+.053*sin(tour*PI)); c.translate(-800,-450);
    rect(c,-9,-3,1640,943,'#08172567'); rect(c,-18,-18,1636,936,blanc);
    if(angle>0){
      cadre(c,'recto');
      place(c,681+89*ouvrir,779+3*sin(t*2.4),.88,.033*sin(t*2));
      forme(c,'M-72 0L73 0 45 19 -49 19Z',cuivre);
      ligne(c,0,-105,0,0,nuit,4);
      forme(c,'M-6 -103L-6 -8 -66 -8Z',blanc); forme(c,'M6 -91L61 -9 6 -9Z',or);
    }else{
      cadre(c,'verso'); stylo(c,t,lang);
    }
    c.restore();
  }

  // Le même paysage est vu depuis le palier puis derrière la vitre de la rame.
  function traverse(c,t) {
    const ciel=c.createLinearGradient(0,-76,0,770);
    ciel.addColorStop(0,'#eaa14d'); ciel.addColorStop(.53,'#ffe8a0'); ciel.addColorStop(1,'#e0834b');
    rect(c,-800,-1150,3200,3400,ciel);
    const x=996-19*(t-98);
    rond(c,x,313,136,136,'#ffc35f');
    c.beginPath(); c.arc(x,313,146,0,PI*2); c.strokeStyle=blanc; c.lineWidth=2.2; c.stroke();
    for(let j=0;j<6;j++){
      c.save(); c.translate(-46*(t-98)+361*j+231,161+81*sin(j*4));
      forme(c,'M-109 14C-103 -7 -82 -12 -62 -8C-47 -71 19 -55 34 -15C60 -35 95 -13 99 14Z','#ffefc5af');
      c.restore();
    }
    cadre(c,'collines');
    c.save(); c.translate(-(44*(t-56)%1710),0); cadre(c,'cite'); c.translate(1710,0); cadre(c,'cite'); c.restore();
    rect(c,-840,657,3320,2000,jade);
    for(let j=0;j<40;j++){
      const px=(43*j+25200-135*t)%1810, y=669+(j*37)%189;
      ligne(c,px,y,px+50,y,'#ffda8fa3',2);
    }
    if(t>106.85){
      const depart=1800-444*(t-106.85);
      for(let k=0;k<13;k++){
        const xx=depart+k*456;
        if(xx>1620||xx< -476)continue;
        ligne(c,xx,720,xx+228,26,vert,27); ligne(c,xx+228,26,xx+456,720,vert,27);
        ligne(c,xx+6,720,xx+234,26,menthe,5); ligne(c,xx+236,26,xx+462,720,menthe,5);
        ligne(c,xx,703,xx+456,703,nuit,46); ligne(c,xx,683,xx+456,683,or,6);
      }
    }
  }

  function lampe(c,x,y,angle,on) {
    c.save(); place(c,x,y-402,1,angle); c.translate(0,402);
    ligne(c,0,-560,0,-60,nuit,9); ligne(c,-2,-560,-2,-60,'#ffb84e',2.5);
    if(on>.001){
      halo(c,0,69,370,.86*on); halo(c,0,101,175,.75*on);
      const h=c.createLinearGradient(0,0,0,704);
      h.addColorStop(0,'rgba(255,213,115,'+(.34*on)+')'); h.addColorStop(1,'rgba(255,213,115,0)');
      forme(c,'M-77 4L-430 887 430 887 77 4Z',h);
    }
    cadre(c,'abatjour');
    if(on>.001){
      c.save(); c.globalAlpha*=on; c.beginPath(); c.rect(-46,11,92,43); c.clip();
      rond(c,0,6,33,41,'#ffffda'); c.restore(); halo(c,0,38,76,.6*on);
    }
    c.restore();
  }
  function escalier(c,t) {
    const q=rampe(t,96.85,100.48);
    c.save(); place(c,800,450,1+4.35*q); c.translate(-800,-450+143*q);
    cadre(c,'vestibule');
    c.save(); c.beginPath(); c.moveTo(635,714); c.lineTo(635,253);
    c.arc(800,253,165,PI,2*PI); c.lineTo(965,714); c.closePath(); c.clip();
    c.save(); place(c,800,307,lerp(.338,1/5.35,q)); c.translate(-800,-450); traverse(c,t); c.restore();
    for(const i of [-1,1]){
      const x=800+i*(42+280*q);
      rect(c,x-6,108,12,578,foret); rect(c,x-4,108,3,578,or);
    }
    ligne(c,636,258-228*q,964,258-228*q,foret,16);
    ligne(c,636,260-228*q,964,260-228*q,or,2);
    c.restore();
    c.save(); c.translate(0,194*q); cadre(c,'marches'); c.restore();
    // Trois impulsions de la prise, avec une rémanence des deux premières lampes.
    const a=onde(t,91.86,92.12,93.24), b=onde(t,93.31,93.55,94.83), fixe=rampe(t,95.03,95.31);
    for(let i=0;i<3;i++){
      const attente=max(0,t-91.9-1.59*i);
      lampe(c,334+456*i,312-i*83-260*q,.073*sin(attente*5.5)*exp(-attente*1.68),
        i===0?a+.22*fixe:i===1?b+.37*fixe:fixe);
    }
    c.restore();
  }

  // Les trois cours se déplacent indépendamment. Les flocons sont calculés
  // dans le repère local de chaque écran, sous le reflet et la main.
  let graine = 192;
  function hasard(){ graine=(Math.imul(graine,1664525)+1013904223)>>>0; return graine/4294967296; }
  const neiges=Array.from({length:3},()=>Array.from({length:101},()=>
    [-186+370*hasard(),636*hasard(),32+65*hasard(),1.7+3.2*hasard(),2.1+3.3*hasard(),.57+.43*hasard()]));
  function ecran(c,t,i) {
    // Les trois téléphones repartent sous le bord de la page à la jonction.
    const arrive=rampe(t,99.20+i*.2,100.68+i*.58);
    const x=384+445*i-133*rampe(t,100.6,106.98)-1310*rampe(t,105.89,110.19);
    if(x< -340||!arrive)return;
    c.save();
    place(c,x,477+(i===1?-30:47)+(1-arrive)*731+5*sin(1.54*t+i),i===1?.99:.833,
       (i-1)*.103+.019*sin(t*1.89+i));
    c.beginPath(); c.roundRect(-168,-292,348,612,43); c.fillStyle='#08283666'; c.fill();
    c.beginPath(); c.roundRect(-174,-303,348,612,43); c.fillStyle=nuit; c.fill();
    c.strokeStyle=i===1?or:menthe; c.lineWidth=6; c.stroke();
    c.save(); c.beginPath(); c.roundRect(-153,-278,306,544,27); c.clip();
    cadre(c,'cour'+i);
    if(i===1){
      const vent=15*sin(2.65*t+.7), haut=82-.005*vent*vent;
      rond(c,vent*.75,143,44,6,'#62aa9457');
      for(const dir of [-1,1]){
        ligne(c,91*dir,147,62*dir,-21,foret,7);
        ligne(c,dir*35,-21,dir*35+vent,haut-10,vert,3);
        ligne(c,dir*35+vent,haut-10,dir*27+vent,haut,vert,3);
      }
      ligne(c,-71,-21,71,-21,rose,11); ligne(c,-35+vent,haut,35+vent,haut,cuivre,11);
      ligne(c,-34+vent,haut-5,36+vent,haut-5,blanc,3);
    }
    const alpha=c.globalAlpha;
    for(let j=0;j<101;j++){
      const f=neiges[i][j], px=f[0]+14*sin(2*t+j), py=-284+(f[1]+f[2]*(t-95))%580;
      if(Math.abs(px)>157||py>271)continue;
      c.globalAlpha=alpha*f[5]; rond(c,px,py,f[3],f[4],'#fffbea');
    }
    c.globalAlpha=alpha;
    forme(c,'M-170 -78L0 -305 108 -305 -178 151Z','#ffffff18');
    c.restore(); cadre(c,'tenue'+i); c.restore();
  }

  // Les trois tulipes s'ouvrent successivement sur les scènes miniatures.
  function opéra(c,t,i,q) {
    c.save(); c.scale(.14+.86*q,q);
    cadre(c,'scene');
    for(const k of [-1,1]){
      c.save(); c.scale(k,1); c.translate(82,0); c.scale(1-.57*q,1); c.translate(-82,0);
      cadre(c,'rideau'); c.restore();
    }
    c.save(); place(c,0,-83+7*sin(4*t+i),1,.16*sin(2.4*t)); cadre(c,'symbole'+i); c.restore();
    const naissance=t-114.71-i*.83;
    for(let j=0;j<16;j++){
      const u=(naissance-.022*j)/1.31;
      if(u<=0||u>=1)continue;
      const x=sin(2.4*j)*(.82+.18*cos(4*j))*145*u;
      const y=-171-(1+.47*cos(j))*110*u+u*u*95;
      c.save(); place(c,x,y,sin(PI*u)*(j%2?6:4),3*u+j*.8);
      forme(c,'M0 -2L.4 -.3 1.5 0 .4 .3 0 2 -.4 .3 -1.5 0 -.4 -.3Z',j%3?or:ivoire);
      c.restore();
    }
    c.restore();
  }
  function bouquet(c,t) {
    for(let i=0;i<3;i++){
      const q=rampe(t,114.26+i*.83,115.14+i*.83);
      const x=866+i*225-55*(1-q), y=344+67*cos(i*2.95)+(i===1?33:0)+63*sin(.2*i)+4*sin(t*1.9+i);
      c.beginPath(); c.moveTo(774+i*8,733); c.bezierCurveTo(796,618,x-41,532,x,y);
      c.strokeStyle=foret; c.lineWidth=16; c.stroke();
      c.beginPath(); c.moveTo(771+i*8,733); c.bezierCurveTo(793,618,x-44,532,x-2,y);
      c.strokeStyle=jade; c.lineWidth=9; c.stroke();
      cadre(c,'feuille'+i);
      c.save(); place(c,x,y,1,.046*sin(1.27*t+i));
      if(q>.005)opéra(c,t,i,q);
      c.scale(1,1-q*.8);
      for(const k of [1,-1]){
        c.save(); c.scale(k,1); c.rotate(q*.46);
        forme(c,'M-1 3C-24 -52 -17 -93 62 -153C88 -93 80 -9 -1 3Z',[rose,'#e88750','#e39a35'][i]);
        forme(c,'M-1 3C42 -47 75 -97 62 -153C90 -63 62 -26 -1 3Z',i===0?cuivre:'#c25837');
        trait(c,'M20 -109L62 -153C69 -109 62 -63 42 -45',ivoire,3); c.restore();
      }
      forme(c,'M0 4C-61 -47 -43 -108 0 -175C44 -105 54 -45 0 4Z',['#ff7951','#ffad52','#ffd965'][i]);
      forme(c,'M0 4C37 -56 1 -119 0 -175C44 -105 56 -47 0 4Z','#a7372c54'); c.restore();
    }
    cadre(c,'bras');
  }
  function passager(c,t) {
    const q=rampe(t,107.78,111.76);
    if(q<=0)return;
    c.save(); c.translate(1540*(1-q),13*sin(t*1.9));
    c.save(); place(c,307,509,1,-.058*rampe(t,112.4,115.96)+.02*sin(t*2));
    c.translate(-307,-509); cadre(c,'garcon');
    c.save(); place(c,261,501,1,.045*sin(t*3.9)+.05*onde(t,109.3,110.4,112.8));
    c.translate(-261,-501); cadre(c,'echarpe'); c.restore();
    const œil=1-onde(t,112.02,112.16,112.34)-onde(t,115.58,115.67,115.89);
    c.beginPath(); c.moveTo(490,337); c.bezierCurveTo(515,357-39*œil,546,359-46*œil,560,332);
    c.bezierCurveTo(549,361,514,360,490,337); c.fillStyle=ivoire; c.fill();
    if(œil>.1){
      c.save(); c.clip(); c.translate(532+4*rampe(t,113.9,114.35)+5*rampe(t,114.9,115.2)+4*rampe(t,115.82,116.14),
        337-4*rampe(t,113.9,114.48)-3*onde(t,114.91,115.21,116.23));
      c.scale(1,œil); rond(c,0,0,11,14,nuit); rond(c,4,-5,3.9,3.9,blanc); c.restore();
    }
    c.beginPath(); c.moveTo(542,436-rampe(t,112,115.6)*15); c.bezierCurveTo(556,442,581,444,594,436);
    c.lineWidth=4; c.strokeStyle=or; c.stroke(); c.restore();
    c.save(); place(c,769,695,1,.052*sin(t*1.37)-.062*onde(t,112,115.71,118.1));
    c.translate(-769,-695); bouquet(c,t); c.restore(); c.restore();
  }
  function passage(c,t) {
    if(t<100.48)escalier(c,t); else traverse(c,t);
    if(t>=98.36){
      c.save(); place(c,800,450,1+2.75*(1-rampe(t,98.36,100.46)));
      c.translate(-800,-450); cadre(c,'vitre');
      for(let i=0;i<4;i++){
        c.save(); place(c,255+360*i,32,1,.061*sin(2.15*t+i*.35));
        cadre(c,'poignee'); c.restore();
      }
      c.restore();
    }
  }
  // Le motif reste vectoriel à toutes les échelles du travelling. Les
  // branches des deux jardinières sont les découpes de sources/theatre.cpp.
  const rayures = new Path2D(), perles = new Path2D(), lattes = new Path2D();
  for(let j=0;j<22;j++){
    const x=-30+81*j;
    rayures.moveTo(x,-20); rayures.lineTo(x,830);
    for(let k=0;k<9;k++){
      perles.moveTo(x+45,81*k); perles.ellipse(x+39,81*k,6,15,0,0,2*PI);
    }
  }
  for(let p=-16;p<=16;p++){
    lattes.moveTo(800+81*p,893); lattes.lineTo(800+263*p,2253);
  }
  function voute(c,x,y,r,h) {
    c.moveTo(x-r,y+h); c.lineTo(x-r,y+r);
    c.arc(x,y+r,r,PI,2*PI); c.lineTo(x+r,y+h); c.closePath();
  }
  function couloir(c,motif) {
    rect(c,-1400,-1000,4430,3200,['#9c4337','#135a5c','#cc7542'][motif]);
    c.lineWidth=3; c.strokeStyle='#08283645'; c.stroke(rayures);
    c.fillStyle='#ffda8f38'; c.fill(perles);
    for(let j=0;j<3;j++){
      c.beginPath(); voute(c,800,27+14*j,370-14*j,923);
      c.fillStyle=[nuit,'#ffb84e',foret][j]; c.fill();
    }
    rect(c,-1500,874,4640,1500,'#723c34');
    rect(c,-1500,879,4640,7,or);
    rect(c,-1500,891,4640,1400,'#b16344');
    c.lineWidth=5; c.strokeStyle='#653832b0'; c.stroke(lattes);
    for(let j=0;j<6;j++){
      const y=893+93*j+19*j*j;
      ligne(c,-1450,y,3042,y,'#874b3c',4);
    }
    forme(c,'M494 893 L1106 893 1543 1913 61 1913Z','#ffda8f3b');
    cadre(c,'vase0');
    c.save(); c.translate(1600,0); c.scale(-1,1); cadre(c,'vase1'); c.restore();
  }
  function course(c,t) {
    const ouverture=rampe(t,117.88,119.74);
    if(!ouverture)return;
    // L'axe de l'arc suit la tulipe centrale, y compris le balancement de
    // la main autour du bouquet, avant de rejoindre le centre de l'image.
    const poignet=.052*sin(t*1.37)-.062*onde(t,112,115.71,118.1);
    const arc=.046*sin(1.27*t+1);
    const u=322+99*sin(arc);
    const v=344+67*cos(2.95)+33+63*sin(.2)+4*sin(t*1.9+1)-695-99*cos(arc);
    const x=lerp(769+u*cos(poignet)-v*sin(poignet),800,ouverture);
    const y=lerp(695+13*sin(t*1.9)+u*sin(poignet)+v*cos(poignet),450,ouverture);
    const naissance=rampe(t,117.88,118.25),r=86*naissance+1140*ouverture;
    c.save(); place(c,x,y,1,(poignet+arc)*(1-ouverture));
    c.beginPath(); voute(c,0,-r,r,2.11*r);
    c.strokeStyle='#ffda8ff0'; c.lineWidth=4*naissance+9*ouverture; c.stroke(); c.clip();
    const avance=3.62*rampe(t,118.11,122.70);
    const echelle=.19+.81*ouverture;
    c.scale(echelle,echelle); c.translate(-800-58*sin(avance*3.1),-457+27*sin(6.6*avance));
    cadre(c,'perspective');
    // Quatre embrasures successives, chacune ajourée sur la suivante.
    for(let k=3;k>=0;k--){
      const z=.88*Math.pow(2.98,avance-.29-k);
      if(z>3.43)continue;
      c.save(); place(c,800+27*sin(4*k),436,z); c.translate(-800,-450);
      c.beginPath(); c.rect(-1890,-1440,5280,4050); voute(c,800,68,331,825); c.clip('evenodd');
      couloir(c,k%3); c.restore();
    }
    for(let i=0;i<17;i++){
      const phase=(i*.719+avance*.39)%1,taille=64*sin(phase*PI);
      if(taille<=.1)continue;
      c.save(); c.translate(800+cos(i*5.73)*1120*phase,420+sin(i*5.73)*646*phase);
      c.rotate(3*phase+4*i); c.scale(taille/100,taille*.47/40);
      forme(c,'M0 0 C35 -31 73 -23 100 -4 C70 17 40 31 0 0Z',i%3?or:rose);
      forme(c,'M0 0 C29 -27 69 -23 100 -4 C62 -4 34 1 0 0Z','#ffeeb429');
      c.restore();
    }
    c.restore();
  }
  function debut(c) {
    c.save(); c.beginPath(); c.rect(0,0,1600,900); c.clip();
    c.lineCap='round'; c.lineJoin='round';
    rect(c,0,0,1600,900,foret);
  }
  window.Vivant.cartes = {
    load: () => preparer(cartes),
    release: () => liberer(cartes),
    draw(c,t,opts={}) {
      debut(c);
      if(t<91.96){
        const q=rampe(t,90.13,91.96);
        c.save(); c.translate(-120*q,55*q);
        if(q>0)cadre(c,'hautPupitre');
        courrier(c,t,opts.lang||document.documentElement.lang); c.restore();
        if(q>0){
          c.save(); c.translate(1683*(1-q),0);
          for(let i=1;i<=9;i++)rect(c,-76-9*i,-2,9*i+3,904,'#0828360e');
          cadre(c,'palier');
          c.beginPath(); c.rect(0,0,1600,900); c.clip(); escalier(c,t); c.restore();
        }
      }else passage(c,t);
      c.restore();
    }
  };
  window.Vivant.tram = {
    load: () => preparer(tram),
    release: () => liberer(tram),
    draw(c,t) {
      debut(c);
      if(t<119.55){
        passage(c,t); for(let j=0;j<3;j++)ecran(c,t,j); passager(c,t);
      }
      course(c,t);
      // Le changement de tableau à 122,56 tombe derrière le rideau fermé.
      if(t>120.8)Vivant.oiseaux.rideauFinal(c,t,plans.broderie);
      c.restore();
    }
  };
})();
