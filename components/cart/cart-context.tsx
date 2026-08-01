"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useOptimistic,
  useState,
} from "react";

import { readCart } from "@/components/cart/actions";
import { CURRENCY_CODE } from "@/lib/market";
import type {
  Cart,
  CartItem,
  Product,
  ProductVariant,
} from "@/lib/shopify/types";

type UpdateType = "plus" | "minus" | "delete";

type CartAction =
  | {
      type: "UPDATE_ITEM";
      payload: { merchandiseId: string; updateType: UpdateType };
    }
  | {
      type: "ADD_ITEM";
      payload: { variant: ProductVariant; product: Product; quantity: number };
    };

type CartContextType = {
  cart: Cart | undefined;
  refreshCart: () => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

function calculateItemCost(quantity: number, price: string): string {
  return (Number(price) * quantity).toString();
}

function updateCartItem(
  item: CartItem,
  updateType: UpdateType
): CartItem | null {
  if (updateType === "delete") return null;

  const newQuantity =
    updateType === "plus" ? item.quantity + 1 : item.quantity - 1;
  if (newQuantity === 0) return null;

  const singleItemAmount = Number(item.cost.totalAmount.amount) / item.quantity;
  const newTotalAmount = calculateItemCost(
    newQuantity,
    singleItemAmount.toString()
  );

  return {
    ...item,
    quantity: newQuantity,
    cost: {
      ...item.cost,
      totalAmount: {
        ...item.cost.totalAmount,
        amount: newTotalAmount,
      },
    },
  };
}

function createOrUpdateCartItem(
  existingItem: CartItem | undefined,
  variant: ProductVariant,
  product: Product,
  addedQuantity: number
): CartItem {
  const quantity = (existingItem?.quantity ?? 0) + addedQuantity;
  const totalAmount = calculateItemCost(quantity, variant.price.amount);

  return {
    id: existingItem?.id,
    quantity,
    cost: {
      totalAmount: {
        amount: totalAmount,
        currencyCode: variant.price.currencyCode,
      },
    },
    merchandise: {
      id: variant.id,
      title: variant.title,
      selectedOptions: variant.selectedOptions,
      product: {
        id: product.id,
        handle: product.handle,
        title: product.title,
        featuredImage: product.featuredImage,
      },
    },
  };
}

function updateCartTotals(
  lines: CartItem[]
): Pick<Cart, "totalQuantity" | "cost"> {
  const totalQuantity = lines.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = lines.reduce(
    (sum, item) => sum + Number(item.cost.totalAmount.amount),
    0
  );
  const currencyCode = lines[0]?.cost.totalAmount.currencyCode ?? CURRENCY_CODE;

  return {
    totalQuantity,
    cost: {
      subtotalAmount: { amount: totalAmount.toString(), currencyCode },
      totalAmount: { amount: totalAmount.toString(), currencyCode },
      totalTaxAmount: { amount: "0", currencyCode },
    },
  };
}

function createEmptyCart(): Cart {
  return {
    id: undefined,
    checkoutUrl: "",
    totalQuantity: 0,
    lines: [],
    cost: {
      subtotalAmount: { amount: "0", currencyCode: CURRENCY_CODE },
      totalAmount: { amount: "0", currencyCode: CURRENCY_CODE },
      totalTaxAmount: { amount: "0", currencyCode: CURRENCY_CODE },
    },
  };
}

function cartReducer(state: Cart | undefined, action: CartAction): Cart {
  const currentCart = state || createEmptyCart();

  switch (action.type) {
    case "UPDATE_ITEM": {
      const { merchandiseId, updateType } = action.payload;
      const updatedLines = currentCart.lines
        .map((item) =>
          item.merchandise.id === merchandiseId
            ? updateCartItem(item, updateType)
            : item
        )
        .filter(Boolean) as CartItem[];

      if (updatedLines.length === 0) {
        return {
          ...currentCart,
          lines: [],
          totalQuantity: 0,
          cost: {
            ...currentCart.cost,
            totalAmount: { ...currentCart.cost.totalAmount, amount: "0" },
          },
        };
      }

      return {
        ...currentCart,
        ...updateCartTotals(updatedLines),
        lines: updatedLines,
      };
    }
    case "ADD_ITEM": {
      const { variant, product, quantity } = action.payload;
      const existingItem = currentCart.lines.find(
        (item) => item.merchandise.id === variant.id
      );
      const updatedItem = createOrUpdateCartItem(
        existingItem,
        variant,
        product,
        quantity
      );

      const updatedLines = existingItem
        ? currentCart.lines.map((item) =>
            item.merchandise.id === variant.id ? updatedItem : item
          )
        : [...currentCart.lines, updatedItem];

      return {
        ...currentCart,
        ...updateCartTotals(updatedLines),
        lines: updatedLines,
      };
    }
    default:
      return currentCart;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  // The cart drawer is opened from wherever an item is added, so its state
  // lives next to the cart itself rather than inside the drawer.
  const [isCartOpen, setCartOpen] = useState(false);

  /**
   * The cart is loaded from the browser, not handed down by the layout.
   *
   * Reading the cookie on the server marks every route dynamic, which costs
   * the whole storefront its static rendering — for a value that is
   * per-visitor and never indexed. This is the one place in the app where a
   * component does set state from an effect, and it is the case the rule was
   * never about: synchronising with an external store on mount. The
   * alternatives are worse — a promise created in a state initialiser either
   * renders an empty cart on the server and suspends on the client (hydration
   * mismatch) or never resolves during the prerender (the response never
   * closes). Both were tried.
   */
  const [cart, setCart] = useState<Cart | undefined>(undefined);

  /**
   * Re-reads the cart after a mutation, from the handler that ran it. The
   * server actions write a cookie and nothing on the client would otherwise
   * know: `refresh()` invalidates the router cache, but the cart no longer
   * comes through the router.
   */
  const refreshCart = useCallback(() => {
    void readCart().then(setCart);
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const value = useMemo(
    () => ({ cart, refreshCart, isCartOpen, setCartOpen }),
    [cart, refreshCart, isCartOpen]
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }

  const [optimisticCart, updateOptimisticCart] = useOptimistic(
    context.cart,
    cartReducer
  );

  const updateCartItem = useCallback(
    (merchandiseId: string, updateType: UpdateType) => {
      updateOptimisticCart({
        type: "UPDATE_ITEM",
        payload: { merchandiseId, updateType },
      });
    },
    [updateOptimisticCart]
  );

  const addCartItem = useCallback(
    (variant: ProductVariant, product: Product, quantity = 1) => {
      updateOptimisticCart({
        type: "ADD_ITEM",
        payload: { variant, product, quantity },
      });
    },
    [updateOptimisticCart]
  );

  const { isCartOpen, setCartOpen, refreshCart } = context;

  return useMemo(
    () => ({
      cart: optimisticCart,
      updateCartItem,
      addCartItem,
      refreshCart,
      isCartOpen,
      setCartOpen,
    }),
    [
      optimisticCart,
      updateCartItem,
      addCartItem,
      refreshCart,
      isCartOpen,
      setCartOpen,
    ]
  );
}
