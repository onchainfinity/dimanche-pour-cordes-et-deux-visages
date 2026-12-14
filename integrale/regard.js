// Dimanche · VIII–XII. Les trois profils, la pluie et la demande.
// Composition en coordonnées du film, au temps absolu de la prise française.
// Calques de papier issus de personnages.hpp. Les trajectoires, expressions,
// articulations du bras et du profil sortant restent des tracés vectoriels.
(() => {
'use strict';
const calques={
  toits:[90,320,1540,400], fenetre:[-50,-65,1700,1020], lierre:[0,0,1600,900],
  pere:[0,90,650,810], fils:[0,90,650,810], revers:[-120,480,860,548],
  col:[-120,480,860,548], casque:[90,110,390,685], tasse:[500,576,260,156],
  table:[-56,683,1712,274]
};
const images={};
let chargement;
async function load(){
  if(!chargement)chargement=Promise.all(Object.keys(calques).map(async nom=>{
    const image=new Image();
    image.src=window.ressource('integrale/regard/'+nom+'.webp');
    await image.decode();
    images[nom]=image;
  })).catch(e=>{chargement=null;throw e});
  await chargement;
}
const {sin,cos,hypot,atan2,max,min,PI:pi}=Math;
const nacre=0xffedba,sauge=0x8cba9f,argent=0xe7e2bb,foret=0x04373f,
      paon=0x075154,nuit=0x082836,orPale=0xffda8f,menthe=0x62aa94,bone=0xffefc5;
const sat=x=>min(1,max(0,x));
function ease(x){x=sat(x);return x*x*(3-2*x)}
function mix(a,b,u){
  const comp=k=>Math.round(((a>>k)&255)*(1-u)+((b>>k)&255)*u);
  return (comp(16)<<16)|(comp(8)<<8)|comp(0);
}
const couleurs=new Map(),paths=new Map();
function encre(c){
  if(!couleurs.has(c))couleurs.set(c,'#'+c.toString(16).padStart(6,'0'));
  return couleurs.get(c);
}
function forme(d){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  return paths.get(d);
}
function clignement(s,instants){
  for(const a of instants){
    const d=s-a;
    if(d>=0&&d<.33)return 1-ease(d/.107)*(1-ease((d-.107)/.223));
  }
  return 1;
}
// La chambre et la table partagent le même visage. Les paupières, l'iris,
// le sourcil et la bouche restent indépendants des découpes de papier.
function expression(c,role,ouverture,sourire,regardX,regardY){
  const oeil=sat(ouverture),pli=sat(sourire),corail=role===2,pere=role===0;
  const haut=393-(corail?36:31)*oeil,bas=393+10*oeil;
  const opacite=c.globalAlpha;
  function tache(x,y,w,h,teinte,alpha){
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);
    c.globalAlpha=opacite*alpha;c.fillStyle=encre(teinte);c.fill();
  }
  c.save();
  if(oeil>0){
    c.beginPath();c.moveTo(383,381);c.bezierCurveTo(403,haut-2,436,haut-1,468,383);
    c.bezierCurveTo(443,bas+2*oeil,409,bas+oeil,383,381);
    c.save();c.clip();
    c.globalAlpha=opacite*sat(oeil*4);c.fillStyle=encre(nacre);c.fillRect(377,345,108,81);
    const x=438+regardX,y=382+regardY,iris=sat(oeil*6);
    tache(x,y,14,16,corail?0x9f533d:0x104045,iris);tache(x+2,y,9,12,nuit,iris);
    tache(x+6,y-4,3.15,3,nacre,iris);c.restore();
  }
  c.beginPath();c.moveTo(380,380);c.bezierCurveTo(407,haut+1,435,haut,469,383);
  c.bezierCurveTo(437,haut+7,406,haut+7,380,380);
  c.fillStyle=encre(oeil<.05?orPale:mix(orPale,nuit,oeil));c.fill();
  c.save();c.translate(0,-4*oeil-5*pli-(corail?4:0));
  c.fillStyle=encre(pere?argent:corail?0xc08b64:menthe);
  c.fill(forme(pere?'M373 364 C391 345 421 341 464 358 L452 357 467 366 C439 361 404 353 373 364Z':
          corail?'M377 367 C405 339 435 330 468 362 C440 348 414 347 377 367Z':
          'M378 363 C407 343 440 346 466 363 C436 357 407 355 378 363Z'));
  c.restore();
  if(corail){
    tache(385,429,4.1,3.4,0xf7c98b,.88);tache(400,440,2.5,2.8,0xf7c98b,.82);
    tache(408,429,2.3,1.8,0xf7c98b,.67);c.globalAlpha=opacite;
  }
  const levre=corail?508:521;
  c.beginPath();c.moveTo(455-5*pli,levre+2-14*pli);c.bezierCurveTo(469,levre+3,488,levre+3,506,levre-1);
  c.bezierCurveTo(489,levre+5,467,levre+10,455-5*pli,levre+2-14*pli);
  c.fillStyle=encre(orPale);c.fill();c.restore();c.beginPath();
}
// Des gouttes différentes sur chacun des carreaux. Les mêmes marques de
// départ sont conservées en lecture libre, après une avance et à la reprise.
const hasard=window.hasardDuFilm(267);
const traits=Array.from({length:395},()=>[hasard(135,439),hasard(0,870),hasard(-77,1740),hasard(8,40),hasard(1,2.6),hasard(.15,.67)]);
const perles=Array.from({length:67},()=>[hasard(348,1260),hasard(0,629),hasard(0,1),hasard(.07,.23),hasard(23,143),hasard(1.8,6)]);
function draw(ctx,t,{lang='fr',audio=t}={}){
  const en=lang==='en',it=lang==='it',fr=!en&&!it;
  const instantPrise=fr?t:audio,opacite=ctx.globalAlpha;
  const inflexion=(a,b,c,d)=>ease((instantPrise-a)/(b-a))*(1-ease((instantPrise-c)/(d-c)));
  const ramp=(a,b)=>ease((t-a)/(b-a));
  const bell=(a,b,c)=>ramp(a,b)*(1-ramp(b,c));
  const save=()=>ctx.save(), restore=()=>ctx.restore(), shift=(x,y)=>ctx.translate(x,y);
  const rotate=a=>ctx.rotate(a),scale=(x,y)=>ctx.scale(x,y);
  function miroir(inverse){if(inverse){shift(1600,0);scale(-1,1)}}
  function couche(nom,a=1){
    if(a<=0)return;
    ctx.globalAlpha=opacite*a;
    ctx.drawImage(images[nom],...calques[nom]);
    ctx.globalAlpha=opacite;
  }
  const move=(x,y)=>ctx.moveTo(x,y);
  const curve=(a,b,c,d,e,f)=>ctx.bezierCurveTo(a,b,c,d,e,f);
  const line=(x,y)=>ctx.lineTo(x,y);
  const closePath=()=>ctx.closePath();
  let trace=null;
  function path(d){trace=forme(d)}
  function papier() {
    if(trace)ctx.fill(trace);else ctx.fill();
    trace=null;
    ctx.beginPath();
  }
  function fill(c,a=1){
    ctx.globalAlpha=opacite*sat(a);ctx.fillStyle=encre(c);papier();ctx.globalAlpha=opacite;
  }
  function stroke(c,w,a=1){
    ctx.globalAlpha=opacite*sat(a);ctx.strokeStyle=encre(c);ctx.lineWidth=w;
    if(trace)ctx.stroke(trace);else ctx.stroke();
    trace=null;ctx.beginPath();ctx.globalAlpha=opacite;
  }
  function gradient(x,y,X,Y,stops){
    const g=ctx.createLinearGradient(x,y,X,Y);
    for (const [p,c] of stops)g.addColorStop(p,encre(c));
    ctx.fillStyle=g;papier();
  }
  function rect(x,y,w,h,c,a=1){ctx.rect(x,y,w,h);fill(c,a)}
  function rule(x,y,X,Y,c,w,a=1){move(x,y);line(X,Y);stroke(c,w,a)}
  function oval(x,y,w,h,c,a=1){ctx.ellipse(x,y,w,h,0,0,2*pi);fill(c,a)}
  function disque(x,y,r,c,w,a=1){ctx.arc(x,y,r,0,2*pi);stroke(c,w,a)}
  function brush(d,c,w,a=1){path(d);stroke(c,w,a)}
  function shape(d,c,a=1){path(d);fill(c,a)}
  function gouttes(s,force){
    if(force<.001)return;
    for(const [speed,phase,base,len,w,q] of traits){
      const y=(phase+speed*s)%870-74,x=base-.11*y;
      if(x<125||x>1500||y>675)continue;
      const pluie=force*ease((s-182.45-(x/1600)*3)/2);
      if(pluie>.001)rule(x,y,x-len*.11,y+len,nacre,w,q*pluie);
    }
    for(const [x,y,debut,vit,fin,r] of perles){
      const phase=(debut+s*vit)%1;
      const a=force*ease(phase*9)*ease((1-phase)*7);
      const trajet=ease((phase-.47)/.56)*fin;
      rule(x,y,x,y+trajet,0xffe9bd,.83*r,.28*a);
      oval(x,y+trajet,r,r*1.33,0x1c4954,.49*a);
      oval(x-1,y+trajet-1,r*.82,r,nacre,.52*a);
      oval(x+1,y+trajet+r*.42,1,1.7,bone,.77*a);
    }
  }
  function veste(role){
    const pere=role===0,phase=pere?0:pi;
    let air=.81*sin(1.54*t+phase+.26*sin(t*.56))+.19*sin(3.08*t+phase);
    let lever=0,pli=0;
    if(pere){
      const u=t-199.7,prise=ease((u+1.44)/.98)-ease((u+.14)/3.32);
      const attend=ease((u+1.42)/1.02)-ease((u-4)/1.5),cede=bell(205,209.7,215.6);
      const violon=en?inflexion(229.69,230.87,232.94,234.19):it?inflexion(211.94,213.15,214.91,215.94):0;
      air*=(1-.84*attend)*(1-.82*violon);
      lever=10*prise-6*cede+5.3*violon;
      pli=.036*prise-.048*cede-.061*bell(177.06,184,193.7);
    }else{
      lever=-8*bell(204.55,205.96,207.07);
      pli=-.11*bell(204.8,206.3,207.8);
    }
    save();shift(346+1.3*air,622-4.9*air-lever*.48);
    rotate(pli+.018*air);shift(-346,-622);couche(pere?'revers':'col');restore();
  }
  function visage(role,ouverture,sourire,regardX,regardY){
    couche(role===0?'pere':'fils');veste(role);
    expression(ctx,role,ouverture,sourire,regardX,regardY);
  }
  function demande(u){
    const vague=(a,b,c)=>ease((u-a)/(b-a))*(1-ease((u-b)/(c-b)));
    const baisse=vague(-1.91,-.64,.23),leve=vague(-.7,.9,5.43);
    const paupiere=clignement(u,[-.53,4.87]),cherche=vague(-2.28,-1.22,-.46);
    const fixe=vague(-.54,.11,5.18);
    // Le doute vient avec la note de violon, juste avant la réponse du fils.
    const attend=en?inflexion(229.85,230.34,232.88,234.16):it?inflexion(212.14,212.84,214.81,215.91):vague(2.49,3.16,4.24);
    const penche=en?inflexion(230.25,231.62,232.86,234.17):it?inflexion(212.43,213.71,214.82,215.96):0;
    const doute=en?inflexion(232.96,233.38,233.55,234.07):it?inflexion(214.86,215.19,215.48,215.93):0;
    shift(11*leve-5*baisse+5*penche,6*baisse+1.7*sin(u*1.6)*vague(-2.5,.7,5.8)-2.2*penche);
    rotate(.015+.076*baisse-.069*leve+.016*penche);shift(-355,-680);
    visage(0,(.89+.09*leve-.16*baisse+(fr?0:.07*attend))*paupiere,.09+.08*vague(-.8,2.4,5.7),
           1-10*cherche+9*fixe+(fr?7:8)*attend-4*doute,1+8*cherche-4.6*fixe+(fr?3:-2)*attend+5*doute);
  }
  // Les temps de jeu suivent la voix française et les réponses du piano.
  function gesteTable(debut,pose,finPose,fin){
      return ramp(debut,pose)*(1-ramp(finPose,fin));
  }
  // Le fils se tourne vers la fenêtre en se levant. La nuque apparaît en
  // premier, puis la joue masque le nez. L'oreille passe devant le col.
  // Le menton amorce le demi-tour à la fin de « quelque chose ».
  const pivot=en?234.83:it?216.43:205.94;
  function tourDeTete(){return ease((instantPrise-pivot)/.82);}
  function profilSortant(){
      const u=tourDeTete(), joue=ease((u-.07)/.73);
      const contour=()=>{
          move(120,435);curve(86,214,332,142,450,262);
          curve(488,305,461+16*u,334,480-u,359);
          curve(495-15*u,379,482-4*u,384,489-12*u,402);
          line(544-76*joue,470);
          curve(548-82*joue,484,510-47*joue,481,502-43*joue,490);
          line(514-66*joue,513);line(500-57*joue,521);line(509-72*joue,530);
          curve(495-71*joue,548,495-80*joue,551,500-94*joue,570);
          curve(507-106*joue,602,475-73*joue,618,445-40*joue,605);
          line(388+18*joue,587+24*joue);
          curve(367+40*u,627,422,689,500,724);
          line(446,819);line(112,808);line(205-14*u,536);closePath();
      };
      save();shift(11,18);contour();fill(0x142927,.42);restore();
      contour();gradient(180,510,533,371,[[0,foret],[.68,paon],[1,0x226366]]);
      contour();stroke(nacre,2.8,.98);
      // Mèche et tempes en raccourci. La raie suit le crâne et le bas de
      // la coupe s'arrondit en vue de trois quarts arrière.
      move(93,513);curve(58,414,89,234,191,210);
      curve(195,180,247,150,311,181);
      curve(368,155,394,211,485-63*u,191+34*u);
      curve(485-41*u,217+21*u,471-35*u,228+21*u,458-21*u,233+18*u);
      curve(501-35*u,228+25*u,504-37*u,245+20*u,513-32*u,238+32*u);
      curve(505-22*u,298+32*u,418+46*u,295+56*u,363+86*u,324+45*u);
      curve(337+122*u,339+50*u,338+97*u,402,304+130*u,422);
      curve(253+139*u,360,214+164*u,423,249+145*u,485);
      line(208+127*u,566);line(118,545);closePath();fill(foret);
      for(let j=0;j<7;j++){
          move(146+j*14,366-j*14);
          curve(184+8*j,204-j*3,357,321-j*11,459+j*3-32*u,226+j*6+23*u);
          stroke(0x3e8a7a,2.4,.84);
      }
      save();shift(93,0);scale(1+.96*u,1);shift(-93,0);
      shape("M93 427 C156 419 214 395 251 388 L232 465 207 562 107 523Z",0x144f52);
      restore();
      brush("M115 386 C131 257 199 198 287 208",0x61ad96,2.9,.84);
      move(265,204);curve(329,169,435-37*u,238,480-61*u,194+31*u);
      move(329,239);curve(392,263,469-31*u,234+23*u,491-28*u,248+23*u);stroke(0x61ad96,2.9,.84);
      for(let i=0;i<9;i++)rule(145+10*i*(1+1.7*u),458+8*sin(.2*i),141+10*i*(1+1.7*u),481+9*sin(.2*i),0x57877c,2.3,.83);
      save();shift(274+144*u,430);scale(1-.31*u,1);shift(-274,-430);
      brush("M306 428 C287 381 240 396 247 438 C253 468 274 478 283 467 M262 438 C258 422 274 412 285 430 L274 439 282 451",sauge,3.1,.94);
      restore();
      const f=1-ease(u/.74), encre=sat(3*f);
      if(f>.001){
          save();shift(468+5*u,382);scale(f,1);shift(-468,-382);
          shape("M380 380 C407 394 435 393 469 383 C437 400 406 400 380 380Z",orPale,encre);
          shape("M378 363 C407 343 440 346 466 363 C436 357 407 355 378 363Z",menthe,encre);
          restore();
          save();shift(506-63*joue,521);scale(f,1);shift(-506,-521);
          shape("M455 523 C469 524 488 524 506 520 C489 526 467 531 455 523Z",orPale,encre);
          restore();
      }
  }
  function auditeur(s){
      const bascule=ramp(190.35,193.44);
      const reponse=ramp(204.31,206.06);
      const retire=ease((instantPrise-pivot-(fr?.17:.10))/(fr?2.14:1.62));
      // Dans le mouvement de départ, le poids passe sur les pieds. Le buste
      // s'incline, puis se redresse, avant le premier déplacement latéral.
      const appui=inflexion(pivot-(en?.65:.63),pivot-.02,pivot+.02,pivot+.58);
      const debout=ease((instantPrise-pivot+.01)/.79);
      const pas=inflexion(pivot+.69,pivot+.95,pivot+.97,pivot+1.29);
      if(retire>=1.)return;
      const souffle=ramp(173.1,175.8)*(1-reponse);
      // Un bref contact, sur le piano ou le violon propre à chaque prise.
      const regard=en?inflexion(231.32,231.73,232.36,233.11):it?inflexion(213.21,213.68,214.39,214.94):inflexion(202.73,203.19,203.70,204.19);
      const reaction=en?inflexion(231.63,232.38,232.62,233.91):it?inflexion(213.45,214.16,214.46,215.58):inflexion(202.97,203.52,203.77,204.83);
      const fuite=ease((instantPrise-(en?232.82:it?214.55:203.80))/(en?.82:it?.49:.51));
      const ailleurs=en?0:it?inflexion(214.43,214.94,215.83,pivot):inflexion(203.71,204.22,205.31,pivot);
      const entend=bell(183.8,185.22,187.5);
      const comprend=bell(184.42,186.56,189.72);
      save();miroir(true);
      // La pointe du vêtement est déjà hors champ avant la fin du pas.
      const trajet=612*retire+165*retire*retire*retire*retire;
      shift(332+8*reaction-25*reponse+45*appui-trajet,
            647+2.8*sin(s*1.32)*souffle+3*reponse+16*appui-126*debout+14*pas);
      scale(1-.052*debout,1-.052*debout);
      rotate(.083-.07*bell(175.7,181.96,188.83)+(en?.083:.05)*reponse+.078*appui-(en?.201:.168)*debout-.049*reaction+.026*comprend-.048*ailleurs);
      shift(-326,-640);
      if(tourDeTete()>0){
          // Le visage qui se détourne est dessiné pendant le mouvement.
          profilSortant();
          const epaule=ease((instantPrise-pivot)/.66);
          save();shift(326+25*epaule,640-48*epaule-10*pas);
          rotate(-.19*epaule);shift(-326,-640);
          veste(1);restore();restore();return;
      }
      // Seule une brève réponse des yeux trahit l'enfant, avant la réponse de la voix.
      // Un coup d'œil vers ce qu'il allait faire, avant le départ du corps.
      const oeil=(.62*bascule+.36*regard+.16*entend+.19*ailleurs)*clignement(s,[193.75,202.31])
                 *clignement(instantPrise,en?[233.08,234.72]:[pivot-.107]);
      visage(1,oeil,.1+.39*bell(178.3,184.4,190.24)-.16*reponse,
             -6+16*regard-(en?12:25)*fuite+4*appui,-1+6*bascule-7*regard-6*ailleurs+(en?5:2)*fuite-3*debout);
      couche('casque',1-bascule);
      restore();
  }
  function tasse(s){
      couche('tasse');
      const chaud=1-ease((s-178)/11);
      for(let j=0;j<2&&chaud>.01;j++){
          const x=625+35*j;
          move(x,593);curve(x-23+13*sin(s*2),553,x+22*cos(s),548,x+5*sin(s),516+11*j);
          stroke(nacre,2,.53*chaud);
      }
  }
  function mainSurAnse(epauleX,epauleY,tire){
      // Le coude reste en appui. L'avant-bras pivote et se découvre de trois
      // quarts pendant l'approche, puis le poignet roule au contact de l'anse.
      const doute=bell(195.51,196.26,197.66);
      const avance=.71*ramp(193.69,195.72)+.29*ramp(196.65,198.36)-.07*doute;
      const pression=(dt)=>{
          return .42*(1-ramp(193.6+dt,195.5+dt))+.44*bell(195.33+dt,196.34+dt,197.33+dt)
                +.74*gesteTable(197.26+dt,198.69+dt,201.91+dt,203.25+dt)
                +ramp(204.56+dt,206.97+dt)-.87*ramp(210.93+dt,213.51+dt);
      };
      const serre=pression(.12), renonce=ramp(211.36,214.01);
      const leve=en?inflexion(229.98,230.91,232.83,233.99):it?inflexion(212.18,213.26,214.83,215.82):gesteTable(201.99,202.98,204.24,205.23);
      const elan=sin(pi*avance), appui=bell(196.21,197.1,198.18);
      const coudeX=65+18*avance+9*doute, coudeY=667;
      // La prise reste au même point de l'anse. L'allongement ramène la
      // manchette vers le coude et augmente la surface d'appui sur la table.
      const largeurMain=1.19, epaisseurMain=1.17;
      const angle=.045*(1-avance)+.023*serre-.022*appui-.013*leve+.026*renonce;
      const recule=185*(largeurMain-1), appuiMain=26*(epaisseurMain-1);
      const poignetX=303+123*avance-tire-21*renonce-recule*cos(angle)-appuiMain*sin(angle);
      const poignetY=676-12*elan-11*avance-3*appui+3*renonce-recule*sin(angle)+appuiMain*cos(angle);
      const ax=poignetX-coudeX, ay=poignetY-coudeY;
      const longueur=hypot(ax,ay), pente=atan2(ay,ax);
      oval((coudeX+poignetX)*.5,706,.5*longueur+42,9,0x271c24,.38);
      oval(poignetX+63,709-8*avance,124,7,0x0b212b,.46-.22*elan);
      oval(poignetX+176,660,55,28,nuit,.14*avance*(1-renonce));

      // Le haut de manche suit l'épaule de la veste, et se plie au coude.
      const epaule=()=>{
          move(coudeX-98,665);
          curve(coudeX-95,606,epauleX-73,epauleY-9,epauleX-10,epauleY-5);
          curve(epauleX+52,epauleY-2,epauleX+64,602,coudeX+172,644);
      };
      epaule();
      line(coudeX+108,687);line(coudeX-83,689);closePath();
      gradient(epauleX,epauleY-17,coudeX,671,[[0,0xad6339],[.59,0x914c32],[1,0x633530]]);
      epaule();stroke(0xf3bf72,2.9,.81);
      move(epauleX+11,epauleY+16);curve(epauleX+41,epauleY+26,coudeX+54,619,coudeX+102,632);
      stroke(0x6c392e,3,.72);

      save();shift(poignetX,poignetY);rotate(angle);scale(largeurMain,epaisseurMain);
      // Le pouce se pose sur le haut de la boucle avant l'index.
      const pouce=avance-.3*renonce;
      save();shift(41+32*pouce,-8+2.4*pouce);rotate(.055*pression(-.12)-.018*appui+.011*leve);
      path("M-6 7 C11 -18 45 -39 73 -38 C88 -37 99 -42 112 -42 C130 -41 125 -25 111 -22 L82 -15 C61 -11 45 13 37 19 Z");
      gradient(77,-42,75,7,[[0,0x2d635d],[1,0x0c353d]]);
      brush("M26 -21 C50 -38 58 -37 73 -38 C88 -37 99 -42 112 -42 C117 -42 121 -40 122 -37",sauge,2.4);
      brush("M83 -36 L85 -30 M103 -36 L113 -37",nacre,1.8,.72);
      restore();
      // Dos de la main. Le talon reste dans le prolongement du poignet.
      path("M-35 -23 C19 -20 33 -31 75 -37 C98 -41 111 -31 124 -21 L124 13 C101 35 66 25 45 24 L-34 25 Z");
      gradient(76,-37,72,26,[[0,0x276863],[.57,0x134d50],[1,0x0c3740]]);
      brush("M-19 -23 C24 -21 44 -35 81 -37 M15 -12 C35 -12 54 -23 67 -23 M37 0 C53 -1 59 -6 69 -6",sauge,1.9,.73);

      // Les trois derniers doigts se ferment à des instants différents.
      // Leur dernière phalange s'incline vers le plateau à mesure que la prise se resserre.
      const derniersDoigts=()=>{
        for(let k=0;k<3;k++){
          const a=pression(.13+.15*k);
          save();shift(101-6*k,-14+15*k);rotate(.035-.037*k);
          scale(1-.13*k,1-.085*k);
          const bout=78-11*a, pli=4+6*a-1.5*k;
          move(-20,3);curve(3,-10,21,-13,38,-12);
          curve(49,-12,bout-5,pli-7,bout,pli);
          curve(bout+4,pli+10,bout-6,pli+14,bout-14,pli+10);
          curve(bout-37,pli-3,24,9,6,12);curve(-10,15,-18,12,-20,10);
          closePath();gradient(28,-12,26,15,[[0,0x26635c],[1,0x103d43]]);
          move(-5,-2);curve(10,-8,24,-13,38,-12);
          curve(47,-11,bout-11,pli-10,bout-7,pli-6);
          stroke(sauge,2.1,.75-.09*k);
          rule(45-2*k,-8,43-3*k,-3,nuit,1.8,.67);
          restore();
        }
      };

      // Au piano, après la question, l'index seul quitte l'anse.
      // La base reste attachée à la jointure. L'extrémité se déplie en dernier.
      save();shift(95,-26);rotate(-.243*leve-.043*doute);
      const a=pression(0), bout=94-7*a-3*leve, pli=-1+10*a-3*leve;
      move(-24,-9);curve(-3,-15,1,-15,18,-14);
      curve(33,-13,44,-16,58,-13);curve(70,-11,bout-4,pli-7,bout,pli);
      curve(bout+6,pli+12,bout-7,pli+17,bout-17,pli+11);
      curve(bout-35,pli+1,57,7,36,8);curve(15,10,5,16,-8,14);
      closePath();gradient(46,-14,42,15,[[0,0x296b63],[1,0x12484c]]);
      move(bout-1,pli+10);curve(bout-12,pli+20,bout-24,pli+4,48,8);
      stroke(nuit,2.5,.64*leve);
      move(-27,-8);curve(-6,-15,3,-15,18,-14);
      curve(33,-13,44,-16,58,-13);curve(70,-11,bout-7,pli-10,bout-2,pli-3);
      stroke(0xabccb0,2.55,.94);
      rule(52,-9,51,-3,nuit,2,.82);
      rule(bout-15,pli-1,bout-8,pli+3,sauge,1.9,.92);
      restore();derniersDoigts();restore();

      // Le pli se tend entre les deux appuis. La manchette pivote sur la
      // couture, indépendamment des doigts qui se referment sur la porcelaine.
      save();shift(coudeX,coudeY);rotate(pente);
      const l=longueur, pliCoude=42-18*avance;
      move(-98,-8);curve(-75,-42,-24,-52,21,-49);
      curve(78,-47,l-105,-30,l-13,-37);
      line(l-3,34);curve(l-92,37,52,53,-39,37);
      curve(-67,31,-91,17,-98,-8);closePath();
      gradient(58,-46,58,46,[[0,0xa55f39],[.59,0x8b4934],[1,0x673631]]);
      move(-88,-21);curve(-59,-44,-21,-52,21,-49);
      curve(78,-47,l-105,-30,l-15,-37);stroke(0xe4a463,2.7,.91);
      move(24,-44);curve(64,-36,64+pliCoude,-8,108+pliCoude,-5);
      line(63+pliCoude,-12);closePath();fill(0x663632,.59);
      move(33,-38);curve(63,-31,75,-15,72+pliCoude,-12);
      stroke(0xe19756,2,.65);
      save();shift(l,0);rotate(.46*(angle-pente));scale(1.045,1.1);
      shape("M-52 -31 L-6 -35 14 28 -35 37Z",nuit,.3);
      path("M-57 -33 L-10 -39 6 29 -39 37 Z");
      gradient(-24,-37,-35,35,[[0,0xdd9c53],[1,0xa56a3d]]);
      brush("M-57 -33 L-10 -39 6 29 M-24 -31 L-11 27",nacre,2.4,.86);
      restore();restore();
  }
  function regard(s){
      save();
      const attente=ramp(177.1,183.3)-ramp(188.8,193.8);
      const bascule=ramp(190.35,193.44);
      const solitude=ramp(205.47,214.2);
      const pluie=ramp(182.7,186.6)*(1-.68*bascule);
      const tension=ramp(173.1,179.8)-ramp(185.3,194.75);
      const zoom=1.+.20*tension+.115*attente+.0584*ramp(193,197.6)-.04*solitude;
      shift(800,450);scale(zoom,zoom);shift(-800+28*solitude,-450+57*tension);
      ctx.rect(-150,-100,1900,1200);
      // Le ciel est un dégradé animé, les façades et la vitre deux plans distincts.
      gradient(644,22,840,702,[[0,mix(0xf5c17c,0x597a87,pluie+.32*bascule)],
          [.48,mix(0xffe3a4,0x9db7aa,pluie+.25*bascule)],[1,mix(0xd4784a,0x326261,.56*solitude+.28*pluie)]]);
      save();ctx.rect(-125,-10,1880,704);ctx.clip();ctx.beginPath();
      oval(875,374+119*bascule,107,107,0xf48e52,(1-.65*pluie)*(1-.63*bascule));
      disque(875,374+119*bascule,117,nacre,1.9,.74*(1-pluie)*(1-bascule));
      shape("M0 333 C240 221 518 358 644 349 C844 359 1058 197 1630 300 L1665 733 -76 730Z",mix(0xc37c5e,0x4f7b7b,pluie*.72+.28*bascule));
      save();shift(-23+47*bascule,21-15*tension);couche('toits');restore();
      rect(-100,-90,1890,878,0x31576c,.36*pluie+.18*bascule+.18*solitude);
      gouttes(s,pluie);
      restore();
      couche('fenetre');
      const repere=ctx.getTransform();
      // Même focale et même regard qu'à l'évier. La fenêtre restera grise.
      const retrouve=ramp(191.5,197);
      save();shift(320+100*attente+28.8*retrouve,640-3.5*retrouve+sin(s*1.55)*2*(1-retrouve)+8*solitude);
      // Le regard du père s'attarde sur la place libre. Les yeux descendent
      // vers la tasse avant que le menton ne les rejoigne.
      const incline=fr?ramp(209.68,213.72):solitude;
      rotate(.096*attente+.156*incline-.025*bell(175.9,177.8,181.5));
      if(s>=197 && s<=(fr?206.04:205.54)){
          // Retenir la fin du geste de la cuisine pendant la réponse du piano.
          const suspens=.84*gesteTable(201.35,203.72,204.33,206.01);
          demande(fr?s-199.705-suspens:s-199.7);
      }
      else {
          rotate(.015);shift(-355+35*(1-retrouve),-680+40*(1-retrouve));
          const iris=clignement(s,[176.72,185.12,192.2,fr?209.69:207.43,212.56])*(1-.8*ramp(212.9,215.6));
          const cherche=.81*bell(176.52,177.37,178.4)+bell(179.04,180.72,183.88);
          const suit=fr?gesteTable(206.17,207.47,209.42,210.18):bell(206.39,208.54,210.8);
          const baisse=fr?ramp(209.50,210.87):bell(209.46,210.9,214.23);
          const sePrepare=bell(191.33,193.6,196.77);
          visage(0,(.89+.11*cherche-.35*solitude)*iris,
              .09+.56*bell(174.21,180.47,188.87),
              1+10*cherche+12*suit-8*sePrepare-(fr?14*baisse:11*solitude+8*baisse),
              1-5*attente+9*sePrepare+(fr?9*baisse-5*suit:7*solitude-8*suit+3*baisse));
      }
      // Contact de la manche avec la veste. On ramène l'attache dans le
      // repère de la table pour suivre la demande et le dernier regard.
      const pose=ctx.getTransform();
      const x=pose.a*79+pose.c*560+pose.e-repere.e;
      const y=pose.b*79+pose.d*560+pose.f-repere.f;
      const determinant=repere.a*repere.d-repere.b*repere.c;
      const epauleX=(x*repere.d-y*repere.c)/determinant;
      const epauleY=(y*repere.a-x*repere.b)/determinant;
      restore();
      auditeur(s);
      // Les deux lieux de l'écoute se recouvrent pendant un changement de jour.
      if(bascule>0&&bascule<1){
          const bord=-800+3220*bascule;
          move(bord-300,-80);line(bord+200,-80);line(bord+749,995);line(bord+200,995);
          fill(0xfde8b2,.13*sin(bascule*pi));
      }
      couche('table');
      const tire=23*ramp(207.56,211.46);
      save();shift(688-tire,688);scale(.91,.91);shift(-645,-688);tasse(s);restore();
      mainSurAnse(epauleX,epauleY,tire);
      // Les feuillages cèdent la place aux montants de la fenêtre.
      if(s<183.6){
          const nu=ramp(173.3,183.6);
          save();shift(800,451);scale(1.22+1.73*nu,1.24+1.58*nu);shift(-800,-451);
          couche('lierre');restore();
      }
      restore();
  }
  ctx.save();
  ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
  regard(t);ctx.restore();
}
window.Vivant.regard={load,draw,expression,clignement};
  window.Vivant.regard.release = () => {
    for (const n of Object.keys(images)) delete images[n];
    chargement = null;
  };
})();
