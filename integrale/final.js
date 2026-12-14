/* Strophes XIV à XVIII. Les découpes proviennent de menuiserie.hpp, chaise.hpp,
   papier.cpp et coda.hpp. Le modèle des mouvements est celui des trois prises.
   Temps de la mise en scène française dans t, temps de la voix dans opts.audio. */
(() => {
  'use strict';
  const { sin, cos, min, max, hypot, PI, exp } = Math;
  const TAU = 2 * PI;
  const feuilles = {};
  const noms = ['cadre','miel','sapin','ciel','bourg','eau','gauche','droite','tulipes','rideau','jardin'];
  let promesse;
  async function load() {
    if (!promesse) {
      promesse = Promise.all(noms.map(async nom => {
        if (feuilles[nom]) return;
        const image = new Image();
        image.src = window.ressource('integrale/final/' + nom + '.webp');
        await image.decode();
        feuilles[nom] = image;
      })).catch(err => { promesse = null; throw err; });
    }
    await promesse;
  }

  function rampe(t, a, b) {
    const u = min(1, max(0, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  const souffle = (t, a, m, b) => rampe(t, a, m) * (1 - rampe(t, m, b));
  function camera(c, x, y, z) {
    c.translate(800, 450); c.scale(z, z); c.translate(-x, -y);
  }
  function rectangle(c, couleur, alpha) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha *= alpha; c.fillStyle = couleur;
    c.fillRect(0, 0, 1600, 900); c.restore();
  }

  const grains = window.grainsDuFilm;
  const poussiere = grains(67,217,d=>[d(360,1255),d(124,755),d(.7,2.4)]);
  const pollen = grains(82,51,d=>[d(40,1560),d(0,914),d(2,6.5),d(.95,3.55)]);
  const lumiere = grains(161,217,d=>[d(70,1620),d(.3,2.28),d(-100,1020),d(1.2,5.4),d(.6,2.7)]);
  const reflets = grains(62,3117,d=>[d(727,870),d(580,992),d(8,85)]);
  function grain(c, x,y,r,a) {
    if (a < .02 || x < -5 || x > 1605 || y < -5 || y > 905) return;
    c.globalAlpha = a;
    c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  }

  // L'écart entre « Là » et « quatre heures » est propre à chaque voix.
  // Les deux maisons apparaissent derrière la croisée avant qu'on ne
  // l'atteigne en anglais et en italien, tandis qu'en français on attend.
  const temps = {
    fr: {arrive:[265.4,282.6], midi:[277.3,291.3], pas:[[265.4,280.6],[266.52,282.03]],
         vitres:[[276.1,284.7],[288.68,291.08]], fil:[null,263.4], poussiere:306},
    en: {arrive:[292.44,302.23], midi:[299.68,305.72], pas:[[292.4,301.62],[293.48,302.18]],
         vitres:[[299.8,303.72],[302.64,305.36]], fil:[299.8,300.39], poussiere:316},
    it: {arrive:[276.93,286.08], midi:[283.92,291.08], pas:[[276.83,285.34],[277.87,285.98]],
         vitres:[[286.52,288.39],[289.23,290.98]], fil:[284.04,284.39], poussiere:311}
  };

  function maison(c, s, cle, k) {
    const avance = rampe(s,...cle.pas[k]);
    if (!avance) return;
    c.save();
    if (k) { c.translate(1600,0); c.scale(-1,1); }
    // Dans Domenica, la rue s'élargit de 41 unités de chaque côté.
    c.translate(-589*(1-avance)-(cle===temps.it?41*avance:0), -46+18*k+45*(1-avance));
    // Le rayon passe derrière le bois et le tissu. Les trous des deux
    // découpes mesurent 211 × 292 et suivent la perspective de la façade.
    c.save(); c.translate(258,398); c.transform(1,.11,0,1,0,0);
    c.beginPath(); c.rect(-107,-132,215,296); c.clip();
    c.fillStyle = k ? '#2c5860' : '#47665d';
    c.fillRect(-107,-132,215,296);
    const clair = rampe(s,...cle.vitres[k]);
    if (clair > 0) {
      const h = -430 + 490*clair;
      const halo = c.createLinearGradient(-121,-147,92,155);
      halo.addColorStop(0,'#f5984e'); halo.addColorStop(.69,'#ffd883'); halo.addColorStop(1,'#ffecac');
      c.fillStyle=halo;
      c.beginPath(); c.moveTo(h-124,-190); c.lineTo(h+70,-190);
      c.lineTo(h+290,180); c.lineTo(h-82,180); c.closePath(); c.fill();
    }
    c.restore();
    c.drawImage(k ? feuilles.droite : feuilles.gauche,-10,0,535,1000);
    if (!k) {
      // Le bouquet passe devant les volets et disparaît derrière le pot.
      c.save(); c.translate(258,398); c.transform(1,.11,0,1,0,0);
      c.beginPath(); c.rect(-172,-173,225,257); c.clip();
      c.translate(-72,161); c.rotate(.06*sin(.95*s));
      c.drawImage(feuilles.tulipes,-95,-148,160,200);
      c.restore();
    }
    c.restore();
  }

  function rue(c, s, cle) {
    const arrive = rampe(s,...cle.arrive);
    const midi = rampe(s,...cle.midi);
    const alpha = c.globalAlpha;
    c.save();
    camera(c,800,450,1.014+.07*(1-arrive));
    const onde = .37*cos(s*.39);
    c.drawImage(feuilles.ciel,0,0,1600,900);
    c.drawImage(feuilles.bourg,-12*onde,0,1600,900);
    // La caméra voit quelques centimètres de plus au bas du lac en franchissant la fenêtre.
    c.drawImage(feuilles.eau,5*onde,0,1600,960);
    c.fillStyle='#ffda8f';
    for(let j=0; j<reflets.length; ++j) {
      const p=reflets[j];
      c.globalAlpha=alpha*(.3+.2*sin(1.48*s+j));
      c.fillRect(p[1]+9*sin(1.26*s+j),p[0],p[2],1.9);
    }
    // Le fil vide frémit au dernier « Là. »
    const dt=s-cle.fil[1];
    const attaque=cle.fil[0]===null ? 1 : rampe(s,...cle.fil);
    const centre=425+10*attaque*exp(-max(0,dt)*.69)*sin(7.1*dt)-110*arrive;
    c.globalAlpha=.95*alpha; c.strokeStyle='#04373f'; c.lineWidth=2.7;
    c.beginPath(); c.moveTo(-20,centre-101);
    c.bezierCurveTo(481,centre+12,1160,centre+72,1640,centre-145); c.stroke();
    c.globalAlpha=alpha;
    maison(c,s,cle,0); maison(c,s,cle,1);
    c.fillStyle='#ffefc5';
    for(let j=0; j<pollen.length; ++j) {
      const p=pollen[j];
      grain(c,p[0]+23*sin(s*.28+j),(3100+p[1]-s*p[2])%1020-42,p[3],
        alpha*(.56+.36*sin(s*.88+j))*(.42+.44*midi));
    }
    c.restore();
    c.save(); camera(c,800,450,1.78-.30*midi);
    c.drawImage(feuilles.rideau,230,130,1140,640); c.restore();
    c.save(); camera(c,800,489,1.68-.46*midi);
    c.drawImage(feuilles.jardin,125,460,1350,440); c.restore();
  }

  function interieur(c,s,cle,z,x,y,recul) {
    c.save(); camera(c,x,y,z);
    c.fillStyle='#04373f'; c.fillRect(-180,-166,1950,1240);
    // La croisée glisse plus vite que le paysage pendant la traversée.
    const limite=(1+.103*recul)/z;
    const echelle=(.546+limite-hypot(.546-limite,.029*recul))*.5;
    c.save(); c.translate(800,245); c.scale(echelle,echelle); c.translate(-800,-450);
    rue(c,s,cle);
    c.restore();
    c.drawImage(feuilles.cadre,0,0,1600,900);
    c.restore();
  }

  function chaise(c,image,x,y,k,angle,ombre=true) {
    c.save(); c.translate(x,y); c.scale(k,Math.abs(k));
    if (ombre) {
      c.fillStyle='rgba(4,55,63,.17)';
      c.beginPath(); c.moveTo(-173,-10); c.lineTo(-31,-91); c.lineTo(157,-77);
      c.lineTo(58,0); c.lineTo(24,55); c.lineTo(-200,40); c.closePath(); c.fill();
      c.fillStyle='rgba(4,55,63,.24)';
      c.beginPath(); c.ellipse(-155,-10,31,5,0,0,TAU);
      c.moveTo(77,1); c.ellipse(46,1,31,5,0,0,TAU); c.fill();
    }
    c.rotate(angle);
    c.drawImage(image,-185,-485,365,520);
    c.restore();
  }

  // Dans Sunday le travelling commence avant le glissement et l'accroc
  // fait pivoter le siège dans l'autre sens. Domenica place les deux élans
  // directement sur la voix italienne. Les silences gardent l'horloge commune.
  function mouvement(t,s,cle) {
    if (cle===temps.en) return {
      ici:.765*rampe(t,249.29,251.04)+.235*rampe(t,251.21,252.91),
      rappel:souffle(t,250.97,251.17,251.38),
      siege:rampe(t,248.35,253.65)
    };
    if (cle===temps.it) return {
      ici:.768*rampe(s,271.99,273)+.232*rampe(s,273.13,273.82),
      rappel:souffle(s,272.82,273.04,273.28),
      siege:rampe(s,274.78,278.41)
    };
    return {
      ici:.768*rampe(t,249.28,250.31)+.232*rampe(t,250.76,251.87),
      rappel:souffle(t,250.17,250.37,250.68),
      siege:rampe(t,252.8,255.08)
    };
  }

  function rapprochement(c,t,s,cle,cour) {
    const {ici,rappel,siege}=mouvement(t,s,cle);
    const anglais=cle===temps.en;
    const respiration=souffle(t,254.7,256.1,257.5)+souffle(t,257.85,259.55,261.2);
    const jour=.16*rampe(t,247.6,253.3)+.1*rampe(t,255.14,256.6)
      +.13*rampe(t,257.96,259.74)+.61*rampe(t,261.46,263.27);
    const elan=rampe(t,261.23,264);
    const base=anglais ? 1+.13*siege+.08*rampe(t,249.3,253.2) : 1+.21*siege;
    const z=base+3.49*elan;
    const x=800+62*siege*(1-elan)*base/z;
    const y=245+(205-42*siege+respiration*2)*(1-elan)*base/z;
    interieur(c,s,cle,z,x,y,1-elan);
    rectangle(c,'#123644',.59*(1-rampe(t,246.55,257.22)));
    // La vue change à travers les carreaux pendant que la feuille respire.
    // Le calque de la cour contient déjà 41 % de bleu. On ajoute les 18 %
    // restants en conservant un seul fondu et des meubles immobiles.
    if (cour && t<246.5) {
      const ancienne=1-rampe(t,243.2,246.5);
      const bleu=ancienne*.18/.59;
      c.save();
      c.globalAlpha*=(ancienne-bleu)/(1-bleu);
      c.drawImage(cour,0,0,1600,900);
      c.restore();
      rectangle(c,'#123644',bleu);
    }
    if (elan >= .99999) return;
    // Le pied de la chaise verte bute sur le même joint que celle du père.
    const droite=anglais ? 38*siege-192*ici : 9*siege-163*ici;
    const bas=anglais ? 309*siege+218*ici-11*rappel : 494*siege+33*ici-6*rappel;
    const taille=anglais ? .795*siege+.51*ici : 1.235*siege+.07*ici;
    chaise(c,feuilles.sapin,1064+droite+1410*elan,650+bas+2.6*respiration+736*elan,
      -(.865+taille+.8*elan),(anglais ? .026 : -.037)*rappel);
    // Le bois miel est déjà en place quand le bord déchiré se soulève.
    const retour=rampe(t,244.2,247.77);
    if (retour>0 && elan<.7) {
      const arrive=anglais ? rampe(t,248.35,253.45) : siege;
      c.save();
      c.globalAlpha*=retour;
      chaise(c,feuilles.miel,573-674*arrive-1140*elan,718+1325*arrive+559*elan,
        1.008+2.292*arrive+.92*elan,-.064*arrive);
      c.restore();
    }
    if (jour > 0 && elan < .91) {
      const centre=354+832*jour;
      const lueur=c.createRadialGradient(centre,231,53,centre,249,608);
      const a=jour*(1-rampe(t,261.8,263.46));
      lueur.addColorStop(0,'rgba(255,232,130,'+(.4*a)+')');
      lueur.addColorStop(.59,'rgba(255,219,120,'+(.14*a)+')');
      lueur.addColorStop(1,'rgba(255,207,94,0)');
      c.fillStyle=lueur; c.fillRect(0,0,1600,900);
    }
    const alpha=c.globalAlpha;
    c.fillStyle='#ffefab';
    for(let j=0; j<poussiere.length; ++j) {
      const p=poussiere[j];
      grain(c,p[0]+16*sin(.5*t+3*j),p[1]+14*cos(.51*t+2*j),p[2],
        alpha*(.5+.5*cos(.83*t+j))*(.23+.66*jour)*(1-elan));
    }
    c.globalAlpha=alpha;
  }

  // Du second carreau éclairé, la caméra retourne doucement du côté du lecteur.
  const montants=[410,610,1008];
  const lames=[[0,0],[.29,.039],[.41,.165],[.54,.215],[.66,.144],[.7,.171],[.85,.064],[1,0]];
  function assis(c,t,s,cle) {
    const retour=rampe(t,292.52,308.7);
    const dedans=rampe(t,296.3,309.35);
    const soleil=.62*rampe(t,302.1,318.8)+.38*rampe(t,316.5,324.9);
    const pouls=souffle(t,309.1,311.8,315.9)+.48*souffle(t,318.6,321.5,325.2);
    const z=1/((1-retour)/4.7+retour/1.39);
    interieur(c,s,cle,z,800+31*retour,245+(139*retour+1.9*pouls)/z,retour);
    if (!dedans) return;
    const bord=450+141*z-139*retour-1.9*pouls;
    if (bord<900) {
      c.fillStyle='rgba(255,219,135,'+((.052+.08*soleil)*dedans)+')';
      for(let i=0; i<3; ++i){
        const a=800+(montants[i]-800-31*retour)*z;
        const b=a+(i===1?380:182)*z;
        c.beginPath(); c.moveTo(a,bord); c.lineTo(b,bord);
        c.lineTo(b+237+140*soleil,908); c.lineTo(a+114+140*soleil,908); c.closePath(); c.fill();
      }
    }
    chaise(c,feuilles.sapin,2248-1156*dedans,1609-393*dedans-2.3*pouls,
      -(2.96-.72*dedans),0,false);
    const centre=460+683*soleil;
    const rayon=c.createLinearGradient(centre-385,417,centre+284,200);
    for (const [p,a] of lames) rayon.addColorStop(p,'rgba(255,223,133,'+(a*dedans)+')');
    c.fillStyle=rayon; c.fillRect(0,0,1600,900);
    rectangle(c,'#ffbf5a',.073*soleil);
    const ecoule=s-cle.poussiere;
    const alpha=c.globalAlpha;
    c.fillStyle='#fff4c0';
    for(let i=0; i<lumiere.length; ++i) {
      const p=lumiere[i];
      const x=p[0]+26*sin(ecoule*.21+i)+ecoule*p[1];
      const y=p[2]+12*cos(ecoule*.41+i*2.3)-ecoule*p[3];
      const ecart=(x-centre-(y-300)*.324)/258;
      grain(c,x,y,p[4],alpha*(.7+.28*sin(i+.52*ecoule))*(.1+.9*exp(-ecart*ecart))*dedans);
    }
    c.globalAlpha=alpha;
  }

  function draw(c,t,opts={},cour) {
    // Après un clic sur un vers, opts.audio est l'instant de la prise locale
    // même en lecture libre. Le fil et les deux lumières suivent cette prise.
    const voix=Number.isFinite(opts.audio) && (opts.lang==='en'||opts.lang==='it');
    const cle=voix?temps[opts.lang]:temps.fr;
    const s=voix?opts.audio:t;
    c.save();
    c.beginPath(); c.rect(0,0,1600,900); c.clip();
    if (t<264) rapprochement(c,t,s,cle,cour);
    else if (t<292.52) rue(c,s,cle);
    else assis(c,t,s,cle);
    c.restore();
  }

  window.Vivant.retour = {load,draw};
  window.Vivant.final = {load,draw};
  window.Vivant.retour.release = window.Vivant.final.release = () => {
    for (const n of Object.keys(feuilles)) delete feuilles[n];
    promesse = null;
  };
})();
