export type Maybe<T> = T | null;

export type Connection<T> = {
  edges: Array<Edge<T>>;
};

export type Edge<T> = {
  node: T;
};

export type Cart = Omit<ShopifyCart, "lines"> & {
  lines: CartItem[];
};

export type CartProduct = {
  id: string;
  handle: string;
  title: string;
  featuredImage: Image;
};

export type CartItem = {
  id: string | undefined;
  quantity: number;
  cost: {
    totalAmount: Money;
  };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: {
      name: string;
      value: string;
    }[];
    product: CartProduct;
  };
};

export type Collection = ShopifyCollection & {
  path: string;
};

export type Image = {
  url: string;
  altText: string;
  width: number;
  height: number;
};

export type Menu = {
  title: string;
  path: string;
};

export type Money = {
  amount: string;
  currencyCode: string;
};

export type Page = {
  id: string;
  title: string;
  handle: string;
  body: string;
  bodySummary: string;
  seo?: SEO;
  createdAt: string;
  updatedAt: string;
};

/**
 * Aggregate star rating. Sourced from the `reviews.rating` metafields, so it is
 * absent on shops without a reviews app — the UI must treat it as optional.
 */
export type Rating = {
  value: number;
  count: number;
};

export type ProductReview = {
  id: string;
  author: string;
  rating: number;
  title?: string;
  body: string;
  createdAt: string;
  verified: boolean;
};

export type Product = Omit<ShopifyProduct, "variants" | "images"> & {
  variants: ProductVariant[];
  images: Image[];
  rating?: Rating;
  /**
   * Dimensions and materials, ready to render. Like `rating`, this belongs to a
   * metafield (`specs.dimensions_html`) rather than the core product, so it is
   * absent on most items and the tab falls back to generic copy.
   */
  dimensionsHtml?: string;
  /**
   * Produit annoncé mais pas encore lançable. À distinguer d'une rupture :
   * `availableForSale: false` seul affiche « Rupture de stock », ce qui laisse
   * croire au client que le produit revient sous peu. Un lit d'enfant en
   * attente de certification n'est pas épuisé — il n'existe pas encore.
   * Metafield `launch.coming_soon` côté Shopify.
   */
  comingSoon?: boolean;
};

export type ProductOption = {
  id: string;
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: {
    name: string;
    value: string;
  }[];
  price: Money;
};

export type SEO = {
  title: string;
  description: string;
};

export type Metafield = Maybe<{
  key: string;
  value: string;
}>;

export type ShopifyCart = {
  id: string | undefined;
  checkoutUrl: string;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount: Money;
  };
  lines: Connection<CartItem>;
  totalQuantity: number;
};

export type ShopifyCollection = {
  handle: string;
  title: string;
  description: string;
  image?: Maybe<Image>;
  seo: SEO;
  updatedAt: string;
};

export type ShopifyProduct = {
  id: string;
  handle: string;
  availableForSale: boolean;
  title: string;
  description: string;
  descriptionHtml: string;
  options: ProductOption[];
  priceRange: {
    maxVariantPrice: Money;
    minVariantPrice: Money;
  };
  compareAtPriceRange?: {
    minVariantPrice: Money;
  };
  variants: Connection<ProductVariant>;
  featuredImage: Image;
  images: Connection<Image>;
  metafields?: Metafield[];
  seo: SEO;
  tags: string[];
  updatedAt: string;
};

export type ShopifyCartOperation = {
  data: {
    cart: ShopifyCart;
  };
  variables: {
    cartId: string;
  };
};

export type ShopifyCreateCartOperation = {
  data: { cartCreate: { cart: ShopifyCart } };
};

export type ShopifyAddToCartOperation = {
  data: {
    cartLinesAdd: {
      cart: ShopifyCart;
    };
  };
  variables: {
    cartId: string;
    lines: {
      merchandiseId: string;
      quantity: number;
    }[];
  };
};

export type ShopifyRemoveFromCartOperation = {
  data: {
    cartLinesRemove: {
      cart: ShopifyCart;
    };
  };
  variables: {
    cartId: string;
    lineIds: string[];
  };
};

