"use server";

import { getLocale, getTranslations } from "next-intl/server";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  addToCart,
  createCart,
  getCart,
  isShopifyConfigured,
  removeFromCart,
  updateCart,
} from "@/lib/shopify";

/**
 * Reads the visitor's cart. Called from the client on hydration, which is what
 * keeps `cookies()` out of the prerendered shell — see `CartProvider`.
 */
export async function readCart() {
  return getCart();
}

export async function addItem(
  _prevState: unknown,
  payload: { selectedVariantId: string | undefined; quantity?: number }
) {
  const t = await getTranslations("Product");
  const { selectedVariantId, quantity = 1 } = payload;

  if (!selectedVariantId) {
    return t("cannotAdd");
  }

  try {
    await addToCart([{ merchandiseId: selectedVariantId, quantity }]);
    refresh();
  } catch {
    return t("cannotAdd");
  }
}

export async function removeItem(_prevState: unknown, merchandiseId: string) {
  const t = await getTranslations("Cart");

  try {
    const cart = await getCart();

    if (!cart) {
      return t("notFound");
    }

    const lineItem = cart.lines.find(
      (line) => line.merchandise.id === merchandiseId
    );

    if (lineItem && lineItem.id) {
      await removeFromCart([lineItem.id]);
      refresh();
    } else {
      return t("itemNotFound");
    }
  } catch {
    return t("cannotRemove");
  }
}

export async function updateItemQuantity(
  _prevState: unknown,
  payload: {
    merchandiseId: string;
    quantity: number;
  }
) {
  const t = await getTranslations("Cart");
  const { merchandiseId, quantity } = payload;

  try {
    const cart = await getCart();

    if (!cart) {
      return t("notFound");
    }

    const lineItem = cart.lines.find(
      (line) => line.merchandise.id === merchandiseId
    );

    if (lineItem && lineItem.id) {
      if (quantity === 0) {
        await removeFromCart([lineItem.id]);
      } else {
        await updateCart([
          {
            id: lineItem.id,
            merchandiseId,
            quantity,
          },
        ]);
      }
    } else if (quantity > 0) {
      await addToCart([{ merchandiseId, quantity }]);
    }

    refresh();
  } catch (error) {
    console.error(error);
    return t("cannotUpdate");
  }
}

/** Adds a single variant, then sends the shopper straight to checkout. */
export async function buyNow(
  _prevState: unknown,
  payload: { selectedVariantId: string | undefined; quantity?: number }
) {
  const t = await getTranslations("Product");
  const { selectedVariantId, quantity = 1 } = payload;

  if (!selectedVariantId) {
    return t("cannotAdd");
  }

  try {
    await addToCart([{ merchandiseId: selectedVariantId, quantity }]);
    refresh();
  } catch {
    return t("cannotAdd");
  }

  await redirectToCheckout();
}

export async function redirectToCheckout() {
  const cart = await getCart();

  if (!cart?.checkoutUrl) {
    return;
  }

  redirect(await localizedCheckoutUrl(cart.checkoutUrl));
}

/**
 * Checkout is hosted by Shopify, so the storefront's language has to be handed
 * over explicitly — this is the seam where a shopper would otherwise switch
 * back to the store's default language mid-purchase.
 */
async function localizedCheckoutUrl(checkoutUrl: string) {
  const locale = await getLocale();

  try {
    const url = new URL(checkoutUrl);
    url.searchParams.set("locale", locale);
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}

export async function createCartAndSetCookie() {
  // In demo mode the cart lives entirely in its own cookie, so there is no
  // Shopify cart id to hand out.
  if (!isShopifyConfigured) {
    return;
  }

  const cart = await createCart();
  (await cookies()).set("cartId", cart.id!);
}
