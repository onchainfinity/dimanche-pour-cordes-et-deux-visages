/* La collection de disques, le lit et le papier.
   Chaque geste est une fonction du temps, y compris après un saut dans la voix. */
(() => {
  'use strict';
  const {sin,cos,exp,min,max,PI}=Math;
  const cache={},pending={}, V=window.Vivant;
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const rampe=(t,a,b)=>ease((t-a)/(b-a));
  const bell=(t,a,b,c)=>rampe(t,a,b)*(1-rampe(t,b,c));
  function charge(liste,dossier='integrale/interludes/'){
    return Promise.all(liste.split(' ').map(n=>{
      if(!pending[n]){
        const im=new Image();
        im.src=window.ressource(dossier+n+'.webp');
        pending[n]=im.decode().then(()=>{cache[n]=im}).catch(e=>{delete pending[n];throw e});
      }
      return pending[n];
    }));
  }
  function oval(c,x,y,w,h,couleur){
    c.fillStyle=couleur;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()
  }
  function voile(c,a){
    c.fillStyle='rgba(3,21,40,'+a+')';c.fillRect(0,0,1600,900)
  }
  const liste=[...new Set(ALBUMS.map(a=>'p'+(a[5]*10+a[6])))].join(' ');
  function pochette(c,id){
    c.fillStyle='#0516263f';c.fillRect(-200,-129,436,391);
    c.drawImage(cache['p'+id],-216,-144,432,390)
  }
  V.disques={
    load:()=>charge(liste+' p84 p91 vinyle0 vinyle1 lune'),
    draw(c,t){
      const r=(a,b)=>rampe(t,a,b);
      const pousse=r(148.83,151.87)*.39+.61*r(152.36,155.73);
      const ride=.3*bell(t,149.55,149.82,150.88)+.44*bell(t,152.1,152.5,153.6)+bell(t,154.98,155.32,156.38);
      c.save();
      const fond=c.createLinearGradient(790,-50,744,908);
      fond.addColorStop(0,'#1f605d');fond.addColorStop(1,'#051d2c');c.fillStyle=fond;c.fillRect(0,0,1600,900);
      ALBUMS.forEach(([debut,bx,by,bz,angle,teinte,motif],i)=>{
        const age=t-debut;
        if(age<=0)return;
        if(i===9||i===16)voile(c,.32*r(debut,debut+1.55));
        const duree=1.42-.65*ease((debut-146)/9),desc=ease(age/duree);
        const choc=age-duree,recul=choc>0?sin(11*choc)*exp(-5*choc):0;
        const poids=1-ease(i/14),cote=bx<800?-1:1,pression=desc*pousse;
        const x=bx+cote*poids*(94*pousse-53*ride)+sin(i*7.3)*202*(1-desc);
        const y=by+poids*(-478*pousse+21*ride)+24*recul+(1535-by)*(1-desc)+pression*(49*sin(i*1.91)-28*ride*cos(i*3.67));
        const z=bz*(.88+.12*desc);
        if(y-538*z>732||y+355*z<0)return;
        c.save();c.translate(x,y);c.rotate(angle+cote*(.22*(1-desc)-.08*recul-.055*ride)+pression*.102*sin(i*4.11));c.scale(z,z);
        c.fillStyle='#14303a';c.fillRect(-212,-141,424,364);
        c.save();c.translate(0,-126+44*ease((age-.74*duree)/.93)+12*recul);c.rotate(.39*desc+.14*recul);
        c.drawImage(cache['vinyle'+i%2],-218,-218,436,436);c.restore();
        pochette(c,teinte*10+motif);c.restore()
      });
      const plein=r(154.54,156.76);
      if(plein>0){
        const tasse=bell(t,155.8,156.16,156.9);
        voile(c,.36*plein);
        c.save();c.translate(800,169+1194*(1-plein));c.rotate(.67*plein);
        c.drawImage(cache.lune,-356,-356,712,712);
        const k=1-r(156.24,157.85);
        if(k>0){oval(c,0,0,12*k,12*k,'#082836');oval(c,0,0,6*k,6*k,'#fff2c2')}
        c.restore();
        for(let j=0;j<2;j++){
          const u=r(154.77+j*.21,156.3+j*.19);
          c.save();if(j){c.translate(1600,0);c.scale(-1,1)}
          c.translate(412+116*u,556+772*(1-u)+18*tasse);c.rotate(.25-.09*u-.046*tasse);c.scale(1.63,1.63);
          pochette(c,j?91:84);c.restore()
        }
      }
      const f=r(151.2,156.46);
      c.save();c.translate(800,718-29*r(149.7,156.6)+9*f);c.rotate(.02*f);
      c.fillStyle='#0b353d';c.fillRect(-880,0,1760,322);
      c.fillStyle='#ba7744';c.fillRect(-880,0,1760,8);
      c.fillStyle='#3b7464';c.fillRect(-570,43,1140,2);
      oval(c,0,46,59,20,'#0a252d');oval(c,0,39,55,18,'#c99855');oval(c,0,38,37,12,'#885134');
      c.restore();voile(c,.29*r(155.61,158.9));c.restore()
    }
  };
  // VIII. Le compagnon et le fils regardent dans des directions opposées.
  // L'approche de la caméra et les respirations suivent la prise dans sa
  // langue. Le travelling de sortie rejoint le repère commun de la cuisine.
  const lit = {
    'integrale/regard/':'fils col casque', 'vivant/oiseaux/':'corail blouse',
    'integrale/casque/':'ecouteurs', 'integrale/final/':'bourg'
  };
  const interpole=(a,b,q)=>a+(b-a)*q;
  function camera(c,x,y,z){
    c.translate(800,450);c.scale(z,z);c.translate(-x,-y)
  }
  function nuit(t,u,lang){
    const de=(a,b)=>rampe(u,a,b);
    const onde=(a,b,c,d)=>de(a,b)*(1-de(c,d));
    const cligne=a=>V.regard.clignement(u,[a]);
    if(lang==='it'){
      // De la respiration commune aux deux accents de « schiena contro schiena ».
      const souleve=onde(160.3,161.64,161.87,163.22);
      const resp1=.71*sin(1.36*(u-161)+.18*sin(.91*u))-.46*souleve;
      return {
        tendre:onde(160.86,162.81,163.38,166.5),reponse:onde(167.42,168.94,170.02,172.43),
        vert:.73*onde(161.51,162.12,164.59,166.14)*cligne(163.32),
        rouge:.68*onde(167.46,168.14,170.86,171.87)*cligne(169.98),
        separation:.55*de(166.56,171.69)+.24*de(170.7,173.7)+.21*de(173.84,175.94),
        close:de(160.91,162.47),enfonce:de(162.94,164.38),enFace:de(164.78,166.56),
        resp1,resp2:interpole(resp1,.77*sin(1.48*(u-161)-.78),de(161.7,166.5)),
        enVert:onde(167.73,168.89,169.57,171.64),enRouge:onde(169.84,171.13,171.96,173.93),
        approche:onde(160.51,166.34,168.77,174.18),traverse:onde(161.59,165.81,167.77,172.75),
        recul:.056*onde(171.81,174.09,175.78,178.74)
      }
    }
    if(lang==='en'){
      // L'un referme les yeux avant que l'autre ne les ouvre. À 2 min 47,
      // il reste les deux minutes et quarante-trois secondes du père.
      return {
        tendre:onde(160.8,162.9,164.1,167.05),reponse:onde(167.47,169.1,171.2,174.6),
        vert:.72*onde(161.84,162.36,165.36,166.5)*cligne(164.02),
        rouge:.63*onde(168.3,169.03,172.27,172.91)*cligne(171.44),
        separation:.47*de(167,174.42)+.22*de(172.9,180.26)+.31*de(183.47,185.14),
        close:de(180.32,181.82),enfonce:de(181.94,183.21),enFace:de(183.51,185.36),
        resp1:sin(1.44*u+.56*sin(.53*u)),resp2:sin(1.63*u+.25*sin(.64*u)+1.3),
        enVert:onde(186.8,187.91,188.56,190.57),enRouge:onde(188.45,189.66,190.12,192.7),
        approche:onde(159.99,168.05,173.36,182.1),traverse:onde(161.7,167.9,170.92,178.9),
        recul:.06*onde(184.25,190.65,192.48,195.88)
      }
    }
    return {
      tendre:0,reponse:0,vert:0,rouge:0,separation:0,close:0,enfonce:0,enFace:0,
      resp1:sin(t*.95),resp2:sin(t*.95+1.83),enVert:0,enRouge:0,approche:0,traverse:0,recul:0
    }
  }
  const etoiles=window.grainsDuFilm(153,617,d=>[d(32,1582),d(0,504),d(.6,2.7)]);
  const panFixe=new Path2D('M-45 0 L254 0 C187 224 169 421 204 625 L-45 674Z');
  function fenetreCouple(c,t,u,jeu){
    const {separation,close}=jeu;
    const ciel=c.createLinearGradient(800,-20,800,914);
    ciel.addColorStop(0,'#072e42');ciel.addColorStop(.5,'#1d6570');ciel.addColorStop(1,'#8caa89');
    c.fillStyle=ciel;c.fillRect(-90,-90,1780,1080);
    const alpha=c.globalAlpha;c.save();
    for(const [k,[x,y,r]] of etoiles.entries()){
      c.globalAlpha=alpha*(.46+.28*sin(u*.8+k));oval(c,x,y,r,r,'#ffefc5')
    }
    c.restore();
    // La lune occupe le centre du dernier disque jusqu'à la fin du fondu.
    const derive=rampe(t,166.3,171.65);
    c.save();c.translate(135*derive,-11*derive-29*close);
    if(separation>0)for(let k=1;k<=2;k++){
      c.beginPath();c.arc(800,169,107+k*(11+5*separation),0,2*PI);
      c.strokeStyle='rgba(255,218,143,'+((.47-.14*k)*separation)+')';
      c.lineWidth=2.2-.5*k;c.stroke()
    }
    oval(c,800,169,108,108,'#ffda8f');oval(c,803,172,103,103,'#ffe5a3');c.restore();
    c.drawImage(cache.bourg,0,-99-22*separation,1600,900);
    c.fillStyle='rgba(8,39,55,.53)';c.fillRect(-50,488,1700,473);
    for(let j=0;j<2;j++){
      c.save();
      if(j){c.translate(1600,0);c.scale(-1,1)}
      c.fillStyle='#082836';c.fillRect(0,0,144,620);
      c.fillStyle='#388779';c.fillRect(142,0,12,618);
      c.fillStyle='#04373f';c.fillRect(308,0,18,612);
      c.fillStyle='#62aa94';c.fillRect(316,0,4,614);
      c.fillStyle='#0e454c';c.fill(panFixe);
      c.strokeStyle='rgba(56,105,96,.45)';c.lineWidth=9;
      for(let k=0;k<7;k++){
        c.beginPath();c.moveTo(13+34*k,-20);
        c.bezierCurveTo(11+25*k,158,72+14*k,322,12+28*k,652);c.stroke()
      }
      c.restore()
    }
    c.fillStyle='#04373f';c.fillRect(0,598,1600,322);
    c.fillStyle='#ffda8f';c.fillRect(0,598,1600,5);
    c.fillStyle='#318274';c.fillRect(0,605,1600,15);
    V.oiseaux.pans(c,.875+.047*separation,u*.27,1,0)
  }
  const oreiller=new Path2D('M83 637 C177 494 533 503 669 541 C738 549 784 593 823 704 L780 812 39 738Z');
  const couture=new Path2D('M187 569 C344 502 556 523 667 546 C731 557 767 594 791 645');
  function oreillers(c,x,jeu){
    for(let j=0;j<2;j++){
      c.save();c.translate(x,7*(j?jeu.resp2:jeu.resp1));
      if(j){c.translate(1600,0);c.scale(-1,1)}
      const g=c.createLinearGradient(615,518,644,680);
      g.addColorStop(0,j?'#b7795d':'#417e78');g.addColorStop(1,'#123344');
      c.fillStyle=g;c.fill(oreiller);
      c.lineWidth=3.4;c.strokeStyle='rgba(255,218,143,.58)';c.stroke(couture);
      c.restore()
    }
  }
  function visageAuLit(c,t,corail,ouverture,sourire,x,y){
    if(corail)c.drawImage(cache.corail,0,90,620,810);
    else c.drawImage(cache.fils,0,90,650,810);
    const phase=corail?.83:3.14;
    const souffle=s=>.81*sin(1.54*s+phase+.26*sin(s*.56))+.19*sin(3.08*s+phase);
    const air=souffle(t)-(corail?souffle(3):0);
    c.save();c.translate(346+1.3*air,622-4.9*air);c.rotate(.018*air);c.translate(-346,-622);
    if(corail)c.drawImage(cache.blouse,-120,500,860,520);
    else c.drawImage(cache.col,-120,480,860,548);
    c.restore();
    V.regard.expression(c,corail?2:1,ouverture,sourire,x,y);
    if(corail)c.drawImage(cache.ecouteurs,90,110,345,690);
    else c.drawImage(cache.casque,90,110,390,685)
  }
  // La couture commune est le pivot des deux pans. Chaque côté respire au
  // rythme du personnage qu'il recouvre. Les broderies restent vectorielles.
  const couverture=new Path2D('M-994 641 C-429 608 -306 729 -66 643 C256 564 430 606 800.5 695 L800.5 971 -994 958Z');
  const bordure=new Path2D('M-994 641 C-429 608 -306 729 -66 643 C256 564 430 606 800 695');
  const motif=new Path2D(),ombre=new Path2D(),nervure=new Path2D(),traits=new Path2D();
  const feuille=new Path2D('M0 0 C35 -31 73 -23 100 -4 C70 17 40 31 0 0Z');
  const brillance=new Path2D('M0 0 C29 -27 69 -23 100 -4 C62 -4 34 1 0 0Z');
  const fente=new Path2D('M12 0 C35 -4 56 -5 86 -4 C61 -2 43 1 12 0Z');
  const stries=new Path2D('M30 -2 L43 -12 M42 -2 L55 -11 M54 -2 L67 -10 M66 -2 L79 -9');
  for(let k=-14;k<12;k++){
    const m={a:.56*cos(1.08),b:.56*sin(1.08),c:-.6*sin(1.08),d:.6*cos(1.08),
      e:62+k*64,f:659+cos(PI+k*.2)*40+k*2+(k<0?85:0)};
    motif.addPath(feuille,m);ombre.addPath(brillance,m);nervure.addPath(fente,m);traits.addPath(stries,m)
  }
  function couvreLit(c,x,glisse,jeu){
    c.save();c.translate(x,0);
    c.fillStyle='#04373f';c.fillRect(-994,736,2704,312);
    for(let j=0;j<2;j++){
      c.save();
      if(j){c.translate(1600,0);c.scale(-1,1)}
      c.translate(800,695+(7+22*jeu.enfonce)*(1-glisse));
      c.transform(1,-.012*(j?jeu.resp2:jeu.resp1)*(1-glisse),0,1,0,0);c.translate(-800,-695);
      c.fillStyle=j?'#843a3a':'#105958';c.fill(couverture);
      c.lineWidth=4;c.strokeStyle='#ffda8f';c.stroke(bordure);
      c.fillStyle=j?'#cb6a4d':'#288476';c.fill(motif);
      c.fillStyle='rgba(255,238,180,.16)';c.fill(ombre);
      c.fillStyle='rgba(255,218,143,.72)';c.fill(nervure);
      c.lineWidth=.58;c.strokeStyle='rgba(250,218,154,.66)';c.stroke(traits);
      c.restore()
    }
    c.restore()
  }
  V.chambre={
    load:()=>Promise.all([charge('duvet'),...Object.entries(lit).map(([base,noms])=>charge(noms,base))]),
    draw(c,t,{lang='fr',audio=t}={}){
      const fr=lang==='fr',u=fr?t:audio;
      const jeu=nuit(t,u,lang);
      const {separation,tendre,reponse,resp1,resp2,enfonce,enVert,enRouge,approche,traverse,recul}=jeu;
      const glisse=rampe(t,166.66,171.61),jour=rampe(t,170.66,173),retrait=rampe(t,158.4,166.93);
      const deplacement=710*glisse+133*rampe(t,169.6,171.55);
      const pan=78*traverse-46*approche,zoom=.222*approche+recul;
      c.save();c.beginPath();c.rect(0,0,1600,900);c.clip();c.beginPath();
      c.save();camera(c,800+pan*.2,450+zoom*18,1+.2*zoom);
      fenetreCouple(c,t,u,jeu);c.restore();
      c.save();camera(c,800+pan,450+183*zoom,1+zoom);
      if(!fr)oreillers(c,deplacement,jeu);
      // Le profil corail sort par la droite avec son oreiller.
      c.save();c.translate(1600+deplacement,0);c.scale(-1,1);
      if(fr)c.translate(806-17*retrait,696+4*resp2);
      else c.translate(807-63*separation+8*reponse,676+23*enfonce+5*resp2-7*reponse);
      c.scale(-.94,.94);
      c.rotate(fr?.095+.045*retrait+.011*sin(t*.74+1.25):.074+.071*separation+.016*resp2-.036*reponse-.022*enRouge);
      c.translate(-105,-660);
      visageAuLit(c,t,true,jeu.rouge,.18+.26*reponse+.57*enRouge,-6-14*reponse,3-5*reponse);
      c.restore();
      // Le même casque vert passe du lit à la cuisine, sans changer d'axe.
      const x=fr?806-17*retrait:806-66*separation+7*tendre;
      const y=fr?696+4*resp1:678+20*enfonce+5*resp1-8*tendre;
      const angle=fr?.088+.045*retrait+.011*sin(t*.74):.079+.049*separation+.013*resp1-.039*tendre-.028*enVert;
      c.save();c.translate(interpole(x,1268,glisse),interpole(y,647,glisse));
      const z=.94+.06*glisse;c.scale(-z,z);c.rotate(interpole(angle,.083,glisse));
      c.translate(interpole(-105,-326,glisse),interpole(-660,-640,glisse));
      visageAuLit(c,t,false,jeu.vert,.1+.26*tendre+.57*enVert,-6-15*tendre,-1+4*tendre);
      c.restore();
      if(fr)c.drawImage(cache.duvet,-1000+deplacement,560,2620,360);
      else couvreLit(c,deplacement,glisse,jeu);
      c.restore();
      const sombre=.12+(fr?.19*retrait:.091*retrait+.082*jeu.close+.03*jeu.enFace);
      c.fillStyle='rgba(7,28,50,'+sombre*(1-jour)+')';c.fillRect(0,0,1600,900);
      c.restore()
    }
  };
  function virgule(c,x,p,q,air,it){
    if(!p)return;
    c.save();c.translate(x,0);
    if(it){
      oval(c,-.9+air,5+air,6.4*p,1.35*p,'rgba(117,66,37,'+.2*air+')');
      c.translate(.65*air,-8.3*air);c.rotate(-.086*air)
    }else{
      oval(c,-1.2+1.7*air,5+3*air,9*p,1.8*p,'rgba(117,66,37,'+.19*air+')');
      c.translate(.7*air,-10.3*air);c.rotate(-.09*air)
    }
    const z=p*(it?.74+.093*air:1+.19*air);
    c.scale(z,z);
    c.beginPath();c.moveTo(-1,2);c.bezierCurveTo(-10,2,-10,-10,-2,-11);
    c.bezierCurveTo(7,-12,9,-5,7,2);
    c.bezierCurveTo(6-q,3+5*q,2-3*q,3+10*q,-1-7*q,4+13*q);
    c.lineTo(-1-7*q,2+13*q);c.bezierCurveTo(2*q,1+9*q,3*q,1+4*q,-1,2);
    c.fillStyle='#c04d34';c.fill();c.restore()
  }
  // Même découpe à chaque rendu. Le bord inférieur garde ses fibres quand
  // l'échelle change, y compris après un saut directement sur la virgule.
  function bordDuFeuillet(d){
    const p=new Path2D();
    p.moveTo(-407,-232);
    for(let x=-405;x<312;x+=4)p.lineTo(x,-232+.77*sin(.021*x)+d(-.55,.53));
    p.lineTo(311,-232);p.lineTo(404,-161);p.lineTo(409,169);
    for(let x=408;x>-409;x-=d(1.5,5)){
      p.lineTo(x,177+3.8*sin(x*.035)+2.2*cos(x*.068)-5*sin(x*.013)+d(-2.1,2.3))
    }
    p.closePath();
    return p
  }
  const bord=bordDuFeuillet(window.hasardDuFilm(1723));
  const ombreCoin=new Path2D('M311 -232 L406 -160 L393 -127 C356 -142 328 -157 305 -158Z');
  const coin=new Path2D('M311 -232 C324 -201 323 -183 315 -158 C340 -159 377 -161 405 -161Z');
  function papier(c,x,y,angle,z,souffle,depart){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(z,z);
    // L'ombre s'élargit avec l'envol. Le pli du papier suit la respiration.
    for(let j=0;j<5;j++){
      c.save();c.translate(3+j*2.4,6+j*6+5*souffle+10*depart);
      c.globalAlpha*=.2-j*.022;c.fillStyle='#082836';c.fill(bord);c.restore()
    }
    c.save();c.translate(0,3);c.fillStyle='#dbac6e';c.fill(bord);c.restore();
    const pli=181+7*souffle;
    const trame=c.createLinearGradient(pli-155,-15,pli+133,-5);
    trame.addColorStop(0,'#ffedbd');trame.addColorStop(.495,'#fff4d0');
    trame.addColorStop(.528,'#eed49c');trame.addColorStop(.71,'#fae5b6');trame.addColorStop(1,'#ffedbd');
    c.fillStyle=trame;c.fill(bord);
    c.save();c.clip(bord);
    c.fillStyle='rgba(180,95,59,.27)';c.fillRect(-323.6,-234,1.2,427);
    c.fillStyle='rgba(79,150,128,.27)';
    for(let j=-2;j<=1;j++)c.fillRect(-414,8.45+j*91,827,1.1);
    c.restore();
    c.fillStyle='rgba(156,101,53,.21)';c.fill(ombreCoin);
    const reflet=c.createLinearGradient(351,-212,317,-148);
    reflet.addColorStop(0,'#e5b677');reflet.addColorStop(.53,'#ffefbf');reflet.addColorStop(1,'#fff9e4');
    c.fillStyle=reflet;c.fill(coin);
    c.beginPath();c.moveTo(311,-232);c.lineTo(404,-161);
    c.strokeStyle='rgba(255,250,226,.9)';c.lineWidth=1.2;c.stroke()
  }
  function ligne(c,nom,x=-360,fin=360,trace=1){
    if(trace<=0)return;
    c.save();c.beginPath();c.rect(x,-140,(fin-x)*trace,200);c.clip();
    c.drawImage(cache[nom],-360,-140,720,200);c.restore()
  }
  V.lettre={
    load:()=>Promise.all([V.chaises.load(),charge('fr en0 en it0 it')]),
    draw(c,t,info){
      const {lang,audio:u}=info;
      if(t<243.2)V.chaises.draw(c,t);
      else V.retour.draw(c,t,info,V.chaises.piece);
      if(t>=249.28)return;
      const r=(a,b)=>rampe(t,a,b),avance=(a,d)=>ease((u-a)/d);
      const fin=r(246.54,249.28);
      if(lang==='fr'){
        const e=r(231.96,234.68),a=r(235.68,241.36),b=bell(t,242.56,243.91,246.69);
        papier(c,570-213*(1-e)+235*a+153*fin,439+791*(1-e)-54*a-6*b-1120*fin,
          -.068+.224*(1-e)+.043*a-.008*b+.19*fin,.83+.99*a+.019*b,b,fin);
        ligne(c,'fr');virgule(c,132.946,r(239.78,240.33),r(240.08,240.87),1.18*b,false);c.restore();
        return
      }
      const it=lang==='it';
      const e=it?avance(249.72,3.35):avance(264.43,3.32);
      const a=it?avance(256.72,6.62):avance(270.25,7.45);
      const b=it?avance(266.15,1.21)*(1-avance(267.44,1.69)):avance(279.07,1.78)*(1-avance(280.85,2.81));
      const tourne=it?avance(256.14,1.43):avance(269.62,1.18);
      papier(c,744+67*a-214*(1-e)+153*fin,411+900*(1-e)-26*a-6*b-1120*fin,
        .18*(1-e)-.061+.034*a-.008*b+.19*fin,1.15+.67*a+.016*b,b,fin);
      if(it){
        ligne(c,'it',-289,-69,avance(257.12,.70));ligne(c,'it',-42,52,avance(257.84,.37));
        ligne(c,'it',84,312,avance(258.26,.73));
        for(const [x,d,h] of [[-62.99,257.76,258.98],[59.2,258.17,259.43]]){
          const elan=.69*avance(h,.29)*(1-avance(h+.29,.61));
          virgule(c,x,avance(d,.17),avance(d+.10,.28),1.18*(elan+b),true)
        }
      }else{
        ligne(c,'en',-206,141,avance(270.31,1.03));
        virgule(c,151.738,avance(274.02,.36),avance(274.28,.56),b,false)
      }
      c.restore();
      if(tourne<1){
        papier(c,712-214*(1-e)-186*tourne,393+900*(1-e)-908*tourne,-.087+.18*(1-e)-.13*tourne,
          1.16+.031*(it?avance(252.83,3.51):avance(267.35,2.64)),0,tourne);
        c.globalAlpha*=it?avance(253.29,.34):avance(267.94,.30);
        ligne(c,lang+'0');c.restore()
      }
    }
  };
  // De chaque tableau, ne garder en mémoire que les papiers nécessaires.
  function retirer(liste) {
    for(const n of liste.split(' ')){delete cache[n];delete pending[n]}
  }
  V.disques.release=()=>retirer(liste+' p84 p91 vinyle0 vinyle1 lune');
  V.chambre.release=()=>retirer('duvet '+Object.values(lit).join(' '));
  V.lettre.release=()=>{retirer('fr en0 en it0 it');V.chaises.release()};
})();
