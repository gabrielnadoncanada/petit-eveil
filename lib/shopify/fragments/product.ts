import imageFragment from "./image";
import seoFragment from "./seo";

/**
 * `reviews.rating` / `reviews.rating_count` are the metafields written by the
 * Shopify Product Reviews app. They are optional: when the shop has no reviews
 * app installed the identifiers simply resolve to `null` and the star ratings
 * stay hidden in the UI.
 */
const productFragment = /* GraphQL */ `
  fragment product on Product {
    id
    handle
    availableForSale
    title
    description
    descriptionHtml
    options {
      id
      name
      values
    }
    priceRange {
      maxVariantPrice {
        amount
        currencyCode
      }
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    variants(first: 250) {
      edges {
        node {
          id
          title
          availableForSale
          selectedOptions {
            name
            value
          }
          price {
            amount
            currencyCode
          }
        }
      }
    }
    featuredImage {
      ...image
    }
    images(first: 20) {
      edges {
        node {
          ...image
        }
      }
    }
    metafields(
      identifiers: [
        { namespace: "reviews", key: "rating" }
        { namespace: "reviews", key: "rating_count" }
      ]
    ) {
      key
      value
    }
    seo {
      ...seo
    }
    tags
    updatedAt
  }
  ${imageFragment}
  ${seoFragment}
`;

export default productFragment;
