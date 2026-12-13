import React, { useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { MessageCircle } from 'lucide-react';
import { AccountDrawer } from './components/AccountDrawer';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection, PriceBracket, SortMode } from './components/CatalogSection';
import { CategoryStrip } from './components/CategoryStrip';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InfoModal, InfoModalType } from './components/InfoModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { TrustAndReviews } from './components/TrustAndReviews';
import { PRODUCTS } from './data/catalog';
import {
  ensureUserProfile,
  isUserVerifiedForWrites,
  reloadCurrentUser,
  signOutAccount,
  subscribeAuth,
  subscribeFavorites,
  subscribeUserOrders,
  toggleFavoriteInCloud,
} from './firebase';
import {
  CartItem,
  CategorySlug,
  OrderRecord,
  Product,
  UserProfile,
  buildWhatsAppUrl,
} from './types';

const CART_STORAGE_KEY = 'maison_teranga_cart_v1';
const FAVORITES_STORAGE_KEY = 'maison_teranga_favs_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { productId: string; variant: string; quantity: number }[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        const product = PRODUCTS.find((p) => p.id === entry.productId);
        if (!product) return null;
        return {
          product,
          variant: entry.variant || product.variants[0],
          quantity: Math.max(1, Math.min(20, Number(entry.quantity) || 1)),
        };
      })
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

function loadInitialFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function StorefrontApp() {
  const [activeCategory, setActiveCategory] = useState<CategorySlug>('Toutes');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceBracket, setPriceBracket] = useState<PriceBracket>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [localFavorites, setLocalFavorites] = useState<string[]>(loadInitialFavorites);
  const [cloudFavorites, setCloudFavorites] = useState<string[]>([]);

  const [user, setUser] = useState<User | null>(null);
  const [authTick, setAuthTick] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => {
    const serialized = cart.map((c) => ({
      productId: c.product.id,
      variant: c.variant,
      quantity: c.quantity,
    }));
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(serialized));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(localFavorites));
  }, [localFavorites]);

  useEffect(() => {
    const unsub = subscribeAuth((firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setOrders([]);
        setCloudFavorites([]);
      }
    });
    return unsub;
  }, []);

  const uid = user?.uid;
  const isVerified = isUserVerifiedForWrites(user);

  useEffect(() => {
    if (!authReady || !uid || !user || !isVerified) return;
    let active = true;

    ensureUserProfile(user)
      .then((prof) => {
        if (active) setProfile(prof);
      })
      .catch(() => {
        // Error already logged in handleFirestoreError
      });

    const unsubFavs = subscribeFavorites(
      uid,
      (ids) => setCloudFavorites(ids),
      () => {},
    );
    const unsubOrders = subscribeUserOrders(
      uid,
      (orderList) => setOrders(orderList),
      () => {},
    );

    return () => {
      active = false;
      unsubFavs();
      unsubOrders();
    };
  }, [authReady, uid, user, isVerified, authTick]);

  const favoriteIds = user && isVerified ? cloudFavorites : localFavorites;

  const handleToggleFavorite = async (productId: string) => {
    const exists = favoriteIds.includes(productId);
    if (user && isVerified) {
      await toggleFavoriteInCloud(user.uid, productId, exists);
      showToast(exists ? 'Retiré de vos favoris' : 'Ajouté à vos favoris');
    } else {
      setLocalFavorites((prev) =>
        exists ? prev.filter((id) => id !== productId) : [...prev, productId],
      );
      showToast(exists ? 'Retiré de vos favoris' : 'Ajouté à vos favoris');
    }
  };

  const handleAddToCart = (product: Product, variant: string, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === variant,
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(20, next[idx].quantity + quantity),
        };
        return next;
      }
      return [...prev, { product, variant, quantity }];
    });
    showToast(`${product.name} ajouté au panier`);
  };

  const handleUpdateQty = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.variant === variant) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: Math.min(20, newQty) } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null),
    );
  };

  const handleRemoveItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.variant === variant),
      ),
    );
  };

  const handleSelectCategory = (cat: CategorySlug) => {
    setActiveCategory(cat);
    const el = document.getElementById('catalogue');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenSearch = () => {
    const el = document.getElementById('catalogue');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => searchInputRef.current?.focus(), 350);
    }
  };

  const handleReloadUser = async () => {
    const updated = await reloadCurrentUser();
    if (updated) {
      setUser(updated);
      setAuthTick((t) => t + 1);
      if (isUserVerifiedForWrites(updated)) {
        showToast('Compte vérifié avec succès');
      } else {
        showToast('Votre e-mail n’est pas encore marqué comme vérifié.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    showToast('Vous êtes déconnecté(e)');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const userFirstName =
    profile?.displayName?.split(' ')[0] ||
    user?.displayName?.split(' ')[0] ||
    user?.phoneNumber ||
    null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EFE6] text-[#1F1E1C]">
      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenSearch={handleOpenSearch}
        userFirstName={userFirstName}
      />

      <main className="flex-1">
        <Hero
          onDiscoverCollection={() => {
            setActiveCategory('Toutes');
            document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onExploreNew={() => handleSelectCategory('Nouveautés')}
        />

        <CategoryStrip onSelectCategory={handleSelectCategory} />

        <CatalogSection
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          priceBracket={priceBracket}
          onPriceBracketChange={setPriceBracket}
          sortMode={sortMode}
          onSortModeChange={setSortMode}
          favoriteIds={favoriteIds}
          onToggleFavorite={(id) => void handleToggleFavorite(id)}
          onAddToCart={(p, v) => handleAddToCart(p, v, 1)}
          onOpenDetail={(p) => setSelectedProduct(p)}
          searchInputRef={searchInputRef}
        />

        <TrustAndReviews />
      </main>

      <Footer
        user={user}
        onSelectCategory={handleSelectCategory}
        onOpenInfoModal={(type) => setInfoModal(type)}
      />

      {/* Bouton WhatsApp discret et accessible */}
      <a
        href={buildWhatsAppUrl(
          'Bonjour Maison Teranga, je suis sur votre boutique et j’aimerais un renseignement.',
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discuter avec Maison Teranga sur WhatsApp"
        className="fixed bottom-5 right-5 z-30 min-h-[46px] px-4 py-2.5 bg-[#1E4635] hover:bg-[#163528] text-[#FAF8F4] rounded-full shadow-lg flex items-center gap-2 text-xs sm:text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5"
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {/* Toast discret */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 bg-[#1F1E1C] text-[#FAF8F4] px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium shadow-lg"
        >
          {toastMsg}
        </div>
      )}

      {/* Modales & Tiroirs */}
      <ProductDetailModal
        product={selectedProduct}
        isFavorite={selectedProduct ? favoriteIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleFavorite={(id) => void handleToggleFavorite(id)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        items={cart}
        user={user}
        profile={profile}
        onClose={() => setCheckoutOpen(false)}
        onReloadUser={handleReloadUser}
        onOrderSuccess={() => setCart([])}
        onOpenAccountOrders={() => setAccountOpen(true)}
      />

      <AccountDrawer
        isOpen={accountOpen}
        user={user}
        profile={profile}
        orders={orders}
        favoriteIds={favoriteIds}
        onClose={() => setAccountOpen(false)}
        onReloadUser={handleReloadUser}
        onSignOut={handleSignOut}
        onProfileSaved={(updated) =>
          setProfile((prev) => (prev ? { ...prev, ...updated } : null))
        }
        onToggleFavorite={(id) => void handleToggleFavorite(id)}
        onAddToCart={(p, v) => handleAddToCart(p, v, 1)}
      />

      <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
