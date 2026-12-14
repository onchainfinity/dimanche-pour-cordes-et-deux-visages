/* XIII. Du regard au disque, du disque au carrelage.
   Même repère 1600 × 900 et même temps de scène que chaise::musique. */
(() => {
  'use strict';
  const plans = {};
  let calque;
  async function load() {
    await Promise.all(['rayons', 'pochette', 'etiquette'].map(async nom => {
      const image = new Image();
      image.src = window.ressource('integrale/sillons/' + nom + '.webp');
      await image.decode();
      plans[nom] = image;
    }));
  }
  function release() {
    for (const nom of Object.keys(plans)) delete plans[nom];
    calque = null;
  }
  function rampe(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  // Les cercles restent vectoriels pendant le très gros plan.
  const tour = 2 * Math.PI;
  const fins = new Path2D(), forts = new Path2D(), reflets = new Path2D();
  for (let j = 0; j < 71; j++) {
    const r = 108 + 3 * j, trait = j % 14 ? fins : forts;
    trait.moveTo(r, 0);
    trait.arc(0, 0, r, 0, tour);
    for (let k = 0; k < 2; k++) {
      const a = .32 + Math.PI * k + .065 * Math.sin(j * .27);
      reflets.moveTo(r * Math.cos(a), r * Math.sin(a));
      reflets.arc(0, 0, r, a, a + .61);
    }
  }
  function disque(c) {
    c.beginPath();
    c.arc(0, 0, 335, 0, tour);
    c.fillStyle = '#082836';
    c.fill();
    c.beginPath();
    c.arc(0, 0, 329, 0, tour);
    c.strokeStyle = 'rgba(98,170,148,.81)';
    c.lineWidth = 3;
    c.stroke();
    // Sous deux pixels par sillon, élargir les traits en conservant la
    // quantité d'encre. Cela évite les moirés sur un petit écran.
    const m = c.getTransform();
    const detail = rampe(3 * Math.hypot(m.a, m.b), 1.45, 2.75);
    c.lineWidth = 3 - 1.6 * detail;
    c.strokeStyle = 'rgba(114,170,154,' + (.23 * 1.4 / c.lineWidth) + ')';
    c.stroke(fins);
    c.lineWidth = 1.4;
    c.strokeStyle = 'rgba(114,170,154,.64)';
    c.stroke(forts);
    c.lineWidth = 3 - 1.4 * detail;
    c.strokeStyle = 'rgba(163,194,167,' + (.30 * 1.6 / c.lineWidth) + ')';
    c.stroke(reflets);
    c.beginPath();
    c.arc(0, 0, 107, 0, tour);
    c.clip();
    c.drawImage(plans.etiquette, -107, -107, 214, 214);
  }
  function collection(c, t, cx, cy, z, lever, plongee) {
    c.drawImage(plans.rayons, 0, 0, 1600, 900);
    c.save();
    c.translate(cx, cy);
    c.rotate((t - 214) * .73);
    c.scale(z, z);
    disque(c);
    c.restore();
    if (plongee < 1) {
      c.save();
      c.translate(800 - 90 * lever, 444 + 680 * plongee);
      c.rotate(-.125 + .14 * lever);
      c.scale(.98, .98);
      c.drawImage(plans.pochette, -480, -164, 960, 650);
      c.restore();
    }
  }
  function vent(c, t) {
    const bord = -570 + 2430 * rampe(t, 214.02, 216.76);
    const masque = c.createLinearGradient(bord, 0, bord + 365, 172);
    for (const [p, a] of [[0, 1], [.3, .86], [.7, .14], [1, 0]]) {
      masque.addColorStop(p, 'rgba(0,0,0,' + a + ')');
    }
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = masque;
    c.fillRect(0, 0, 1600, 900);
  }
  function draw(ctx, t, info) {
    const lever = rampe(t, 214.65, 217.92), plongee = rampe(t, 217.82, 220.25);
    const decouverte = rampe(t, 219.64, 221.59);
    const z = .91 + 4.09 * plongee * plongee;
    const cx = 800 + 94 * lever * (1 - plongee);
    const cy = 472 - 202 * lever - 769 * plongee * plongee;
    if (t < 216.76) Vivant.regard.draw(ctx, t, info);
    if (decouverte > 0) Vivant.chaises.draw(ctx, t, info);
    if (decouverte < 1) {
      if (t < 216.76 || decouverte > 0) {
        // Le fondu porte sur la collection entière. Le même tampon sert au
        // balayage d'entrée et à la révélation des chaises, à densité native.
        calque ??= document.createElement('canvas');
        const {width, height} = ctx.canvas;
        if (calque.width !== width) calque.width = width;
        if (calque.height !== height) calque.height = height;
        const c = calque.getContext('2d');
        c.clearRect(0, 0, width, height);
        c.save();
        c.setTransform(ctx.getTransform());
        c.lineCap = c.lineJoin = 'round';
        collection(c, t, cx, cy, z, lever, plongee);
        if (t < 216.76) vent(c, t);
        c.restore();
        ctx.save();
        ctx.resetTransform();
        ctx.globalAlpha *= 1 - decouverte;
        ctx.drawImage(calque, 0, 0);
        ctx.restore();
      } else {
        collection(ctx, t, cx, cy, z, lever, plongee);
      }
    }
    const air = rampe(t, 218.61, 219.95) * (1 - rampe(t, 221.13, 222.08));
    if (air <= 0) return;
    const courbe = 1 - rampe(t, 219.65, 221.45);
    const teinte = (a, b) => Math.round(a + (b - a) * decouverte);
    ctx.save();
    ctx.strokeStyle = 'rgb(' + [teinte(179,255), teinte(217,222), teinte(188,154)].join(',') + ')';
    ctx.globalAlpha *= air * .84;
    ctx.lineWidth = 3;
    // Cinq arcs se redressent exactement sur les joints du sol.
    for (const y of [528, 572, 640, 734, 882]) {
      const r = z * (y + 499) / 5;
      const h = x => cy + r - courbe * (r - Math.sqrt(Math.max(0, r*r - (x-cx)*(x-cx))));
      const gauche = Math.max(-8, cx-r), droite = Math.min(1608, cx+r);
      ctx.beginPath();
      ctx.moveTo(gauche, h(gauche));
      for (let x = gauche+2; x < droite; x += 2) ctx.lineTo(x, h(x));
      ctx.lineTo(droite, h(droite));
      ctx.stroke();
    }
    ctx.restore();
  }
  window.Vivant.sillons = {load, draw, release};
})();
