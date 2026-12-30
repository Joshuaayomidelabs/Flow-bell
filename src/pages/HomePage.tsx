import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { CATEGORIES, siteConfig } from '../config/siteConfig';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatNaira } from '../utils/format';
import { StoryProductCard } from '../components/home/StoryProductCard';
import { FallbackBackdrop } from '../components/home/FallbackBackdrop';

const HouseSceneCanvas = lazy(() => import('../components/home/HouseSceneCanvas'));

const STORY_PRODUCT_IDS = {
  screen2: 31, // AKT LED Panel Light 12W (Surface)
  screen3: 19, // Triple Lens Camera
  screen4: 29, // itel Energy Power Tank (All-in-One ESS)
  screen5: 24, // XG Solar Flood Light 200W
} as const;

const CREAM_FEATURED_IDS = [16, 22] as const;

const SCREEN_PROGRESS_TARGETS = [0, 0.25, 0.5, 0.75, 1] as const;

const INSTALLATION_SERVICES = [
  {
    index: '01',
    title: 'Security Cameras',
    detail: 'Mounting and setup for indoor WiFi, solar outdoor, dual-lens, and triple-lens cameras.',
  },
  {
    index: '02',
    title: 'Solar & Backup Power',
    detail: 'Installation of solar flood lights, solar lamps, and backup lighting fixtures.',
  },
  {
    index: '03',
    title: 'Electrical Wiring & Lighting',
    detail: 'Track lighting, wall lamps, sockets, and residential or commercial wiring.',
  },
];

function getScreenIndexFromProgress(progress: number): number {
  if (progress < 0.14) return 0;
  if (progress < 0.37) return 1;
  if (progress < 0.62) return 2;
  if (progress < 0.85) return 3;
  return 4;
}

