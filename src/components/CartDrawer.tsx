import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FREE_SHIPPING_THRESHOLD } from '../data/catalog';
import type { CartItem, ShippingRegion } from '../types/store';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  promoCode: string | null;
  giftWrap: boolean;
  shippingRegion: ShippingRegion;
  summary: {
    itemCount: number;
    subtotal: number;
    discount: number;
    discountLabel: string | null;
    shippingFee: number;
    giftFee: number;
    total: number;
    qualifiesFreeShipping: boolean;
    amountToFreeShipping: number;
  };
  onClose: () => void;
  onUpdateQuantity: (key: string, nextQty: number) => void;
  onRemoveItem: (key: string) => void;
  onApplyPromo: (code: string) => { ok: boolean; message: string };
  onRemovePromo: () => void;
  onToggleGiftWrap: (val: boolean) => void;
  onChangeRegion: (region: ShippingRegion) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  open,
  cart,
  promoCode,
  giftWrap,
  shippingRegion,
  summary,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyPromo,
  onRemovePromo,
  onToggleGiftWrap,
  onChangeRegion,
  onProceedToCheckout,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const progressPct = Math.min(
    100,
    Math.round(((summary.subtotal - summary.discount) / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyPromo(promoInput);
    setPromoFeedback(res);
    if (res.ok) {
      setPromoInput('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2D1D24]/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <aside
        className="w-full max-w-md bg-[#FDF3F8] h-full flex flex-col border-l border-[#F1C6D8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#F1C6D8] flex items-center justify-between bg-white/80">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#2D1D24]">Shopping Bag</h2>
            <p className="text-xs text-[#6B4A58] tabular-nums">
              {summary.itemCount} {summary.itemCount === 1 ? 'piece' : 'pieces'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 text-[#6B4A58] hover:text-[#2D1D24] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cart.length > 0 && (
          <div className="px-6 py-3 bg-[#FBE4EF] border-b border-[#F1C6D8]">
            <p className="text-xs text-[#2D1D24] tabular-nums">
              {summary.qualifiesFreeShipping ? (
                <span className="font-semibold text-[#4E868B]">
                  Complimentary Malaysia-wide shipping unlocked!
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="font-semibold">
                    RM {summary.amountToFreeShipping.toFixed(2)}
                  </strong>{' '}
                  more for complimentary shipping.
                </span>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full bg-white rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#D1568C] to-[#5E9599] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-8 h-8 text-[#C78EA6] stroke-[1.5]" />
              <p className="font-display text-2xl text-[#2D1D24] mt-4">Your bag is empty</p>
              <p className="text-sm text-[#6B4A58] mt-1.5 max-w-xs">
                Explore our Bunga Series, Lurex Stripes, and Sequin Pop hijabs to add your favourite
                shades.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 text-xs font-semibold bg-[#D1568C] text-white hover:bg-[#BA3E75] rounded-md cursor-pointer"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[#F1C6D8]">
                {cart.map((item) => (
                  <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                    <div className="w-20 aspect-square bg-white shrink-0 overflow-hidden rounded-lg border border-[#F1C6D8]">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#2D1D24] truncate">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#9D7A89] hover:text-[#BA3E75] p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#5C3F4C]">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-stone-300 shrink-0"
                            style={{ backgroundColor: item.shade.hex }}
                          />
                          <span className="truncate">{item.shade.name}</span>
                        </div>
                        <p className="text-xs text-[#6B4A58] mt-0.5 truncate">{item.size}</p>
                      </div>

                      <div className="pt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#F1C6D8] bg-white rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                            aria-label="Decrease item quantity"
                            className="p-1.5 text-[#2D1D24] hover:bg-[#FDF3F8] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                            aria-label="Increase item quantity"
                            className="p-1.5 text-[#2D1D24] hover:bg-[#FDF3F8] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#2D1D24] tabular-nums">
                          RM {(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#F1C6D8] space-y-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => onToggleGiftWrap(e.target.checked)}
                    className="mt-0.5 accent-[#D1568C]"
                  />
                  <span className="text-xs text-[#2D1D24] leading-relaxed">
                    Add pastel ribbon gift box &amp; card{' '}
                    <span className="text-[#6B4A58] tabular-nums">(+ RM 10.00)</span>
                  </span>
                </label>

                <div className="space-y-1.5">
                  <label
                    htmlFor="shipping-region-select"
                    className="block text-xs font-semibold text-[#2D1D24]"
                  >
                    Delivery Region
                  </label>
                  <select
                    id="shipping-region-select"
                    value={shippingRegion}
                    onChange={(e) => onChangeRegion(e.target.value as ShippingRegion)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#F1C6D8] rounded-md text-[#2D1D24] cursor-pointer"
                  >
                    <option value="peninsular">Peninsular Malaysia (RM 8.00 · Free RM 100+)</option>
                    <option value="east">Sabah &amp; Sarawak (RM 14.00 · Free RM 100+)</option>
                  </select>
                </div>

                <form onSubmit={handlePromoSubmit} className="space-y-1.5">
                  <label
                    htmlFor="promo-code-input"
                    className="block text-xs font-semibold text-[#2D1D24]"
                  >
                    Promo Code
                  </label>
                  {promoCode ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-white border border-[#F1C6D8] rounded-md text-xs">
                      <span className="font-semibold text-[#4E868B]">
                        Code applied: {promoCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onRemovePromo();
                          setPromoFeedback(null);
                        }}
                        className="text-[#BA3E75] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Try TRISHA10 or BUNGA15"
                        className="flex-1 px-3 py-2 text-xs bg-white border border-[#F1C6D8] rounded-md text-[#2D1D24] focus:outline-none focus:border-[#D1568C]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold bg-white border border-[#F1C6D8] hover:border-[#D1568C] text-[#BA3E75] rounded-md cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  {promoFeedback && (
                    <p
                      className={`text-xs ${
                        promoFeedback.ok ? 'text-[#4E868B]' : 'text-[#BA3E75]'
                      }`}
                    >
                      {promoFeedback.message}
                    </p>
                  )}
                </form>
              </div>
            </>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#F1C6D8] space-y-4">
            <dl className="space-y-1.5 text-xs text-[#5C3F4C]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular-nums text-[#2D1D24]">RM {summary.subtotal.toFixed(2)}</dd>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-[#4E868B] font-medium">
                  <dt>{summary.discountLabel ?? `Discount (${promoCode})`}</dt>
                  <dd className="tabular-nums">- RM {summary.discount.toFixed(2)}</dd>
                </div>
              )}
              {summary.giftFee > 0 && (
                <div className="flex justify-between">
                  <dt>Pastel Ribbon Gift Box</dt>
                  <dd className="tabular-nums text-[#2D1D24]">RM {summary.giftFee.toFixed(2)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd className="tabular-nums text-[#2D1D24]">
                  {summary.shippingFee === 0 ? 'Complimentary' : `RM ${summary.shippingFee.toFixed(2)}`}
                </dd>
              </div>
              <div className="pt-2 border-t border-[#F7DCE7] flex justify-between text-sm font-semibold text-[#2D1D24]">
                <dt>Total</dt>
                <dd className="tabular-nums">RM {summary.total.toFixed(2)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3.5 px-5 bg-[#D1568C] hover:bg-[#BA3E75] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
