/* To Read Just One. Le livre n'ouvre ni média ni lecteur tiers avant la demande. */
window.Cinema = (() => {
  'use strict';
  const local = '../To Read Just One/V4.2/To Read Just One - V4.2 - 1080p.mp4';
  const configured = document.querySelector('meta[name="film-url"]').content.trim();
  const device = location.protocol === 'file:';
  const words = {
    fr:{line:'Un poème. Trois langues. Trois façons d’attendre.',play:'Voir le film intégral',
        youtube:'Voir sur YouTube',local:'Lire le MP4 local',
        waiting:'Chargement…',retry:'Le lecteur n’a pas pu se charger. Réessaie dans un instant.'},
    en:{line:'One poem. Three languages. Three ways of waiting.',play:'Watch the full film',
        youtube:'Watch on YouTube',local:'Play the local MP4',
        waiting:'Loading…',retry:'The player could not load. Try again in a moment.'},
    it:{line:'Una poesia. Tre lingue. Tre modi di aspettare.',play:'Guarda il film integrale',
        youtube:'Guarda su YouTube',local:'Riproduci il file MP4 locale',
        waiting:'Caricamento…',retry:'Impossibile caricare il lettore. Riprova tra poco.'}
  };
  // L'adresse publique peut être un lien de partage, une intégration ou un MP4.
  function source(value){
    if(!value)return null;
    let url;
    try{url=new URL(value,document.baseURI)}catch{return null}
    if(!['https:','http:'].includes(url.protocol)&&!(device&&url.protocol==='file:'))return null;
    const host=url.hostname.replace(/^(www|m)\./,'');
    const parts=url.pathname.split('/').filter(Boolean);
    if(['youtube.com','youtu.be','youtube-nocookie.com'].includes(host)){
      const id=host==='youtu.be'?parts[0]:parts[0]==='watch'?url.searchParams.get('v'):
        ['embed','shorts','live'].includes(parts[0])?parts[1]:null;
      if(!id||!/^[A-Za-z0-9_-]{11}$/.test(id))return null;
      return {name:'YouTube',page:'https://www.youtube.com/watch?v='+id,
              embed:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1'};
    }
    if(host==='vimeo.com'||host==='player.vimeo.com'){
      const [id,token]=parts[0]==='video'?parts.slice(1):parts;
      const hash=url.searchParams.get('h')||token||'';
      if(!id||!/^\d+$/.test(id)||!/^[A-Za-z0-9]*$/.test(hash))return null;
      return {name:'Vimeo',page:'https://vimeo.com/'+id+(hash?'/'+hash:''),
              embed:'https://player.vimeo.com/video/'+id+'?'+(hash?'h='+hash+'&':'')+'autoplay=1&dnt=1'};
    }
    if(/\.mp4$/i.test(url.pathname))return {mp4:url.href};
    return null
  }
  const publicFilm=source(configured);
  // Depuis le disque, ouvrir YouTube par un lien direct et garder le lecteur
  // du livre disponible pour le MP4 hors connexion.
  const direct=device&&publicFilm?.name==='YouTube';
  const film=direct?{mp4:local}:publicFilm||((device||!window.EMBEDDED)?{mp4:local}:null);

  // Des scripts classiques fonctionnent aussi depuis le disque et dans
  // l’édition autonome, où ressource() fournit une URL de données.
  const pending=new Map();
  function load(path,key){
    if(window[key])return Promise.resolve();
    if(!pending.has(path)){
      const task=new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src=window.ressource(path);
        script.onload=script.onerror=()=>{
          script.remove();
          if(window[key])resolve();
          else reject(new Error(path))
        };
        document.head.append(script)
      });
      pending.set(path,task.finally(()=>pending.delete(path)))
    }
    return pending.get(path)
  }
  function prepare(){
    const player=load('integrale/projection.js','ProjeterFilm');
    // Les plateformes externes gèrent leurs propres traductions.
    return film.mp4?Promise.all([player,load('integrale/traductions.js','TRADUCTIONS')]):player
  }
  let stop=null;
  function close(){
    stop?.();
    stop=null
  }
  function open(lang,modal,content){
    close();
    if(!film)return;
    const text=words[lang];
    content.innerHTML='<div class="affiche-film">'+
      '<img alt="" class="paysage-film">'+
      '<div class="invitation-film"><div class="titre-film" lang="en" aria-hidden="true">To Read <i>Just One</i></div>'+
      '<p class="phrase-film"></p><button id="lancer-film">'+
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 4Q6 2.5 7.5 3.4L21 12 7.5 20.6Q6 21.5 6 20Z"/></svg>'+
      '<span></span><time datetime="PT16M45S"></time></button></div></div>';
    content.querySelector('img').src=window.ressource('assets/p126.webp');
    content.querySelector('.phrase-film').textContent=text.line;
    const watch=content.querySelector('#lancer-film');
    watch.querySelector('span').textContent=text.play;
    watch.querySelector('time').textContent='16 min 45 s';
    if(direct){
      const link=document.createElement('a');
      link.href=publicFilm.page;
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.append(...watch.childNodes);
      link.querySelector('span').textContent=text.youtube+' ↗';
      watch.id='film-local';
      link.id='lancer-film';
      watch.before(link);
      const label=document.createElement('span');
      label.textContent=text.local;
      watch.append(label)
    }

    let release;
    const cancel=()=>{watch.onclick=null;release?.()};
    stop=cancel;
    // La préparation commence avec l’affiche. Le clic peut ainsi lancer
    // la lecture immédiatement, y compris sur les navigateurs mobiles.
    prepare().catch(()=>{}); // Un clic réessaiera le chargement si nécessaire.
    watch.onclick=async()=>{
      if(watch.disabled)return;
      watch.disabled=true;
      try{
        if(!window.ProjeterFilm||(film.mp4&&!window.TRADUCTIONS)){
          watch.querySelector('span').textContent=text.waiting;
          await prepare()
        }
        if(stop!==cancel||!modal.open||!content.contains(watch))return;
        release=window.ProjeterFilm(film,lang,modal,content)
      }catch(error){
        if(stop!==cancel||!modal.open)return;
        console.error(error);
        const message=content.querySelector('.phrase-film');
        message.setAttribute('role','status');
        message.textContent=text.retry;
        watch.querySelector('span').textContent=text.play;
        watch.disabled=false;
        watch.focus({preventScroll:true})
      }
    }
  }
  return {available:!!film,open,close}
})();
