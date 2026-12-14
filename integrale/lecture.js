// La lecture silencieuse réutilise les vers du livre, sans horloge musicale.
window.LectureSeule = (() => {
  'use strict';
  const feuille=document.querySelector('#silence');
  const titre=feuille.querySelector('#titre-poeme'),poeme=feuille.querySelector('#strophes');
  const retour=feuille.querySelector('#retour-livre'),impression=feuille.querySelector('#imprimer-poeme');
  const langues=feuille.querySelector('#langues-poeme');
  const entree=document.querySelector('#poeme-seul');
  const mots={
    fr:['Dimanche','pour cordes et deux visages','Le poème','Le poème seul','Retour au livre','Langue du poème','Imprimer le poème'],
    en:['Sunday','for Strings and Two Faces','The poem','The poem alone','Back to the book','Poem language','Print the poem'],
    it:['Domenica','per archi e due volti','La poesia','Solo la poesia','Torna al libro','Lingua della poesia','Stampa la poesia']
  };
  function nommer(element,texte){
    element.title=texte;
    element.setAttribute('aria-label',texte)
  }
  function lien(lang){
    entree.href='#poeme-'+lang;
    entree.querySelector('span').textContent=mots[lang][2];
    nommer(entree,mots[lang][3])
  }
  function afficher(lang,premiere){
    const lib=mots[lang];
    // Conserver à l'écran la même strophe si le lecteur compare les langues.
    const ligne=langues.getBoundingClientRect().bottom+30;
    const ancre=premiere?null:[...poeme.children].find(p=>p.getBoundingClientRect().bottom>=ligne);
    const haut=ancre?.getBoundingClientRect().top;
    document.documentElement.lang=lang;
    document.title=lib[0]+' · To Read Just One · Onchainfinity';
    titre.textContent=lib[0];
    feuille.querySelector('#sous-titre-poeme').textContent=lib[1];
    retour.querySelector('span').textContent=lib[4];
    langues.setAttribute('aria-label',lib[5]);
    nommer(impression,lib[6]);
    for(const a of langues.children){
      if(a.lang===lang)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current')
    }
    const strophes=POEMES[lang].map(({text},i)=>{
      const p=document.createElement('p');
      p.dataset.strophe=i+1;
      text.split('\n').forEach((vers,j)=>{
        if(j)p.append('\n');
        const ligne=document.createElement('span');
        // Garder la ponctuation française avec son mot, sans changer les
        // espaces du texte que le lecteur peut sélectionner et copier.
        const groupes=vers.split(/(« \S+|\S+ [»?!])/u);
        groupes.forEach((g,n)=>{
          if(n%2===0)ligne.append(g);
          else{
            const bloc=document.createElement('span');
            bloc.textContent=g;
            ligne.append(bloc)
          }
        });
        p.append(ligne)
      });
      return p
    });
    poeme.replaceChildren(...strophes);
    if(premiere){
      feuille.scrollTop=0;
      titre.focus({preventScroll:true})
    }else if(ancre&&feuille.scrollTop>0){
      const cible=strophes[Number(ancre.dataset.strophe)-1];
      feuille.scrollTop+=cible.getBoundingClientRect().top-haut
    }
  }
  function langue(){
    const m=location.hash.match(/^#poeme(?:-(fr|en|it))?$/);
    return m?(m[1]||'fr'):null
  }
  function initialiser(livre){
    let depuisLivre=false;
    const simple=e=>e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey;
    function naviguer(){
      const lang=langue()||(livre?null:'fr');
      if(lang){
        const debut=feuille.hidden;
        if(debut){
          if(livre){
            const url=livre.suspendre();
            depuisLivre=!!url;
            retour.href=url||'#'+lang+'-1'
          }
          document.documentElement.classList.add('silence');
          feuille.hidden=false
        }
        if(!depuisLivre)retour.href='#'+lang+'-1';
        afficher(lang,debut)
      }else if(!feuille.hidden){
        const langueLue=document.documentElement.lang;
        feuille.hidden=true;
        document.documentElement.classList.remove('silence');
        livre.reprendre(langueLue);
        if(depuisLivre)entree.focus({preventScroll:true})
      }
    }
    function remplacer(fragment){
      // Un changement de langue ne multiplie pas les étapes du bouton Retour.
      try{history.replaceState(history.state,'',fragment)}
      catch{location.replace(fragment);return}
      naviguer()
    }
    langues.addEventListener('click',e=>{
      const a=e.target.closest('a');
      if(!a||!simple(e))return;
      e.preventDefault();
      if(a.lang!==document.documentElement.lang)remplacer(a.hash)
    });
    function quitter(){
      if(depuisLivre)history.back();
      else remplacer(retour.hash)
    }
    retour.onclick=e=>{if(simple(e)){e.preventDefault();quitter()}};
    impression.onclick=()=>window.print();
    document.addEventListener('keydown',e=>{
      if(!feuille.hidden&&livre&&e.key==='Escape'){e.preventDefault();quitter()}
    });
    window.addEventListener('hashchange',naviguer);
    naviguer()
  }
  if(!entree){
    retour.hidden=true;
    initialiser(null)
  }
  return {initialiser,lien}
})();
