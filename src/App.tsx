import { useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection, type CategoryFilter, type FabricFilter } from './components/CatalogSection';
import { CheckoutModal } from './components/CheckoutModal';
import { FeedbackSection } from './components/FeedbackSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OrdersModal } from './components/OrdersModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StorySection } from './components/StorySection';
import { useStore } from './hooks/useStore';
import type { PageView, Product, ProductShade } from './types/store';

function getInitialPage(): PageView {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '');
  if (hash === 'shop' || hash === 'catalog') return 'shop';
  if (hash === 'story') return 'story';
  if (hash === 'feedback') return 'feedback';
  return 'home';
}

export default function App() {
  const {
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
  } = useStore();

  const [activePage, setActivePage] = useState<PageView>(getInitialPage);
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [fabric, setFabric] = useState<FabricFilter>('All');
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [detailState, setDetailState] = useState<{
    product: Product | null;
    shadeId?: string;
  }>({ product: null });

  const navigateTo = (page: PageView) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const nextHash = page === 'home' ? '' : `#${page}`;
      window.history.replaceState(null, '', `${window.location.pathname}${nextHash}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleQuickAdd = (product: Product, shade: ProductShade, size: string) => {
    addToCart(product, shade, size, 1);
    setBagOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col trisha-canvas-bg text-[#2D1D24]">
      <Navbar
        activePage={activePage}
        bagCount={summary.itemCount}
        onNavigate={(page) => {
          if (page === 'shop') {
            setCategory('All');
            setFabric('All');
          }
          navigateTo(page);
        }}
        onOpenBag={() => setBagOpen(true)}
        onOpenTrackOrder={() => setOrdersOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HeroSection
            onNavigate={navigateTo}
            onOpenTrackOrder={() => setOrdersOpen(true)}
          />
        )}

        {activePage === 'shop' && (
          <CatalogSection
            category={category}
            fabric={fabric}
            wishlist={wishlist}
            onCategoryChange={setCategory}
            onFabricChange={setFabric}
            onToggleWishlist={toggleWishlist}
            onQuickAdd={handleQuickAdd}
            onOpenDetail={(product, shadeId) => setDetailState({ product, shadeId })}
          />
        )}

        {activePage === 'story' && <StorySection />}

        {activePage === 'feedback' && <FeedbackSection />}
      </main>

      <Footer />

      <ProductDetailModal
        product={detailState.product}
        initialShadeId={detailState.shadeId}
        isWishlisted={detailState.product ? wishlist.includes(detailState.product.id) : false}
        onClose={() => setDetailState({ product: null })}
        onToggleWishlist={toggleWishlist}
        onAddToBag={(product, shade, size, qty) => {
          addToCart(product, shade, size, qty);
          setBagOpen(true);
        }}
      />

      <CartDrawer
        open={bagOpen}
        cart={cart}
        promoCode={promoCode}
        giftWrap={giftWrap}
        shippingRegion={shippingRegion}
        summary={summary}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        onApplyPromo={applyPromoCode}
        onRemovePromo={removePromoCode}
        onToggleGiftWrap={setGiftWrap}
        onChangeRegion={setShippingRegion}
        onProceedToCheckout={() => {
          setBagOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        cart={cart}
        shippingRegion={shippingRegion}
        giftWrap={giftWrap}
        summary={summary}
        onClose={() => setCheckoutOpen(false)}
        onChangeRegion={setShippingRegion}
        onPlaceOrder={placeOrder}
      />

      <OrdersModal
        open={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
      />
    </div>
  );
}
