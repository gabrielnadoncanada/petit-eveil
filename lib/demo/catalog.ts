import { getTranslations } from "next-intl/server";

import { DEFAULT_OPTION } from "@/lib/constants";
import { CURRENCY_CODE } from "@/lib/market";
import type {
  Collection,
  Image,
  Product,
  ProductOption,
  ProductReview,
  ProductVariant,
} from "@/lib/shopify/types";

/**
 * Local stand-in catalogue used whenever the Shopify credentials are missing,
 * so the storefront is fully browsable before a store exists. Every shape here
 * matches what `lib/shopify` returns, which keeps the pages provider-agnostic.
 *
 * Prices, handles, tags and images live here; every word a visitor reads lives
 * in `messages/<locale>/demo.json`. Without that split the demo storefront
 * would be French in all three languages, which would make the whole point of
 * a browsable demo — seeing the shop as a shopper does — false for two of them.
 */

const UPDATED_AT = "2026-01-15T12:00:00Z";

function money(amount: number) {
  return { amount: amount.toFixed(2), currencyCode: CURRENCY_CODE };
}

/**
 * Placeholder artwork is SVG; real product photography is WebP. A name already
 * carrying an extension is taken as-is, so both can coexist while the catalogue
 * is being photographed product by product.
 */
function image(file: string, alt: string): Image {
  const hasExtension = /\.(webp|png|jpe?g|svg)$/i.test(file);
  const url = hasExtension ? `/demo/${file}` : `/demo/${file}.svg`;
  return { url, altText: alt, width: 600, height: 600 };
}

type DemoInput = {
  handle: string;
  price: number;
  compareAt?: number;
  images: string[];
  tags: string[];
  rating?: { value: number; count: number };
  availableForSale?: boolean;
  comingSoon?: boolean;
  /** `key` names the option in `Demo.products.<handle>.options`. */
  options?: { key: string; priceDeltas?: number[] }[];
};

type DemoCollection = {
  handle: string;
  products: string[];
};

/** The translated half of a product, as it comes out of `messages/`. */
type ProductCopy = {
  title: string;
  description: string;
  highlights: string[];
  dimensionsHtml?: string;
  options?: Record<string, { name: string; values: string[] }>;
};

type CollectionCopy = { title: string; description: string };

