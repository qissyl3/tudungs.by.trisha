import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  CartItem,
  OrderCustomer,
  OrderRecord,
  PaymentMethod,
  ShippingRegion,
} from '../types/store';

interface CheckoutModalProps {
  open: boolean;
  cart: CartItem[];
  shippingRegion: ShippingRegion;
  giftWrap: boolean;
  employeeDefaults?: {
    fullName: string;
    email: string;
  } | null;
  summary: {
    subtotal: number;
    discount: number;
    discountLabel: string | null;
    shippingFee: number;
    giftFee: number;
    total: number;
  };
  onClose: () => void;
  onChangeRegion: (region: ShippingRegion) => void;
  onPlaceOrder: (customer: OrderCustomer, paymentMethod: PaymentMethod) => OrderRecord;
}

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; note: string }[] = [
  { id: 'fpx', label: 'FPX Online Banking', note: 'Maybank2u, CIMB Clicks, RHB, Bank Islam' },
  { id: 'card', label: 'Credit / Debit Card', note: 'Visa or Mastercard · Instant verification' },
  { id: 'cod', label: 'Cash on Delivery (COD)', note: 'Pay courier in cash upon parcel arrival' },
];

export function CheckoutModal({
  open,
  cart,
  shippingRegion,
  giftWrap,
  employeeDefaults,
  summary,
  onClose,
  onChangeRegion,
  onPlaceOrder,
}: CheckoutModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postcode, setPostcode] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('fpx');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmedOrder(null);
      setErrorMsg(null);
      return;
    }
    if (employeeDefaults) {
      setFullName((prev) => prev || employeeDefaults.fullName);
      setEmail((prev) => prev || employeeDefaults.email);
    }
  }, [open, employeeDefaults]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !postcode.trim()
    ) {
      setErrorMsg('Please complete all required delivery fields before confirming.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address for your order receipt.');
      return;
    }
    setErrorMsg(null);
    const order = onPlaceOrder(
      {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        postcode: postcode.trim(),
        region: shippingRegion,
        giftNote: giftNote.trim() || undefined,
      },
      paymentMethod
    );
    setConfirmedOrder(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2D1D24]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FDF3F8] border border-[#F1C6D8] rounded-xl shadow-2xl p-6 sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute top-5 right-5 p-2 text-[#6B4A58] hover:text-[#2D1D24] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedOrder ? (
          <div className="max-w-xl mx-auto py-6 space-y-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#4E868B] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4E868B]">
                  Order Receipt
                </p>
                <h2 className="font-display text-3xl text-[#2D1D24] mt-1">
                  Order #{confirmedOrder.orderNumber} Confirmed
                </h2>
                <p className="text-sm text-[#5C3F4C] mt-1">
                  Status: {confirmedOrder.status}. A confirmation has been prepared for{' '}
                  <span className="font-semibold text-[#2D1D24]">
                    {confirmedOrder.customer.email}
                  </span>
                  .
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#F1C6D8] rounded-lg p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pb-4 border-b border-[#F7DCE7]">
                <div>
                  <span className="text-[#6B4A58] block">Deliver To</span>
                  <p className="font-semibold text-[#2D1D24] mt-1">
                    {confirmedOrder.customer.fullName}
                  </p>
                  <p className="text-[#5C3F4C] mt-0.5">
                    {confirmedOrder.customer.address}, {confirmedOrder.customer.postcode}{' '}
                    {confirmedOrder.customer.city}
                  </p>
                  <p className="text-[#5C3F4C] mt-0.5">{confirmedOrder.customer.phone}</p>
                </div>
                <div>
                  <span className="text-[#6B4A58] block">Payment Method</span>
                  <p className="font-semibold text-[#2D1D24] mt-1 uppercase">
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery (Pay upon arrival)'
                      : confirmedOrder.paymentMethod === 'fpx'
                        ? 'FPX Online Banking'
                        : 'Credit / Debit Card'}
                  </p>
                  {confirmedOrder.customer.giftNote && (
                    <p className="text-[#5C3F4C] mt-2">
                      Gift Note: “{confirmedOrder.customer.giftNote}”
                    </p>
                  )}
                </div>
              </div>

              <ul className="divide-y divide-[#F7DCE7] text-xs">
                {confirmedOrder.items.map((item) => (
                  <li key={item.key} className="py-2.5 flex justify-between gap-4">
                    <span className="text-[#2D1D24]">
                      {item.quantity} × {item.name} ({item.shade.name} · {item.size})
                    </span>
                    <span className="font-semibold tabular-nums text-[#2D1D24] shrink-0">
                      RM {(item.price * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-[#F1C6D8] flex justify-between text-sm font-semibold text-[#2D1D24]">
                <span>Total {confirmedOrder.paymentMethod === 'cod' ? 'Due on Delivery' : 'Paid'}</span>
                <span className="tabular-nums">RM {confirmedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 px-5 bg-[#D1568C] hover:bg-[#BA3E75] text-white text-sm font-semibold rounded-md cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4E868B]">
                  Checkout
                </p>
                <h2 className="font-display text-3xl text-[#2D1D24] mt-1">
                  Delivery &amp; Payment
                </h2>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 bg-[#FCE4EC] border border-[#E59BB5] rounded-md text-xs text-[#8C284B] font-medium"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-name" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    Full Name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aisyah Humaira"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-email" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    Email Address
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aisyah@example.com"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    Mobile Phone (Courier Contact)
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="012-345 6789"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="chk-address" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    Street Address
                  </label>
                  <input
                    id="chk-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Unit, street, Taman / Jalan"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-city" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    City &amp; State
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Shah Alam, Selangor"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-postcode" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    Postcode
                  </label>
                  <input
                    id="chk-postcode"
                    type="text"
                    required
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="40000"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C] tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="chk-region" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                    Shipping Zone
                  </label>
                  <select
                    id="chk-region"
                    value={shippingRegion}
                    onChange={(e) => onChangeRegion(e.target.value as ShippingRegion)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                  >
                    <option value="peninsular">Peninsular Malaysia (1–3 business days)</option>
                    <option value="east">Sabah &amp; Sarawak (3–5 business days)</option>
                  </select>
                </div>

                {giftWrap && (
                  <div className="sm:col-span-2">
                    <label htmlFor="chk-gift-note" className="block text-xs font-semibold text-[#2D1D24] mb-1">
                      Handwritten Gift Card Message (Optional)
                    </label>
                    <textarea
                      id="chk-gift-note"
                      rows={2}
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Write a personal note for the gift card..."
                      className="w-full px-3 py-2 text-sm bg-white border border-[#F1C6D8] rounded-md focus:outline-none focus:border-[#D1568C]"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-2">
                <span className="block text-xs font-semibold text-[#2D1D24]">Payment Method</span>
                <div className="space-y-2">
                  {PAYMENT_OPTIONS.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3 p-3.5 bg-white border rounded-md cursor-pointer transition-colors ${
                        paymentMethod === opt.id ? 'border-[#D1568C]' : 'border-[#F1C6D8]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="mt-0.5 accent-[#D1568C]"
                      />
                      <div>
                        <span className="text-sm font-semibold text-[#2D1D24] block">
                          {opt.label}
                        </span>
                        <span className="text-xs text-[#6B4A58]">{opt.note}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white border border-[#F1C6D8] rounded-xl p-6 space-y-5 sticky top-4">
                <h3 className="font-display text-2xl text-[#2D1D24]">Order Summary</h3>

                <ul className="divide-y divide-[#F7DCE7] max-h-64 overflow-y-auto">
                  {cart.map((item) => (
                    <li key={item.key} className="py-3 flex justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-[#2D1D24]">
                          {item.quantity} × {item.name}
                        </p>
                        <p className="text-[#6B4A58] mt-0.5">
                          {item.shade.name} · {item.size}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums text-[#2D1D24] shrink-0">
                        RM {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="space-y-2 text-xs text-[#5C3F4C] pt-3 border-t border-[#F1C6D8]">
                  <div className="flex justify-between">
                    <dt>Subtotal</dt>
                    <dd className="tabular-nums text-[#2D1D24]">RM {summary.subtotal.toFixed(2)}</dd>
                  </div>
                  {summary.discount > 0 && (
                    <div className="flex justify-between text-[#4E868B] font-medium">
                      <dt>{summary.discountLabel ?? 'Promo Discount'}</dt>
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
                      {summary.shippingFee === 0
                        ? 'Complimentary'
                        : `RM ${summary.shippingFee.toFixed(2)}`}
                    </dd>
                  </div>
                  <div className="pt-3 border-t border-[#F1C6D8] flex justify-between text-base font-semibold text-[#2D1D24]">
                    <dt>Total</dt>
                    <dd className="tabular-nums">RM {summary.total.toFixed(2)}</dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 bg-[#D1568C] hover:bg-[#BA3E75] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer tabular-nums"
                >
                  Place Order · RM {summary.total.toFixed(2)}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
