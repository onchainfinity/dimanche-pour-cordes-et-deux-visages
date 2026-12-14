/* Première rive et quatre cordes de paysage.hpp. L'heure de la voix
   reste celle du film même lorsque le lecteur remonte le poème. */
(() => {
  'use strict';
  const {sin,cos,PI}=Math;
  const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
  const plans={},charges={};
  async function charger(nom) {
    if (!charges[nom]) {
      const im = new Image();
      const dossier=nom==='fleur'||nom==='rameau'?'integrale/ouverture/':'vivant/oiseaux/';
      im.src=window.ressource(dossier+nom+'.webp');
      charges[nom]=im.decode().then(()=>{plans[nom]=im}).catch(e=>{delete charges[nom];throw e});
    }
    return charges[nom];
  }
  const communs=['ciel','soleil','rive','rideau','jardin','avant'];
  const load=()=>Promise.all(communs.map(charger));
  function release(){
    for(const n of Object.keys(charges)){delete plans[n];delete charges[n]}
  }

  // La position des reflets et du pollen est stable après un retour en arrière.
  function hasard(graine) {
    const v = new Uint32Array(624);
    v[0] = graine;
    for (let i = 1; i < v.length; ++i) {
      const a = v[i-1];
      v[i] = Math.imul(1812433253, a ^ (a >>> 30)) + i;
    }
    let n = 624;
    return (a,b) => {
      if (n === 624) {
        for (let j = 0; j < 624; ++j) {
          const d = (v[j] & 0x80000000) | (v[(j+1)%624] & 0x7fffffff);
          v[j] = v[(j+397)%624] ^ (d >>> 1) ^ ((d & 1) ? 0x9908b0df : 0);
        }
        n = 0;
      }
      let y = v[n++];
      y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000; y ^= y >>> 18;
      return a + (b - a) * ((y >>> 0) / 4294967296);
    };
  }
  function grains(n, seed, tirer) {
    const d = hasard(seed);
    return Array.from({length:n}, () => tirer(d));
  }

  window.grainsDuFilm=grains;
  window.hasardDuFilm=hasard;
  const brins=grains(115,51,d=>[d(40,1560),d(0,914),d(2,6.5),d(.95,3.55)]);
  const reflets=grains(62,3117,d=>[d(727,870),d(580,992),d(8,85)]);
  function pollen(c,t,n,force) {
    if(force<=0)return;
    c.save();c.fillStyle='#ffefc5';
    for(let i=0;i<n;i++){
      const [x,y,v,r]=brins[i];
      c.globalAlpha=(.56+.36*sin(t*.88+i))*force;
      c.beginPath();c.arc(x+23*sin(t*.28+i),(3100+y-t*v)%1020-42,r,0,PI*2);c.fill();
    }
    c.restore();
  }
  function rive(c,t,jour,onde){
    c.drawImage(plans.ciel,0,0,1600,900);
    const y=608-12*jour,r=143+6*jour;
    c.drawImage(plans.soleil,800-r,y-r,r*2,r*2);
    if(jour){c.fillStyle='#ffcb73';c.beginPath();c.arc(800,y,r,0,2*PI);c.fill()}
    for(let i=0;i<2;i++){
      c.lineWidth=1.6-.6*i;c.strokeStyle='#fff4d4eb';
      c.beginPath();c.arc(800,y,r+11+6*i,0,2*PI);c.stroke();
    }
    c.drawImage(plans.rive,-20-10*onde,0,1640,900);
    c.save();c.strokeStyle='#ffda8f';c.lineWidth=1.9;
    reflets.forEach(([h,x,l],j)=>{
      const a=x+9*sin(1.26*t+j);
      c.globalAlpha=.3+.2*sin(t*1.48+j);
      c.beginPath();c.moveTo(a,h);c.lineTo(a+l,h);c.stroke();
    });
    c.restore();
  }
  function cadre(c,t,k,vie=1){
    const souffle=sin(.74*t)*vie;
    c.save();c.translate(800,450);c.scale(1+.12*k,1+.12*k);
    c.drawImage(plans.rideau,-810,-460,1620,920);c.restore();
    c.save();c.translate(800,905);c.rotate(.009*souffle);c.scale(1+.11*k,1+.08*k);
    c.drawImage(plans.jardin,-820,-500,1640,520);c.restore();
    c.save();c.translate(800,450);c.scale(1+.22*k,1+.22*k);
    c.drawImage(plans.avant,-810,-455-3*souffle,1620,940);c.restore();
  }
  function ouverture(c,t) {
    const u=ease((t-.25)/7.45);
    c.save();c.translate(800,450);c.scale(1+.053*u,1+.053*u);c.translate(-800,-442);
    rive(c,0,0,0);
    c.fillStyle='rgba(255,218,143,.19)';c.fillRect(-80,-80,1760,1100);
    c.save();c.translate(0,26-13*u);c.drawImage(plans.rameau,570,335,460,240);
    c.translate(800,490);c.rotate(.25*u);c.drawImage(plans.fleur,-42,-42,84,84);c.restore();
    cadre(c,t,.85*u);pollen(c,t,79,.61);c.restore();
  }
  const queue=new Path2D('M-5 3 L-13 21 0 13 12 21 5 2 0 -5Z');
  function cordes(c,t){
    const r=(a,b)=>ease((t-a)/(b-a));
    const va=r(51,65),retour=r(64,76.4);
    const z=1+.16*(1-va)+.075*(va-retour);
    c.save();c.translate(800,450);c.scale(z,z);c.translate(-800-80*sin(va*PI)*sin(.2*t),-450-56*(1-va));
    rive(c,t,1,1.8*sin(PI*(va+retour)));
    for(let j=0;j<4;j++){
      const h=355+j*24,amp=48+27*sin(.77*t+j*.31);
      const a=r(51+j*.4,54+j*.4)*(1-r(68+j*.5,73+j*.7));
      c.save();c.globalAlpha*=a;
      for(let k=0;k<2;k++){
        c.beginPath();c.moveTo(-60,h+32+k*3);
        c.bezierCurveTo(401,h-amp+sin(1.5*t)*56,1067,h+amp*1.9,1700,h-146);
        c.strokeStyle=k?'#ffefb9fc':'#955738a8';c.lineWidth=k?2:5;c.stroke();
      }
      c.restore();
    }
    for(let k=0;k<7;k++){
      const u=t-52.8-k*1.6;
      if(u<=0||u>=10.31)continue;
      const x=134+u*127+52*sin(u*.73+k),y=396+24*k-185*sin(PI*u/11)-16*u+48*cos(.83*u+k);
      const taille=(.3+.27*sin(u*.3)+k*.025)*ease(u*.92)*(1-ease((u-8)/2.31));
      if(taille<=.01)continue;
      const v=.33+.69*sin(5.5*t+k);
      c.save();c.translate(x,y);c.rotate(.25*sin(1.1*t+k));c.scale(taille,taille);
      c.beginPath();c.moveTo(-6,1);c.bezierCurveTo(-23,-8,-39,-48*v,-64,-38*v);
      c.bezierCurveTo(-43,-33*v,-32,10*v,0,6);c.bezierCurveTo(27,12*v,42,-34*v,60,-33*v);
      c.bezierCurveTo(33,-45*v,16,-7,4,0);c.lineTo(1,-5);c.closePath();c.fillStyle='#04373f';c.fill();
      c.fillStyle='#075154';c.fill(queue);c.restore();
    }
    pollen(c,t,115,r(51,54)*(1-r(69,75.7)));c.restore();
    cadre(c,t,.24+.93*sin(PI*r(50.8,76))+1.8*r(69.6,75.15),.9);
  }
  window.Vivant.ouverture={load:()=>Promise.all([load(),charger('rameau'),charger('fleur')]),release,draw:ouverture};
  window.Vivant.cordes={load,release,draw:cordes};
})();