const DEMO_INPUTS: DemoInput[] = [
  {
    handle: "lit-enfant-barreaux-evolutif",
    price: 499,
    availableForSale: false,
    comingSoon: true,
    images: ["lit-enfant-barreaux-evolutif-1-master.webp"],
    tags: ["categorie:vie-pratique","age:0-12-mois","age:12-18-mois","age:18-24-mois","age:24-36-mois","matiere:bois","dev:autonomie","mobilier","nouveaute"],
    options: [{ key: "Finition" }],
  },
  {
    handle: "tour-apprentissage-evolutive",
    price: 149,
    images: ["tour-v3-1-master.webp","tour-v3-3-face.webp","tour-v3-5-arriere.webp","tour-v3-6-poignee.webp","tour-v3-7-rainure.webp","tour-v3-8-lest.webp"],
    tags: ["categorie:vie-pratique","age:18-24-mois","age:24-36-mois","age:3-6-ans","matiere:bois","dev:autonomie","dev:motricite-fine","mobilier","best-seller"],
    rating: {"value":4.9,"count":128},
    options: [{ key: "Finition" }],
  },
  {
    handle: "marchepied-deux-marches",
    price: 89,
    availableForSale: false,
    comingSoon: true,
    images: ["marchepied-deux-marches-1-master.webp"],
    tags: ["categorie:vie-pratique","age:24-36-mois","age:3-6-ans","matiere:bois","dev:autonomie","mobilier"],
    options: [{ key: "Finition" }],
  },
  {
    handle: "coffre-a-jouets",
    price: 129,
    availableForSale: false,
    comingSoon: true,
    images: ["coffre-a-jouets-1-master.webp"],
    tags: ["categorie:vie-pratique","age:18-24-mois","age:24-36-mois","age:3-6-ans","matiere:bois","dev:autonomie","mobilier"],
    options: [{ key: "Finition" }],
  },
  {
    handle: "bibliotheque-frontale",
    price: 189,
    availableForSale: false,
    comingSoon: true,
    images: ["bibliotheque-frontale-1-master.webp"],
    tags: ["categorie:vie-pratique","age:18-24-mois","age:24-36-mois","age:3-6-ans","matiere:bois","dev:autonomie","dev:langage","mobilier"],
    options: [{ key: "Finition" }],
  },
  {
    handle: "boite-permanence-avec-boule",
    price: 34.9,
    availableForSale: false,
    comingSoon: true,
    images: ["boite-permanence-avec-boule-1-master.webp"],
    tags: ["categorie:sensoriel","age:0-12-mois","age:12-18-mois","matiere:bois","dev:motricite-fine","dev:concentration","best-seller"],
    rating: {"value":4.5,"count":97},
  },
  {
    handle: "blocs-empilage-arc-en-ciel",
    price: 24.9,
    availableForSale: false,
    comingSoon: true,
    images: ["blocs-empilage-arc-en-ciel-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:12-18-mois","age:18-24-mois","matiere:bois","dev:motricite-fine","dev:sensoriel","best-seller"],
    rating: {"value":5,"count":156},
  },
  {
    handle: "puzzle-bois-animaux-ferme",
    price: 24.9,
    availableForSale: false,
    comingSoon: true,
    images: ["puzzle-bois-animaux-ferme-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:18-24-mois","age:24-36-mois","matiere:bois","dev:langage","dev:motricite-fine","best-seller"],
    rating: {"value":4.5,"count":112},
  },
  {
    handle: "busy-board-maison-activites",
    price: 59,
    compareAt: 69,
    availableForSale: false,
    comingSoon: true,
    images: ["busy-board-maison-activites-1-master.webp"],
    tags: ["categorie:vie-pratique","age:24-36-mois","age:3-6-ans","matiere:bois","matiere:metal","dev:autonomie","dev:concentration","promo"],
    rating: {"value":4.5,"count":89},
  },
  {
    handle: "arc-en-ciel-bois",
    price: 89,
    availableForSale: false,
    comingSoon: true,
    images: ["arc-en-ciel-bois-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:18-24-mois","age:24-36-mois","age:3-6-ans","matiere:bois","dev:sensoriel","dev:concentration","best-seller"],
    rating: {"value":4.5,"count":143},
  },
  {
    handle: "table-activites-multi-jeux",
    price: 89,
    availableForSale: false,
    comingSoon: true,
    images: ["table-activites-multi-jeux-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:12-18-mois","age:18-24-mois","matiere:bois","dev:motricite-fine","dev:concentration"],
    rating: {"value":4.5,"count":76},
  },
  {
    handle: "cylindres-encastrer-montessori",
    price: 34.9,
    availableForSale: false,
    comingSoon: true,
    images: ["cylindres-encastrer-montessori-1-master.webp"],
    tags: ["categorie:sensoriel","age:24-36-mois","age:3-6-ans","matiere:bois","dev:concentration","dev:motricite-fine"],
    rating: {"value":4.5,"count":64},
  },
  {
    handle: "planche-equilibre",
    price: 49.9,
    availableForSale: false,
    comingSoon: true,
    images: ["planche-equilibre-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:24-36-mois","age:3-6-ans","matiere:bois","dev:motricite-fine","dev:autonomie"],
    rating: {"value":4.5,"count":72},
  },
  {
    handle: "xylophone-bois",
    price: 29.9,
    availableForSale: false,
    comingSoon: true,
    images: ["xylophone-bois-1-master.webp"],
    tags: ["categorie:sensoriel","age:12-18-mois","age:18-24-mois","matiere:bois","matiere:metal","dev:sensoriel","dev:langage"],
    rating: {"value":4.5,"count":36},
  },
  {
    handle: "bac-transfert",
    price: 19.9,
    availableForSale: false,
    comingSoon: true,
    images: ["bac-transfert-1-master.webp"],
    tags: ["categorie:vie-pratique","age:18-24-mois","age:24-36-mois","matiere:bois","dev:motricite-fine","dev:autonomie"],
    rating: {"value":5,"count":28},
  },
  {
    handle: "cuisine-bois",
    price: 169,
    availableForSale: false,
    comingSoon: true,
    images: ["cuisine-bois-1-master.webp"],
    tags: ["categorie:vie-pratique","age:24-36-mois","age:3-6-ans","matiere:bois","dev:autonomie","dev:langage","mobilier"],
    rating: {"value":4.5,"count":41},
  },
  {
    handle: "tour-rose-montessori",
    price: 79,
    availableForSale: false,
    comingSoon: true,
    images: ["tour-rose-montessori-1-master.webp"],
    tags: ["categorie:sensoriel","age:24-36-mois","age:3-6-ans","matiere:bois","dev:concentration","dev:sensoriel"],
    rating: {"value":4.8,"count":54},
  },
  {
    handle: "anneaux-empilables",
    price: 22.9,
    availableForSale: false,
    comingSoon: true,
    images: ["anneaux-empilables-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:0-12-mois","age:12-18-mois","matiere:bois","dev:motricite-fine","dev:sensoriel"],
    rating: {"value":4.7,"count":61},
  },
  {
    handle: "lit-au-sol-maison",
    price: 399,
    availableForSale: false,
    comingSoon: true,
    images: ["lit-au-sol-maison-1-master.webp"],
    tags: ["categorie:vie-pratique","age:18-24-mois","age:24-36-mois","age:3-6-ans","matiere:bois","dev:autonomie","mobilier","nouveaute"],
  },
  {
    handle: "arche-motricite-pont",
    price: 149,
    availableForSale: false,
    comingSoon: true,
    images: ["arche-motricite-pont-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:12-18-mois","age:18-24-mois","age:24-36-mois","matiere:bois","dev:motricite-fine","dev:sensoriel","nouveaute"],
  },
  {
    handle: "etagere-murale-livres",
    price: 69,
    availableForSale: false,
    comingSoon: true,
    images: ["etagere-murale-livres-1-master.webp"],
    tags: ["categorie:livres-cartes","age:12-18-mois","age:18-24-mois","age:24-36-mois","age:3-6-ans","matiere:bois","dev:langage","dev:autonomie","mobilier","nouveaute"],
  },
  {
    handle: "miroir-montessori-barre",
    price: 129,
    availableForSale: false,
    comingSoon: true,
    images: ["miroir-montessori-barre-1-master.webp"],
    tags: ["categorie:sensoriel","age:0-12-mois","age:12-18-mois","matiere:bois","dev:sensoriel","dev:motricite-fine","mobilier","nouveaute"],
  },
  {
    handle: "chevalet-double-face",
    price: 99,
    availableForSale: false,
    comingSoon: true,
    images: ["chevalet-double-face-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:24-36-mois","age:3-6-ans","matiere:bois","dev:langage","dev:concentration","mobilier","nouveaute"],
  },
  {
    handle: "bureau-evolutif-enfant",
    price: 189,
    availableForSale: false,
    comingSoon: true,
    images: ["bureau-evolutif-enfant-1-master.webp"],
    tags: ["categorie:vie-pratique","age:3-6-ans","matiere:bois","dev:autonomie","dev:concentration","mobilier","nouveaute"],
  },
  {
    handle: "circuit-billes-modulaire",
    price: 59,
    availableForSale: false,
    comingSoon: true,
    images: ["circuit-billes-modulaire-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:24-36-mois","age:3-6-ans","matiere:bois","dev:concentration","dev:motricite-fine","nouveaute"],
  },
  {
    handle: "horloge-apprentissage",
    price: 29.9,
    availableForSale: false,
    comingSoon: true,
    images: ["horloge-apprentissage-1-master.webp"],
    tags: ["categorie:sensoriel","age:3-6-ans","matiere:bois","dev:concentration","dev:langage","nouveaute"],
  },
  {
    handle: "boulier-bois",
    price: 39.9,
    availableForSale: false,
    comingSoon: true,
    images: ["boulier-bois-1-master.webp"],
    tags: ["categorie:sensoriel","age:24-36-mois","age:3-6-ans","matiere:bois","matiere:metal","dev:concentration","dev:motricite-fine","nouveaute"],
  },
  {
    handle: "etabli-enfant-outils",
    price: 119,
    availableForSale: false,
    comingSoon: true,
    images: ["etabli-enfant-outils-1-master.webp"],
    tags: ["categorie:vie-pratique","age:24-36-mois","age:3-6-ans","matiere:bois","dev:motricite-fine","dev:autonomie","nouveaute"],
  },
  {
    handle: "cadres-habillage-montessori",
    price: 44.9,
    availableForSale: false,
    comingSoon: true,
    images: ["cadres-habillage-montessori-1-master.webp"],
    tags: ["categorie:vie-pratique","age:24-36-mois","age:3-6-ans","matiere:bois","matiere:tissu","dev:autonomie","dev:motricite-fine","nouveaute"],
  },
  {
    handle: "cartes-nomenclature-bois",
    price: 24.9,
    availableForSale: false,
    comingSoon: true,
    images: ["cartes-nomenclature-bois-1-master.webp"],
    tags: ["categorie:livres-cartes","age:24-36-mois","age:3-6-ans","matiere:bois","dev:langage","dev:concentration","nouveaute"],
  },
  {
    handle: "matelas-bassinette",
    price: 149,
    availableForSale: false,
    comingSoon: true,
    images: ["matelas-bassinette-1-master.webp"],
    tags: ["categorie:vie-pratique","age:0-12-mois","age:12-18-mois","age:18-24-mois","matiere:tissu","dev:autonomie","nouveaute"],
  },
  {
    handle: "bacs-rangement-tissu",
    price: 39.9,
    availableForSale: false,
    comingSoon: true,
    images: ["bacs-rangement-tissu-1-master.webp"],
    tags: ["categorie:vie-pratique","age:12-18-mois","age:18-24-mois","age:24-36-mois","age:3-6-ans","matiere:tissu","dev:autonomie","nouveaute"],
  },
  {
    handle: "chien-a-tirer",
    price: 34.9,
    availableForSale: false,
    comingSoon: true,
    images: ["chien-a-tirer-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:12-18-mois","age:18-24-mois","matiere:bois","dev:motricite-fine","dev:langage","nouveaute"],
  },
  {
    handle: "girafe-a-tirer",
    price: 39.9,
    availableForSale: false,
    comingSoon: true,
    images: ["girafe-a-tirer-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:12-18-mois","age:18-24-mois","matiere:bois","dev:motricite-fine","dev:langage","nouveaute"],
  },
  {
    handle: "ours-xylophone-roulettes",
    price: 54.9,
    availableForSale: false,
    comingSoon: true,
    images: ["ours-xylophone-roulettes-1-master.webp"],
    tags: ["categorie:sensoriel","age:12-18-mois","age:18-24-mois","matiere:bois","matiere:metal","dev:sensoriel","dev:motricite-fine","nouveaute"],
  },
  {
    handle: "chariot-rouleau-pousser",
    price: 44.9,
    availableForSale: false,
    comingSoon: true,
    images: ["chariot-rouleau-pousser-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:12-18-mois","age:18-24-mois","matiere:bois","dev:motricite-fine","dev:sensoriel","nouveaute"],
  },
  {
    handle: "avion-bois",
    price: 29.9,
    availableForSale: false,
    comingSoon: true,
    images: ["avion-bois-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:18-24-mois","age:24-36-mois","matiere:bois","dev:motricite-fine","dev:langage","nouveaute"],
  },
  {
    handle: "camion-echelle",
    price: 34.9,
    availableForSale: false,
    comingSoon: true,
    images: ["camion-echelle-1-master.webp"],
    tags: ["categorie:jeux-eveil","age:18-24-mois","age:24-36-mois","age:3-6-ans","matiere:bois","dev:motricite-fine","dev:langage","nouveaute"],
  },
];

