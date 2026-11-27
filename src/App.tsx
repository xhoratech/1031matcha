import { useEffect, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { ScrollTrigger } from './lib/gsapSetup';
import { IntroPillar, MatchaProduct, MatchaVideoId, PRODUCTS } from './data/matchaData';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { HeaderHero } from './components/HeaderHero';
import { MatchaIntroSection } from './components/MatchaIntroSection';
import { BrewingVideoModal, PillarDetailModal } from './components/Modals';
import { OrganicBadgesFooter } from './components/OrganicBadgesFooter';
import {
  BenefitsPage,
  OrderNowPage,
  ProductDetailPage,
  WhatIsMatchaPage,
} from './components/Pages';
import { AdminPage } from './components/AdminPage';
import { ProductsGridSection } from './components/ProductsGridSection';
import { ShippingInfoModal } from './components/ShippingInfoModal';
import { TeaSetBannerSection } from './components/TeaSetBannerSection';
import { PageRoute } from './components/TopBar';
import { VideoTestimonialBand } from './components/VideoTestimonialBand';

function parseHashToRoute(hash: string): PageRoute {
  switch (hash) {
    case '#home':
    case '#homepage':
      return 'home';
    case '#what-is-matcha':
      return 'what-is-matcha';
    case '#benefits':
      return 'benefits';
    case '#order-now':
      return 'order-now';
    case '#admin':
      return 'admin';
    default:
      return 'home';
  }
}

function parseHashToProduct(hash: string): MatchaProduct | null {
  if (!hash.startsWith('#product/')) return null;
  const id = hash.slice('#product/'.length);
  return PRODUCTS.find((item) => item.id === id) ?? null;
}

function routeToHash(page: PageRoute): string {
  switch (page) {
    case 'what-is-matcha':
      return '#what-is-matcha';
    case 'benefits':
      return '#benefits';
    case 'order-now':
      return '#order-now';
    case 'admin':
      return '#admin';
    default:
      return '#home';
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('reference') || params.get('trxref');
    if (!ref) {
      window.history.replaceState(null, '', '#home');
    }
    return 'home';
  });
  const [inspectedProduct, setInspectedProduct] = useState<MatchaProduct | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('reference') || params.get('trxref');
    if (ref) return null;
    return null;
  });
  const [productReturnPage, setProductReturnPage] = useState<PageRoute>('home');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<MatchaVideoId>('how-to-make-matcha');
  const [singleVideoOnly, setSingleVideoOnly] = useState(false);
  const [selectedPillar, setSelectedPillar] = useState<IntroPillar | null>(null);
  const [toastProduct, setToastProduct] = useState<string | null>(null);
  const [shippingModalOpen, setShippingModalOpen] = useState(false);
  const [pendingPaystackReference, setPendingPaystackReference] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('reference') || params.get('trxref');
    return ref && /^[a-zA-Z0-9_-]{6,80}$/.test(ref) ? ref : null;
  });

  useEffect(() => {
    if (!pendingPaystackReference) return;
    setIsCartOpen(true);
    const cleanUrl = `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, '', cleanUrl);
  }, [pendingPaystackReference]);

  const handleOpenVideo = (
    videoId: MatchaVideoId = 'how-to-make-matcha',
    singleOnly = false
  ) => {
    setActiveVideoId(videoId);
    setSingleVideoOnly(singleOnly);
    setIsVideoOpen(true);
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleHashChange = () => {
      const productFromHash = parseHashToProduct(window.location.hash);
      if (productFromHash) {
        setInspectedProduct(productFromHash);
      } else {
        setInspectedProduct(null);
        setActivePage(parseHashToRoute(window.location.hash));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activePage, inspectedProduct]);

  useEffect(() => {
    if (!toastProduct) return;
    const timer = window.setTimeout(() => setToastProduct(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastProduct]);

  const handleNavigate = (page: PageRoute) => {
    setInspectedProduct(null);
    setActivePage(page);
    const targetHash = routeToHash(page);
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectProduct = (product: MatchaProduct, sourcePage: PageRoute = activePage) => {
    setProductReturnPage(sourcePage);
    setInspectedProduct(product);
    const targetHash = `#product/${product.id}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: MatchaProduct, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.product.id === product.id);
      if (existing) {
        return prev.map((entry) =>
          entry.product.id === product.id
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry
        );
      }
      return [...prev, { product, quantity }];
    });
    setToastProduct(quantity > 1 ? `${quantity} × ${product.name}` : product.name);
  };

  const handleOrderCollection = (product: MatchaProduct, quantity = 1) => {
    handleAddToCart(product, quantity);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <div className="min-h-screen bg-white text-[#2A2D28] flex flex-col">
      <main className="flex-1">
        {inspectedProduct ? (
          <ProductDetailPage
            product={inspectedProduct}
            activePage={productReturnPage}
            returnLabel={
              productReturnPage === 'order-now' ? 'Back to Order Matcha' : 'Back to Homepage'
            }
            onBack={() => handleNavigate(productReturnPage)}
            onNavigate={handleNavigate}
            cartCount={totalCount}
            onOpenCart={() => setIsCartOpen(true)}
            onSelectProduct={(next) => handleInspectProduct(next, productReturnPage)}
          />
        ) : (
          <>
            {activePage === 'home' && (
              <>
                <HeaderHero
                  activePage={activePage}
                  onNavigate={handleNavigate}
                  cartCount={totalCount}
                  onOpenCart={() => setIsCartOpen(true)}
                />

                <ProductsGridSection
                  onAddToCart={handleAddToCart}
                  onInspectProduct={(product) => handleInspectProduct(product, 'home')}
                />

                <MatchaIntroSection />

                <VideoTestimonialBand onOpenVideo={handleOpenVideo} />

                <TeaSetBannerSection onOrderCollection={handleOrderCollection} />
              </>
            )}

            {activePage === 'what-is-matcha' && (
              <WhatIsMatchaPage
                activePage={activePage}
                onNavigate={handleNavigate}
                cartCount={totalCount}
                onOpenCart={() => setIsCartOpen(true)}
                onOpenVideo={handleOpenVideo}
              />
            )}

            {activePage === 'benefits' && (
              <BenefitsPage
                activePage={activePage}
                onNavigate={handleNavigate}
                cartCount={totalCount}
                onOpenCart={() => setIsCartOpen(true)}
                onOpenVideo={handleOpenVideo}
              />
            )}

            {activePage === 'order-now' && (
              <OrderNowPage
                activePage={activePage}
                onNavigate={handleNavigate}
                cartCount={totalCount}
                onOpenCart={() => setIsCartOpen(true)}
                onAddToCart={handleAddToCart}
                onInspectProduct={(product) => handleInspectProduct(product, 'order-now')}
                onOpenShipping={() => setShippingModalOpen(true)}
              />
            )}

            {activePage === 'admin' && (
              <AdminPage
                activePage={activePage}
                onNavigate={handleNavigate}
                cartCount={totalCount}
                onOpenCart={() => setIsCartOpen(true)}
              />
            )}
          </>
        )}
      </main>

      <OrganicBadgesFooter onNavigate={handleNavigate} />

      {/* Added-to-Bag Toast */}
      {toastProduct && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 bg-[#222222] text-white pl-3.5 pr-4 py-2.5 shadow-xl flex items-center gap-3 border border-white/10"
        >
          <span className="w-5 h-5 rounded-full bg-[#72B628] text-white flex items-center justify-center shrink-0">
            <Check className="w-3 h-3 stroke-[2.5]" />
          </span>
          <span className="text-xs font-medium whitespace-nowrap">
            Added {toastProduct}
          </span>
          <button
            type="button"
            onClick={() => {
              setToastProduct(null);
              setIsCartOpen(true);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#72B628] hover:underline whitespace-nowrap cursor-pointer"
          >
            <ShoppingBag className="w-3 h-3" />
            View Bag
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onBrowseProducts={() => handleNavigate('order-now')}
        pendingPaystackReference={pendingPaystackReference}
        onClearPendingReference={() => setPendingPaystackReference(null)}
      />

      <PillarDetailModal
        pillar={selectedPillar}
        onClose={() => setSelectedPillar(null)}
      />

      <BrewingVideoModal
        isOpen={isVideoOpen}
        initialVideoId={activeVideoId}
        singleVideoOnly={singleVideoOnly}
        onClose={() => setIsVideoOpen(false)}
      />

      <ShippingInfoModal
        isOpen={shippingModalOpen}
        onClose={() => setShippingModalOpen(false)}
      />
    </div>
  );
}
