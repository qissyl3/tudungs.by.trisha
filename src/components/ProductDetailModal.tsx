import { Heart, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product, ProductShade } from '../types/store';

interface ProductDetailModalProps {
  product: Product | null;
  initialShadeId?: string;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToBag: (product: Product, shade: ProductShade, size: string, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  initialShadeId,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToBag,
}: ProductDetailModalProps) {
  const [selectedShadeId, setSelectedShadeId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [imgError, setImgError] = useState<boolean>(false);

  useEffect(() => {
    if (product) {
      setSelectedShadeId(initialShadeId ?? product.shades[0].id);
      setSelectedSize(product.sizeOptions[0]);
      setQuantity(1);
      setImgError(false);
    }
  }, [product, initialShadeId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const selectedShade =
    product.shades.find((s) => s.id === selectedShadeId) ?? product.shades[0];

  const handleAdd = () => {
    onAddToBag(product, selectedShade, selectedSize, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2D1D24]/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FDF3F8] border border-[#F1C6D8] rounded-xl shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-[#F1C6D8] flex items-center justify-center text-[#2D1D24] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Model Photo */}
        <div className="md:col-span-6 bg-white aspect-square md:aspect-auto md:min-h-[440px] overflow-hidden">
          {!imgError ? (
            <img
              src={product.imageUrl}
              alt={`${product.name} — ${selectedShade.name}`}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#FCE4EE] to-[#E6F3F3]">
              <span className="font-display text-2xl text-[#2D1D24]">{product.name}</span>
              <span className="text-xs text-[#6B4A58] mt-1">{product.fabric}</span>
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4E868B]">
                {product.collection} · {product.weightGsm}
              </p>
              <h2 id="pdp-title" className="font-display text-3xl text-[#2D1D24] mt-1">
                {product.name}
              </h2>
              <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-xl font-semibold text-[#2D1D24]">
                  RM {product.price.toFixed(2)}
                </span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#5C3F4C]">{product.description}</p>

            {/* Colour & Stock */}
            <div className="space-y-2.5 pt-3 border-t border-[#F1C6D8]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#2D1D24] flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-stone-300"
                    style={{ backgroundColor: selectedShade.hex }}
                  />
                  <span>Colour: {selectedShade.name}</span>
                </span>
                <span className="text-[#4E868B] font-medium tabular-nums">
                  {selectedShade.stock} in stock
                </span>
              </div>
            </div>

            {/* Option Selector */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#2D1D24]">Option / Cut</span>
              <div className="flex flex-wrap gap-2">
                {product.sizeOptions.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-2 text-xs font-medium border rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#D1568C] text-white border-[#D1568C]'
                          : 'bg-white text-[#2D1D24] border-[#F1C6D8] hover:border-[#D1568C]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Opacity & Breathability */}
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#F1C6D8] text-xs">
              <div>
                <span className="text-[#6B4A58] block">Opacity</span>
                <div className="mt-1 flex items-center gap-1" aria-label={`Opacity ${product.opacityRating} out of 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span
                      key={n}
                      className={`h-1.5 w-4 rounded-xs ${
                        n <= product.opacityRating ? 'bg-[#D1568C]' : 'bg-[#F1D2DF]'
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-[#2D1D24] tabular-nums font-medium">
                    {product.opacityRating}/5
                  </span>
                </div>
              </div>
              <div>
                <span className="text-[#6B4A58] block">Breathability</span>
                <div
                  className="mt-1 flex items-center gap-1"
                  aria-label={`Breathability ${product.breathabilityRating} out of 5`}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span
                      key={n}
                      className={`h-1.5 w-4 rounded-xs ${
                        n <= product.breathabilityRating ? 'bg-[#4E868B]' : 'bg-[#D6EAEB]'
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-[#2D1D24] tabular-nums font-medium">
                    {product.breathabilityRating}/5
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-[#6B4A58] leading-relaxed">
              <span className="font-semibold text-[#2D1D24]">Care:</span> {product.careInstructions}
            </p>
          </div>

          <div className="pt-4 border-t border-[#F1C6D8] flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-[#F1C6D8] bg-white rounded-md">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-2.5 text-[#2D1D24] hover:bg-[#FDF3F8] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-3.5 text-sm font-semibold tabular-nums text-[#2D1D24]">
                {quantity}
              </span>
              <button
                type="button"
                disabled={selectedShade.stock <= 0}
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, selectedShade.stock), q + 1))
                }
                aria-label="Increase quantity"
                className="p-2.5 text-[#2D1D24] hover:bg-[#FDF3F8] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={selectedShade.stock <= 0}
              onClick={handleAdd}
              className="flex-1 py-3 px-5 bg-[#D1568C] hover:bg-[#BA3E75] disabled:bg-[#D9B6C5] disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums"
            >
              {selectedShade.stock <= 0
                ? 'Out of Stock'
                : `Add To Cart · RM ${(product.price * quantity).toFixed(2)}`}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from saved' : 'Save item'}
              className="p-3 border border-[#F1C6D8] bg-white hover:border-[#D1568C] rounded-md text-[#2D1D24] cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-[#D1568C] text-[#D1568C]' : 'text-[#6B4A58]'}`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
