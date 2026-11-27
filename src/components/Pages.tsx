import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  formatNaira,
  HERO_OVERHEAD_IMAGE,
  INTRO_PILLARS,
  KYUSU_VIDEO_IMAGE,
  MatchaProduct,
  MatchaVideoId,
  POWDER_SPLASH_IMAGE,
  PRODUCTS,
  TEA_SET_BANNER_IMAGE,
  VIDEO_GUIDES,
} from '../data/matchaData';
import { gsap, prefersReducedMotion } from '../lib/gsapSetup';
import { ResilientImage } from './ResilientImage';
import { PageRoute, TopBar } from './TopBar';

interface SubPageHeaderProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  eyebrow: string;
  titleLine1: string;
  titleAccent: string;
  subtitle: string;
  bannerImage: string;
}

function SubPageHero({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  eyebrow,
  titleLine1,
  titleAccent,
  subtitle,
  bannerImage,
}: SubPageHeaderProps) {
  const heroTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !heroTextRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(heroTextRef.current!.children, {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }, heroTextRef);
    return () => ctx.revert();
  }, [activePage]);

  return (
    <section id="top" className="relative w-full bg-[#1D241B] overflow-hidden">
      <ResilientImage
        src={bannerImage}
        alt={`${titleLine1} ${titleAccent}`}
        className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/65 pointer-events-none" />

      <TopBar
        activePage={activePage}
        onNavigate={onNavigate}
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        variant="overlay"
      />

      <div
        ref={heroTextRef}
        className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-12 py-24 sm:py-32 text-center text-white"
      >
        <p className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#72B628]">
          {eyebrow}
        </p>
        <h1 className="mt-4 font-extralight text-5xl sm:text-7xl lg:text-8xl tracking-[0.06em] uppercase leading-[1.08]">
          <span>{titleLine1} </span>
          <span className="text-[#72B628] font-light">{titleAccent}</span>
        </h1>
        <p className="mt-6 text-base sm:text-lg text-white/85 max-w-2xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
}

/* ============================================================================
 * 1. WHAT IS MATCHA? PAGE
 * ========================================================================== */

interface WhatIsMatchaPageProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenVideo: (videoId?: MatchaVideoId, singleOnly?: boolean) => void;
}

