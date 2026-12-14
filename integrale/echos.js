// Les traductions suivent les repères de la voix en cours. Leur sélecteur
// agit sur le texte seul et reste accessible pendant une lecture en musique.
window.EchosLivre = function(actualiser){
  'use strict';
  const $=s=>document.querySelector(s);
  const bouton=$('#traduire'),menu=$('#choix-traduction'),racine=$('#langues-texte');
  const zone=$('#echos'),titre=$('#titre-traduction'),reduit=matchMedia('(prefers-reduced-motion: reduce)');
  const textes={
    fr:{titre:'Traductions',sans:'Sans traduction',en:'Anglais',it:'Italien',duo:'Les deux langues',
        aide:'Le bouton Traductions, près du bouton Agrandir, affiche une ou deux traductions au fil des vers. La voix reste la même.'},
    en:{titre:'Translations',sans:'No translation',fr:'French',it:'Italian',duo:'Both languages',
        aide:'Choose Translations next to Enlarge to read one or two translations as the poem unfolds. The voice stays the same.'},
    it:{titre:'Traduzioni',sans:'Nessuna traduzione',fr:'Francese',en:'Inglese',duo:'Entrambe le lingue',
        aide:'Con Traduzioni, accanto a Ingrandisci, puoi leggere una o due traduzioni verso per verso. La voce resta la stessa.'}
  };
  let source,strophe,grand,choix='sans',lignes=[];
  const autres=()=>['fr','en','it'].filter(k=>k!==source);
  function fermer(focus=false){
    if(menu.hidden)return;
    menu.hidden=true;
    bouton.setAttribute('aria-expanded','false');
    if(focus)bouton.focus({preventScroll:true})
  }
  function ouvrir(){
    menu.classList.toggle('bas',bouton.getBoundingClientRect().top<240);
    menu.hidden=false;
    bouton.setAttribute('aria-expanded','true');
    menu.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  function options(){
    const mots=textes[source];
    titre.textContent=mots.titre;
    menu.replaceChildren(titre);
    for(const cle of ['sans',...autres(),'duo']){
      const b=document.createElement('button');
      b.type='button';b.dataset.traduction=cle;b.textContent=mots[cle];
      b.onclick=()=>{
        fermer(true);
        if(cle===choix)return;
        choix=cle;composer();actualiser()
      };
      menu.append(b)
    }
  }
  function composer(){
    const mots=textes[source],actif=choix!=='sans';
    const langues=actif?(choix==='duo'?autres():[choix]):[];
    bouton.title=mots.titre+' · '+mots[choix];
    bouton.setAttribute('aria-label',bouton.title);
    menu.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.traduction===choix));
    document.body.dataset.traductions=langues.length;
    zone.hidden=!actif;
    zone.replaceChildren();
    (grand?$('#sous-scene'):$('.feuillet')).append(zone);
    lignes=langues.map(lang=>{
      const bloc=document.createElement('div'),code=document.createElement('span');
      const traduction=document.createElement('span');
      bloc.className='echo';bloc.lang=lang;
      code.className='indicatif';code.textContent=lang.toUpperCase();code.setAttribute('aria-hidden','true');
      traduction.className='traduction';
      bloc.append(code,traduction);
      // Réserver la place du vers le plus haut de cette strophe. Le poème
      // ne se décale pas lorsque la traduction passe d'une ligne à deux.
      for(const vers of new Set(ECHOS[source][strophe].map(v=>v[lang]))){
        const mesure=document.createElement('span');
        mesure.className='mesure';mesure.dataset.vers=vers;
        mesure.setAttribute('aria-hidden','true');bloc.append(mesure)
      }
      zone.append(bloc);
      return {lang,traduction}
    });
    zone.classList.remove('lisible')
  }
  function disposer(lang,page,agrandi){
    if(source===lang&&strophe===page&&grand===agrandi)return;
    if(source!==lang){
      fermer();
      // Si la traduction devient la voix, échanger les deux langues.
      if(choix===lang)choix=source;
      source=lang;options()
    }
    if(grand!==agrandi)fermer();
    strophe=page;grand=agrandi;composer()
  }
  function montrer(indice){
    if(!lignes.length)return;
    const vers=ECHOS[source][strophe][indice];
    zone.classList.toggle('lisible',!!vers);
    if(!vers)return;
    for(const {lang,traduction} of lignes){
      if(traduction.textContent===vers[lang])continue;
      traduction.textContent=vers[lang];
      if(!reduit.matches)traduction.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'})
    }
  }
  bouton.onclick=()=>menu.hidden?ouvrir():fermer(true);
  document.addEventListener('pointerdown',e=>{if(!racine.contains(e.target))fermer()});
  document.addEventListener('focusin',e=>{if(!racine.contains(e.target))fermer()});
  racine.addEventListener('keydown',e=>{
    if(menu.hidden)return;
    const liste=[...menu.querySelectorAll('button')],i=liste.indexOf(e.target);
    const suivant=(i+1)%liste.length,precedent=(i+liste.length-1)%liste.length;
    const index={ArrowDown:suivant,ArrowRight:suivant,ArrowUp:precedent,ArrowLeft:precedent,Home:0,End:liste.length-1}[e.key];
    if(e.key==='Escape')fermer(true);
    else if(index!==undefined)liste[index].focus();
    else return;
    e.preventDefault();e.stopPropagation()
  });
  return {disposer,montrer,get actif(){return choix!=='sans'},get aide(){return textes[source].aide}}
};