const DEMO_COLLECTION_INPUTS: DemoCollection[] = [
  { handle: "0-1-an", products: ["anneaux-empilables","boite-permanence-avec-boule","xylophone-bois","table-activites-multi-jeux","miroir-montessori-barre","matelas-bassinette","plaque-naissance-gravee"] },
  { handle: "1-3-ans", products: ["tour-apprentissage-evolutive","boite-permanence-avec-boule","blocs-empilage-arc-en-ciel","puzzle-bois-animaux-ferme","busy-board-maison-activites","arc-en-ciel-bois","table-activites-multi-jeux","cylindres-encastrer-montessori","bac-transfert","xylophone-bois","triangle-pikler-pliant","arche-motricite-pont","chien-a-tirer","girafe-a-tirer","ours-xylophone-roulettes","chariot-rouleau-pousser","avion-bois","camion-echelle","bacs-rangement-tissu","puzzle-etages-superposes"] },
  { handle: "3-6-ans", products: ["cuisine-bois","tour-rose-montessori","planche-equilibre","cylindres-encastrer-montessori","busy-board-maison-activites","arc-en-ciel-bois","lit-au-sol-maison","table-deux-chaises","bureau-evolutif-enfant","chevalet-double-face","circuit-billes-modulaire","horloge-apprentissage","boulier-bois","etabli-enfant-outils","cadres-habillage-montessori","cartes-nomenclature-bois"] },
  { handle: "motricite-fine", products: ["bac-transfert","cylindres-encastrer-montessori","puzzle-bois-animaux-ferme","blocs-empilage-arc-en-ciel","anneaux-empilables","puzzle-etages-superposes","circuit-billes-modulaire","etabli-enfant-outils","cadres-habillage-montessori"] },
  { handle: "vie-pratique", products: ["tour-apprentissage-evolutive","cuisine-bois","busy-board-maison-activites","bac-transfert","portemanteau-mural-nuage","bureau-evolutif-enfant","etabli-enfant-outils","cadres-habillage-montessori","bacs-rangement-tissu","table-deux-chaises"] },
  { handle: "sensoriel", products: ["tour-rose-montessori","cylindres-encastrer-montessori","boite-permanence-avec-boule","xylophone-bois","arc-en-ciel-bois","miroir-montessori-barre","horloge-apprentissage","boulier-bois","ours-xylophone-roulettes"] },
  { handle: "apprentissage", products: ["puzzle-bois-animaux-ferme","cylindres-encastrer-montessori","tour-rose-montessori","blocs-empilage-arc-en-ciel","horloge-apprentissage","boulier-bois","cartes-nomenclature-bois","puzzle-etages-superposes"] },
  { handle: "mobilier-montessori", products: ["tour-apprentissage-evolutive","cuisine-bois","lit-au-sol-maison","table-deux-chaises","bureau-evolutif-enfant","etagere-murale-livres","miroir-montessori-barre","chevalet-double-face","triangle-pikler-pliant"] },
  { handle: "idees-cadeaux", products: ["arc-en-ciel-bois","tour-apprentissage-evolutive","blocs-empilage-arc-en-ciel","planche-equilibre","plaque-naissance-gravee","chien-a-tirer","girafe-a-tirer","avion-bois","ours-xylophone-roulettes"] },
  { handle: "promotions", products: ["busy-board-maison-activites"] },
];

