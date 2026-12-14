/* Projection à la demande. La fermeture libère le lecteur et les pistes locales. */
window.ProjeterFilm = function(film,lang,modal,content){
  'use strict';
  const device=location.protocol==='file:';
  const labels = {fr:'Français', en:'English', it:'Italiano'};
  const words = {
    fr:{
      missing:'Le film est séparé du livre. Ouvre le fichier MP4 de To Read Just One pour le regarder ici.',
      choose:'Choisir le film sur cet appareil', failed:'La vidéo ne peut pas être lue ici.',
      external:'Ouvrir sur '
    },
    en:{
      missing:'The film is stored separately. Open the To Read Just One MP4 file to watch it here.',
      choose:'Choose the film on this device', failed:'The video cannot be played here.',
      external:'Open on '
    },
    it:{
      missing:'Il film è separato dal libro. Apri il file MP4 di To Read Just One per guardarlo qui.',
      choose:'Scegli il film su questo dispositivo', failed:'Il video non può essere riprodotto qui.',
      external:'Apri su '
    }
  };
  const text=words[lang];
  const header=modal.querySelector('header');
  const objectURLs=[];
  let player=null,external=null;
  function urlOf(blob){
    const address=URL.createObjectURL(blob);
    objectURLs.push(address);
    return address
  }
  function release(){
    if(player instanceof HTMLVideoElement){
      player.onerror=null;
      player.pause();
      player.replaceChildren();
      player.removeAttribute('src');
      player.load()
    }
    player?.remove();
    player=null;
    for(const u of objectURLs)URL.revokeObjectURL(u);
    objectURLs.length=0;
    external?.remove();
    external=null;
    modal.classList.remove('projection')
  }
  function error(){
    release();
    const errorBox=document.createElement('div');
    errorBox.className='film-erreur';
    const p=document.createElement('p');p.setAttribute('role','status');
    p.textContent=device?text.missing:text.failed;
    errorBox.append(p);
    if(device){
      const input=document.createElement('input');
      input.type='file';input.accept='video/mp4,.mp4';input.hidden=true;
      const button=document.createElement('button');
      button.className='film-choisir';button.textContent=text.choose;
      button.onclick=()=>input.click();
      input.onchange=()=>{
        const selected=input.files[0];
        if(selected&&modal.open&&content.contains(input))play({mp4:urlOf(selected)})
      };
      errorBox.append(input,button)
    }
    content.replaceChildren(errorBox);
    (errorBox.querySelector('button')||modal.querySelector('#fermer')).focus({preventScroll:true})
  }
  function play(src){
    modal.classList.add('projection');
    if(src.embed){
      const frame=document.createElement('iframe');
      frame.title='To Read Just One';
      frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';
      frame.allowFullscreen=true;
      frame.referrerPolicy='strict-origin-when-cross-origin';
      frame.src=src.embed;
      external=document.createElement('a');
      external.textContent=text.external+src.name+' ↗';
      external.href=src.page;external.target='_blank';external.rel='noopener noreferrer';
      header.querySelector('#fermer').before(external);
      player=frame;
      content.replaceChildren(frame);
      frame.focus({preventScroll:true});
      return
    }
    const video=document.createElement('video');
    player=video;
    video.controls=true;video.playsInline=true;
    video.setAttribute('aria-label','To Read Just One');
    video.tabIndex=0;
    video.onerror=()=>{if(video===player)error()};
    // Les pistes de la V4.2 ne répètent pas le texte déjà présent dans le film.
    for(const [k,cues] of Object.entries(window.TRADUCTIONS)){
      const track=document.createElement('track');
      track.kind='subtitles';track.srclang=k;track.label=labels[k];
      track.default=k===lang;
      track.src=urlOf(new Blob([cues],{type:'text/vtt'}));
      video.append(track)
    }
    // Le navigateur peut réappliquer ses préférences au chargement du MP4.
    // Choisir la langue à l'ouverture seulement, puis laisser la main au public.
    function selectLanguage(){
      if(player!==video)return;
      for(const track of video.textTracks){
        track.mode=track.language===lang?'showing':'disabled'
      }
    }
    video.addEventListener('loadedmetadata',selectLanguage,{once:true});
    video.addEventListener('playing',selectLanguage,{once:true});
    video.src=src.mp4;
    content.replaceChildren(video);
    video.focus({preventScroll:true});
    video.play().catch(e=>{
      if(player===video&&e.name!=='AbortError'&&e.name!=='NotAllowedError')error()
    })
  }
  play(film);
  return release
};
