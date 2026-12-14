/* Le montage suit le temps du dessin. Un changement de strophe n'interrompt
   ni la caméra ni le geste en cours. Un seul tampon sert aux deux plans. */
(() => {
  'use strict';
  const V=window.Vivant;
  const plans=[];
  function plan(t,nom){plans.push({t,nom})}
  const borne=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{const u=borne(x);return u*u*(3-2*u)};
  let tampon;
  function masque(c,g,points){
    c.globalCompositeOperation='destination-in';
    for(const [p,a] of points)g.addColorStop(borne(p),'rgba(0,0,0,'+a+')');
    c.fillStyle=g;c.fillRect(-1,-1,1602,902);
  }
  function fenetre(c,u){
    // Le paysage grandit depuis la fenêtre. Ses bords s'effacent tant qu'il
    // reste des montants autour du cadre projeté.
    const z=.4+.6*u+.14*Math.sin(Math.PI*u);
    c.translate(959-159*u,305+145*u);c.scale(z,z);c.translate(-800,-450);
    c.beginPath();c.rect(0,0,1600,900);c.clip();
  }
  function passage(ctx,t,info,debut,fin,avant,apres,mode){
    const u=ease((t-debut)/(fin-debut));
    ctx.save();
    if(mode==='fenetre'){
      const z=1+u*(1/.37-1);
      ctx.translate(959-159*u,305+145*u);ctx.scale(z,z);ctx.translate(-959,-305);
    }
    V[avant].draw(ctx,t,info);
    ctx.restore();
    // Lorsque le cercle est encore hors champ, ses cinq arrêts coïncident.
    // Ne pas laisser un moteur de dessin l'interpréter comme un aplat opaque.
    if(!u||(mode==='lumiere'&&u*(Math.hypot(801,600)+233)<=9))return;
    tampon??=document.createElement('canvas');
    if(tampon.width!==ctx.canvas.width)tampon.width=ctx.canvas.width;
    if(tampon.height!==ctx.canvas.height)tampon.height=ctx.canvas.height;
    const c=tampon.getContext('2d');
    c.clearRect(0,0,tampon.width,tampon.height);
    c.save();
    c.setTransform(ctx.getTransform());c.lineCap=c.lineJoin='round';c.beginPath();
    if(mode==='fenetre')fenetre(c,u);
    V[apres].draw(c,t,info);
    let alpha=1;
    if(mode==='fenetre'){
      alpha=ease((u-.05)/.92);
      if(u<.985){
        const bord=.1+152*(1-ease((u-.59)/.36));
        for(const [x,y] of [[1600,0],[0,900]]){
          const k=bord/(x+y);
          masque(c,c.createLinearGradient(0,0,x,y),[[0,0],[k,1],[1-k,1],[1,0]]);
        }
      }
    }else if(mode==='lumiere'){
      const r=Math.hypot(801,600),limite=-113+(r+233)*u;
      const g=c.createRadialGradient(801,600,0,801,600,r+240);
      masque(c,g,[[-104,1],[-51,.89],[0,.5],[51,.11],[104,0]].map(([p,a])=>[(limite+p)/(r+240),a]));
    }else if(mode==='fondu'){
      alpha=u;
    }else{
      const bord=-570+2430*u,y=1370-1440*u;
      const g=mode==='vent'?c.createLinearGradient(bord,0,bord+365,172):c.createLinearGradient(0,y,0,y-450);
      masque(c,g,[[0,1],[.3,.86],[.7,.14],[1,0]]);
    }
    c.restore();
    ctx.save();ctx.resetTransform();ctx.globalAlpha*=alpha;ctx.drawImage(tampon,0,0);ctx.restore();
  }
  function raccord(debut,fin,apres,mode){
    const avant=plans.at(-1).nom,nom=avant+'-'+apres;
    V[nom]={
      liens:[avant,apres],
      draw:(c,t,info)=>passage(c,t,info,debut,fin,avant,apres,mode),
      release(){tampon=null}
    };
    plan(debut,nom);plan(fin,apres);
  }
  plan(0,'ouverture');
  raccord(6.94,9.49,'cuisine','lumiere');
  raccord(50.08,53.15,'cordes','fenetre');
  raccord(73.68,75.59,'cartes','fondu');
  plan(98.36,'tram');
  // Le rideau commun est fermé lorsque le tram cède la place aux visages.
  plan(122.56,'oiseaux');
  raccord(144.35,147.14,'disques','montee');
  raccord(156.56,159.47,'chambre','fondu');
  raccord(170.96,173.08,'regard','vent');
  plan(214.02,'sillons');V.sillons.liens=['regard','chaises'];
  plan(222.08,'chaises');
  plan(231.96,'lettre');V.lettre.liens=['chaises','retour'];
  plan(249.28,'retour');
  plan(264,'final');
  window.Montage={
    scene:t=>plans[plans.findLastIndex(p=>p.t<=Math.max(0,t))].nom,
    suite:nom=>plans[plans.findIndex(p=>p.nom===nom)+1]
  };
})();