function buildProduct(
  input: DemoInput,
  index: number,
  copy: ProductCopy
): Product {
  const {
    handle,
    price,
    compareAt,
    images,
    tags,
    rating,
    availableForSale = true,
    comingSoon = false,
    options = [],
  } = input;

  const { title, description, highlights, dimensionsHtml } = copy;

  // An option's label and its values are copy; only the price deltas are data.
  const localized = options.map((option) => ({
    ...option,
    name: copy.options?.[option.key]?.name ?? option.key,
    values: copy.options?.[option.key]?.values ?? [],
  }));

  const productOptions: ProductOption[] = localized.map((option, i) => ({
    id: `gid://demo/ProductOption/${index}-${i}`,
    name: option.name,
    values: option.values,
  }));

  // Cartesian product of the option values, mirroring how Shopify materialises
  // one variant per combination.
  const combinations = productOptions.reduce<
    { name: string; value: string }[][]
  >(
    (acc, option) =>
      acc.flatMap((partial) =>
        option.values.map((value) => [
          ...partial,
          { name: option.name, value },
        ])
      ),
    [[]]
  );

  const variants: ProductVariant[] = combinations.map((selectedOptions, i) => {
    const delta = selectedOptions.reduce((total, selection) => {
      const option = localized.find((entry) => entry.name === selection.name);
      const position = option?.values.indexOf(selection.value) ?? -1;
      return total + (option?.priceDeltas?.[position] ?? 0);
    }, 0);

    return {
      id: `gid://demo/ProductVariant/${handle}-${i}`,
      title:
        selectedOptions.map((option) => option.value).join(" / ") ||
        DEFAULT_OPTION,
      availableForSale,
      selectedOptions,
      price: money(price + delta),
    };
  });

  const descriptionHtml = `<p>${description}</p><ul>${highlights
    .map((highlight) => `<li>${highlight}</li>`)
    .join("")}</ul>`;

  return {
    id: `gid://demo/Product/${handle}`,
    handle,
    availableForSale,
    comingSoon,
    title,
    description,
    descriptionHtml,
    options: productOptions,
    priceRange: {
      minVariantPrice: money(price),
      maxVariantPrice: money(
        Math.max(
          price,
          ...variants.map((v) => Number.parseFloat(v.price.amount))
        )
      ),
    },
    compareAtPriceRange: compareAt
      ? { minVariantPrice: money(compareAt) }
      : undefined,
    variants,
    featuredImage: image(images[0]!, title),
    images: images.map((file) => image(file, title)),
    seo: { title, description },
    tags,
    updatedAt: UPDATED_AT,
    rating,
    dimensionsHtml,
  };
}

