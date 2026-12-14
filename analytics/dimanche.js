/* Mesure facultative du livre. Le lecteur reste indépendant de ce script. */
(() => {
  'use strict';
  const audience = window.OnchainfinityAnalytics;
  const notice = document.querySelector('[data-analytics-notice]');
  if (!audience || !notice?.querySelector('details')) return;

  const work = 'dimanche';
  const player = document.getElementById('prise');
  const modal = document.getElementById('modal');
  const poem = document.getElementById('silence');
  const paper = poem.querySelector('.papier-lecture');
  const verses = document.getElementById('strophes');

  // Une seule prise locale, sans lecture automatique. Les bulles, la
  // consultation de l'affiche et l'iframe YouTube ne sont pas des écoutes.
  const media = audience.attachMedia(player);
  function arm() {
    const lang = document.documentElement.lang;
    if (!['fr', 'en', 'it'].includes(lang)) return;
    media.arm({ work_id: work, media_kind: 'track', media_id: work + '-' + lang });
  }
  player.addEventListener('play', arm);

  // Seule l'ouverture du texte continu compte comme ouverture du poème.
  // Un nouveau tableau animé ne crée pas une nouvelle visite.
  let opened = false, observer;
  function update() {
    const reading = !poem.hidden;
    const parent = reading ? paper : modal;
    if (notice.parentElement !== parent) parent.append(notice);
    observer?.disconnect();
    observer = null;
    audience.bookPages(work, 18, []);
    if (!reading || !audience.status().enabled) {
      opened = false;
      return;
    }
    if (document.hidden || verses.children.length !== 18) return;
    if (!opened) opened = audience.track('book_open', { work_id: work });
    if (!window.IntersectionObserver) return;
    const visible = new Set();
    // Deux secondes au moins avec la moitié de la strophe visible.
    // Le titre fixe ne doit pas être compté dans la surface lisible.
    const top = Math.ceil(poem.querySelector('.barre-lecture').getBoundingClientRect().height);
    const current = new IntersectionObserver(entries => {
      if (current !== observer) return;
      for (const entry of entries) {
        const number = Number(entry.target.dataset.strophe);
        if (entry.isIntersecting && entry.intersectionRatio >= .5) visible.add(number);
        else visible.delete(number);
      }
      audience.bookPages(work, 18, [...visible], () =>
        current === observer && !poem.hidden && !document.hidden);
    }, {root: poem, rootMargin: '-' + top + 'px 0px 0px', threshold: .5});
    observer = current;
    for (const p of verses.children) observer.observe(p);
  }
  const changes = new MutationObserver(update);
  changes.observe(poem, {attributes:true, attributeFilter:['hidden']});
  changes.observe(verses, {childList:true});
  window.addEventListener('ocf-audience-change', update);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('resize', () => { if (observer) update(); });
  update();
})();