export type ShopifyUpdateCartOperation = {
  data: {
    cartLinesUpdate: {
      cart: ShopifyCart;
    };
  };
  variables: {
    cartId: string;
    lines: {
      id: string;
      merchandiseId: string;
      quantity: number;
    }[];
  };
};

export type ShopifyCollectionOperation = {
  data: {
    collection: ShopifyCollection;
  };
  variables: {
    handle: string;
  };
};

export type ShopifyCollectionProductsOperation = {
  data: {
    collection: {
      products: Connection<ShopifyProduct>;
    };
  };
  variables: {
    handle: string;
    reverse?: boolean;
    sortKey?: string;
  };
};

export type ShopifyCollectionsOperation = {
  data: {
    collections: Connection<ShopifyCollection>;
  };
};

export type ShopifyMenuOperation = {
  data: {
    menu?: {
      items: {
        title: string;
        url: string;
      }[];
    };
  };
  variables: {
    handle: string;
  };
};

export type MailingAddress = {
  id: string;
  firstName: Maybe<string>;
  lastName: Maybe<string>;
  company: Maybe<string>;
  address1: Maybe<string>;
  address2: Maybe<string>;
  city: Maybe<string>;
  province: Maybe<string>;
  zip: Maybe<string>;
  country: Maybe<string>;
  phone: Maybe<string>;
};

export type OrderLineItem = {
  title: string;
  quantity: number;
  variant: Maybe<{ image: Maybe<Image> }>;
};

export type ShopifyOrder = {
  id: string;
  orderNumber: number;
  processedAt: string;
  financialStatus: Maybe<string>;
  fulfillmentStatus: Maybe<string>;
  statusUrl: string;
  totalPriceV2: Money;
  lineItems: Connection<OrderLineItem>;
};

export type Order = Omit<ShopifyOrder, "lineItems" | "totalPriceV2"> & {
  totalPrice: Money;
  lineItems: OrderLineItem[];
};

export type ShopifyCustomer = {
  id: string;
  firstName: Maybe<string>;
  lastName: Maybe<string>;
  displayName: string;
  email: Maybe<string>;
  phone: Maybe<string>;
  defaultAddress: Maybe<MailingAddress>;
  orders: Connection<ShopifyOrder>;
};

export type Customer = Omit<ShopifyCustomer, "orders"> & {
  orders: Order[];
};

export type ShopifyCustomerOperation = {
  data: { customer: Maybe<ShopifyCustomer> };
  variables: { customerAccessToken: string };
};

/** Shape returned by the Storefront customer mutations on a rejected input. */
export type CustomerUserError = {
  code: Maybe<string>;
  field: Maybe<string[]>;
  message: string;
};

export type CustomerAccessToken = {
  accessToken: string;
  expiresAt: string;
};

export type ShopifyCustomerCreateOperation = {
  data: {
    customerCreate: {
      customer: Maybe<{ id: string }>;
      customerUserErrors: CustomerUserError[];
    };
  };
  variables: {
    input: {
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
      acceptsMarketing?: boolean;
    };
  };
};

export type ShopifyCustomerAccessTokenCreateOperation = {
  data: {
    customerAccessTokenCreate: {
      customerAccessToken: Maybe<CustomerAccessToken>;
      customerUserErrors: CustomerUserError[];
    };
  };
  variables: { input: { email: string; password: string } };
};

export type ShopifyCustomerRecoverOperation = {
  data: {
    customerRecover: {
      customerUserErrors: CustomerUserError[];
    };
  };
  variables: { email: string };
};

export type ShopifyPageOperation = {
  data: { pageByHandle: Page };
  variables: { handle: string };
};

export type ShopifyPagesOperation = {
  data: {
    pages: Connection<Page>;
  };
};

export type ShopifyProductOperation = {
  data: { product: ShopifyProduct };
  variables: {
    handle: string;
  };
};

export type ShopifyProductRecommendationsOperation = {
  data: {
    productRecommendations: ShopifyProduct[];
  };
  variables: {
    productId: string;
  };
};

export type ShopifyProductsOperation = {
  data: {
    products: Connection<ShopifyProduct>;
  };
  variables: {
    query?: string;
    reverse?: boolean;
    sortKey?: string;
  };
};