/**
 * Reads the demo copy for the active request locale. Every accessor below is
 * async for this reason alone — the catalogue itself is static.
 */
async function demoCopy() {
  const t = await getTranslations("Demo");

  return {
    products: t.raw("products") as Record<string, ProductCopy>,
    collections: t.raw("collections") as Record<string, CollectionCopy>,
    reviews: t.raw("reviews") as Record<string, ProductReview[]>,
    genericReviews: t.raw("genericReviews") as ProductReview[],
  };
}

/**
 * Handles alone, with no copy — `generateStaticParams` runs at build time,
 * outside any request, so it cannot reach for the active locale.
 *
 * Coming-soon handles stay in the list even though their page only redirects:
 * this route cannot render on demand under `cacheComponents` — `params` is
 * runtime data there — so a handle missing from here is served as a 500. The
 * redirect is baked at build time instead.
 */
export function demoProductHandles(): string[] {
  return DEMO_INPUTS.map((input) => input.handle);
}

export function demoCollectionHandles(): string[] {
  return DEMO_COLLECTION_INPUTS.map((input) => input.handle);
}

export async function demoProducts(): Promise<Product[]> {
  const { products } = await demoCopy();

  return DEMO_INPUTS.map((input, index) =>
    buildProduct(input, index, products[input.handle]!)
  );
}

