# petit-eveil — boutique Next.js

**Lire `CLAUDE.md` d'abord.** Il documente l'architecture (couture
démo/Shopify, blog en Content Collections, panier, shadcn sur Base UI, système
de design) et il fait autorité. Ce fichier ne le répète pas : il ajoute ce qui
a été appris depuis, et le mode d'emploi du déploiement.

Les produits vendus ici sont conçus dans `D:\laragon\www\montsorri-tower`, qui
a son propre `AGENTS.md`.

## Commandes

```bash
pnpm dev         # :3000, un seul à la fois
pnpm build       # LA seule barrière : i18n + types + Content Collections
pnpm lint
pnpm i18n:check  # parité des trois catalogues de messages et des articles
```

Il n'y a pas de tests. `pnpm build` est la seule vérification automatique — et
**elle ne voit rien** des pièges ci-dessous : images 404, onglet générique,
tableau qui déborde, libellé faux. **Ouvrir la page.**

## Le site est trilingue

Anglais (par défaut, sans préfixe), français, espagnol : `/shop`,
`/fr/boutique`, `/es/tienda`. Tout est dans `CLAUDE.md` ; ce qu'il faut retenir
ici, c'est que **plus aucun texte ne s'écrit dans un composant**. Il va dans
`messages/<locale>/*.json`, dans les trois langues, sinon le build échoue.

## Déployer en production

```bash
npx vercel --prod --yes
```

- Le projet appartient au compte **`gabrielnadoncanada1`**. Un autre compte ne
  le voit pas ; `vercel whoami` le dit en une seconde.
- En cas d'échec, Vercel suggère de **supprimer `.vercel`** pour relier le
  projet. **Ne jamais le faire** : ça créerait un nouveau projet sous le
  mauvais compte, avec une nouvelle URL, en laissant le vrai site en ligne
  inchangé. Se reconnecter avec le bon compte à la place.
- Production : https://petit-eveil.vercel.app
- **Rien n'est sous git ici.** Le déploiement est donc la seule trace ; seul
  `vercel rollback` permet de revenir en arrière.

## Pièges silencieux, tous rencontrés

Le détail est dans `~/.claude/skills/fiche-produit-boutique/references/pieges-boutique.md`.

- **Un produit existe souvent déjà en placeholder**, avec des cotes et des
  options inventées — la tour avait une option « Pliable » alors qu'elle ne se
  plie pas. Chercher le `handle` avant d'écrire, et **mettre à jour** l'entrée
  plutôt que d'en créer une seconde.
- **`image()` dans `lib/demo/catalog.ts`** ne servait que du SVG : un nom en
  `.webp` sortait en `/demo/x.webp.svg`, donc en 404 muette. Elle accepte
  maintenant les extensions.
- **`lib/demo/catalog.ts` ne contient plus un seul mot.** Prix, `handle`, tags
  et images y restent ; titre, description, points forts, `dimensionsHtml` et
  les valeurs d'options sont dans `messages/<locale>/demo.json`. Une entrée de
  catalogue sans son pendant dans les **trois** fichiers fait échouer
  `pnpm build`.
- **L'onglet Dimensions ment par défaut.** Sans `dimensionsHtml` dans
  `messages/<locale>/demo.json`, il affiche un texte générique parfaitement
  crédible et faux — et il le fait maintenant dans trois langues.
- **La galerie est carrée** (`aspect-square` + `object-cover`) : une image
  panoramique y est rognée au tiers.
- **Les vignettes sont blanches au premier rendu** en dev — Next optimise à la
  demande. Recharger avant de conclure à un bug.
- **Les images vivent aussi hors du catalogue** : hero, bandeaux, articles de
  blog les référencent en dur.

## Disponibilité d'un produit : trois états, pas deux

`availableForSale: false` seul affiche **« Rupture de stock »** — ce qui est
faux pour un produit qui n'est pas encore lançable, et contre-productif :
« rupture » laisse croire au client qu'il revient sous peu.

Le champ **`comingSoon`** (type `Product`, metafield `launch.coming_soon`)
donne le bon libellé partout : bouton d'achat, achat immédiat, badge de carte,
bandeau de fiche. Il supprime aussi la promesse « Livraison estimée : 2 à
5 jours », qu'on ne peut pas tenir sur un produit qui n'existe pas.

**Le lit d'enfant est dans cet état, et ce n'est pas cosmétique** : c'est un
produit réglementé (DORS/2016-152) dont les essais mécaniques et
d'inflammabilité ne sont pas faits. Le règlement vise la publicité autant que
la vente. Ne pas le rendre achetable sans décision explicite de Gabriel.

## Publier un produit

La procédure complète — préparation des images, entrée catalogue, tableau de
spécifications, contrôles — est dans
`~/.claude/skills/fiche-produit-boutique/`, avec un script de conversion
d'images (`scripts/preparer_images.py`) et un gabarit d'entrée catalogue.

**Chaque chiffre d'une fiche vient du `SPECS_*.md` du module**, jamais d'une
image générée ni d'une estimation. Une fiche produit est un engagement
contractuel : une cote fausse est un motif de retour.

Depuis le passage au trilingue, publier un produit veut dire **trois fiches** :
l'entrée technique dans `lib/demo/catalog.ts`, puis le texte dans
`messages/en/demo.json`, `messages/fr/demo.json` et `messages/es/demo.json`.
Les cotes ne se traduisent pas — elles se recopient à l'identique, y compris la
virgule décimale française contre le point anglais. Une cote qui diverge d'une
langue à l'autre est le même motif de retour, en pire : il devient invérifiable.

Le **prix est une décision de Gabriel**, pas un calcul de coût. Le proposer, ne
jamais le changer en silence.
