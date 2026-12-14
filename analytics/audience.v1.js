/* Onchainfinity audience contract v1. No advertising or cross-domain identification. */
(() => {
  'use strict';
  if (window.OnchainfinityAnalytics) return;
  const script = document.currentScript;
  const project = script?.dataset.project || 'portfolio';
  const mode = script?.dataset.mode === 'opt-out' ? 'opt-out' : 'opt-in';
  const ID = 'G-HZQX3ZENYJ';
  const preferenceKey = 'ocf-audience-v1';
  const internalKey = 'ocf-audience-internal-v1';
  // Adaptation locale du module 1.0.1 pour l'édition web de Dimanche.
  const edition = 'dimanche-pour-cordes-et-deux-visages';
  const projects = ['portfolio', '1984', 'robolution', 'afterimage', 'prompt-chat', edition];
  const works = [...projects, 'prompt-baudelaire', 'dimanche'];
  const languages = ['en', 'fr', 'de', 'it', 'pt', 'es', 'zh', 'ja', 'ko'];
  const events = ['project_open', 'outbound_click', 'share', 'share_intent', 'media_start', 'media_progress', 'media_complete', 'book_open', 'book_progress'];
  const targets = ['1984', 'robolution', 'afterimage', 'prompt-chat', 'amazon', 'youtube', 'bandcamp', 'spotify', 'apple-music', 'landr', 'arweave', 'copy', 'native', 'facebook', 'whatsapp', 'linkedin', 'x'];
  const normalizeWork = value => value === 'nineteen-eighty-four' ? '1984' : value;
  targets.push('portfolio');
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* The choice also applies in memory. */ } }
  };
  let choice = storage.get(preferenceKey);
  let internal = storage.get(internalKey) === '1';
  const browserRefusal = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const pendingRedirect = project === 'portfolio' && languages.includes(new URLSearchParams(location.search).get('lang'));
  const validPath = project === 'portfolio' ? /^\/(?:(?:en|fr|de|it|pt|es|zh|ja|ko)\/)?(?:about\/)?(?:index\.html)?$/.test(location.pathname) : project === 'prompt-chat' || location.pathname.startsWith(`/${project}/`);
  const route = project !== edition || [`/${edition}/`, `/${edition}/index.html`].includes(location.pathname);
  const production = route && location.protocol === 'https:' && (
    location.hostname === 'onchainfinity.art' && project !== 'prompt-chat' && projects.includes(project) ||
    location.hostname === 'galeriedebabel.art' && project === 'prompt-chat'
  ) && validPath && !pendingRedirect;
  // A second tag would bypass the preference and can double-count page views.
  const conflictingTag = !!document.querySelector('script[src*="googletagmanager.com/gtm.js"], script[src*="googletagmanager.com/gtag/js"]');
  let initialized = false;
  let lastPage = '';
  let privacyRevision = 0;
  let privacyRoot;
  const books = new Map();
  const media = new WeakMap();
  const language = () => languages.includes(document.documentElement.lang.split('-')[0]) ? document.documentElement.lang.split('-')[0] : 'en';
  const allowed = () => !internal && !browserRefusal() && choice !== 'denied' && (choice === 'granted' || mode === 'opt-out');
  const canSend = () => production && !conflictingTag && !!privacyRoot?.querySelector('details') && !!window.OnchainfinityAudienceCopy?.[language()] && allowed();
  function command() { (window.ocfDataLayer ||= []).push(arguments); }
  const adConsent = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };

  function pageContext() {
    const lang = language();
    const about = project === 'portfolio' && /\/about\/(?:index\.html)?$/.test(location.pathname);
    const path = project === 'portfolio' ? `/${lang === 'en' ? '' : `${lang}/`}${about ? 'about/' : ''}` : project === 'prompt-chat' ? '/' : `/${project}/`;
    return {
      site_project: project, content_group: project, site_language: lang,
      page_location: `https://${location.hostname}${path}`,
      page_title: `Onchainfinity | ${project} | ${about ? 'about' : 'home'} | ${lang}`
    };
  }
  function referrer() {
    try { const url = new URL(document.referrer); return /^https?:$/.test(url.protocol) ? `${url.origin}/` : ''; } catch { return ''; }
  }
  function campaign() {
    const params = new URLSearchParams(location.search);
    const result = {};
    for (const [key, accepted] of [
      ['source', ['facebook', 'instagram', 'youtube', 'bandcamp', 'linkedin', 'x', 'newsletter', 'onchainfinity']],
      ['medium', ['social', 'email', 'referral']],
      ['name', [...works, 'release', 'album-launch']]
    ]) {
      const value = params.get(`utm_${key === 'name' ? 'campaign' : key}`);
      if (accepted.includes(value)) result[`campaign_${key}`] = value;
    }
    return result;
  }
  function initialize() {
    if (initialized || !canSend()) return;
    initialized = true;
    window[`ga-disable-${ID}`] = false;
    command('consent', 'default', { ...adConsent, analytics_storage: 'granted' });
    command('set', 'ads_data_redaction', true);
    command('set', 'url_passthrough', false);
    const settings = {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_prefix: 'ocf', cookie_domain: location.hostname, cookie_expires: 2592000,
      cookie_update: false, cookie_flags: 'SameSite=Lax;Secure',
      linker: { domains: [], accept_incoming: false, decorate_forms: false },
      page_referrer: referrer(), ...pageContext(), ...campaign()
    };
    // Unified Google tags may initialize before config; establish privacy defaults globally first.
    command('set', settings);
    command('js', new Date());
    command('config', ID, settings);
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${ID}&l=ocfDataLayer`;
    tag.referrerPolicy = 'no-referrer';
    document.head.append(tag);
  }
  function pageView() {
    renderPrivacy();
    if (!canSend()) return false;
    initialize();
    const context = pageContext();
    const key = `${context.page_location}|${context.site_language}`;
    if (key === lastPage) return false;
    lastPage = key;
    command('set', context);
    command('event', 'page_view', { ...context, send_to: ID });
    return true;
  }
  function track(name, input = {}) {
    if (!canSend() || !events.includes(name)) return false;
    initialize();
    const parameters = { ...pageContext(), send_to: ID };
    const work = normalizeWork(input.work_id);
    if (works.includes(work)) parameters.work_id = work;
    if (targets.includes(input.interaction_target)) parameters.interaction_target = input.interaction_target;
    if (typeof input.media_id === 'string' && /^[a-z0-9-]{1,80}$/.test(input.media_id)) parameters.media_id = input.media_id;
    if (['excerpt', 'track', 'video'].includes(input.media_kind)) parameters.media_kind = input.media_kind;
    if ([25, 50, 75, 100].includes(input.progress_percent)) parameters.progress_percent = String(input.progress_percent);
    command('event', name, parameters);
    return true;
  }
  function eraseCookies() {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!/^ocf_ga(?:_|$)/.test(name)) continue;
      for (const domain of ['', `; Domain=${location.hostname}`, `; Domain=.${location.hostname}`]) {
        document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure${domain}`;
      }
    }
  }
  function applyChoice() {
    const enabled = allowed();
    window[`ga-disable-${ID}`] = !enabled;
    if (!enabled) {
      privacyRevision += 1;
      if (production) {
        try { eraseCookies(); } catch { /* Les cookies peuvent être bloqués. */ }
      }
      books.forEach(book => { clearTimeout(book.timer); book.pages.clear(); book.sent.clear(); });
      if (initialized) command('consent', 'update', { ...adConsent, analytics_storage: 'denied' });
    } else if (initialized) {
      command('consent', 'update', { ...adConsent, analytics_storage: 'granted' });
    }
    renderPrivacy();
    if (enabled) pageView();
    window.dispatchEvent(new Event('ocf-audience-change'));
  }
  function setEnabled(enabled) {
    choice = enabled ? 'granted' : 'denied';
    storage.set(preferenceKey, choice);
    applyChoice();
  }
  function setInternal(enabled) {
    internal = !!enabled;
    storage.set(internalKey, internal ? '1' : '0');
    applyChoice();
  }
  function element(tag, text, parent) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (parent) parent.append(node);
    return node;
  }
  function renderPrivacy() {
    privacyRoot ||= document.querySelector('[data-analytics-notice]');
    const copy = window.OnchainfinityAudienceCopy?.[language()];
    if (!privacyRoot || !copy) return;
    let details = privacyRoot.querySelector('details');
    if (!details) {
      details = element('details', '', privacyRoot);
      element('summary', '', details).dataset.audienceText = 'title';
      element('p', '', details).dataset.audienceText = 'description';
      element('p', '', details).dataset.audienceText = 'scope';
      const label = element('label', '', details);
      const toggle = element('input', '', label);
      toggle.type = 'checkbox';
      toggle.addEventListener('change', () => setEnabled(toggle.checked));
      element('span', '', label).dataset.audienceText = 'toggle';
      const status = element('p', '', details);
      status.dataset.audienceStatus = '';
      status.setAttribute('role', 'status');
      const link = element('a', '', details);
      link.href = 'https://policies.google.com/privacy';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.dataset.audienceText = 'google';
    }
    details.querySelectorAll('[data-audience-text]').forEach(node => { node.textContent = copy[node.dataset.audienceText]; });
    const toggle = details.querySelector('input');
    toggle.checked = canSend();
    toggle.disabled = browserRefusal() || internal || !production || conflictingTag;
    details.querySelector('[data-audience-status]').textContent = browserRefusal() ? copy.browser : internal ? copy.internal : !production || conflictingTag ? copy.preview : allowed() ? copy.on : copy.off;
  }
  function attachMedia(player) {
    if (media.has(player)) return media.get(player);
    let metadata;
    let started = false;
    let complete = false;
    let previous;
    let ranges = [];
    let sent = new Set();
    let revision = privacyRevision;
    function reset() { started = false; complete = false; previous = null; ranges = []; sent = new Set(); }
    function syncPrivacy() {
      if (revision !== privacyRevision || !canSend()) reset();
      revision = privacyRevision;
    }
    function sample() {
      syncPrivacy();
      const now = performance.now();
      const time = player.currentTime;
      if (!canSend() || !started || player.muted || player.volume === 0 || player.seeking || !Number.isFinite(player.duration) || player.duration <= 0) { previous = null; return; }
      if (previous) {
        const delta = time - previous.time;
        // Reject seeks and stalled intervals; only merge continuous, actually played ranges.
        if (delta > 0 && delta <= (now - previous.now) / 1000 * (player.playbackRate || 1) + 0.5) {
          ranges.push([previous.time, Math.min(time, player.duration)]);
          ranges.sort((a, b) => a[0] - b[0]);
          ranges = ranges.reduce((merged, range) => {
            const last = merged.at(-1);
            if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
            else merged.push(range);
            return merged;
          }, []);
          const percent = ranges.reduce((total, range) => total + range[1] - range[0], 0) / player.duration * 100;
          for (const threshold of [25, 50, 75]) {
            if (percent >= threshold && !sent.has(threshold) && track('media_progress', { ...metadata, progress_percent: threshold })) sent.add(threshold);
          }
        }
      }
      const coverage = ranges.reduce((total, range) => total + range[1] - range[0], 0) / player.duration;
      if (player.ended && coverage >= 0.95 && !complete) {
        complete = track('media_complete', { ...metadata, progress_percent: 100 });
      }
      previous = { time, now };
    }
    player.addEventListener('playing', () => {
      syncPrivacy();
      if (!metadata || player.muted || player.volume === 0 || !canSend()) return;
      if (complete && player.currentTime < 1) reset();
      if (!started) started = track('media_start', metadata);
      previous = { time: player.currentTime, now: performance.now() };
    });
    player.addEventListener('timeupdate', sample);
    player.addEventListener('ended', sample);
    player.addEventListener('pause', () => { sample(); previous = null; });
    player.addEventListener('seeking', () => { previous = null; });
    player.addEventListener('seeked', () => { previous = null; });
    player.addEventListener('volumechange', () => { previous = null; });
    player.addEventListener('emptied', reset);
    const controller = { arm(input) {
      if (metadata?.media_id !== input.media_id || metadata?.work_id !== input.work_id) reset();
      metadata = { work_id: input.work_id, media_id: input.media_id, media_kind: input.media_kind };
    } };
    media.set(player, controller);
    return controller;
  }
  function bookPages(workId, total, pages, isVisible = () => true) {
    workId = normalizeWork(workId);
    if (!works.includes(workId) || !Number.isInteger(total) || total < 1) return;
    const key = workId + '/' + language();
    let book = books.get(key);
    if (!book) { book = { pages: new Set(), sent: new Set(), timer: null }; books.set(key, book); }
    clearTimeout(book.timer);
    if (!canSend() || !pages.length) return;
    book.timer = setTimeout(() => {
      if (!canSend() || document.hidden || key !== workId + '/' + language() || !isVisible()) return;
      pages.filter(page => Number.isInteger(page) && page > 0 && page <= total).forEach(page => book.pages.add(page));
      const percent = book.pages.size / total * 100;
      for (const threshold of [25, 50, 75, 100]) {
        if (percent >= threshold && !book.sent.has(threshold) && track('book_progress', { work_id: workId, progress_percent: threshold })) book.sent.add(threshold);
      }
    }, 2000);
  }
  function outbound(url) {
    try {
      const parsed = new URL(url, location.href);
      if (parsed.protocol !== 'https:') return;
      if (parsed.hostname === 'onchainfinity.art') {
        if (project === edition && parsed.pathname === '/') return { event: 'project_open', target: 'portfolio' };
        const target = parsed.pathname.split('/')[1];
        if (['1984', 'robolution', 'afterimage'].includes(target)) return { event: 'project_open', target };
      }
      if (parsed.hostname === 'galeriedebabel.art') return { event: 'project_open', target: 'prompt-chat' };
      const host = parsed.hostname;
      for (const [domain, target] of [['amazon.fr', 'amazon'], ['youtube.com', 'youtube'], ['youtu.be', 'youtube'], ['bandcamp.com', 'bandcamp'], ['spotify.com', 'spotify'], ['music.apple.com', 'apple-music'], ['release.landr.com', 'landr'], ['arweave.net', 'arweave']]) {
        if (host === domain || host.endsWith(`.${domain}`)) return { event: 'outbound_click', target };
      }
    } catch { /* Do not send unknown URLs or link text. */ }
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.closest('[data-analytics-notice]') || link.hasAttribute('data-share-network')) return;
    const destination = outbound(link.href);
    if (!destination) return;
    const work = project === edition ? 'dimanche' : destination.event === 'project_open' ? destination.target : link.dataset.workId || link.closest('[data-work-id]')?.dataset.workId || project;
    track(destination.event, { work_id: work, interaction_target: destination.target });
  });
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey) { choice = event.newValue; applyChoice(); }
    if (event.key === internalKey) { internal = event.newValue === '1'; applyChoice(); }
  });
  window.addEventListener('pageshow', event => { if (event.persisted) { choice = storage.get(preferenceKey); internal = storage.get(internalKey) === '1'; applyChoice(); } });
  window.OnchainfinityAnalytics = Object.freeze({
    version: '1.0.1-dimanche.1', track, pageView, attachMedia, bookPages, setEnabled, setInternal,
    status: () => ({ project, mode, enabled: canSend(), initialized, internal, browserRefusal: browserRefusal(), conflictingTag, production })
  });
  new MutationObserver(pageView).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  pageView();
})();
