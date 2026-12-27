import {
  AlertCircle,
  Download,
  Gift,
  MessageCircle,
  RefreshCw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { CartDrawer } from './components/CartDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import {
  DEFAULT_PROMO_CONFIG,
  FREE_SHOROUK_THRESHOLD,
  LOGO_URL,
  STORE_NAME,
  STORE_NAME_EN,
  STORE_TAGLINE,
} from './config';
import type { CartItem, Product, PromoConfig, ShippingRate } from './types';
import { loadProducts, loadPromoConfig, loadShippingRates } from './utils/csv';
import { buildWhatsappDirectUrl } from './utils/format';

const CART_STORAGE_KEY = 'caramella_store_cart_v1';

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        entry &&
        entry.product &&
        typeof entry.product.id === 'string' &&
        typeof entry.product.price === 'number' &&
        typeof entry.quantity === 'number' &&
        entry.quantity > 0
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [promoConfig, setPromoConfig] = useState<PromoConfig>(DEFAULT_PROMO_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => readStoredCart());
  const [heroLogoError, setHeroLogoError] = useState(false);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [loadedProducts, loadedShipping, loadedPromo] = await Promise.all([
        loadProducts(),
        loadShippingRates(),
        loadPromoConfig(),
      ]);
      setProducts(loadedProducts);
      setShippingRates(loadedShipping);
      setPromoConfig(loadedPromo);

      // Sync stored cart prices with the latest sheet data and drop paused/missing items
      setCart((prevCart) => {
        if (prevCart.length === 0 || loadedProducts.length === 0) return prevCart;
        const productMap = new Map(loadedProducts.map((p) => [p.id, p]));
        return prevCart
          .map((item) => {
            const latest = productMap.get(item.product.id);
            if (!latest || latest.isPaused) return null;
            return { product: latest, quantity: item.quantity };
          })
          .filter((item): item is CartItem => item !== null);
      });
    } catch {
      setError('تعذّر تحميل قائمة المنتجات حالياً. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    products.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return ['الكل', ...Array.from(unique)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'الكل') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const handleAddToCart = useCallback((product: Product, quantity: number = 1) => {
    if (product.isPaused) return;
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          product,
          quantity: Math.min(20, next[existingIndex].quantity + quantity),
        };
        return next;
      }
      return [...prev, { product, quantity: Math.max(1, quantity) }];
    });
  }, []);

  const handleUpdateQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const quickWhatsappUrl = useMemo(
    () =>
      buildWhatsappDirectUrl(
        `أهلاً كراميلا ستور، أود الاستفسار عن المنتجات المتاحة وطريقة الحجز.`
      ),
    []
  );

  const gridColumnsClass =
    filteredProducts.length === 1
      ? 'grid-cols-1 max-w-sm'
      : filteredProducts.length === 2
        ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8F5] text-[#3F2430]">
      {/* Sticky Single-Row Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#EADCE2] bg-[#FCF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Brand Wordmark + Replaceable SVG */}
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E41E7B]"
          >
            {/* لاستبدال الأيقونة بصورة اللوجو استخدم: <img src={LOGO_URL} alt={STORE_NAME} className="h-9 w-9 rounded-xl object-cover" /> */}
            <BrandMark className="h-9 w-9 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-[#4F1331]">
              {STORE_NAME}
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden items-center gap-7 text-sm font-medium text-[#6E5560] md:flex"
          >
            <a
              href="#catalog"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#E41E7B]"
            >
              المنتجات
            </a>
            <a
              href="#shipping"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#E41E7B]"
            >
              سياسة الشحن
            </a>
            <a
              href={quickWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#E41E7B]"
            >
              تواصل معنا
            </a>
          </nav>

          {/* Zone 3: Cart & Quick WhatsApp */}
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={quickWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تواصل واتساب سريع"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCEAE2] bg-white text-[#217A4B] transition-colors hover:bg-[#EDF8F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#217A4B] sm:h-10 sm:w-auto sm:gap-1.5 sm:px-3.5"
            >
              <MessageCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="hidden text-xs font-semibold whitespace-nowrap sm:inline">
                واتساب
              </span>
            </a>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`فتح سلة الحجز (${totalCartCount} منتجات)`}
              className="relative flex h-10 items-center gap-2 rounded-xl bg-[#E41E7B] px-3.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#C21667] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E41E7B]"
            >
              <ShoppingBag className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">السلة</span>
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-[#E41E7B] tabular-nums">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12">
          <div className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-7">
              <p className="text-sm font-semibold text-[#9F6438]">
                {STORE_TAGLINE} · {STORE_NAME_EN}
              </p>
              <h1
                className="mt-3 font-display text-[clamp(2rem,4.5vw,3.15rem)] font-bold leading-[1.2] text-[#4F1331]"
                style={{ textWrap: 'balance' }}
              >
                دباديب ومجّات وهدايا مختارة تفرّح القلب
              </h1>
              <p className="mt-4 max-w-xl text-base leading-8 text-[#6E5560]">
                تصفّح تشكيلة كراميلا ستور من الدباديب الناعمة، المجّات الأنيقة، ألعاب الأطفال،
                الهدايا، والأدوات المنزلية — واحجز طلبك مباشرة عبر واتساب مع توصيل سريع داخل مدينة
                الشروق وجميع المحافظات.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#catalog"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#E41E7B] px-7 py-3 text-sm font-bold text-white whitespace-nowrap transition-colors hover:bg-[#C21667] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E41E7B]"
                >
                  تصفح المنتجات
                </a>
                <a
                  href="#shipping"
                  className="inline-flex min-h-[44px] items-center justify-center px-2 py-2 text-sm font-semibold text-[#4F1331] underline decoration-[#DFC2CF] underline-offset-8 whitespace-nowrap transition-colors hover:text-[#E41E7B] hover:decoration-[#E41E7B]"
                >
                  سياسة الشحن والحجز
                </a>
              </div>
            </div>

            {/* Brand Illustration Showcase */}
            <div className="md:col-span-5">
              <div className="mx-auto max-w-sm overflow-hidden rounded-3xl border border-[#EADCE2] bg-white p-4 shadow-[0_18px_40px_-24px_rgba(79,19,49,0.18)] md:max-w-none">
                {!heroLogoError && LOGO_URL ? (
                  <img
                    src={LOGO_URL}
                    alt={`${STORE_NAME} — ${STORE_TAGLINE}`}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroLogoError(true)}
                    className="aspect-square w-full rounded-2xl object-contain"
                  />
                ) : (
                  <div className="flex aspect-square w-full flex-col items-center justify-center rounded-2xl bg-[#FCECF3] p-8 text-center">
                    <BrandMark className="h-28 w-28" />
                    <p className="mt-4 font-display text-2xl font-bold text-[#4F1331]">
                      {STORE_NAME}
                    </p>
                    <p className="mt-1 text-sm text-[#6E5560]">{STORE_TAGLINE}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Catalog Section */}
        <section
          id="catalog"
          className="scroll-mt-20 border-t border-[#EADCE2] bg-white/60 py-10 sm:py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#4F1331] sm:text-3xl">
                  منتجاتنا المتاحة
                </h2>
                {!loading && !error && (
                  <p className="mt-1 text-sm text-[#6E5560] tabular-nums">
                    {filteredProducts.length === 1
                      ? 'منتج واحد متاح حالياً'
                      : `${filteredProducts.length} منتجات`}
                  </p>
                )}
              </div>

              {/* Dynamic Category Filters */}
              {!loading && !error && categories.length > 1 && (
                <div
                  role="tablist"
                  aria-label="تصفية حسب التصنيف"
                  className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F4ECEF] p-1"
                >
                  {categories.map((category) => {
                    const isActive = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedCategory(category)}
                        className={`min-h-[36px] rounded-lg px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E41E7B] ${
                          isActive
                            ? 'bg-white text-[#E41E7B] shadow-sm'
                            : 'text-[#6E5560] hover:text-[#4F1331]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Loading Skeleton */}
            {loading && (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[1, 2, 3, 4].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="overflow-hidden rounded-2xl border border-[#EADCE2] bg-white"
                  >
                    <div className="aspect-square w-full animate-pulse bg-[#F4ECEF]" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-16 animate-pulse rounded bg-[#F4ECEF]" />
                      <div className="h-5 w-3/4 animate-pulse rounded bg-[#F4ECEF]" />
                      <div className="h-3.5 w-full animate-pulse rounded bg-[#F4ECEF]" />
                      <div className="h-10 w-full animate-pulse rounded-xl bg-[#F4ECEF]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#EADCE2] bg-white px-6 py-14 text-center">
                <AlertCircle className="h-10 w-10 text-[#E41E7B]" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-bold text-[#4F1331]">{error}</p>
                <button
                  type="button"
                  onClick={() => void fetchCatalog()}
                  className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E41E7B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C21667]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>إعادة المحاولة</span>
                </button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && filteredProducts.length === 0 && (
              <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#EADCE2] bg-white px-6 py-14 text-center">
                <Gift className="h-10 w-10 text-[#9F6438]" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-bold text-[#4F1331]">
                  لا توجد منتجات في هذا التصنيف حالياً
                </p>
                {selectedCategory !== 'الكل' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('الكل')}
                    className="mt-4 text-sm font-semibold text-[#E41E7B] underline underline-offset-4 hover:text-[#C21667]"
                  >
                    عرض كل المنتجات
                  </button>
                )}
              </div>
            )}

            {/* Product Grid */}
            {!loading && !error && filteredProducts.length > 0 && (
              <div className={`mt-8 grid gap-6 ${gridColumnsClass}`}>
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setActiveProduct}
                    onAddToCart={(p) => handleAddToCart(p, 1)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Compact Shipping & Booking Policy Section */}
        <section
          id="shipping"
          className="scroll-mt-20 border-t border-[#EADCE2] bg-[#FCF8F5] py-12 sm:py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="font-display text-xl font-bold text-[#4F1331] sm:text-2xl">
              نظام الحجز والشحن
            </h2>

            <div className="mt-6 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-[#EADCE2] bg-white p-5">
                <Gift className="h-5 w-5 text-[#E41E7B]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-bold text-[#4F1331]">
                  الحجز بالطلب (On-Demand)
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6E5560]">
                  جميع الطلبات تُحجز عبر الموقع ويتم مراجعة التوافر وتأكيد التفاصيل والتكلفة النهائية
                  مباشرة عبر واتساب قبل الشحن.
                </p>
              </div>

              <div className="rounded-2xl border border-[#EADCE2] bg-white p-5">
                <Truck className="h-5 w-5 text-[#9F6438]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-bold text-[#4F1331]">
                  التوصيل داخل مدينة الشروق
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6E5560] tabular-nums">
                  توصيل مجاني للطلبات فوق {FREE_SHOROUK_THRESHOLD} ج.م، وأقل من ذلك توصيل رمزي
                  يُحدد عند التأكيد. الدفع عند الاستلام داخل الشروق.
                </p>
              </div>

              <div className="rounded-2xl border border-[#EADCE2] bg-white p-5">
                <MessageCircle className="h-5 w-5 text-[#217A4B]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-bold text-[#4F1331]">
                  الشحن لباقي المحافظات
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6E5560]">
                  يتوفر شحن لجميع المحافظات بأسعار تقديرية حسب المنطقة (قابلة للتغيير حسب الوزن
                  والحجم)، ويتطلب ديبوزيت لتأكيد الحجز.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Compact Footer */}
      <footer className="border-t border-[#EADCE2] bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center text-xs text-[#6E5560] sm:flex-row sm:px-6 sm:text-right">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span className="font-display font-bold text-[#4F1331]">
              © {new Date().getFullYear()} {STORE_NAME}
            </span>
            <span aria-hidden="true">·</span>
            <span>جميع الحقوق محفوظة</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a
              href={quickWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#217A4B] transition-colors hover:underline"
            >
              تواصل عبر واتساب
            </a>
            <a
              href="/caramella-store.html"
              download="caramella-store.html"
              className="inline-flex items-center gap-1.5 font-medium text-[#6E5560] transition-colors hover:text-[#E41E7B]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تحميل ملف HTML لـ Netlify</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        shippingRates={shippingRates}
        promoConfig={promoConfig}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
