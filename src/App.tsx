import { useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection, type CategoryFilter, type FabricFilter } from './components/CatalogSection';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OrdersModal } from './components/OrdersModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StoryAndFeedbackSection } from './components/StoryAndFeedbackSection';
import { useStore } from './hooks/useStore';
import type { Product, ProductShade } from './types/store';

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

  const [category, setCategory] = useState<CategoryFilter>('All');
  const [fabric, setFabric] = useState<FabricFilter>('All');
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [detailState, setDetailState] = useState<{
    product: Product | null;
    shadeId?: string;
  }>({ product: null });

  const handleQuickAdd = (product: Product, shade: ProductShade, size: string) => {
    addToCart(product, shade, size, 1);
    setBagOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col trisha-canvas-bg text-[#2D1D24]">
      <Navbar
        bagCount={summary.itemCount}
        onOpenBag={() => setBagOpen(true)}
        onOpenTrackOrder={() => setOrdersOpen(true)}
        onSelectCategoryLink={(cat) => {
          setCategory(cat);
          setFabric('All');
        }}
      />

      <main className="flex-1">
        <HeroSection onOpenTrackOrder={() => setOrdersOpen(true)} />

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

        <StoryAndFeedbackSection />
      </main>

      <Footer
        orderCount={orders.length}
        onSelectCategory={(cat) => {
          setCategory(cat);
          setFabric('All');
        }}
        onOpenOrders={() => setOrdersOpen(true)}
      />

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