export function HomePage() {
  const { cartCount, addToCart, openCart } = useCart();
  const shouldReduceMotion = Boolean(useReducedMotion());

  const storySectionRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const lightTargetRef = useRef(0);

  const [activeScreen, setActiveScreen] = useState(0);
  const [manualLightOn, setManualLightOn] = useState(false);
  const [autoLightOn, setAutoLightOn] = useState(false);
  const [isSunriseUi, setIsSunriseUi] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [failedCreamImages, setFailedCreamImages] = useState<Record<number, boolean>>({});

  const isLightOn = manualLightOn || autoLightOn;

  useEffect(() => {
    lightTargetRef.current = isLightOn ? 1 : 0;
  }, [isLightOn]);

  const dispatchHeaderTheme = useCallback((isLight: boolean) => {
    window.dispatchEvent(
      new CustomEvent('flowbell-hero-theme', { detail: { isLight } }),
    );
  }, []);

  const handleSunriseChange = useCallback(
    (isSunrise: boolean) => {
      setIsSunriseUi(isSunrise);
      dispatchHeaderTheme(isSunrise);
    },
    [dispatchHeaderTheme],
  );

  // Set main homepage title and clean up header theme event when leaving HomePage
  useEffect(() => {
    document.title = 'Flowbell – Licensed Electric Solutions | Lagos';
    dispatchHeaderTheme(false);
    return () => {
      dispatchHeaderTheme(false);
    };
  }, [dispatchHeaderTheme]);

  // Measure story scroll position smoothly
  useEffect(() => {
    const syncFromScroll = () => {
      const container = storySectionRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollableDistance = Math.max(container.offsetHeight - window.innerHeight, 1);
      const rawProgress = -rect.top / scrollableDistance;
      const clamped = Math.max(0, Math.min(1, rawProgress));

      scrollProgressRef.current = clamped;

      const nextScreen = getScreenIndexFromProgress(clamped);
      setActiveScreen((prev) => (prev === nextScreen ? prev : nextScreen));

      const shouldAutoLight = clamped >= 0.06;
      setAutoLightOn((prev) => (prev === shouldAutoLight ? prev : shouldAutoLight));

      const pastToWhiteHeader = clamped >= 0.89 || rect.bottom <= window.innerHeight * 0.9;
      if (webglError || rect.bottom <= window.innerHeight * 0.9) {
        setIsSunriseUi((prev) => (prev === pastToWhiteHeader ? prev : pastToWhiteHeader));
        dispatchHeaderTheme(pastToWhiteHeader);
      }
    };

    syncFromScroll();
    window.addEventListener('scroll', syncFromScroll, { passive: true });
    window.addEventListener('resize', syncFromScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncFromScroll);
      window.removeEventListener('resize', syncFromScroll);
    };
  }, [dispatchHeaderTheme, webglError]);

  const jumpToScreen = (screenIdx: number) => {
    const container = storySectionRef.current;
    if (!container) return;
    const targetProgress = SCREEN_PROGRESS_TARGETS[screenIdx] ?? 0;
    const scrollableDistance = Math.max(container.offsetHeight - window.innerHeight, 1);
    const containerTop = container.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: containerTop + scrollableDistance * targetProgress,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  // Dynamic products pulled strictly from products.js
  const productById = useMemo(() => {
    const map = new Map<number, (typeof products)[number]>();
    for (const p of products) {
      map.set(p.id, p);
    }
    return map;
  }, []);

  const screen2Product = productById.get(STORY_PRODUCT_IDS.screen2);
  const screen3Product = productById.get(STORY_PRODUCT_IDS.screen3);
  const screen4Product = productById.get(STORY_PRODUCT_IDS.screen4);
  const screen5Product = productById.get(STORY_PRODUCT_IDS.screen5);

  const creamFeaturedProducts = useMemo(
    () =>
      CREAM_FEATURED_IDS.map((id) => productById.get(id)).filter(
        (p): p is NonNullable<typeof p> => Boolean(p),
      ),
    [productById],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const addressParts = siteConfig.address
    .split(',')
    .map((part) => part.replace(/\s*State$/i, '').trim())
    .filter(Boolean);
  const shortLocation =
    addressParts.length >= 2
      ? addressParts.slice(-2).join(', ')
      : siteConfig.location;

  const phone1Href = `tel:${siteConfig.phone1.replace(/[^+\d]/g, '')}`;
  const phone2Href = `tel:${siteConfig.phone2.replace(/[^+\d]/g, '')}`;

  const orderWhatsAppUrl = buildWhatsAppUrl(
    'Hello Flowbell! I would like to place an order.',
  );
  const installationWhatsAppUrl = buildWhatsAppUrl(
    'Hi Flowbell, I would like to request installation or support for cameras, solar, or wiring.',
  );

  const isDaylightOverlay = activeScreen === 4 || isSunriseUi;

  return (
    <div className="home-theme">
      {/* ================================================================
          SCROLL-LINKED 5-SCREEN 3D STORY
      ================================================================ */}
      <section
        ref={storySectionRef}
        aria-label="Interactive Flowbell 3D home lighting tour"
        className="relative h-[460vh] bg-[#071022]"
      >
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
          {/* 3D WebGL House Scene (lazy-loaded) with graceful fallback */}
          <div className="absolute inset-0">
            {webglError ? (
              <FallbackBackdrop isLit={isLightOn} isSunrise={isDaylightOverlay} />
            ) : (
              <Suspense
                fallback={
                  <FallbackBackdrop isLit={isLightOn} isSunrise={isDaylightOverlay} />
                }
              >
                <HouseSceneCanvas
                  scrollProgressRef={scrollProgressRef}
                  lightTargetRef={lightTargetRef}
                  reducedMotion={shouldReduceMotion}
                  onSunriseChange={handleSunriseChange}
                  onWebglError={() => setWebglError(true)}
                />
              </Suspense>
            )}
          </div>

          {/* Contrast Scrim (pure gradients — zero backdrop-blur over WebGL) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
              isDaylightOverlay
                ? 'bg-gradient-to-t from-[#fff8ec]/95 via-[#fff8ec]/75 via-40% to-transparent to-65% lg:bg-gradient-to-r lg:from-[#fff8ec]/90 lg:via-[#fff8ec]/30 lg:via-45% lg:to-transparent lg:to-65%'
                : 'bg-gradient-to-t from-[#071022]/95 via-[#071022]/75 via-40% to-transparent to-65% lg:bg-gradient-to-r lg:from-[#071022]/88 lg:via-[#071022]/65 lg:via-40% lg:to-transparent lg:to-65%'
            }`}
          />

          {/* Story Content Overlay */}
          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-[76px] pt-20 sm:px-6 lg:justify-center lg:py-24">
            <motion.div
              key={activeScreen}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
              }
              className="max-w-lg"
            >
              {/* SCREEN 1: Dark House & Wall Switch */}
              {activeScreen === 0 && (
                <div>
                  <h1 className="text-[34px] font-extrabold leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[56px]">
                    No light?{' '}
                    <span
                      className={`inline-block transition-colors duration-500 ${
                        isLightOn ? 'text-yellow' : 'text-white'
                      }`}
                    >
                      Not your house.
                    </span>
                  </h1>

                  <p className="mt-3 sm:mt-4 max-w-md text-sm sm:text-base lg:text-lg leading-relaxed text-white/85">
                    Lighting, security cameras and backup power from Flowbell in Abule Egba, Lagos.
                  </p>

                  {/* Realistic Tactile Wall Switch */}
                  <div className="mt-5 sm:mt-6">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isLightOn}
                      onClick={() => setManualLightOn((prev) => !prev)}
                      className="group inline-flex min-h-[56px] items-center gap-3.5 rounded-xl border border-black/20 bg-[#f4f0e6] px-3.5 py-2.5 text-left text-black shadow-xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow cursor-pointer"
                    >
                      {/* Wall Switch Bezel & Physical Rocker Paddle */}
                      <span
                        aria-hidden="true"
                        className="relative flex h-11 w-8 shrink-0 items-center justify-center rounded-md border border-black/20 bg-[#e6e0d2] p-1 shadow-inner"
                      >
                        <span
                          className={`flex h-full w-full flex-col items-center justify-between rounded-sm border border-black/15 px-0.5 py-1 transition-all duration-200 ${
                            isLightOn
                              ? 'bg-white shadow-[inset_0_4px_0_rgba(0,0,0,0.16)]'
                              : 'bg-[#fcfaf5] shadow-[inset_0_-4px_0_rgba(0,0,0,0.2)]'
                          }`}
                        >
                          <span
                            className={`h-1 w-3 rounded-full transition-colors duration-200 ${
                              isLightOn ? 'bg-yellow shadow-[0_0_8px_#FFD60A]' : 'bg-black/20'
                            }`}
                          />
                          <span className="h-0.5 w-2.5 rounded-full bg-black/15" />
                        </span>
                      </span>

                      <span className="pr-1">
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-black/60">
                          Wall Switch
                        </span>
                        <span className="mt-0.5 block font-home-display text-sm sm:text-base font-bold text-black">
                          {isLightOn ? 'Light is on' : 'Switch on the light'}
                        </span>
                      </span>
                    </button>
                  </div>

                  {/* Two Primary Buttons */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      to="/shop"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-yellow px-5 py-2.5 text-sm font-bold text-black shadow-sm transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap"
                    >
                      <span>Shop products</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <a
                      href="#visit-store"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/40 bg-black/35 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow whitespace-nowrap"
                    >
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      <span>Visit the shop</span>
                    </a>
                  </div>

                  <p className="mt-4 hidden lg:inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/65">
                    <span>Scroll to walk around the house</span>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </p>
                </div>
              )}

              {/* SCREEN 2: Lighting Closer View */}
              {activeScreen === 1 && (
                <div>
                  <h2 className="text-[32px] font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-[52px]">
                    Every room, properly lit.
                  </h2>
                  <p className="mt-3 sm:mt-4 max-w-md text-sm sm:text-base lg:text-lg leading-relaxed text-white/85">
                    Ceiling panels, desk lamps and rechargeable bulbs. This one gives 720 lumens
                    and has a 2-year warranty.
                  </p>
                  {screen2Product && (
                    <div className="mt-4 sm:mt-6">
                      <StoryProductCard product={screen2Product} />
                    </div>
                  )}
                </div>
              )}

              {/* SCREEN 3: Security Camera */}
              {activeScreen === 2 && (
                <div>
                  <h2 className="text-[32px] font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-[52px]">
                    Know who is at your gate.
                  </h2>
                  <p className="mt-3 sm:mt-4 max-w-md text-sm sm:text-base lg:text-lg leading-relaxed text-white/85">
                    Three lenses for wide compound and gate coverage. We can mount it and set it up
                    for you.
                  </p>
                  {screen3Product && (
                    <div className="mt-4 sm:mt-6">
                      <StoryProductCard product={screen3Product} />
                    </div>
                  )}
                </div>
              )}

              {/* SCREEN 4: Power Tank */}
              {activeScreen === 3 && (
                <div>
                  <h2 className="text-[32px] font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-[52px]">
                    The street is dark.{' '}
                    <span className="text-yellow">You are not.</span>
                  </h2>
                  <p className="mt-3 sm:mt-4 max-w-md text-sm sm:text-base lg:text-lg leading-relaxed text-white/85">
                    The itel Power Tank stores power for your home or business and backs you up when
                    the light goes.
                  </p>
                  {screen4Product && (
                    <div className="mt-4 sm:mt-6">
                      <StoryProductCard product={screen4Product} />
                    </div>
                  )}
                </div>
              )}

              {/* SCREEN 5: Sunrise + Solar Flood Light */}
              {activeScreen === 4 && (
                <div>
                  <h2 className="text-[32px] font-extrabold leading-[1.04] tracking-tight text-black sm:text-5xl lg:text-[52px]">
                    Then let the sun do the work.
                  </h2>
                  <p className="mt-3 sm:mt-4 max-w-md text-sm sm:text-base lg:text-lg leading-relaxed text-black/80">
                    A 200W solar flood light for compounds, yards and building perimeters.
                  </p>
                  {screen5Product && (
                    <div className="mt-4 sm:mt-6">
                      <StoryProductCard product={screen5Product} />
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>

          {/* Subtle Side Step Indicator for Direct Screen Jumps */}
          <div
            className="hidden sm:flex absolute right-5 top-1/2 z-20 -translate-y-1/2 flex-col gap-2.5"
            role="navigation"
            aria-label="Story chapters"
          >
            {SCREEN_PROGRESS_TARGETS.map((_, idx) => {
              const isCurrent = activeScreen === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => jumpToScreen(idx)}
                  aria-label={`Jump to chapter ${idx + 1} of 5`}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow cursor-pointer"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      isCurrent
                        ? 'h-3 w-3 bg-yellow ring-2 ring-black/25'
                        : isDaylightOverlay
                          ? 'h-2 w-2 bg-black/35 hover:bg-black/65'
                          : 'h-2 w-2 bg-white/40 hover:bg-white/80'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 1 BELOW STORY: CREAM CATEGORY & FEATURED SECTION
      ================================================================ */}
      <section className="bg-[#FBF9F2] text-black">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-black/15 pb-8">
            <h2 className="text-3xl font-extrabold leading-[1.04] tracking-tight text-black sm:text-5xl lg:text-6xl">
              What does your house need?
            </h2>

            <Link
              to="/shop"
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 self-start sm:self-auto rounded-lg bg-black px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap tabular-nums"
            >
              <span>See all {products.length} products</span>
              <ArrowRight className="h-4 w-4 text-yellow" aria-hidden="true" />
            </Link>
          </div>

          {/* 4 Large Category Rows */}
          <div className="divide-y divide-black/15 border-b border-black/15">
            {CATEGORIES.map((category) => {
              const count = categoryCounts[category] ?? 0;
              return (
                <Link
                  key={category}
                  to={`/shop?category=${encodeURIComponent(category)}`}
                  className="group -mx-2 flex min-h-[72px] items-center justify-between gap-4 rounded-xl px-2 py-5 sm:py-7 transition-colors duration-150 hover:bg-yellow focus-visible:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  <span className="font-home-display text-2xl font-extrabold tracking-tight text-black sm:text-4xl lg:text-5xl">
                    {category}
                  </span>

                  <span className="flex shrink-0 items-center gap-3 text-right">
                    <span className="font-home-display text-xl font-bold text-black/75 sm:text-3xl tabular-nums group-hover:text-black">
                      {count}
                    </span>
                    <ArrowUpRight
                      className="h-6 w-6 text-black/55 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-black sm:h-7 sm:w-7"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              );
            })}
          </div>

          {/* 2 Large Featured Product Cards Beneath Category Rows (IDs 16 & 22) */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {creamFeaturedProducts.map((product) => {
              const imgFailed = Boolean(failedCreamImages[product.id]);
              const isUnpriced = product.price === null || product.price === undefined;
              const priceLabel = formatNaira(product.price);

              return (
                <div
                  key={product.id}
                  className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5 sm:p-7 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div>
                    <Link
                      to={`/product/${product.id}`}
                      className="flex h-56 sm:h-64 w-full items-center justify-center overflow-hidden rounded-xl bg-offwhite p-4"
                    >
                      {imgFailed ? (
                        <Zap className="h-10 w-10 text-black/50" aria-hidden="true" />
                      ) : (
                        <img
                          src={product.image}
                          alt={product.name}
                          width={640}
                          height={480}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedCreamImages((prev) => ({
                              ...prev,
                              [product.id]: true,
                            }))
                          }
                          className="max-h-full max-w-full rounded-lg object-contain transition-transform duration-300 hover:scale-[1.03]"
                        />
                      )}
                    </Link>

                    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-grey">
                      {product.category}
                    </p>

                    <Link
                      to={`/product/${product.id}`}
                      className="mt-1.5 block font-home-display text-xl sm:text-2xl font-extrabold leading-snug text-black hover:underline"
                    >
                      {product.name}
                    </Link>

                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-grey">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-5">
                    <p className="font-home-display text-xl sm:text-2xl font-extrabold text-black tabular-nums">
                      {priceLabel}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        to={`/product/${product.id}`}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-black/20 bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-offwhite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap"
                      >
                        View
                      </Link>

                      {isUnpriced ? (
                        <a
                          href={buildWhatsAppUrl(
                            `Hi Flowbell, I'm interested in ${product.name}`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-yellow px-5 py-2 text-sm font-bold text-black transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Ask on WhatsApp</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product, 1);
                            openCart();
                          }}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-yellow px-5 py-2 text-sm font-bold text-black transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          <span>Add to cart</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 2 BELOW STORY: YELLOW INSTALLATION SECTION
      ================================================================ */}
      <section id="installation" className="scroll-mt-16 bg-yellow text-black">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-extrabold leading-[1.04] tracking-tight text-black sm:text-5xl">
              We install it too.
            </h2>

            <p className="mt-4 text-base sm:text-lg leading-relaxed text-black/85">
              Tell us what you need on WhatsApp and we will arrange it with you.
            </p>

            <div className="mt-7">
              <a
                href={installationWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-black px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-yellow" aria-hidden="true" />
                <span>Request installation</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-black/15 border-y border-black/15">
            {INSTALLATION_SERVICES.map((service) => (
              <div
                key={service.index}
                className="flex flex-col gap-2 py-5 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <span className="font-home-display text-sm font-extrabold text-black/70 tabular-nums shrink-0">
                  {service.index}
                </span>
                <div>
                  <h3 className="font-home-display text-lg font-extrabold text-black">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-sm sm:text-base leading-relaxed text-black/80">
                    {service.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 3 BELOW STORY: DARK BLUE STORE ADDRESS SECTION
      ================================================================ */}
      <section id="visit-store" className="scroll-mt-16 bg-[#071022] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 className="text-3xl font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl">
                Come and see it switched on.
              </h2>

              <p className="mt-4 flex items-start gap-2.5 text-base sm:text-lg leading-relaxed text-white/85">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-yellow" aria-hidden="true" />
                <span>{siteConfig.address}</span>
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href={phone1Href}
                  className="inline-flex min-h-[44px] items-center gap-2 text-base font-semibold text-white hover:text-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow tabular-nums"
                >
                  <Phone className="h-4 w-4 text-yellow" aria-hidden="true" />
                  <span>{siteConfig.phone1}</span>
                </a>

                <a
                  href={phone2Href}
                  className="inline-flex min-h-[44px] items-center gap-2 text-base font-semibold text-white hover:text-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow tabular-nums"
                >
                  <Phone className="h-4 w-4 text-yellow" aria-hidden="true" />
                  <span>{siteConfig.phone2}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <a
                href={siteConfig.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-sm font-bold text-black shadow-sm transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow whitespace-nowrap"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Get directions</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          KEPT FIXED MOBILE BOTTOM BAR (56px tall + safe-area padding)
      ================================================================ */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-black/15 bg-yellow-pressed text-black px-3 sm:px-4 pb-[env(safe-area-inset-bottom)] shadow-lg">
        <div className="flex h-[56px] items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="font-heading text-xs font-bold text-black truncate">
              {siteConfig.brandName}
            </p>
            <p className="text-xs font-medium text-black/80 truncate">{shortLocation}</p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="relative flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-lg border border-black/15 bg-white px-2 text-black hover:bg-offwhite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-yellow px-1 py-0.5 text-[11px] font-bold text-black tabular-nums">
                {cartCount}
              </span>
            </button>

            <a
              href={orderWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-black px-3 sm:px-4 text-xs font-bold text-white hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