export async function demoProduct(handle: string): Promise<Product | undefined> {
  return (await demoProducts()).find((product) => product.handle === handle);
}

export async function demoCollections(): Promise<Collection[]> {
  const { collections } = await demoCopy();

  return DEMO_COLLECTION_INPUTS.map((input) => {
    const copy = collections[input.handle]!;

    return {
      handle: input.handle,
      title: copy.title,
      description: copy.description,
      seo: { title: copy.title, description: copy.description },
      updatedAt: UPDATED_AT,
      path: `/shop/${input.handle}`,
    };
  });
}

export async function demoCollectionProducts(
  handle: string
): Promise<Product[]> {
  const input = DEMO_COLLECTION_INPUTS.find(
    (entry) => entry.handle === handle
  );

  if (!input) {
    return [];
  }

  const products = await demoProducts();

  return input.products
    .map((productHandle) =>
      products.find((product) => product.handle === productHandle)
    )
    .filter((product): product is Product => Boolean(product));
}

/**
 * Reviews are not part of the Shopify Storefront API — a shop needs a reviews
 * app for them. These sample reviews only ever surface in demo mode.
 */
export async function demoReviews(handle: string): Promise<ProductReview[]> {
  const { reviews, genericReviews } = await demoCopy();

  return reviews[handle] ?? genericReviews;
}
