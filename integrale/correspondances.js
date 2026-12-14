// Les trois voix n'ont ni le même débit ni les mêmes respirations.
// Chaque repère d'une voix renvoie aux mots des deux autres poèmes.
window.ECHOS = (() => {
  'use strict';
  const langues=['fr','en','it'];
  // Strophe (1 à 18), langue, repère local (à partir de 0), puis
  // positions des coupes en mots dans ce repère. Conserver la ponctuation.
  const coupes={
    7: {fr:{2:[2]}},                         // C'était vrai. / On gardait tout.
    8: {fr:{0:[2,4],2:[2]},en:{4:[2]}},       // Le soir, / au lit, / dos à dos,
    11:{fr:{0:[3]},en:{0:[3]}},               // — Ce li avresti, / due minuti…
    12:{fr:{0:[4]},en:{0:[3]}},               // Non ricordo più / che cosa…
    13:{fr:{0:[5]},en:{0:[2]}},               // My father / left eleven thousand…
    14:{fr:{2:[4]},it:{2:[3]}}                // All the same, / I put the commas
  };
  const echos={fr:[],en:[],it:[]};
  for(let i=0;i<POEMES.fr.length;i++){
    const prises={},fragments={};
    for(const k of langues){
      const {start,end}=POEMES[k][i];
      prises[k]=VOIX[k].filter(([a])=>a>=start-.002&&a<end-.002).map(([, ,vers],j)=>{
        const mots=vers.trim().split(/\s+/);
        const limites=[0,...(coupes[i+1]?.[k]?.[j]||[]),mots.length];
        return limites.slice(1).map((fin,n)=>mots.slice(limites[n],fin).join(' '))
      });
      fragments[k]=prises[k].flat()
    }
    for(const voix of langues){
      let debut=0;
      echos[voix][i]=prises[voix].map((groupe,j)=>{
        const texte={},fin=debut+groupe.length;
        for(const cible of langues){
          if(cible===voix)continue;
          // « Pour en lire un » ferme la phrase en anglais. Entre les
          // deux ordres, laisser la phrase entière pendant les deux repères.
          const escalier=i===3&&j>=3&&(voix==='en'||cible==='en');
          texte[cible]=(escalier?fragments[cible].slice(3):fragments[cible].slice(debut,fin)).join(' ')
        }
        debut=fin;
        return texte
      })
    }
  }
  return echos
})();
