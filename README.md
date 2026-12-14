# Dimanche *pour cordes et deux visages*

> Mon père a eu son premier orchestre à soixante-treize ans,<br>
> les deux mains dans l’eau de vaisselle.

*Dimanche*, *Sunday*, *Domenica*. Un poème en dix-huit strophes, trois voix et un théâtre de papier. Le livre vivant de *To Read Just One* est une œuvre d’[Onchainfinity](https://onchainfinity.art).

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

Les fichiers `.br` accompagnent les scripts et les styles d’origine. Les règles de cache figurent dans `_headers` et `.htaccess`. Le film intégral est proposé à la demande via YouTube.

La police Cormorant Garamond est distribuée avec sa [licence SIL Open Font License](assets/OFL-Cormorant.txt).
