import { Heart, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PRODUCTS } from '../data/catalog';
import type { FabricType, Product, ProductCategory, ProductShade } from '../types/store';
import { ProductCard } from './ProductCard';

export type CategoryFilter = 'All' | ProductCategory;
export type FabricFilter = 'All' | FabricType;
export type SortOption = 'featured' | 'price-asc' | 'price-desc';

interface CatalogSectionProps {
  category: CategoryFilter;
  fabric: FabricFilter;
  wishlist: string[];
  catalogProducts?: Product[];
  onCategoryChange: (cat: CategoryFilter) => void;
  onFabricChange: (fab: FabricFilter) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, shade: ProductShade, size: string) => void;
  onOpenDetail: (product: Product, initialShadeId: string) => void;
}

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Bunga Series',
  'Shimmer & Stripes',
  'Sequin Pop',
  'Classics',
];

const FABRICS: FabricFilter[] = [
  'All',
  'Floral Sheer Chiffon',
  'Lurex Stripe Chiffon',
  'Sequin Shimmer Shawl',
  'Glitter Crinkle Shawl',
];

export function CatalogSection({
  category,
  fabric,
  wishlist,
  catalogProducts,
  onCategoryChange,
  onFabricChange,
  onToggleWishlist,
  onQuickAdd,
  onOpenDetail,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const sourceProducts = catalogProducts && catalogProducts.length > 0 ? catalogProducts : PRODUCTS;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = sourceProducts.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (fabric !== 'All' && item.fabric !== fabric) return false;
      if (showSavedOnly && !wishlist.includes(item.id)) return false;
      if (q) {
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesFabric = item.fabric.toLowerCase().includes(q);
        const matchesCollection = item.collection.toLowerCase().includes(q);
        const matchesShade = item.shades.some((s) => s.name.toLowerCase().includes(q));
        if (!matchesName && !matchesFabric && !matchesCollection && !matchesShade) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [sourceProducts, category, fabric, sortBy, searchQuery, showSavedOnly, wishlist]);

  const hasActiveFilters =
    category !== 'All' || fabric !== 'All' || searchQuery.trim() !== '' || showSavedOnly;

  const resetFilters = () => {
    onCategoryChange('All');
    onFabricChange('All');
    setSearchQuery('');
    setShowSavedOnly(false);
    setSortBy('featured');
  };

  return (
    <section id="catalog" className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#F1C6D8]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E868B]">
              Products
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-[#2D1D24] mt-1.5">
              Signature Shawls &amp; Colour Drops
            </h1>
          </div>
          <p className="text-sm text-[#6B4A58] tabular-nums">
            Showing {filteredProducts.length} of {sourceProducts.length} pieces
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className="flex items-center gap-1 p-1 bg-white/80 border border-[#F1C6D8] rounded-lg overflow-x-auto"
            role="tablist"
            aria-label="Filter by hijab collection"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D1568C] text-white shadow-xs'
                      : 'text-[#6B4A58] hover:text-[#2D1D24]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-initial min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-[#8A6574] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Product..."
                aria-label="Search products"
                className="w-full pl-8 pr-8 py-2 text-xs bg-white border border-[#F1C6D8] rounded-md text-[#2D1D24] placeholder:text-[#9D7A89] focus:outline-none focus:border-[#D1568C]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B4A58] hover:text-[#2D1D24] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={fabric}
              onChange={(e) => onFabricChange(e.target.value as FabricFilter)}
              aria-label="Filter by fabric"
              className="px-3 py-2 text-xs bg-white border border-[#F1C6D8] rounded-md text-[#2D1D24] focus:outline-none focus:border-[#D1568C] cursor-pointer"
            >
              {FABRICS.map((fab) => (
                <option key={fab} value={fab}>
                  {fab === 'All' ? 'All Fabrics' : fab}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-3 py-2 text-xs bg-white border border-[#F1C6D8] rounded-md text-[#2D1D24] focus:outline-none focus:border-[#D1568C] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setShowSavedOnly((prev) => !prev)}
              aria-pressed={showSavedOnly}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                showSavedOnly
                  ? 'bg-[#D1568C] text-white border-[#D1568C]'
                  : 'bg-white text-[#2D1D24] border-[#F1C6D8] hover:border-[#D1568C]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-current' : ''}`} />
              <span>Saved ({wishlist.length})</span>
            </button>
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pt-2">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={onQuickAdd}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 px-6 text-center bg-white/90 border border-[#F1C6D8] rounded-xl mt-2">
            <p className="font-display text-2xl text-[#2D1D24]">No pieces match those filters</p>
            <p className="text-sm text-[#6B4A58] mt-2">
              Try clearing your search or switching back to all collections.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#D1568C] text-white hover:bg-[#BA3E75] rounded-md transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
