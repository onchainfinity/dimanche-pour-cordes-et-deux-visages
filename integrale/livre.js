/* Le livre vivant, les dix-huit strophes. Les voix font avancer les images.
   En lecture libre, chaque page dispose de son propre temps de lecture. */
(() => {
'use strict';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const audio = $('#prise'), canvas = $('#scene'), ctx = canvas.getContext('2d',{alpha:false});
const modal = $('#modal'), range = $('#progression'), texte = $('#vers');
const livre=$('#livre'),lecture=$('#silence');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const icon = {
 play:'<path d="M6 3.5Q6 2.6 7 3.2L21 11.5Q22 12 21 12.5L7 20.8Q6 21.4 6 20.5Z" fill="currentColor" stroke="none"/>',
 pause:'<path stroke-width="4.2" stroke-linecap="butt" d="M7.6 3.5v17m8.8-17v17"/>',
 expand:'<path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 replay:'<path d="M4 4v6h6M4 10a8.4 8.4 0 1 1 1 6"/>'
};
function symbol(name){return '<svg aria-hidden="true" viewBox="0 0 24 24">'+icon[name]+'</svg>'}
function label(id,value) { const el=$(id); el.setAttribute('aria-label',value);el.title=value }
const clamp = (x,a,b)=>Math.min(b,Math.max(x,a));
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const words={
fr:['Dimanche','pour cordes et deux visages','Découvrir le triptyque','À propos','Langue','Les 18 strophes','Vivre le Poème','Pause','Reprendre','Réécouter','Suspendre le dessin','Animer le dessin','Rejouer la scène','Agrandir','Revenir au livre','Position dans le poème','Fermer','Le livre vivant',
'Précédente','Suivante','Au début','Lecture libre',
'Tourne les pages avec les flèches ou du bout du doigt. Touche un vers pour revoir le geste qui l’accompagne. Le numéro de page ouvre le sommaire.',
'En musique','« Vivre le Poème » lance la voix et la musique à partir de la page ouverte. Tu peux changer de langue en gardant ta place. Sous l’image, touche « En musique » pour retrouver la lecture libre.',
'Les autres maquettes','La piste ne peut pas être lue.','Impossible de charger le dessin.','Répondre','Revenir à la lecture libre','Écouter à partir de cette page'],
en:['Sunday','for Strings and Two Faces','Watch the triptych','About','Language','The 18 stanzas','Experience the Poem','Pause','Resume','Play again','Pause animation','Animate','Replay the scene','Enlarge','Back to the book','Position in the poem','Close','The living book',
'Previous','Next','First page','Read freely',
'Turn the pages with a swipe or the arrow keys. Touch a line to replay the gesture that goes with it. The page number opens the contents.',
'With music','Choose “Experience the Poem” to hear the voice and music from the open page. You can switch languages without losing your place. Touch “With music” beneath the picture to return to reading at your own pace.',
'Other designs','Audio playback failed.','The drawing could not be loaded.','Answer','Read at your own pace','Listen from this page'],
it:['Domenica','per archi e due volti','Guarda il trittico','Il progetto','Lingua','Le 18 strofe','Vivi la poesia','Pausa','Riprendi','Riascolta','Sospendi il disegno','Anima il disegno','Rivedi la scena','Ingrandisci','Torna al libro','Posizione nella poesia','Chiudi','Il libro animato',
'Precedente','Successiva','All’inizio','Lettura libera',
'Sfoglia le pagine con le frecce o con un dito. Tocca un verso per rivedere il gesto che lo accompagna. Il numero di pagina apre l’indice.',
'Con la musica','Scegli «Vivi la poesia» per ascoltare la voce e la musica dalla pagina aperta. Puoi cambiare lingua senza perdere il segno. Tocca «Con la musica» sotto l’immagine per tornare alla lettura libera.',
'Le altre proposte','Impossibile riprodurre la traccia.','Impossibile caricare il disegno.','Rispondi','Torna alla lettura libera','Ascolta da questa pagina']
};
const invitations={
  fr:'À présent, écoute-le dans les trois langues.',
  en:'Now listen to the poem in all three languages.',
  it:'Ora ascoltala in tutte e tre le lingue.'
};
const dedicaces={
  fr:'pour Poetry Expo 2027 · Versopolis',
  en:'for Poetry Expo 2027 · Versopolis',
  it:'per Poetry Expo 2027 · Versopolis'
};
const descriptions={
fr:['Le père fait la vaisselle, face à la fenêtre.','Le père lève les yeux et les cordes frémissent.','La pendule revient à quatre heures. On traverse la fenêtre. Des ailes se détachent des cordes.','Une carte postale, puis trois éclats de lumière dans l’escalier.','Dans le tram, un garçon porte ses tulipes à l’envers.','À travers les pièces, un rideau se ferme et se rouvre. Deux hirondelles prennent leur envol entre deux visages. Un casque passe de main en main.','Les pochettes s’accumulent. Un disque devient lune.','Dos à dos sous la lune, les deux visages s’éloignent. On suit le jeune homme au casque.','Le père se penche vers son fils qui écoute.','Le père hésite.','Le père lève un doigt.','Le fils est parti. Le regard du père retombe.','Un disque sort de sa pochette. Ses sillons deviennent les joints du carrelage. Une chaise rouge se rapproche de la verte et s’efface.','Une virgule se soulève. Le bord déchiré de la feuille dévoile deux chaises.','La chaise verte refait le geste du père.','La lumière retient son souffle.','Deux fenêtres se répondent.','La lumière de quatre heures sur la chaise verte.'],
en:['The father washes a plate at the window.','He looks up as the strings tremble.','The clock returns to four. We pass through the window. Wings rise from the strings.','A postcard and three flashes of light in the stairwell.','A boy holds his tulips upside down on the tram.','We pass through a series of rooms. A curtain closes and opens again. Two swallows take off between two faces. A pair of hands offers the headphones.','Record sleeves pile up. A record turns into the moon.','Back to back in the moonlight, they open their eyes in turn. Their eyes never meet.','The father leans towards his son as he listens.','The father hesitates.','The father lifts a finger.','The son has left. His father looks down.','A record slips out of its sleeve. Its grooves become the lines between the floor tiles. A red chair slides towards a green one and fades.','A comma rises off the paper. The torn edge of the page reveals two chairs.','The green chair repeats the father’s gesture.','The light holds its breath.','Two windows answer one another.','Four o’clock light on the green chair.'],
it:['Il padre lava un piatto vicino alla finestra.','Alza gli occhi e le corde vibrano.','L’orologio torna alle quattro. Attraversiamo la finestra. Dalle corde si staccano ali.','Una cartolina e tre lampi di luce sulle scale.','Sul tram un ragazzo tiene i tulipani a testa in giù.','Attraversiamo le stanze. Un sipario si chiude e si riapre. Due rondini spiccano il volo tra due volti. Due mani porgono le cuffie.','Si accumulano i dischi. Uno diventa la luna.','Schiena contro schiena al chiaro di luna, aprono gli occhi a turno. I loro sguardi non si incontrano.','Il padre si china verso il figlio che ascolta.','Il padre esita.','Il padre alza un dito.','Il figlio è uscito. Il padre abbassa lo sguardo.','Un disco esce dalla copertina. I suoi solchi diventano le fughe tra le piastrelle. Una sedia rossa si avvicina a quella verde e scompare.','Due virgole si sollevano. Il bordo strappato del foglio rivela due sedie.','La sedia verde ripete il gesto del padre.','La luce trattiene il respiro.','Due finestre si rispondono.','La luce delle quattro sulla sedia verde.']
};
const SCENES='cuisine cuisine cuisine cartes tram oiseaux disques chambre regard regard regard regard chaises lettre retour retour final final'.split(' ');
const cuts=[0,37.6,45.57,75.5,99.2,118.5,145.976,158.52,171.5,192.2,199,208.55,214.02,232,248,254.2,260.6,287.4];
const depart=[9.49,37.6,45.57,73.68,98.36,117.88,144.35,156.56,170.96,192.2,199,208.55,214.02,231.96,249.28,254.2,260.6,287.4];
// Une pose lisible lors de la navigation avec réduction des mouvements.
const poses=[13,42,61,87.5,116.8,128,153.7,164,182.9,196,204.18,212,217.6,243.91,252.55,258,280,312];
const durees={fr:329.96275,en:330.0055,it:329.5787};
const LANG=Object.keys(words),score={};
// Même interpolation cubique monotone que les deux montages en C++.
function sceneTime(k,x){
  if(k==='fr')return x;
  const a=REPERES[k],n=a.length;
  let i=0;
  while(i+2<n&&a[i+1][0]<=x)i++;
  const slope=j=>(a[j+1][1]-a[j][1])/(a[j+1][0]-a[j][0]);
  const speed=j=>{
    if(j===0||j===n-1)return slope(j?j-1:0);
    const l=slope(j-1),r=slope(j);return 2*l*r/(l+r)
  };
  const d=a[i+1][0]-a[i][0],u=clamp((x-a[i][0])/d,0,1),v=1-u;
  return a[i][1]+(a[i+1][1]-a[i][1])*u*u*(1+2*v)+d*u*v*(v*speed(i)-u*speed(i+1))
}
function voiceTime(k,t){
  if(k==='fr'||t===0)return t;
  let l=0,r=durees[k];
  for(let j=0;j<25;j++){
    const m=(l+r)*.5;if(sceneTime(k,m)<t)l=m;else r=m
  }
  return (l+r)*.5
}
for(const k of LANG){
  score[k]=POEMES[k].map((p,i)=>{
    const offset=i===0?0:clamp(voiceTime(k,cuts[i]),POEMES[k][i-1].end,p.start-(p.start>POEMES[k][i-1].end+.34?.32:0));
    const lines=VOIX[k].filter(([a])=>a>=p.start-.002&&a<p.end-.002);
    const letters=s=>s.replace(/\s/g,'');
    if(letters(p.text)!==letters(lines.map(c=>c[2]).join('')))throw new Error(k+' / '+i);
    return {offset,lines,text:p.text}
  })
}
const isFile=!!window.EMBEDDED;
const ready={};
const groups={retour:'final',chaises:'lettre',ouverture:'rive',cordes:'rive'};
const family=n=>groups[n]||n;
const liens=n=>n==='cuisine'&&language!=='fr'?['sourcil']:Vivant[n].liens;
let loading=0,cleanTimer=0,upcoming=null,prepared='',loadedLang='';
const artwork=t=>Montage.scene(t);
function tidy(){
  clearTimeout(cleanTimer);
  cleanTimer=setTimeout(()=>{
    if(loading)return;
    const keep=new Set();
    function garder(n){
      if(!n)return;
      keep.add(family(n));
      liens(n)?.forEach(garder)
    }
    [loaded,prepared,artwork(playhead())].forEach(garder);
    for(const n of Object.keys(ready)){
      if(!keep.has(family(n))){
        Vivant[n].release();
        delete ready[n]
      }
    }
  },500)
}
let language='fr',page=0,w=words.fr,loaded='',activeCue=-1;
let free=true,run=!reduce.matches,elapsed=0,mark=performance.now(),expanded=false,answered=false;
let dirty=true,tickId=0,last=0,hiddenAt=null,changeId=0,seekPending=null;
let frameScale=1,lastDpr=0;
const current=()=>score[language][page];
const traductions=EchosLivre(()=>{activeCue=null;refresh()});
const clock=()=>seekPending??audio.currentTime;
// Le curseur avance au centième, la durée de la piste peut comporter une fraction de pas.
const finDePrise=()=>audio.ended||(audio.paused&&clock()>=durees[language]-.011);
// Les pauses entre pages sont libres. Durant le geste, une seconde correspond
// à une seconde de la voix choisie, y compris après un clic sur un vers.
function debut(i,k=language){
  return i===17?sceneTime(k,score[k][17].offset):depart[i]
}
const limit=()=>page===10&&!answered?204.18:page===17?330:debut(page+1);
let ancre={};
function playhead(){
  if(!free)return sceneTime(language,clock());
  if(!run||modal.open||!lecture.hidden)return Math.min(elapsed,limit());
  const dt=(performance.now()-mark)/1000;
  // Le point de départ d'un geste reste fixe entre deux interventions.
  if(ancre.t!==elapsed||ancre.lang!==language)
    ancre={t:elapsed,lang:language,voix:voiceTime(language,elapsed)};
  const instant=ancre.voix+dt;
  return Math.min(limit(),instant>=durees[language]?330:sceneTime(language,instant))
}
const folio=i=>String(i+1).padStart(2,'0');
function report(text){
  $('#message').className='notice';$('#message').textContent=text
}
function loadScene(name){
  if(!ready[name]){
    loading++;
    const assets=Vivant[name].load?.()??Promise.resolve();
    ready[name]=assets.catch(e=>{delete ready[name];throw e})
      .finally(()=>{loading--;tidy()})
  }
  // Un raccord et ses deux plans peuvent avoir des durées en mémoire différentes.
  const plans=liens(name);
  return plans?Promise.all([ready[name],...plans.map(loadScene)]):ready[name]
}
// Prévoir le raccord dans le temps de la voix, y compris si la prise est
// plus courte. La lecture libre peut s'arrêter avant le prochain décor.
function anticiper(at){
  const nom=upcoming&&upcoming.voix-at<=7&&(!free||upcoming.t<=limit())?upcoming.nom:'';
  if(nom===prepared)return;
  prepared=nom;
  if(nom)loadScene(nom).catch(()=>{}); // En cas d'échec, nouvel essai à l'entrée dans le plan.
  tidy()
}
function updateImage(name,fade,manual=false){
  const task=++changeId;
  const origin=mark,lang=language;
  loadScene(name).then(()=>{
    if(task!==changeId||lang!==language)return;
    if(manual&&free&&mark===origin)mark=performance.now();
    $('#image .sortie')?.remove();
    // Seul un saut manuel entre deux instants éloignés demande un fondu.
    if(fade&&!reduce.matches&&loaded){
      const old=document.createElement('canvas');
      old.className='sortie';old.setAttribute('aria-hidden','true');
      old.width=canvas.width;old.height=canvas.height;
      old.getContext('2d').drawImage(canvas,0,0);canvas.after(old);
      const blend=old.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-in-out',fill:'forwards'});
      blend.onfinish=()=>old.remove()
    }
    loaded=name;loadedLang=lang;dirty=true;
    const next=Montage.suite(name);
    upcoming=next&&{...next,voix:voiceTime(lang,next.t)};
    prepared='';
    $('#voile').style.opacity=0;
    wake();
    tidy()
  }).catch(e=>{if(task===changeId&&lang===language){console.error(e);report(w[27])}})
}
let dernierDessin=null;
function putPage(i,manual=false){
  const old=page;page=i;
  if(page!==17)fermerGenerique();
  typeset();
  const t=playhead();
  updateImage(artwork(t),manual&&i!==old&&Math.abs(t-dernierDessin)>.25,manual)
}
const cartes={
  fr:{nom:'À toi',titre:'Carte de l’œuvre'},
  en:{nom:'To you',titre:'About the work'},
  it:{nom:'A te',titre:'La cartolina dell’opera'}
};
function typeset(){
  w=words[language];
  LectureSeule.lien(language);
  document.documentElement.lang=language;
  traductions.disposer(language,page,expanded);
  $('#colophon .dedicace').textContent=dedicaces[language];
  $('#invitation').textContent=invitations[language];
  document.title=w[0]+' · '+w[17]+' · Onchainfinity';
  $('h1').textContent=w[0];$('.sous').textContent=w[1];$('#film span').textContent=w[2];
  $('#frontispice text').textContent=w[0];$('#frontispice text:last-child').textContent=w[1];
  $('#carte span').textContent=cartes[language].nom;
  label('#carte',cartes[language].nom+' · '+cartes[language].titre);
  label('#info',w[3]);label('#signature',w[17]);label('#langues',w[4]);
  label('#choix',w[5]);label('#progression',w[15]);label('#fermer',w[16]);
  label('#rejouer',w[12]);label('#scene',descriptions[language][page]);
  all('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.lang===language));
  $('#avant').disabled=page===0;
  $('#avant span').textContent=w[18];$('#apres span').textContent=page===17?w[20]:w[19];
  label('#avant',w[18]);label('#apres',page===17?w[20]:w[19]);
  $('#apres').classList.toggle('retour',page===17);
  $('#sommaire span').textContent=folio(page)+' / 18';label('#sommaire',w[5]+' · '+folio(page));
  $('#illustration').setAttribute('aria-label',descriptions[language][page]);
  document.body.dataset.scene=SCENES[page];document.body.dataset.folio=page+1;
  const p=document.createElement('p');
  if(page===1)p.className='parole';
  // Conserver les retours à la ligne du poème, même si les sous-titres les coupent autrement.
  let cue=0,left=current().lines[0][2].replace(/\s/g,'').length;
  function part(line,i){
    const s=document.createElement('span');s.className='mot';s.dataset.cue=i;
    s.setAttribute('role','button');s.tabIndex=0;s.textContent=line;
    s.innerHTML=s.innerHTML.replace(/soixante-treize|seventy-three|l’après-midi/g,'<span class="joint">$&</span>');
    return s
  }
  current().text.split('\n').forEach((row,j)=>{
    const span=document.createElement('span');span.className='line';
    if(page===5&&j===1)span.classList.add('souffle');
    let start=0;
    for(let pos=0;pos<row.length;pos++){
      if(/\s/.test(row[pos]))continue;
      if(!left){
        if(start<pos)span.append(part(row.slice(start,pos),cue));
        start=pos;cue++;left=current().lines[cue][2].replace(/\s/g,'').length
      }
      left--
    }
    span.append(part(row.slice(start),cue));
    if(page===10&&j===1&&free&&!answered&&!expanded){
      const b=document.createElement('button');b.id='reponse';
      b.innerHTML=w[28]+'<svg viewBox="0 0 24 24"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>';
      b.onclick=reply;
      span.replaceChildren(b)
    }
    p.append(span)
  });
  texte.replaceChildren(p);
  if(!reduce.matches)texte.animate([{opacity:.17,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:425,easing:'ease-out'});
  range.max=durees[language];$('#total').textContent=fmt(Math.round(durees[language]));
  activeCue=null;controls()
}
function controls(){
  const pause=!free&&!audio.paused,still=free?!run:audio.paused;
  const phr=pause?w[7]:finDePrise()&&!free?w[9]:!free&&clock()>.15?w[8]:w[6];
  $('#bouton').innerHTML=symbol(pause?'pause':'play');
  $('#ecoute').textContent=phr;label('#jouer',phr);
  $('#nom').textContent=free?w[21]:w[23];label('#nom',free?w[30]:w[29]);
  $('#mouvement').innerHTML=symbol(still?'play':'pause');label('#mouvement',still?(free?w[11]:w[8]):(free?w[10]:w[7]));
  $('#grand').innerHTML=symbol(expanded?'close':'expand');label('#grand',expanded?w[14]:w[13]);
  $('#grand').setAttribute('aria-pressed',expanded);
  document.body.classList.toggle('son',!free);
  dirty=true
}
// Le livre et la vue agrandie partagent les fondus du prélude de chaque voix.
const titres={
  fr:[[.45,1.57,5.7,7.73],[1.48,2.48,5.74,7.6]],
  en:[[.24,.99,3.12,4.25],[.78,1.51,3.14,4.16]],
  it:[[.55,1.81,7.19,8.79],[1.78,3.03,7.12,8.69]]
};
const frontispice=$('#frontispice'),actuel=$('#actuel');
let dernierePosition=-1;
function active(t,at){
  const clip=current();
  if(t<depart[0]){
    const f=(a,b)=>{const x=clamp((at-a)/(b-a),0,1);return x*x*(3-2*x)};
    frontispice.classList.add('visible');
    titres[language].forEach(([a,b,c,d],i)=>frontispice.children[i].style.opacity=f(a,b)*(1-f(c,d)))
  }else if(frontispice.classList.contains('visible'))frontispice.classList.remove('visible');
  let cue=clip.lines.findIndex(([a,b])=>a<=at&&at<b);
  if(traductions.actif){
    // Sur la page, le lecteur peut s'attarder sur un vers. En musique,
    // laisser les longs silences au dessin et éviter les éclairs entre
    // deux vers dont les repères ne sont séparés que de quelques images.
    if(cue<0){
      const precedent=clip.lines.findLastIndex(([a])=>a<=at);
      if(free&&!expanded)cue=Math.max(0,precedent);
      else if(precedent>=0&&clip.lines[precedent+1]?.[0]-clip.lines[precedent][1]<.28)cue=precedent
    }
    if(page===10&&free&&!answered&&cue===clip.lines.length-1)cue--
  }
  if(activeCue!==cue){
    activeCue=cue;
    all('.mot').forEach(s=>s.classList.toggle('actif',(!free||traductions.actif)&&Number(s.dataset.cue)===cue));
    traductions.montrer(cue);
    $('#surtitres').textContent=cue<0?'':clip.lines[cue][2]
  }
  // Seule la barre de lecture est limitée à dix mises à jour par seconde.
  // Les mots, les gestes et les sauts restent synchronisés à chaque dessin.
  if(!dirty&&(free||Math.abs(at-dernierePosition)<.1))return;
  const now=free?clip.offset:at,total=durees[language],h=fmt(now>total-.08?Math.round(total):now);
  dernierePosition=now;
  range.value=now;
  if(actuel.textContent!==h){actuel.textContent=h;range.setAttribute('aria-valuetext',h)}
  range.style.setProperty('--lu',100*now/total+'%')
}
// Carton de l'extrait Poetry Expo. Le temps zéro correspond à la fin de
// chaque prise. La virgule achève sa respiration dans le silence du livre.
const carton=$('#colophon'),virgule=$('#virguleFin');
const signatureFin=carton.querySelector('.signature-artiste');
const suiteFilm=$('#suite-film');
let finSon=null;
function fermerGenerique(){
  finSon=null;
  if(!signatureFin.inert)signatureFin.inert=true;
  if(!suiteFilm.hidden)suiteFilm.hidden=true;
  if(carton.getAttribute('aria-hidden')==='false')carton.setAttribute('aria-hidden','true')
}
function generique(t,now,at){
  let s=free&&t>=330?0:at-durees[language];
  if(s<=-4.1){fermerGenerique();return false}
  if(s>=-.0001||(!free&&finDePrise())){
    finSon??=now;
    s=reduce.matches?4.66:(now-finSon)/1000
  }else finSon=null;
  const fondu=(a,b)=>{
    const x=clamp((s-a)/(b-a),0,1);
    return x*x*x*(10+x*(6*x-15))
  };
  const souffle=reduce.matches?0:fondu(-.5,1.72)*(1-fondu(1.72,4.66));
  carton.style.setProperty('--nuit',fondu(-4.1,-.36));
  carton.style.setProperty('--fleuron',fondu(-1.36,.49));
  const signature=fondu(-.83,.88);
  carton.style.setProperty('--signature',signature);
  // Le lien devient actif quand le nom est lisible sur le carton.
  if(signatureFin.inert!==(signature<.5))signatureFin.inert=signature<.5;
  carton.style.setProperty('--dedicace',.84*fondu(.17,1.88));
  virgule.setAttribute('transform','translate('+(1.27*souffle)+' '+(1-18.64*souffle)+') rotate('+(-6.02*souffle)+') scale('+(1.81*(1+.14*souffle))+')');
  if(carton.getAttribute('aria-hidden')!=='false')carton.setAttribute('aria-hidden','false');
  // Laisser la virgule se reposer avant d'inviter à découvrir le triptyque.
  const inviter=Cinema.available&&finSon!==null&&s>=4.66;
  if(suiteFilm.hidden===inviter)suiteFilm.hidden=!inviter;
  return finSon!==null&&s<4.66
}
function resize(){
  if(!lecture.hidden)return;
  const rect=canvas.getBoundingClientRect();
  const dpr=Math.min(window.devicePixelRatio||1,2.5);
  const width=clamp(Math.round(rect.width*dpr*frameScale),360,expanded?2240:1800);
  const height=Math.round(width*rect.height/Math.max(1,rect.width));
  if(width!==canvas.width||height!==canvas.height){
    canvas.width=width;canvas.height=height;dirty=true;
  }
  lastDpr=devicePixelRatio
}
// Mesurer le tracé sur une série d'images. Les seuils distincts et le
// délai de remontée évitent d'osciller quand un plan est à la limite.
const echelles=[1,.84,.70];
let cout=0,mesures=0,fluideDepuis=null;
function nettete(now,moving){
  let niveau=echelles.indexOf(frameScale);
  if(!moving)niveau=0;
  else if(mesures>=20){
    if(cout>19&&niveau<echelles.length-1)niveau++;
    if(cout<11&&niveau>0){
      fluideDepuis??=now;
      if(now-fluideDepuis>=2000)niveau--;
    }else fluideDepuis=null
  }
  const change=echelles[niveau]!==frameScale;
  if(change||!moving){cout=mesures=0;fluideDepuis=null}
  frameScale=echelles[niveau];
  // Redimensionner juste AVANT de dessiner. Un changement de dimensions
  // à la fin du tracé effacerait le canevas jusqu'à l'image suivante.
  if(change||lastDpr!==devicePixelRatio)resize()
}
// Seules les deux premières strophes se terminent devant l’évier.
const prolongeBulles=()=>free&&page<2&&!reduce.matches;
let bulles=null;
function paint(now){
  tickId=0;
  if(document.hidden||modal.open||!lecture.hidden)return;
  if(!free){
    const idx=score[language].findLastIndex(s=>clock()>=s.offset-.0001);
    if(idx>=0&&idx!==page){putPage(idx);return}
  }
  const t=playhead();
  const finLibre=free&&t>=limit();
  if(finLibre&&prolongeBulles()){
    // Garder l'instant du dernier geste. Seul le savon continue de monter.
    if(bulles?.fin!==t){
      bulles={fin:t,temps:t};
      dirty=true
    }
    // Après une pause, un changement de taille ou un retour au livre,
    // le tracé complet rétablit le fond et recale last sans avancer la boucle.
    if(!dirty&&bulles.dessiner){
      if(run&&now-last>=1000/30-1.4){
        bulles.temps+=(now-last)/1000;
        last=now;
        bulles.dessiner(bulles.temps)
      }
      if(run)wake();
      return
    }
  }else{
    bulles=null;
    if(finLibre&&run){elapsed=t;run=false;controls()}
  }
  const moving=free?run&&!bulles:!audio.paused;
  const name=artwork(t);
  if(loaded!==name||loadedLang!==language){updateImage(name,false);return}
  const at=free?voiceTime(language,t):clock();
  if(dirty||moving&&now-last>=1000/60-1.4){
    last=now;
    nettete(now,moving);
    if(moving)anticiper(at);
    const start=performance.now(),width=canvas.width,height=canvas.height;
    const scale=Math.max(width/1600,height/900);
    ctx.save();
    ctx.setTransform(scale,0,0,scale,(width-1600*scale)/2,(height-900*scale)/2);
    ctx.lineJoin=ctx.lineCap='round';ctx.imageSmoothingEnabled=true;
    const suite=Vivant[name].draw(ctx,t,{lang:language,free,audio:at,tempsBulles:bulles?.temps});
    if(bulles)bulles.dessiner=suite;
    ctx.restore();
    if(moving){
      // Une seule image coûteuse (décodage, reprise) ne suffit pas.
      const cost=Math.min(60,performance.now()-start);
      cout+=.08*(cost-cout);mesures++
    }
    dernierDessin=t;active(t,at);dirty=false
  }
  const respiration=page===17&&generique(t,now,at);
  if(moving||respiration||(bulles&&run))wake()
}
function wake(){if(!tickId&&!document.hidden&&!modal.open&&lecture.hidden)tickId=requestAnimationFrame(paint)}
function refresh(){dirty=true;wake()}
function setAudioTime(t){
  if(audio.readyState){seekPending=null;audio.currentTime=t}
  else {seekPending=t;try{audio.currentTime=t}catch(e){}}
}
function startAudio(){
  const changed=free;free=false;activeCue=null;
  if(changed&&page===10)typeset();
  // L'écoute depuis la première page commence sur la rive, avant la cuisine.
  // Lancer son chargement dans le même geste que la prise de son.
  if(clock()===0)loadScene('ouverture').catch(()=>{});
  audio.play().catch(e=>{if(e.name!=='AbortError'){console.error(e);report(w[26])}});
  controls();refresh()
}
function music(){
  if(free){setAudioTime(current().offset);startAudio()}
  else if(audio.paused){
    if(finDePrise()){setAudioTime(0);putPage(0)}
    startAudio()
  }else audio.pause()
}
function toFree(t,moving){
  audio.pause();free=true;activeCue=null;elapsed=t;run=moving;mark=performance.now();
  answered=page===10&&t>204.18;typeset();refresh()
}
function reply(){
  answered=true;elapsed=204.377;mark=performance.now();run=true;
  typeset();refresh();$('#vers .line:last-child .mot')?.focus({preventScroll:true})
}
function motion(){
  if(!free)return music();
  if(!run&&elapsed>=limit()&&!prolongeBulles()){
    if(page===10&&!answered)return reply();
    return toFree(debut(page),true)
  }
  elapsed=playhead();mark=performance.now();run=!run;controls();refresh()
}
function go(i){
  if(i<0||i>=SCENES.length)return;
  if(free){
    answered=false;run=!reduce.matches;elapsed=run?debut(i):poses[i];mark=performance.now()
  }else setAudioTime(score[language][i].offset);
  putPage(i,true)
}
function verse(el){
  const n=Number(el.dataset.cue);
  // En pause, tomber dans le vers lui-même, même entre deux lignes jointives.
  const avance=audio.paused&&(traductions.actif||!free) ? .001 : -.15;
  const t=Math.max(current().offset,current().lines[n][0]+avance);
  if(free){
    const target=sceneTime(language,t);
    if(page===10)return toFree(target,true);
    elapsed=target;run=true;mark=performance.now();activeCue=null;controls();refresh()
  }else{setAudioTime(t);refresh()}
  if(!reduce.matches)el.animate([{color:'#b03d25'},{color:'inherit'}],{duration:1100})
}
function changeLang(key){
  if(key===language)return;
  const time=playhead(),resume=!free&&!audio.paused;
  const depuisDernier=page===17?voiceTime(language,time)-score[language][17].offset:0;
  const termine=!free&&page===17&&finDePrise();
  audio.pause();language=key;seekPending=null;
  audio.src=window.ressource('assets/'+key+'.m4a');
  if(free){
    // Le dernier vers tombe à des instants très différents sur les trois prises.
    elapsed=page===17&&time<292.52
      ?Math.min(292.52,sceneTime(key,score[key][17].offset+Math.max(0,depuisDernier)))
      :Math.min(time,limit());
    mark=performance.now()
  }else{
    const scoreNew=score[key];
    const dest=voiceTime(key,time);
    setAudioTime(termine?durees[key]:clamp(dest,scoreNew[page].offset,(scoreNew[page+1]?.offset??durees[key])-.001))
  }
  typeset();refresh();
  if(resume)startAudio()
}
function theatre(on){
  expanded=on;
  traductions.disposer(language,page,expanded);
  activeCue=null;
  document.body.classList.toggle('grand',on);
  $('#surtitres').hidden=!on;
  $('#texte').inert=on;
  $('header').inert=on;
  frameScale=1;cout=mesures=0;fluideDepuis=null;
  if(page===10)typeset();
  controls();resize();refresh();
  $('#grand').focus({preventScroll:true})
}
let beforeDialog=false,filmApresCarte=null;
function openPanel(panel,depuisCarte=null){
  const film=panel==='film',index=panel==='table',carte=panel==='carte';
  if(!depuisCarte){
    beforeDialog=!free&&!audio.paused;
    if(free){elapsed=playhead();mark=performance.now()}
    audio.pause();cancelAnimationFrame(tickId);tickId=0
  }
  modal.className=panel;
  $('#titre').textContent=carte?cartes[language].titre:film?'To Read Just One':index?w[5]:w[17];
  label('#fermer',depuisCarte?words[depuisCarte][14]:film||carte?w[14]:w[16]);
  const content=$('#contenu');content.replaceChildren();
  if(index){
    score[language].forEach((p,i)=>{
      const b=document.createElement('button'),number=document.createElement('i'),line=document.createElement('span');
      b.dataset.folio=i+1;b.setAttribute('aria-current',page===i?'true':'false');
      number.textContent=folio(i);line.textContent=p.text.split('\n')[0];b.append(number,line);
      b.onclick=()=>{go(i);modal.close()};
      content.append(b)
    })
  }else if(carte){
    const frame=document.createElement('iframe');
    frame.title=cartes[language].titre;
    frame.src=window.ressource('Carte - To Read Just One.html')+'#livre-'+language;
    content.append(frame)
  }else if(film){
    Cinema.open(depuisCarte||language,modal,content)
  }else{
    const licence='<a rel="license noopener noreferrer" target="_blank" href="https://creativecommons.org/licenses/by-sa/4.0/deed.'+language+'">CC BY-SA 4.0</a>';
    const artiste='<a class="signature-artiste" href="https://onchainfinity.art/" target="_blank" rel="noopener noreferrer">Onchainfinity</a>';
    content.innerHTML='<article><p><strong>'+w[21]+'</strong><br>'+w[22]+'</p><p><strong>'+w[23]+'</strong><br>'+w[24]+'</p><p>'+traductions.aide+'</p><p class="auteur">'+artiste+' 2027<br>'+licence+'</p>'+(isFile?'':'<a href="index.html">'+w[25]+' →</a>')+'</article>'
  }
  modal.showModal();
  if(carte)$('#fermer').focus({preventScroll:true});
  if(film)$('#lancer-film').focus({preventScroll:true});
  if(index)content.querySelector('[aria-current=true]').scrollIntoView({block:'center'})
}
// Garder le dialogue et sa pause musicale jusqu'à la disparition de l'enveloppe.
let secoursCarte;
function fermerPanel(){
  if(!modal.open||modal.classList.contains('repli'))return;
  const frame=modal.querySelector('iframe[data-prete]');
  if(!modal.classList.contains('carte')||reduce.matches||!frame)return modal.close();
  modal.classList.add('repli');
  frame.contentWindow.postMessage('ranger-carte','*');
  // Permettre le retour au livre même si le document de la carte ne répond plus.
  secoursCarte=setTimeout(()=>{if(modal.open&&modal.contains(frame))modal.close()},2500)
}
modal.addEventListener('cancel',e=>{
  if(!modal.classList.contains('carte'))return;
  e.preventDefault();fermerPanel()
});
window.addEventListener('message',e=>{
  if(!modal.open||!modal.classList.contains('carte'))return;
  const frame=modal.querySelector('iframe');
  if(!frame||e.source!==frame.contentWindow)return;
  if(e.data==='carte-prete'){
    frame.dataset.prete='';
    if(!Cinema.available)frame.contentWindow.postMessage('sans-film','*')
  }
  if(e.data==='fermer-carte')fermerPanel();
  if(e.data?.type==='film-carte'&&Cinema.available&&!modal.classList.contains('repli')){
    filmApresCarte=LANG.includes(e.data.lang)?e.data.lang:language;
    fermerPanel();
    return
  }
  if(!modal.classList.contains('repli'))return;
  if(e.data?.type==='retour-carte'&&Number.isFinite(e.data.temps)){
    modal.style.setProperty('--temps-carte',e.data.temps+'ms');
    modal.classList.add('retour')
  }
  if(e.data==='carte-rangee')modal.close()
});
modal.addEventListener('close',()=>{
  clearTimeout(secoursCarte);
  modal.classList.remove('repli','retour');
  modal.style.removeProperty('--temps-carte');
  if(modal.classList.contains('film'))Cinema.close();
  $('#contenu').replaceChildren();
  if(modal.classList.contains('carte'))$('#carte').focus({preventScroll:true});
  // Le livre reste suspendu entre la fermeture de la carte et la projection.
  if(filmApresCarte){
    const lang=filmApresCarte;
    filmApresCarte=null;
    openPanel('film',lang);
    return
  }
  mark=performance.now();if(beforeDialog)startAudio();refresh()
});
modal.onclick=e=>{
  if(e.target!==modal)return;
  const box=modal.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)fermerPanel()
};
$('#fermer').onclick=fermerPanel;
$('#signature').onclick=$('#info').onclick=()=>openPanel('info');
$('#film').onclick=()=>openPanel('film');
$('#carte').onclick=()=>openPanel('carte');
$('#jouer').onclick=music;
$('#nom').onclick=()=>free?music():toFree(playhead(),!reduce.matches);
$('#mouvement').onclick=motion;
$('#rejouer').onclick=()=>{
  if(free)toFree(debut(page),true);
  else {setAudioTime(current().offset);startAudio()}
};
$('#grand').onclick=()=>theatre(!expanded);
all('[data-lang]').forEach(el=>el.onclick=()=>changeLang(el.dataset.lang));
$('#avant').onclick=()=>go(page-1);
$('#apres').onclick=()=>go((page+1)%18);
$('#sommaire').onclick=()=>openPanel('table');
texte.onclick=e=>{const line=e.target.closest('[data-cue]');if(line)verse(line)};
texte.onkeydown=e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('.mot')){e.preventDefault();verse(e.target)}};
range.addEventListener('input',()=>{
  const changed=free;free=false;activeCue=null;setAudioTime(Number(range.value));
  if(changed&&page===10)typeset();
  controls();refresh()
});
document.addEventListener('keydown',e=>{
  if(!lecture.hidden||modal.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'&&expanded)theatre(false);
  if(e.target.matches('input'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1))}
  if(e.code==='Space'&&!e.target.closest('a,button,.mot')){e.preventDefault();music()}
});
let finger;
$('#livre').addEventListener('touchstart',e=>{
  finger=e.touches.length===1&&!e.target.closest('a,button,footer,.mot')?e.touches[0]:null
},{passive:true});
$('#livre').addEventListener('touchend',e=>{
  if(!finger)return;
  const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
  if(Math.abs(dx)>58&&Math.abs(dx)>1.6*Math.abs(dy))go(page+(dx<0?1:-1));
  finger=null
},{passive:true});
document.addEventListener('visibilitychange',()=>{
  if(!lecture.hidden)return;
  if(document.hidden){
    hiddenAt=performance.now();cancelAnimationFrame(tickId);tickId=0;
  }else{
    if(free&&hiddenAt)mark+=performance.now()-Math.max(hiddenAt,mark);
    hiddenAt=null;refresh()
  }
});
audio.onloadedmetadata=()=>{
  if(Number.isFinite(audio.duration)){durees[language]=audio.duration;range.max=audio.duration}
  if(seekPending!==null){audio.currentTime=seekPending;seekPending=null}
  refresh()
};
for(const type of ['pause','play','playing','seeked','ended'])audio.addEventListener(type,()=>{activeCue=null;controls();refresh()});
new ResizeObserver(()=>{resize();refresh()}).observe(canvas);
let demarre=false,rejouer=false,positionLivre=0;
function commencer(lang){
  const match=location.hash.match(/^#(?:(fr|en|it)-)?(\d{1,2}|carte)$/);
  language=match?.[1]||lang;
  demarre=true;
  audio.src=window.ressource('assets/'+language+'.m4a');
  resize();
  go(match&&match[2]!=='carte'?clamp(Number(match[2])-1,0,17):0)
}
LectureSeule.initialiser({
  suspendre(){
    positionLivre=window.scrollY;
    if(modal.open){beforeDialog=false;modal.close()}
    if(demarre&&free)elapsed=playhead();
    rejouer=!free&&!audio.paused;
    audio.pause();cancelAnimationFrame(tickId);tickId=0;
    livre.hidden=true;
    return demarre?'#'+language+'-'+(page+1):null
  },
  reprendre(lang){
    livre.hidden=false;
    if(!demarre){commencer(lang);return}
    document.documentElement.lang=language;
    document.title=w[0]+' · '+w[17]+' · Onchainfinity';
    window.scrollTo(0,positionLivre);
    mark=performance.now();hiddenAt=null;
    resize();refresh();
    if(rejouer)startAudio()
  }
});
// Un lien vers le seul poème n'initialise ni les voix ni les décors.
if(lecture.hidden)commencer('fr')
})();
