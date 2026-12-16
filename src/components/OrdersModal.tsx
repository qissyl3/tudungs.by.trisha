import { CheckCircle2, Package, Search, Truck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { OrderRecord } from '../types/store';

interface OrdersModalProps {
  open: boolean;
  orders: OrderRecord[];
  onClose: () => void;
}

export function OrdersModal({ open, orders, onClose }: OrdersModalProps) {
  const [lookupInput, setLookupInput] = useState('');
  const [searchedQuery, setSearchedQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setLookupInput('');
      setSearchedQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const normalizedQuery = searchedQuery.trim().toLowerCase().replace(/^#/, '');
  const matchedOrders = normalizedQuery
    ? orders.filter(
        (o) =>
          o.orderNumber.toLowerCase() === normalizedQuery ||
          o.customer.email.toLowerCase() === normalizedQuery
      )
    : orders;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchedQuery(lookupInput);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2D1D24]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Track Your Order"
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#FDF3F8] border border-[#F1C6D8] rounded-xl shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close order tracker"
          className="absolute top-5 right-5 p-2 text-[#6B4A58] hover:text-[#2D1D24] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4E868B]">
          Customer Care
        </p>
        <h2 className="font-display text-3xl text-[#2D1D24] mt-1">Track Your Order</h2>
        <p className="text-xs text-[#6B4A58] mt-1">
          Enter your Order ID (e.g. TBT-1042) or checkout email to check parcel progress.
        </p>

        {/* Order Lookup Form */}
        <form onSubmit={handleLookup} className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#8A6574] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => {
                setLookupInput(e.target.value);
                if (!e.target.value.trim()) setSearchedQuery('');
              }}
              placeholder="Order ID (e.g. TBT-4821) or email..."
              aria-label="Enter order ID or email"
              className="w-full pl-8 pr-3 py-2.5 text-xs bg-white border border-[#F1C6D8] rounded-md text-[#2D1D24] focus:outline-none focus:border-[#D1568C]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 text-xs font-semibold bg-[#D1568C] hover:bg-[#BA3E75] text-white rounded-md cursor-pointer whitespace-nowrap"
          >
            Track Order
          </button>
        </form>

        {matchedOrders.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <Package className="w-8 h-8 text-[#C78EA6] mx-auto stroke-[1.5]" />
            <p className="text-sm text-[#5C3F4C]">
              {normalizedQuery
                ? `No order matched "${searchedQuery}". Check your order number or clear the search.`
                : 'No completed orders on this device yet. Place an order from your shopping bag to track its live parcel steps here.'}
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {matchedOrders.map((order) => (
              <div
                key={order.orderNumber}
                className="bg-white border border-[#F1C6D8] rounded-lg p-5 space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#F7DCE7]">
                  <div>
                    <p className="text-sm font-semibold text-[#2D1D24] tabular-nums">
                      Order #{order.orderNumber}
                    </p>
                    <p className="text-xs text-[#6B4A58]">
                      {new Date(order.createdAt).toLocaleDateString('en-MY', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {order.customer.fullName} · {order.customer.city}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#4E868B]">{order.status}</span>
                </div>

                {/* Parcel Progress Steps */}
                <div className="grid grid-cols-3 gap-2 py-2 text-[11px]">
                  <div className="flex items-center gap-1.5 text-[#2D1D24] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D1568C] shrink-0" />
                    <span>Order Confirmed</span>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 ${
                      order.status === 'Quality Check Complete' ||
                      order.status === 'Dispatched with Courier'
                        ? 'text-[#2D1D24] font-medium'
                        : 'text-[#8A6574]'
                    }`}
                  >
                    <Package
                      className={`w-3.5 h-3.5 shrink-0 ${
                        order.status === 'Quality Check Complete' ||
                        order.status === 'Dispatched with Courier'
                          ? 'text-[#4E868B]'
                          : ''
                      }`}
                    />
                    <span>Quality Checked</span>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 ${
                      order.status === 'Dispatched with Courier'
                        ? 'text-[#2D1D24] font-medium'
                        : 'text-[#8A6574]'
                    }`}
                  >
                    <Truck
                      className={`w-3.5 h-3.5 shrink-0 ${
                        order.status === 'Dispatched with Courier' ? 'text-[#D1568C]' : ''
                      }`}
                    />
                    <span>Courier Dispatch</span>
                  </div>
                </div>

                <ul className="space-y-1.5 text-xs text-[#5C3F4C] pt-2 border-t border-[#F7DCE7]">
                  {order.items.map((item) => (
                    <li key={item.key} className="flex justify-between gap-4">
                      <span>
                        {item.quantity} × {item.name} ({item.shade.name})
                      </span>
                      <span className="tabular-nums text-[#2D1D24] font-medium">
                        RM {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 border-t border-[#F7DCE7] flex justify-between text-xs font-semibold text-[#2D1D24]">
                  <span>Total</span>
                  <span className="tabular-nums">RM {order.total.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
