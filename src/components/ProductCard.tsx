import { Heart } from 'lucide-react';
import { useState } from 'react';
import type { Product, ProductShade } from '../types/store';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, shade: ProductShade, size: string) => void;
  onOpenDetail: (product: Product, initialShadeId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
  onOpenDetail,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const primaryShade = product.shades[0];

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickAdd(product, primaryShade, product.sizeOptions[0]);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group flex flex-col bg-white/95 border border-[#F1C6D8] rounded-xl overflow-hidden transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md">
      {/* Square 1:1 Model Portrait Frame matching the uploaded photos */}
      <div
        onClick={() => onOpenDetail(product, primaryShade.id)}
        className="relative aspect-square w-full bg-[#FDF3F8] overflow-hidden cursor-pointer"
      >
        {!imgError ? (
          <img
            src={product.imageUrl}
            alt={`${product.name} — ${primaryShade.name}`}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FCE4EE] to-[#E6F3F3]">
            <span className="font-display text-xl text-[#2D1D24]">{product.name}</span>
            <span className="text-xs text-[#6B4A58] mt-1">{product.fabric}</span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center border border-[#F1C6D8] text-[#2D1D24] transition-colors cursor-pointer shadow-xs"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-[#D1568C] text-[#D1568C]' : 'text-[#6B4A58]'}`}
          />
        </button>
      </div>

      {/* Card Metadata + Pink Add To Cart Button */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.08em] text-[#4E868B] font-semibold">
            <span className="truncate">{product.collection}</span>
            {product.featuredTag && (
              <span className="shrink-0 text-[#BA3E75]">{product.featuredTag}</span>
            )}
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenDetail(product, primaryShade.id)}
              className="text-left text-base font-semibold text-[#2D1D24] hover:text-[#BA3E75] transition-colors cursor-pointer"
            >
              {product.name}
            </button>

            <span className="text-[15px] font-semibold text-[#2D1D24] tabular-nums shrink-0">
              RM {product.price.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-0.5 text-xs text-[#6B4A58]">
            <span
              className="w-3 h-3 rounded-full border border-stone-300 shrink-0"
              style={{ backgroundColor: primaryShade.hex }}
            />
            <span className="truncate">
              {primaryShade.name} · {product.fabric}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            disabled={primaryShade.stock <= 0}
            onClick={handleAdd}
            className="flex-1 py-2.5 px-4 bg-[#D1568C] hover:bg-[#BA3E75] disabled:bg-[#D9B6C5] disabled:cursor-not-allowed text-white text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            {primaryShade.stock <= 0 ? 'Out of Stock' : justAdded ? 'Added to Bag' : 'Add To Cart'}
          </button>
          <button
            type="button"
            onClick={() => onOpenDetail(product, primaryShade.id)}
            className="py-2.5 px-3 bg-[#FDF3F8] hover:bg-[#F8DCE9] text-[#6B4A58] hover:text-[#2D1D24] border border-[#F1C6D8] text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
