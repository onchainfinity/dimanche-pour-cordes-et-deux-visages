/* Dimanche, XIII. Les trois découpes reprennent les tracés de chaise.hpp et
 * menuiserie.hpp, y compris le pivot des pieds et la pente du cannage.
 * Le temps t est absolu, en secondes sur la prise française. */
(() => {
  'use strict';
  const plans = {};
  let chargement;
  async function load() {
    if (!chargement) {
      chargement = Promise.all(['piece', 'acajou', 'sapin'].map(async nom => {
        const image = new Image();
        image.src = window.ressource('vivant/chaises/' + nom + '.webp');
        await image.decode();
        plans[nom] = image;
      })).catch(err => { chargement = null; throw err; });
    }
    await chargement;
  }

  const { min, max, sin, cos, PI } = Math;
  function rampe(t, a, b) {
    const u = min(1, max(0, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  // Empreinte et ombre de contact sur les deux carreaux. Seule la chaise
  // pivote sur le joint. L'ombre reste au sol lorsque le bois accroche.
  function meuble(ctx, image, x, y, taille, inverse, cran, presence) {
    if (presence <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(inverse ? -taille : taille, taille);
    const alpha = ctx.globalAlpha * presence;
    ctx.globalAlpha = alpha * .17;
    ctx.fillStyle = '#04373f';
    ctx.beginPath();
    ctx.moveTo(-173, -10);
    ctx.lineTo(-31, -91);
    ctx.lineTo(157, -77);
    ctx.lineTo(58, 0);
    ctx.lineTo(24, 55);
    ctx.lineTo(-200, 40);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = alpha * (.24 - .055 * cran);
    ctx.beginPath();
    ctx.ellipse(-155, -10, 31, 5 + cran, 0, 0, 2 * PI);
    ctx.moveTo(77, 1);
    ctx.ellipse(46, 1, 31, 5 + 2 * cran, 0, 0, 2 * PI);
    ctx.fill();

    ctx.globalAlpha = alpha;
    ctx.translate(0, -7 * cran / taille);
    ctx.rotate(-.037 * cran);
    ctx.drawImage(image, -185, -485, 365, 520);
    ctx.restore();
  }

  // Coordonnées et rayons des 67 poussières du film, issus de Dice(217).
  // On conserve leurs phases quand une lecture est suspendue ou déplacée.
  const poussiere = [
    [452.777,128.951,2.049], [604.226,295.419,1.418], [903.825,184.147,1.608], [1013.658,529.131,2.360],
    [785.591,266.847,1.727], [840.859,306.444,1.683], [698.572,501.080,1.521], [562.046,543.949,1.344],
    [1037.982,492.095,1.764], [704.439,383.971,2.005], [1071.951,304.262,1.144], [486.468,198.255,1.748],
    [1000.404,279.512,1.093], [1083.588,127.781,1.196], [1050.961,133.496,1.947], [392.719,207.636,0.827],
    [829.994,267.173,1.646], [544.461,636.501,2.282], [1156.014,347.122,2.197], [856.340,214.909,2.219],
    [1189.072,245.439,1.162], [393.112,358.575,1.184], [1021.254,249.705,1.856], [628.018,736.868,1.754],
    [1044.029,297.400,1.669], [450.574,366.290,1.050], [525.446,275.984,1.849], [504.966,633.837,2.367],
    [752.512,369.256,2.319], [684.354,568.750,1.495], [595.270,124.959,0.892], [716.215,426.023,0.882],
    [1132.850,719.436,1.191], [739.440,153.762,2.289], [681.681,167.862,0.725], [1060.293,399.519,1.407],
    [1052.820,204.882,1.956], [1126.689,418.496,0.908], [742.964,280.740,0.877], [1010.590,720.321,0.907],
    [1129.788,552.520,1.528], [1072.291,643.866,1.273], [707.479,238.544,2.155], [951.974,586.927,1.745],
    [515.211,167.496,1.023], [432.058,671.079,1.835], [982.514,611.642,1.737], [510.081,265.671,1.162],
    [910.758,502.471,1.011], [1210.467,261.853,2.075], [1000.332,583.086,1.433], [784.590,157.676,1.987],
    [1063.200,142.193,1.740], [836.983,517.427,1.037], [636.948,479.606,1.976], [692.421,201.170,0.922],
    [726.334,711.929,1.114], [803.265,267.899,1.191], [951.902,207.274,1.463], [1177.997,541.375,2.295],
    [1185.550,205.908,1.346], [823.863,488.008,1.375], [476.502,216.827,1.882], [988.039,616.801,2.208],
    [655.763,411.820,1.332], [1150.687,738.768,0.744], [1061.578,401.155,1.214]
  ];

  function air(ctx, t) {
    const alpha = ctx.globalAlpha;
    ctx.fillStyle = '#ffefab';
    for (let j = 0; j < poussiere.length; j++) {
      const p = poussiere[j];
      const opacite = .115 * (1 + cos(.83 * t + j));
      if (opacite < .018) continue;
      ctx.globalAlpha = alpha * opacite;
      ctx.beginPath();
      ctx.arc(p[0] + 16 * sin(.5 * t + 3 * j), p[1] + 14 * cos(.51 * t + 2 * j), p[2], 0, 2 * PI);
      ctx.fill();
    }
    ctx.globalAlpha = alpha;
  }

  function lumiere(ctx, t, absence) {
    // La lumière frôle la place du père. Les montants et les joints du
    // carrelage restent immobiles, comme dans le plan fixe de la V4.2.
    const lueur = (1 - absence) * (.05 + .016 * sin(.67 * t));
    const centre = 823 + 66 * sin(.37 * t);
    const rayon = ctx.createRadialGradient(centre, 178, 55, centre - 62, 274, 625);
    rayon.addColorStop(0, 'rgba(255,233,156,' + lueur + ')');
    rayon.addColorStop(.65, 'rgba(255,216,115,' + (.45 * lueur) + ')');
    rayon.addColorStop(1, 'rgba(255,208,105,0)');
    ctx.fillStyle = rayon;
    ctx.fillRect(0, 0, 1600, 900);
    // Le calque de la pièce contient déjà les 41 % de bleu initiaux.
    if (absence > 0) {
      ctx.fillStyle = 'rgba(18,54,68,' + (.18 / .59 * absence) + ')';
      ctx.fillRect(0, 0, 1600, 900);
    }
  }

  function draw(ctx, t) {
    const cran = rampe(t, 224.81, 224.97) * (1 - rampe(t, 224.97, 225.29));
    const glisse = .768 * rampe(t, 222.14, 224.85) + .232 * rampe(t, 225.13, 227.68);
    const souvenir = 1 - rampe(t, 228.53, 231.2);
    ctx.save();
    ctx.drawImage(plans.piece, 0, 0, 1600, 900);
    lumiere(ctx, t, rampe(t, 228.7, 231.55));
    meuble(ctx, plans.acajou, 477 + 227 * glisse, 681, .93, false, cran, souvenir);
    meuble(ctx, plans.sapin, 1064, 650, .865, true, 0, 1);
    air(ctx, t);
    ctx.restore();
  }

  window.Vivant.chaises = { load, draw, get piece(){return plans.piece} };
  window.Vivant.chaises.release = () => {
    for (const n of Object.keys(plans)) delete plans[n];
    chargement = null;
  };
})();
