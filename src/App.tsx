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
import { StaffPortalSection } from './components/StaffPortalSection';
import { StorySection } from './components/StorySection';
import { useB2EPortal } from './hooks/useB2EPortal';
import { useStore } from './hooks/useStore';
import type { PageView, Product, ProductShade } from './types/store';

function getInitialPage(): PageView {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '');
  if (hash === 'shop' || hash === 'catalog') return 'shop';
  if (hash === 'story') return 'story';
  if (hash === 'feedback') return 'feedback';
  if (hash === 'portal' || hash === 'staff') return 'portal';
  return 'home';
}

export default function App() {
  const b2e = useB2EPortal();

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

  // Merge local orders & Firestore studio orders for Track Order modal
  const combinedTrackableOrders = b2e.isEmployee
    ? [
        ...b2e.studioOrders.map((so) => ({
          ...so,
          items:
            so.items.length > 0
              ? so.items
              : so.itemLines.map((line, i) => ({
                  key: `${so.orderNumber}-${i}`,
                  productId: 'studio-item',
                  name: line,
                  fabric: 'Floral Sheer Chiffon' as const,
                  price: so.subtotal,
                  shade: { id: 'default', name: 'Studio Order', hex: '#D1568C', stock: 1 },
                  size: 'Standard',
                  quantity: 1,
                  imageUrl: '/assets/aistudio/IMG_0737_c2bbacce.jpeg',
                })),
        })),
        ...orders.filter(
          (lo) => !b2e.studioOrders.some((so) => so.orderNumber === lo.orderNumber)
        ),
      ]
    : orders;

  return (
    <div className="min-h-screen flex flex-col trisha-canvas-bg text-[#2D1D24]">
      <Navbar
        activePage={activePage}
        bagCount={summary.itemCount}
        isEmployeeSignedIn={b2e.isEmployee}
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
            catalogProducts={b2e.catalogProducts}
            onCategoryChange={setCategory}
            onFabricChange={setFabric}
            onToggleWishlist={toggleWishlist}
            onQuickAdd={handleQuickAdd}
            onOpenDetail={(product, shadeId) => setDetailState({ product, shadeId })}
          />
        )}

        {activePage === 'story' && <StorySection />}

        {activePage === 'feedback' && <FeedbackSection />}

        {activePage === 'portal' && (
          <StaffPortalSection
            authReady={b2e.authReady}
            authLoading={b2e.authLoading}
            authError={b2e.authError}
            profileChecked={b2e.profileChecked}
            firebaseUserEmail={b2e.firebaseUser?.email ?? null}
            firebaseUserName={b2e.firebaseUser?.displayName ?? null}
            isEmployee={b2e.isEmployee}
            isAdmin={b2e.isAdmin}
            currentEmployee={b2e.currentEmployee}
            selfAccessRequest={b2e.selfAccessRequest}
            directory={b2e.directory}
            accessRequests={b2e.accessRequests}
            inventoryRecords={b2e.inventoryRecords}
            studioOrders={b2e.studioOrders}
            localOrders={orders}
            notices={b2e.announcements}
            onSignIn={b2e.signInWithGoogle}
            onSignInWithCredentials={b2e.signInWithCredentials}
            onRegisterWithCredentials={b2e.registerWithCredentials}
            onSignOut={b2e.signOutEmployee}
            onBootstrapWorkspace={b2e.bootstrapAdminWorkspace}
            onSubmitAccessRequest={b2e.submitAccessRequest}
            onApproveAccessRequest={b2e.approveAccessRequest}
            onDeclineAccessRequest={b2e.declineAccessRequest}
            onUpdateMemberStatus={b2e.updateMemberStatus}
            onAdjustStock={b2e.adjustInventoryStock}
            onSaveInventoryItem={b2e.saveInventoryItem}
            onUpdateOrderStatus={b2e.updateStudioOrderStatus}
            onPostNotice={b2e.postNotice}
            onDeleteNotice={b2e.removeNotice}
          />
        )}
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
        employeeDefaults={
          b2e.currentEmployee
            ? {
                fullName: b2e.currentEmployee.displayName,
                email: b2e.currentEmployee.email,
              }
            : null
        }
        summary={summary}
        onClose={() => setCheckoutOpen(false)}
        onChangeRegion={setShippingRegion}
        onPlaceOrder={(customer, method) => {
          const order = placeOrder(customer, method);
          if (b2e.isEmployee) {
            void b2e.saveOrderToFirestore(order);
          }
          return order;
        }}
      />

      <OrdersModal
        open={ordersOpen}
        orders={combinedTrackableOrders}
        onClose={() => setOrdersOpen(false)}
      />
    </div>
  );
}
