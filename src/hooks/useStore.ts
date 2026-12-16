import { useEffect, useMemo, useState } from 'react';
import { FREE_SHIPPING_THRESHOLD, PROMO_CODES } from '../data/catalog';
import type {
  CartItem,
  OrderCustomer,
  OrderRecord,
  PaymentMethod,
  Product,
  ProductShade,
  ShippingRegion,
} from '../types/store';

const STORAGE_CART_KEY = 'tbt_cart_v2';
const STORAGE_WISHLIST_KEY = 'tbt_wishlist_v2';
const STORAGE_ORDERS_KEY = 'tbt_orders_v2';

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useStore() {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_WISHLIST_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_ORDERS_KEY, [])
  );
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [giftWrap, setGiftWrap] = useState<boolean>(false);
  const [shippingRegion, setShippingRegion] = useState<ShippingRegion>('peninsular');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  const addToCart = (
    product: Product,
    shade: ProductShade,
    size: string,
    quantity = 1
  ) => {
    const key = `${product.id}__${shade.id}__${size}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(item.quantity + quantity, Math.max(1, shade.stock)) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          fabric: product.fabric,
          price: product.price,
          shade,
          size,
          quantity: Math.min(quantity, Math.max(1, shade.stock)),
          imageUrl: product.imageUrl,
        },
      ];
    });
  };

  const updateQuantity = (key: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(nextQty, Math.max(1, item.shade.stock)) } : item
      )
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode(null);
    setGiftWrap(false);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const applyPromoCode = (rawCode: string): { ok: boolean; message: string } => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setPromoCode(null);
      return { ok: false, message: 'Enter a promo code to apply.' };
    }
    const found = PROMO_CODES[normalized];
    if (!found) {
      return { ok: false, message: 'Code not recognised. Try TRISHA10 or BUNGA15.' };
    }
    setPromoCode(normalized);
    return { ok: true, message: `${found.label} applied.` };
  };

  const removePromoCode = () => {
    setPromoCode(null);
  };

  const summary = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const promo = promoCode ? PROMO_CODES[promoCode] : undefined;
    const rate = promo ? promo.rate : 0;
    const discountLabel = promoCode ? `Discount (${promoCode})` : null;
    const discount = rate > 0 ? Number((subtotal * rate).toFixed(2)) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const qualifiesFreeShipping = afterDiscount >= FREE_SHIPPING_THRESHOLD || itemCount === 0;
    const baseShipping = shippingRegion === 'peninsular' ? 8 : 14;
    const shippingFee = qualifiesFreeShipping ? 0 : baseShipping;
    const giftFee = giftWrap && itemCount > 0 ? 10 : 0;
    const total = Number((afterDiscount + shippingFee + giftFee).toFixed(2));
    const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);

    return {
      itemCount,
      subtotal,
      discount,
      discountLabel,
      shippingFee,
      giftFee,
      total,
      qualifiesFreeShipping,
      amountToFreeShipping,
    };
  }, [cart, promoCode, giftWrap, shippingRegion]);

  const placeOrder = (
    customer: OrderCustomer,
    paymentMethod: PaymentMethod
  ): OrderRecord => {
    const num = Math.floor(1000 + Math.random() * 9000);
    const record: OrderRecord = {
      orderNumber: `TBT-${num}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed — Preparing Parcel',
      items: [...cart],
      subtotal: summary.subtotal,
      discount: summary.discount,
      promoCode,
      shippingFee: summary.shippingFee,
      giftWrap,
      total: summary.total,
      paymentMethod,
      customer,
    };
    setOrders((prev) => [record, ...prev]);
    clearCart();
    return record;
  };

  return {
    cart,
    wishlist,
    orders,
    promoCode,
    giftWrap,
    shippingRegion,
    summary,
    setGiftWrap,
    setShippingRegion,
    addToCart,
    updateQuantity,
    removeFromCart,
    toggleWishlist,
    applyPromoCode,
    removePromoCode,
    placeOrder,
  };
}