export function WhatIsMatchaPage({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  onOpenVideo,
}: WhatIsMatchaPageProps) {
  const pillarsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !pillarsRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(pillarsRef.current!.children, {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power2.out',
      });
    }, pillarsRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="bg-white">
      <SubPageHero
        activePage={activePage}
        onNavigate={onNavigate}
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        eyebrow="Origin & Craftsmanship"
        titleLine1="What Is"
        titleAccent="Matcha?"
        subtitle="Shaded Japanese green tea leaves picked fresh and finely ground into smooth green powder."
        bannerImage={KYUSU_VIDEO_IMAGE}
      />

      {/* Powder-framed 3 Pillars Expanded */}
      <section className="relative py-24 px-6 sm:px-10 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <ResilientImage
            src={POWDER_SPLASH_IMAGE}
            alt=""
            className="w-full h-full object-cover mix-blend-multiply opacity-60"
          />
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[88%] md:w-[76%] bg-white/95" />
        </div>

        <div
          ref={pillarsRef}
          className="relative z-10 max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10"
        >
          {INTRO_PILLARS.map((pillar, idx) => (
            <article
              key={pillar.id}
              className="bg-[#F7F7F7] p-8 border border-black/5 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-semibold tracking-[0.16em] uppercase text-[#72B628]">
                  0{idx + 1}. {pillar.title}
                </div>
                <h2 className="mt-3 text-xl font-medium text-[#2A2D28]">
                  {pillar.extendedTitle}
                </h2>
                <p className="mt-3.5 text-[15px] leading-relaxed text-[#6A6E66]">
                  {pillar.extendedBody}
                </p>

                <ul className="mt-6 space-y-2.5">
                  {pillar.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#2A2D28]"
                    >
                      <Check className="w-4 h-4 text-[#72B628] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Single Video Guide: What Is Matcha */}
      <section className="bg-[#F7F7F7] py-20 px-6 sm:px-10 border-t border-black/5">
        <div className="max-w-[1280px] mx-auto space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-6">
              <button
                type="button"
                onClick={() => onOpenVideo('what-is-matcha', true)}
                aria-label="Play What Is Matcha explained video"
                className="group relative block w-full aspect-[16/9] bg-[#1D1912] overflow-hidden shadow-lg cursor-pointer"
              >
                <ResilientImage
                  src={POWDER_SPLASH_IMAGE}
                  alt="Vibrant emerald stone-ground ceremonial matcha powder"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors" />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-[#72B628] group-hover:bg-[#619E20] text-white flex items-center justify-center shadow-lg">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
              </button>
            </div>

            <div className="md:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#72B628]">
                Video Guide · 06:14
              </p>
              <h2 className="text-3xl sm:text-4xl font-light tracking-wide text-[#2A2D28]">
                What Exactly Is Matcha?
              </h2>
              <p className="text-[15px] sm:text-base text-[#6A6E66] leading-relaxed">
                See how shaded Japanese green tea leaves are picked, cleaned, and ground into
                smooth matcha powder.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onOpenVideo('what-is-matcha', true)}
                  className="px-7 py-3.5 bg-[#72B628] hover:bg-[#619E20] text-white text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer transition-colors"
                >
                  Watch What Is Matcha
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 2. BENEFITS OF MATCHA PAGE
 * ========================================================================== */

interface BenefitsPageProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenVideo: (videoId?: MatchaVideoId) => void;
}

const BENEFIT_METRICS = [
  {
    stat: '4 to 6 hrs',
    title: 'Steady Calm Energy',
    detail:
      'Natural amino acids release caffeine slowly, giving you hours of clean energy with no afternoon crash.',
  },
  {
    stat: '10x',
    title: 'More Antioxidants',
    detail:
      'Because you drink the whole ground leaf, each cup delivers more natural antioxidants than regular green tea.',
  },
  {
    stat: '137 mg',
    title: 'Clear Daily Focus',
    detail:
      'Shaded tea leaves are rich in L-theanine, helping your mind stay calm, alert, and focused.',
  },
  {
    stat: '0 g',
    title: 'Zero Fillers',
    detail:
      'Pure Japanese green tea powder with natural flavor and no artificial additives or preservatives.',
  },
];

export function BenefitsPage({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  onOpenVideo,
}: BenefitsPageProps) {
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !statsRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(statsRef.current!.children, {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
      });
    }, statsRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="bg-white">
      <SubPageHero
        activePage={activePage}
        onNavigate={onNavigate}
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        eyebrow="Daily Wellness"
        titleLine1="Benefits of"
        titleAccent="Matcha"
        subtitle="Clean daily energy and calm focus from whole Japanese green tea leaves."
        bannerImage={HERO_OVERHEAD_IMAGE}
      />

      {/* Quantitative Benefits Grid */}
      <section className="py-24 px-6 sm:px-10 max-w-[1440px] mx-auto">
        <div ref={statsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {BENEFIT_METRICS.map((item) => (
            <div
              key={item.title}
              className="bg-[#F7F7F7] p-8 border border-black/5 flex flex-col justify-between"
            >
              <div>
                <div className="text-4xl sm:text-5xl font-light text-[#72B628] tabular-nums">
                  {item.stat}
                </div>
                <h2 className="mt-4 text-base font-semibold uppercase tracking-wider text-[#2A2D28]">
                  {item.title}
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#6A6E66]">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Dedicated Benefits Video Feature & Direct Link */}
        <div className="mt-16 bg-[#F7F7F7] border border-black/5 p-8 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onOpenVideo('benefits-of-matcha')}
              aria-label="Play Benefits of Matcha video breakdown"
              className="group relative block w-full aspect-[16/9] bg-[#1D1912] overflow-hidden shadow-md cursor-pointer"
            >
              <ResilientImage
                src={HERO_OVERHEAD_IMAGE}
                alt="Overhead bowl of frothy ceremonial organic matcha"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[#72B628] group-hover:bg-[#619E20] text-white flex items-center justify-center shadow-lg">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </span>
            </button>
          </div>

          <div className="md:col-span-7 space-y-4">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#72B628]">
              Featured Nutrition Video · 07:45
            </p>
            <h2 className="text-2xl sm:text-3xl font-light tracking-wide text-[#2A2D28]">
              10 Amazing Benefits of Matcha Tea
            </h2>
            <p className="text-[15px] text-[#6A6E66] leading-relaxed">
              Learn how drinking the whole ground tea leaf gives you steady energy, natural
              antioxidants, and a better daily routine.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onOpenVideo('benefits-of-matcha')}
                className="px-7 py-3 bg-[#72B628] hover:bg-[#619E20] text-white text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer transition-colors"
              >
                Watch Benefits Video
              </button>
            </div>
          </div>
        </div>
      </section>


    </div>
  );
}

/* ============================================================================
 * 3. ORDER NOW (CATALOG) PAGE
 * ========================================================================== */

interface OrderNowPageProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  onAddToCart: (product: MatchaProduct) => void;
  onInspectProduct: (product: MatchaProduct) => void;
  onOpenShipping: () => void;
}

type ShopCategory = 'all' | 'latte' | 'pure';

const PRODUCT_CATEGORIES: Record<string, ShopCategory> = {
  'strawberry-matcha-latte': 'latte',
  'ceremonial-tin': 'pure',
};

export function OrderNowPage({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  onAddToCart,
  onInspectProduct,
  onOpenShipping,
}: OrderNowPageProps) {
  const [filter, setFilter] = useState<ShopCategory>('all');
  const gridRef = useRef<HTMLDivElement>(null);

  const visibleItems =
    filter === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((item) => PRODUCT_CATEGORIES[item.id] === filter);

  useEffect(() => {
    if (prefersReducedMotion() || !gridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current!.children,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.06,
          ease: 'power2.out',
        }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [filter]);

  return (
    <div className="bg-white">
      <SubPageHero
        activePage={activePage}
        onNavigate={onNavigate}
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        eyebrow="1031matcha Storefront"
        titleLine1="Order"
        titleAccent="Matcha"
        subtitle="Signature 150g resealable 1031matcha pouches sealed fresh for delivery across Nigeria."
        bannerImage={TEA_SET_BANNER_IMAGE}
      />

      <section className="py-20 lg:py-24 px-6 sm:px-10 max-w-[1440px] mx-auto">
        {/* Interactive Filter Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-black/10 mb-12">
          <div className="flex flex-wrap items-center gap-2.5">
            {(
              [
                { id: 'all', label: 'All Products' },
                { id: 'latte', label: 'Strawberry Latte' },
                { id: 'pure', label: 'Pure Green Matcha' },
              ] as { id: ShopCategory; label: string }[]
            ).map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#72B628] text-white'
                      : 'bg-[#F7F7F7] text-[#2A2D28] hover:bg-[#EAECE8]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-sm text-[#6A6E66] tabular-nums">
            Showing {visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}
          </p>
        </div>

        {/* Product Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 max-w-[960px] mx-auto gap-10 lg:gap-14"
        >
          {visibleItems.map((product) => (
            <article key={product.id} className="group flex flex-col items-center text-center">
              <div className="relative w-full aspect-square bg-[#F7F7F7] overflow-hidden flex items-center justify-center p-6">
                {product.onSale && (
                  <span className="absolute top-3.5 right-3.5 z-10 w-12 h-12 rounded-full bg-[#72B628] text-white text-[11px] font-semibold tracking-wider uppercase flex items-center justify-center shadow-xs">
                    Sale
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  aria-label={`Inspect ${product.name}`}
                  className="w-full h-full flex items-center justify-center cursor-pointer"
                >
                  <ResilientImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                  />
                </button>

                  <button
                    type="button"
                    onClick={() => onAddToCart(product)}
                    aria-label={`Add ${product.name} to bag`}
                    className="absolute inset-x-3 bottom-3 py-2.5 bg-[#222222]/90 hover:bg-[#72B628] text-white text-xs font-semibold tracking-[0.14em] uppercase opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  className="mt-4 text-[15px] sm:text-base font-medium text-[#2A2D28] hover:text-[#72B628] transition-colors cursor-pointer"
                >
                  {product.name}
                </button>

                <div className="mt-1.5 text-sm text-[#6A6E66] tabular-nums">
                  {product.originalPrice && (
                    <span className="line-through text-[#A5A9A0] mr-2">
                      {formatNaira(product.originalPrice)}
                    </span>
                  )}
                  <span className={product.onSale ? 'text-[#2A2D28] font-medium' : ''}>
                    {formatNaira(product.price)}
                  </span>
                </div>
              </article>
          ))}
        </div>

        {/* Shipping & Freshness Assurance Strip */}
        <div className="mt-20 pt-14 border-t border-black/10 grid grid-cols-1 md:grid-cols-3 gap-7">
          <div className="bg-[#F7F7F7] p-7 space-y-2.5">
            <Truck className="w-6 h-6 text-[#72B628]" />
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#2A2D28]">
              Lagos ₦5,000 · Nigeria ₦6,500
            </h3>
            <p className="text-sm text-[#6A6E66] leading-relaxed">
              ₦5,000 courier delivery everywhere in Lagos and ₦6,500 outside Lagos anywhere in
              Nigeria. Delivery only.
            </p>
          </div>

          <div className="bg-[#F7F7F7] p-7 space-y-2.5">
            <ShieldCheck className="w-6 h-6 text-[#72B628]" />
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#2A2D28]">
              Paystack Online Checkout
            </h3>
            <p className="text-sm text-[#6A6E66] leading-relaxed">
              Pay securely with Paystack by card, bank transfer, or USSD at checkout for immediate
              dispatch across Lagos and nationwide.
            </p>
          </div>

          <div className="bg-[#F7F7F7] p-7 space-y-2.5">
            <RefreshCw className="w-6 h-6 text-[#72B628]" />
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#2A2D28]">
              Climate-Controlled Freshness
            </h3>
            <p className="text-sm text-[#6A6E66] leading-relaxed">
              Nitrogen-flushed in Kyoto and stored cold for peak vibrancy.{' '}
              <button
                type="button"
                onClick={onOpenShipping}
                className="text-[#72B628] font-semibold hover:underline cursor-pointer"
              >
                View Nigeria shipping rates
              </button>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 4. PRODUCT DETAIL PAGE (FULL-PAGE VIEW)
 * ========================================================================== */

interface ProductDetailPageProps {
  product: MatchaProduct;
  activePage: PageRoute;
  returnLabel: string;
  onBack: () => void;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
  onSelectProduct: (product: MatchaProduct) => void;
}

export function ProductDetailPage({
  product,
  activePage,
  returnLabel,
  onBack,
  onNavigate,
  cartCount,
  onOpenCart,
  onSelectProduct,
}: ProductDetailPageProps) {
  const [viewMode, setViewMode] = useState<'front' | 'back' | 'both'>('front');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewMode('front');
  }, [product.id]);

  useEffect(() => {
    if (prefersReducedMotion() || !contentRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(contentRef.current!.children, {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
      });
    }, contentRef);
    return () => ctx.revert();
  }, [product.id]);

  const hasBack = Boolean(product.backImage);
  const relatedProducts = PRODUCTS.filter((item) => item.id !== product.id);

  return (
    <div className="bg-white">
      <TopBar
        activePage={activePage}
        onNavigate={onNavigate}
        cartCount={cartCount}
        onOpenCart={onOpenCart}
        variant="solid"
      />

      <section className="max-w-[1360px] mx-auto px-6 sm:px-10 py-10 sm:py-14 lg:py-16">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#6A6E66] hover:text-[#72B628] transition-colors cursor-pointer mb-8 sm:mb-10"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{returnLabel}</span>
        </button>

        {/* Main 2-Column Product Showcase */}
        <div
          ref={contentRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start"
        >
          {/* Left Column: Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-[#F7F7F7] p-8 sm:p-12 min-h-[380px] sm:min-h-[480px] flex items-center justify-center">
              {viewMode === 'both' && hasBack && product.backImage ? (
                <div className="grid grid-cols-2 gap-6 w-full items-center">
                  <div className="flex flex-col items-center gap-2.5">
                    <ResilientImage
                      src={product.image}
                      alt={`${product.name} front view`}
                      className="w-full max-h-[340px] object-contain mix-blend-multiply"
                    />
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#6A6E66]">
                      Front View
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2.5">
                    <ResilientImage
                      src={product.backImage}
                      alt={`${product.name} back view`}
                      className="w-full max-h-[340px] object-contain mix-blend-multiply"
                    />
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#6A6E66]">
                      Back View
                    </span>
                  </div>
                </div>
              ) : (
                <ResilientImage
                  src={viewMode === 'back' && product.backImage ? product.backImage : product.image}
                  alt={`${product.name} ${viewMode} view`}
                  className="w-full max-h-[460px] object-contain mix-blend-multiply"
                />
              )}
            </div>

            {hasBack && product.backImage && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode('front')}
                    className={`px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      viewMode === 'front'
                        ? 'bg-[#72B628] text-white'
                        : 'bg-[#F7F7F7] text-[#2A2D28] hover:bg-[#EAECE8]'
                    }`}
                  >
                    Front View
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('back')}
                    className={`px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      viewMode === 'back'
                        ? 'bg-[#72B628] text-white'
                        : 'bg-[#F7F7F7] text-[#2A2D28] hover:bg-[#EAECE8]'
                    }`}
                  >
                    Back View
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('both')}
                    className={`px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      viewMode === 'both'
                        ? 'bg-[#222222] text-white'
                        : 'bg-[#F7F7F7] text-[#2A2D28] hover:bg-[#EAECE8]'
                    }`}
                  >
                    Front + Back
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode('front')}
                    aria-label="Preview front pouch"
                    className={`w-14 h-14 bg-[#F7F7F7] p-1.5 border cursor-pointer transition-colors ${
                      viewMode === 'front' ? 'border-[#72B628]' : 'border-black/10'
                    }`}
                  >
                    <ResilientImage
                      src={product.image}
                      alt={`${product.name} front thumbnail`}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('back')}
                    aria-label="Preview back pouch"
                    className={`w-14 h-14 bg-[#F7F7F7] p-1.5 border cursor-pointer transition-colors ${
                      viewMode === 'back' ? 'border-[#72B628]' : 'border-black/10'
                    }`}
                  >
                    <ResilientImage
                      src={product.backImage}
                      alt={`${product.name} back thumbnail`}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Product Information & Purchase Controls */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#72B628]">
                {product.weight}
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-light text-[#2A2D28] leading-tight">
                {product.name}
              </h1>
              <div className="mt-4 text-2xl sm:text-3xl font-medium text-[#2A2D28] tabular-nums">
                {formatNaira(product.price)}
              </div>
            </div>

            <p className="text-base leading-relaxed text-[#6A6E66] border-t border-black/10 pt-6">
              {product.description}
            </p>
          </div>
        </div>

        {/* Companion Product Switcher */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-14 border-t border-black/10">
            <h2 className="text-sm font-semibold tracking-[0.16em] uppercase text-[#6A6E66] mb-8">
              Also From 1031matcha
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-[680px]">
              {relatedProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="group flex items-center gap-5 bg-[#F7F7F7] p-4 text-left hover:bg-[#EEF2EC] transition-colors cursor-pointer"
                >
                  <div className="w-24 h-24 shrink-0 bg-white p-2 flex items-center justify-center">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#2A2D28] group-hover:text-[#72B628] transition-colors">
                      {item.name}
                    </div>
                    <div className="text-xs text-[#6A6E66] mt-1">{item.weight}</div>
                    <div className="text-sm font-semibold text-[#2A2D28] mt-1.5 tabular-nums">
                      {formatNaira(item.price)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
