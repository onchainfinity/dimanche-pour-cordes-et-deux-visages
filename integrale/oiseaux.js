// Dimanche · Écoute. Les coordonnées, les points de contact et les courbes de jeu
// correspondent à hirondelles.hpp, ecoute.hpp et personnages.hpp de la V4.2.
(() => {
  'use strict';
  const images = Object.create(null);
  let ready;
  function load() {
    if (!ready) ready = Promise.all(
      'ciel soleil rive jade corail blouse tricot rideau jardin avant gauche droite ecouteurs broderie'.split(' ').map(async name => {
        const img = new Image();
        const base = name === 'broderie' ? 'integrale/ville/' :
          ['gauche', 'droite', 'ecouteurs'].includes(name) ? 'integrale/casque/' : 'vivant/oiseaux/';
        img.src = window.ressource(base + name + '.webp');
        await img.decode();
        images[name] = img;
      })
    ).catch(error => { ready = null; throw error; });
    return ready;
  }

  const {sin, cos, max, min, abs, exp, sqrt, PI} = Math;
  const tau = PI * 2;
  const sat = x => min(1, max(0, x));
  const ease = x => (x = sat(x), x * x * (3 - 2 * x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ink = '#142838', night = '#112333', or = '#ffda8f', nacre = '#ffedba';

  // Les petits tracés fixes sont définis une seule fois. Le contour de
  // chaque paupière, le fil et les déplacements sont recalculés à la demande.
  const formes = {
    manchette: 'M-135 89 L-102 66 -55 134 -87 160Z',
    queue: 'M-18 -5 L-78 23 -55 18 -98 55 C-76 44 -29 20 -6 10Z',
    corps: 'M-47 7 C-31 -15 -16 -21 4 -20 C19 -28 30 -26 35 -12 C33 15 6 24 -17 15Z',
    plastron: 'M-21 11 C6 17 27 -5 34 -6 C33 10 13 19 -2 18Z',
    tete: 'M-18 0 C-9 -26 23 -23 25 -5 L39 1 23 5 C21 16 5 22 -7 12Z',
    gorge: 'M8 5 L24 3 C23 11 14 16 6 15Z',
    dos: 'M6 -12 C-19 -22 -38 -1 -65 16 C-44 14 -12 16 6 -12Z',
    remige: 'M-56 12 C-34 6 -19 -9 0 -8',
    trait: 'M-45 12 L-19 2',
    aile: 'M-3 1 C-27 -57 -72 -70 -111 -67 C-65 -59 -82 -30 -61 -20 L-71 -19 C-48 -9 -44 -7 -44 -3 L-52 -2 C-26 11 -2 15 9 5Z',
    penne: 'M-93 -60 C-64 -49 -73 -23 -32 -19',
    plume: 'M-58 -24 L-32 -16',
    sourcilG: 'M378 363 C407 343 440 346 466 363 C436 357 407 355 378 363Z',
    sourcilD: 'M377 367 C405 339 435 330 468 362 C440 348 414 347 377 367Z',
    lacet: 'M0 6 C19 21 -1 70 29 89',
    gland: 'M29 83 C5 91 27 130 14 156 L72 143 C50 130 57 94 29 83Z',
    petale: 'M0 0 C-18 -20 -14 -43 -4 -48 L1 -43 5 -48 C16 -34 22 -14 0 0Z',
    reflet: 'M0 0 L1 -40 C7 -29 10 -19 0 0Z'
  };
  for (const name in formes) formes[name] = new Path2D(formes[name]);

  // Phases des reflets de la rive, stables y compris après un déplacement
  // de la tête de lecture. Aucun hasard dans la boucle d'animation.
  let seed = 3117;
  function rand() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  const reflets = Array.from({length: 62}, () => [580 + 412 * rand(), 727 + 143 * rand(), 8 + 77 * rand()]);

  // Les pans de l'opéra se referment sur la course, puis s'ouvrent sur
  // les visages. On retrouve leurs plis de nuit, de chaque côté du lit.
  function pans(c, v, temps, nuit, floraison, broderie) {
    if (v >= 1.31) return;
    const profond = nuit ? '#072936' : '#6a2832', velours = nuit ? '#0a444d' : '#aa3f34';
    const clair = nuit ? '#28716b' : '#e67144', fil = nuit ? '#64998a' : '#ffcd73';
    for (let cote = 0; cote < 2; cote++) {
      c.save();
      if (cote) { c.translate(1600, 0); c.scale(-1, 1); }
      const vent = (7 + 9 * v) * sin(temps * 2.55 + cote * .83);
      const haut = 815 - 684 * v, taille = 815 - 878 * v, bas = 815 - 733 * v + v * vent;
      const r = lerp(1, .45, min(v, 1));
      function pli(d, retour = false) {
        const h = haut - d, m = taille - d * r, b = bas - .94 * d;
        const x1 = h + v * (16 + .08 * d), x2 = m + v * (49 - .043 * d);
        const x3 = m + 29 * v + .65 * vent, x4 = b + 19 * v + vent;
        if (retour) {
          c.lineTo(b, 958); c.bezierCurveTo(x4, 756, x3, 673, m, 514);
          c.bezierCurveTo(x2, 468, x1, 249, h, -58);
        } else {
          c.beginPath(); c.moveTo(h, -58); c.bezierCurveTo(x1, 249, x2, 468, m, 514);
          c.bezierCurveTo(x3, 673, x4, 756, b, 958);
        }
      }
      function trait(couleur, largeur) {
        c.lineWidth = largeur; c.strokeStyle = couleur; c.stroke();
      }
      function disque(x, y, rx, ry, couleur) {
        c.fillStyle = couleur; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, tau); c.fill();
      }
      const fond = c.createLinearGradient(0, 0, 0, 945);
      fond.addColorStop(0, velours); fond.addColorStop(.3, clair);
      fond.addColorStop(.58, velours); fond.addColorStop(1, profond);
      for (let i = 3; i >= 0; i--) {
        pli(-6 * i); c.lineTo(-230, 958); c.lineTo(-230, -58); c.closePath();
        c.fillStyle = i ? '#112c341c' : fond; c.fill();
      }
      for (let i = 0; i < 9; i++) {
        const d = 41 + 125 * i;
        pli(d); pli(d + 78, true); c.closePath(); c.fillStyle = profond + '61'; c.fill();
        pli(d + 12); pli(d + 49, true); c.closePath(); c.fillStyle = profond + '5e'; c.fill();
        pli(d - 5); trait(clair + 'bd', 7);
        pli(d + 94); trait(fil + '75', 1.7);
      }
      pli(2.5); trait(profond, 7); pli(8); trait(fil, 5); pli(20); trait(fil + 'd6', 2);
      const p = taille - 36 * r - 26 * (1 - ease(v / .17));
      c.beginPath(); c.moveTo(-138, 478); c.bezierCurveTo(68, 521, p-34, 529, p+9, 494); trait(profond, 26);
      c.beginPath(); c.moveTo(-138, 468); c.bezierCurveTo(68, 511, p-34, 519, p+9, 484); trait(fil, 12);
      c.beginPath(); c.moveTo(-138, 482); c.bezierCurveTo(68, 525, p-34, 533, p+10, 498); trait(fil, 5);
      c.save(); c.translate(p, 498); c.rotate(-.2 + sin(temps * 3.7 + cote) * .09 + .82 * (1 - ease(v / .26)));
      c.strokeStyle = c.fillStyle = fil; c.lineWidth = 4; c.stroke(formes.lacet); c.fill(formes.gland);
      c.beginPath();
      for (let j = 0; j < 5; j++) { c.moveTo(26 + j * 3, 102); c.lineTo(24 + j * 9, 145 - j); }
      trait(profond + 'c7', 1.65);
      disque(29, 93, 15, 14, profond); disque(28, 90, 12, 12, fil); disque(0, 0, 24, 24, profond);
      c.rotate(.44); c.scale(21 / 46, 21 / 46);
      for (let j = 0; j < 8; j++) {
        c.rotate(tau / 8);
        c.fillStyle = fil; c.fill(formes.petale);
        c.fillStyle = '#ffedc33d'; c.fill(formes.reflet);
      }
      disque(0, 0, 13.34, 13.34, '#e4a040'); disque(-1.84, -1.84, 7.82, 7.82, '#ffdc8d');
      c.restore();
      if (floraison > 0) {
        c.translate(taille - 109 * r, 450); c.rotate(Math.atan2(haut - taille, 519) - PI / 2);
        c.scale(.72 + .28 * floraison, floraison);
        c.drawImage(broderie, 0, cote * 600, 900, 600, -25, -150, 450, 300);
      }
      c.restore();
    }
  }
  function rideauFinal(c, s, broderie) {
    if (s < 120.8 || s > 124.77) return;
    const ferme = ease((122.53 - s) / 1.73), ouvre = ease((s - 122.79) / 1.98);
    pans(c, 1.34 * (ferme + ouvre), s, false, 1, broderie);
  }

  function draw(c, seconds, opts = {}) {
    const t = seconds - 123;
    const ramp = (a, b) => ease((t - a) / (b - a));
    const bell = (a, b, d) => ramp(a, b) * (1 - ramp(b, d));
    function impulse(when, amplitude) {
      const u = t - when;
      return u <= 0 ? 0 : amplitude * exp(-3.75 * u) * sin(20 * u);
    }
    function shift(x, y) { c.translate(x, y); }
    function fill(name, color) { c.fillStyle = color; c.fill(formes[name]); }
    function line(x, y, xx, yy, color, width) {
      c.strokeStyle = color; c.lineWidth = width;
      c.beginPath(); c.moveTo(x, y); c.lineTo(xx, yy); c.stroke();
    }
    function oval(x, y, w, h, color) {
      c.fillStyle = color; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, tau); c.fill();
    }
    function stroke(name, color, width) {
      c.lineWidth = width; c.strokeStyle = color; c.stroke(formes[name]);
    }
    function saut(depart, pose) {
      const u = sat((t - depart) / (pose - depart));
      return {
        course: ease(u), hauteur: 4 * u * (1 - u),
        appui: bell(depart - .125, depart - .025, depart + .073) +
          .77 * bell(pose - .035, pose + .043, pose + .158),
        retour: impulse(pose, 5.5)
      };
    }

    // Garder les décalages d'une image même si l'écran fonctionne à 60 ou 120 Hz.
    const ecoute = saut(41 / 24, 51 / 24), attends = saut(91 / 24, 100 / 24);
    const encore = saut(161 / 24, 170 / 24), la = 13;
    let poids = 108 - 11 * ramp(la, la + .16) - 12 * ramp(la + 1 / 24, la + .21);
    for (const pas of [ecoute, attends, encore]) {
      poids += 1.5 * pas.appui - 2.8 * pas.hauteur + pas.retour;
    }
    poids += 3 * bell(la - .21, la - .044, la + .046) - impulse(la + .087, 11);
    function fil(x) {
      const u = (x - 800) / 800;
      return 316 + poids * (1 - u * u) - 42 * u;
    }
    function aile(battement, longueur, couleur) {
      c.save();
      c.rotate(battement * 1.21 - .16);
      c.scale(longueur, (.5 + .5 * abs(battement)) * sqrt(longueur));
      fill('aile', couleur);
      stroke('penne', 'rgba(97,109,109,.8)', 1.4);
      stroke('plume', 'rgba(165,144,121,.75)', .9);
      c.restore();
    }
    function oiseau(droite) {
      const pas = droite ? attends : ecoute, sens = droite ? -1 : 1;
      let x = (droite ? 996 : 612) + sens * ((droite ? 83 : 85) * pas.course + 37 * encore.course);
      let y = fil(x) - (droite ? 39 : 43) * pas.hauteur - 19 * encore.hauteur;
      const fremit = droite ? bell(11.42, 11.75, 12.18) : bell(8.54, 8.81, 9.23);
      const depart = la + (droite ? 1 / 24 : 0);
      const air = max(0, t - depart), pousse = bell(depart - .23, depart - .067, depart + .055);
      const ouverture = ramp(depart - .047, depart + .093);
      const essor = ramp(depart, depart + .194), vol = ramp(depart + .34, depart + 1.47);
      const taille = (droite ? .88 : 1) * (1 - .68 * ease(air / 2.85));
      const ecart = ease(air / .47) * (1 - ease((air - 1.09) / 1.75));
      const plan = 110 * air + 57 * (1 - exp(-air * 4.2)) + 11 * sin(2.34 * air);
      x += sens * (106 * air - 11 * (1 - exp(-air * 7.7)) + 26 * vol + 6 * sin(2.57 * air));
      y -= (droite ? .963 : 1.047) * plan + (droite ? -23 : 117) * ecart;
      const u = max(0, t - la);
      const phase = tau * (2.73 * u + .22 * (1 - exp(-3.3 * u)) + .043 * sin(4.2 * u));
      const battement = lerp(cos(phase - .84 - (droite ? .31 : 0) * essor),
        .22, .64 * bell(la + .78, la + 1.19, la + 1.50));
      const amplitude = max(.32 * fremit, ouverture);
      y += 3.4 * essor * battement;
      const angle = (droite ? -.10 : .04) + .15 * pousse - .42 * essor + .17 * vol;
      c.save(); shift(x, y); c.scale(sens * taille, taille);
      const flexion = 7 * pousse + 4 * (pas.appui + .63 * encore.appui);
      if (essor < 1) {
        const pointe = -13 * essor;
        line(-5 + pointe, pointe, -10, -15 + flexion, ink, 2.4);
        line(5 + pointe, pointe, 0, -15 + flexion, ink, 2.3);
        line(-7 + pointe, pointe, -1 + pointe, pointe - 2, ink, 2.3);
        line(4 + pointe, pointe - 1, 10 + pointe, pointe + 1, ink, 2.3);
      }
      shift(0, -25 + flexion);
      c.rotate(angle + .068 * pas.hauteur + .018 * sin(2 * t + Number(droite)));
      const cycle = lerp(.8, battement, essor);
      if (amplitude > .015) {
        c.save(); shift(9, -1); aile(.87 * cycle - .24, amplitude * .73, '#395268'); c.restore();
      }
      fill('queue', night); fill('corps', night); fill('plastron', '#ffdf9b');
      c.save(); shift(18, -15);
      c.rotate(.21 * pas.hauteur + .12 * fremit - .19 * bell(6.53, 6.72, 7.17) - .17 * essor);
      fill('tete', night); fill('gorge', '#da4b2b'); oval(14, -7, 2.08, 2.16, '#ffda86'); c.restore();
      fill('dos', '#25475b'); stroke('remige', '#b8b1a0', 1.25); stroke('trait', '#7f9c9e', 1);
      if (amplitude > .015) { c.save(); shift(-3, -3); aile(cycle, amplitude, ink); c.restore(); }
      c.restore();
    }

    const approche = ramp(.2, 13.11) - .5 * ramp(13.11, 17);
    const lien = ramp(14.1, 18.94), saisit = ramp(15.12, 17.41), arceau = ramp(16.49, 18.44);
    const serre = ramp(18.36, 19.24) - .28 * bell(19.72, 20.14, 20.8) - ramp(21.18, 23.82);
    const acquiesce = bell(18.72, 19.8, 21.95), opacite = ease(saisit * 3.2);
    const coqueX = 260 - 162 * (1 - arceau) + 48 * (1 - saisit);
    const coqueY = 430 + 583 * (1 - saisit) - 38 * bell(16.3, 17.48, 18.47) + 4 * serre;
    // « Ecco » fait lever les deux mentons à tour de rôle avant que les
    // mains n'apportent le casque. Le premier élan guide aussi les yeux.
    const italien = opts.lang === 'it';
    const elan = italien ? bell(12.31, 13.44, 14.87) : 0;
    const echo = italien ? bell(12.91, 14.12, 15.21) : 0;
    function profil(i) {
      const avance = i ? ramp(3.81, 5.69) : ramp(1.1, 2.52);
      return {
        x: 296 + 20 * avance - 8 * approche + (i ? 113 : 132) * lien,
        y: 640 + 2 * sin(1.33 * t + i) + i * (6 * serre + 7 * acquiesce),
        angle: .053 * avance - .045 * ramp(12.9, 14.47) + (i ? .023 : .086) * lien +
          .031 * i * acquiesce - (i ? .036 * echo : .054 * elan)
      };
    }
    // Les deux poignets suivent la coque dans le repère du visage corail.
    // La symétrie s'applique après la rotation, comme pour le dessin du profil.
    const corail = profil(1);
    const x = 1600 - corail.x - (coqueX - 317) * cos(corail.angle) + (coqueY - 640) * sin(corail.angle);
    const y = corail.y + (coqueX - 317) * sin(corail.angle) + (coqueY - 640) * cos(corail.angle);
    function bras(x, y, proche) {
      const delta = proche ? 0 : -60, epaule = 437 + delta, coude = 843 + delta;
      const bas = 733 + (y - 430) * .6 + (proche ? 0 : -121);
      function dessus(decalage) {
        c.beginPath(); c.moveTo(epaule + decalage, 648);
        c.bezierCurveTo(epaule + 130, 687, coude - 168, bas + 20, coude, bas - 22);
        c.bezierCurveTo(coude + 95, bas - 49, x - 167, y + 125, x - 96, y + 76);
      }
      c.save(); c.globalAlpha *= opacite;
      dessus(0);
      c.lineTo(x - 65, y + 128);
      c.bezierCurveTo(x - 100, y + 170, coude + 174, bas + 87, coude, bas + 112);
      c.bezierCurveTo(coude - 180, bas + 161, epaule - 23, 861, epaule - 52, 786); c.closePath();
      c.save(); c.clip();
      const laine = c.createLinearGradient(coude, bas - 39, coude + 10, bas + 143);
      laine.addColorStop(0, proche ? '#277866' : '#155652'); laine.addColorStop(1, '#062f37');
      c.fillStyle = laine; c.fill();
      dessus(-3); c.strokeStyle = '#d9cb87e8'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#83b596d4'; c.lineWidth = 7;
      for (let j = 0; j < 4; j++) {
        const px = epaule + 82 + 42 * j, py = 677 + j * 10 + (bas - 733) * .63;
        c.beginPath(); c.moveTo(px, py);
        c.bezierCurveTo(px + 7, py + 31, px - 7, py + 72, px - 35, py + 123); c.stroke();
      }
      c.restore();
      shift(x, y); c.rotate(.032 * serre);
      c.save(); c.rotate(-.104 * serre);
      shift(0, 63); c.scale(1 - .08 * serre, 1 - .088 * serre); shift(0, -63);
      c.drawImage(proche ? images.droite : images.gauche, -125, -88, 216, 256); c.restore();
      fill('manchette', '#2e8271');
      line(-107, 72, -62, 139, or, 3.2);
      line(-121, 82, -74, 148, '#62aa94', 4);
      c.restore();
    }
    function visage(i) {
      const pose = i ? corail : profil(0);
      const phase = i ? .83 : 3.14;
      const souffle = time => .81 * sin(1.54 * time + phase + .26 * sin(time * .56)) + .19 * sin(3.08 * time + phase);
      const air = souffle(t) - souffle(3);
      c.save();
      if (i) { shift(1600, 0); c.scale(-1, 1); }
      shift(pose.x, pose.y); c.rotate(pose.angle);
      shift(-317, -640);
      c.drawImage(i ? images.corail : images.jade, 0, 90, 620, 810);
      const lever = i ? bell(15.39, 18.42, 21.9) : bell(15.25, 18.66, 23.6);
      c.save(); shift(346 + 1.3 * air, 622 - 4.9 * air - (i ? 1.92 : 2.4) * lever);
      c.rotate(.018 * air + (i ? 0 : .055 * lever)); shift(-346, -622);
      c.drawImage(i ? images.blouse : images.tricot, -120, 500, 860, 520);
      c.restore();

      let ouvert = i ? 1 - ramp(6.67, 7.5) : 1 - ramp(12.9, 13.5) + .73 * ramp(14.6, 15.6) - .73 * ramp(18.2, 19.74);
      ouvert *= 1 - (i ? bell(.5, .66, .89) : bell(3.17, 3.31, 3.5));
      const pli = (italien ? .49 + .28 * ramp(12.96, 13.48) + .31 * (i ? echo : elan)
        : .55 + .27 * ramp(12.96, 13.48)) + .14 * acquiesce;
      const haut = 393 - (i ? 36 : 31) * ouvert, bas = 393 + 10 * ouvert;
      const paume = i ? 0 : bell(14.91, 16.27, 18.13);
      const iris = 438 - 4 * paume + 6 * (i ? ramp(3.34, 4.6) : ramp(.77, 1.69));
      const centre = 382 + 2 * lien + 7 * paume - 6 * elan;
      if (ouvert > 0) {
        c.save();
        c.beginPath(); c.moveTo(383, 381);
        c.bezierCurveTo(403, haut - 2, 436, haut - 1, 468, 383);
        c.bezierCurveTo(443, bas + 2 * ouvert, 409, bas + ouvert, 383, 381);
        c.clip(); c.globalAlpha *= sat(ouvert * 4); c.fillStyle = nacre; c.fillRect(377, 345, 108, 81);
        oval(iris, centre, 14, 16, i ? '#9f533d' : '#104045');
        oval(iris + 2, centre, 9, 12, '#082836');
        oval(iris + 6, centre - 4, 3.15, 3, nacre);
        c.restore();
      }
      c.beginPath(); c.moveTo(380, 380);
      c.bezierCurveTo(407, haut + 1, 435, haut, 469, 383);
      c.bezierCurveTo(437, haut + 7, 406, haut + 7, 380, 380);
      c.fillStyle = 'rgb(' + Math.round(255 - 247 * ouvert) + ',' + Math.round(218 - 178 * ouvert) + ',' + Math.round(143 - 89 * ouvert) + ')'; c.fill();
      c.save(); shift(0, -4 * ouvert - 5 * pli - (i ? 4 : 0));
      fill(i ? 'sourcilD' : 'sourcilG', i ? '#c08b64' : '#62aa94');
      c.restore();
      if (i) {
        oval(385, 429, 4.1, 3.4, '#f7c98be0');
        oval(400, 440, 2.5, 2.8, '#f7c98bd1');
        oval(408, 429, 2.3, 1.8, '#f7c98bab');
      }
      const levre = i ? 508 : 521;
      c.beginPath(); c.moveTo(455 - 5 * pli, levre + 2 - 14 * pli);
      c.bezierCurveTo(469, levre + 3, 488, levre + 3, 506, levre - 1);
      c.bezierCurveTo(489, levre + 5, 467, levre + 10, 455 - 5 * pli, levre + 2 - 14 * pli);
      c.fillStyle = or; c.fill();
      if (i && saisit > 0) {
        shift(coqueX, coqueY); c.rotate(-.56 * (1 - arceau)); shift(-260, -430);
        c.globalAlpha *= opacite;
        c.save(); c.globalAlpha *= .18 + .19 * arceau;
        oval(258, 443 - 7 * arceau, 69, 89, '#001d29'); c.restore();
        c.drawImage(images.ecouteurs, 90, 110, 345, 690);
      }
      c.restore();
    }

    c.save();
    c.beginPath(); c.rect(0, 0, 1600, 900); c.clip();
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.drawImage(images.ciel, 0, 0, 1600, 900);
    const jour = ramp(12.94, 14.4);
    const soleil = 608 - 12 * jour, rayon = 143 + 6 * jour;
    c.drawImage(images.soleil, 800 - rayon, soleil - rayon, 2 * rayon, 2 * rayon);
    if (jour) { c.save(); c.globalAlpha *= jour * .75; oval(800, soleil, rayon, rayon, or); c.restore(); }
    for (let j = 0; j < 2; j++) {
      c.beginPath(); c.arc(800, soleil, rayon + 11 + 6 * j, 0, tau);
      c.lineWidth = 1.6 - .6 * j; c.strokeStyle = '#fff4d4eb'; c.stroke();
    }
    c.drawImage(images.rive, -20 - 10 * approche, 0, 1640, 900);
    c.save();
    const alpha = c.globalAlpha;
    c.strokeStyle = or; c.lineWidth = 1.9;
    for (let j = 0; j < reflets.length; j++) {
      const [x, y, longueur] = reflets[j];
      const xx = x + 9 * sin((t + 123) * 1.26 + j);
      c.globalAlpha = alpha * (.3 + .2 * sin((t + 123) * 1.48 + j));
      c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + longueur, y); c.stroke();
    }
    c.restore();
    c.save(); shift(805, 441); c.scale(.82, .82); shift(-800, -423);
    // La parabole est exacte, y compris à l'appui des pattes.
    c.beginPath(); c.moveTo(-50, fil(-50));
    c.quadraticCurveTo(810, 2 * fil(810) - .5 * (fil(-50) + fil(1670)), 1670, fil(1670));
    c.lineWidth = 2.8; c.strokeStyle = ink; c.stroke();
    if (t < 18) { oiseau(true); oiseau(false); }
    c.restore();

    c.save(); shift(800, 450); c.scale(1 + .101 * lien, 1 + .101 * lien); shift(-800, -450 + 20 * lien);
    if (saisit > 0) bras(x - 155 + 65 * arceau, y - 9 - 13 * (1 - arceau), false);
    visage(0); visage(1);
    if (saisit > 0) bras(x + 19 - 7 * serre, y + 16 + 7 * serre, true);
    c.restore();
    const cadre = .26 * approche + 1.16 * lien, brise = sin((t + 123) * .74);
    c.save(); shift(800, 450); c.scale(1 + .12 * cadre, 1 + .12 * cadre); shift(-800, -450);
    c.drawImage(images.rideau, -10, -10, 1620, 920); c.restore();
    c.save(); shift(800, 905); c.rotate(.009 * brise); c.scale(1 + .11 * cadre, 1 + .08 * cadre);
    shift(-800, -905); c.drawImage(images.jardin, -20, 405, 1640, 520); c.restore();
    c.save(); shift(800, 450); c.scale(1 + .22 * cadre, 1 + .22 * cadre); shift(-800, -445 - brise * 3);
    c.drawImage(images.avant, -10, -10, 1620, 940); c.restore();
    rideauFinal(c, seconds, images.broderie);
    c.restore();
  }
  window.Vivant.oiseaux = {load, draw, pans, rideauFinal};
  window.Vivant.oiseaux.release = () => {
    for (const n of Object.keys(images)) delete images[n];
    ready = null;
  };
})();
