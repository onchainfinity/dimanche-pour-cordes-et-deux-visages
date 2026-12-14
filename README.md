# Dimanche *pour cordes et deux visages*

> Mon père a eu son premier orchestre à soixante-treize ans,<br>
> les deux mains dans l’eau de vaisselle.

*Dimanche*, *Sunday*, *Domenica*. Un poème en dix-huit strophes, trois voix et un théâtre de papier. Le livre vivant de *To Read Just One* est une œuvre d’[Onchainfinity](https://onchainfinity.art).

**[Ouvrir le livre vivant](https://onchainfinity.art/dimanche-pour-cordes-et-deux-visages/)**

## Entrer dans le livre

- **Vivre le Poème** lance la voix, la musique et le dessin à partir de la page ouverte.
- **Le poème** réunit les dix-huit strophes pour une lecture en silence.
- **À toi** ouvre la carte de l’œuvre. Son verso présente les crédits et donne accès au triptyque. On le retrouve aussi à la fin de chaque animation.

On peut changer de langue en gardant sa place et faire apparaître les traductions au fil des vers.

## Ouvrir le site en local

Depuis la racine du dépôt, lancer un serveur local avec Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir [le livre](http://127.0.0.1:8000/) dans un navigateur. Le site est prêt à servir, sans compilation.

## Hébergement

Servir le dossier à partir d’`index.html` en conservant les chemins des ressources. Le lecteur audio utilise trois pistes M4A. Pour permettre le déplacement dans la musique, choisir un serveur qui accepte les requêtes HTTP par plages d’octets.

GitHub Pages publie la racine de la branche `main`. Le fichier `.nojekyll` permet de servir le site tel quel. Les fichiers `.br`, `_headers` et `.htaccess` sont destinés aux hébergeurs qui les prennent en charge. Le film intégral est proposé à la demande via YouTube.

## Audience et confidentialité

Dans le livre, ouvrir **À propos → Audience et confidentialité**. Le même réglage se trouve au bas du poème seul. Le choix de ce navigateur est partagé entre les pages du domaine équipées du module Onchainfinity.

L’édition en ligne de *Dimanche* active Google Analytics 4 par défaut. Un refus déjà enregistré, un signal Do Not Track ou Global Privacy Control, ou une visite marquée comme interne bloque le chargement de la balise. Pour désactiver la mesure à tout moment, décocher **Autoriser la mesure d’audience**. La personnalisation publicitaire et Google Signals restent désactivés.

La mesure distingue les langues, les strophes restées visibles dans le poème seul, les écoutes des trois pistes et les clics vers le portfolio et YouTube. Un saut à la fin d’une piste ne suffit pas à valider une écoute complète. Les aperçus locaux ne transmettent aucune mesure.

Les [empreintes du module](analytics/SHA256SUMS) permettent de vérifier les scripts et les styles depuis la racine du dépôt avec `shasum -a 256 -c analytics/SHA256SUMS`.

## Licence et attribution

Onchainfinity met les éléments originaux de cette édition web dont il détient les droits à disposition sous [licence Creative Commons Attribution – Partage dans les mêmes conditions 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/deed.fr). Le [texte intégral de la licence](LICENSE) accompagne le dépôt.

Pour citer l’œuvre, tu peux reprendre cette mention.

> [*Dimanche — pour cordes et deux visages*](https://onchainfinity.art/dimanche-pour-cordes-et-deux-visages/) · [Onchainfinity](https://onchainfinity.art/) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

En cas d’adaptation, indique les modifications et partage ta version sous la même licence ou une licence compatible.

Les éléments de tiers conservent leurs conditions propres. La police Cormorant Garamond est distribuée avec sa [licence SIL Open Font License 1.1](assets/OFL-Cormorant.txt).
