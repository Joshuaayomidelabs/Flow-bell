import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { CATEGORIES, siteConfig } from '../config/siteConfig';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import {
  buildProductInquiryMessage,
  buildWhatsAppUrl,
  formatNaira,
} from '../utils/format';
import { ProductCard } from '../components/ProductCard';
import { getImageDimensions, getWebpVariant } from '../components/ProductImage';

const CATEGORY_IMAGES: Record<string, string> = {
  Lighting: '/categories/lighting.jpg',
  'Security Cameras': '/categories/security-cameras.jpg',
  'Solar & Power': '/categories/solar-power.jpg',
  Accessories: '/categories/accessories.jpg',
};

const HERO_ORDER = [19, 23, 22, 16];
const GRID_FEATURED_IDS = [1, 6, 15, 16, 21, 23];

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

function isRealProductImage(imagePath?: string): boolean {
  return Boolean(imagePath && !imagePath.includes('placeholder-'));
}

export function HomePage() {
  const { addToCart, cartCount, openCart } = useCart();

  const heroProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    return featured.sort((a, b) => {
      const idxA = HERO_ORDER.indexOf(a.id);
      const idxB = HERO_ORDER.indexOf(b.id);
      return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
    });
  }, []);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [showSwipeHint, setShowSwipeHint] = useState<boolean>(() => {
    try {
      return !window.localStorage.getItem('flowbell_swipe_hint_seen');
    } catch {
      return false;
    }
  });

  const lastSwitchTimeRef = useRef<number>(0);
  const touchStartXRef = useRef<number | null>(null);
  const switchPauseTimerRef = useRef<number | null>(null);
  const isFirstRenderRef = useRef(true);

  const switchToIndex = useCallback(
    (nextIndex: number) => {
      const total = heroProducts.length;
      if (total <= 1) return;
      const wrapped = ((nextIndex % total) + total) % total;
      if (wrapped === activeIndex) return;

      const now = Date.now();
      if (now - lastSwitchTimeRef.current < 1200) {
        return;
      }

      lastSwitchTimeRef.current = now;
      setActiveIndex(wrapped);
    },
    [activeIndex, heroProducts.length],
  );

  const handleNext = useCallback(() => {
    const total = heroProducts.length;
    if (total <= 1) return;

    const now = Date.now();
    if (now - lastSwitchTimeRef.current < 1200) return;

    lastSwitchTimeRef.current = now;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [heroProducts.length]);

  const handlePrev = useCallback(() => {
    const total = heroProducts.length;
    if (total <= 1) return;

    const now = Date.now();
    if (now - lastSwitchTimeRef.current < 1200) return;

    lastSwitchTimeRef.current = now;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [heroProducts.length]);

  const handleProductImageMouseEnter = () => {
    handleNext();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  useEffect(() => {
    if (!showSwipeHint) return;
    const timer = window.setTimeout(() => {
      setShowSwipeHint(false);
      try {
        window.localStorage.setItem('flowbell_swipe_hint_seen', '1');
      } catch {
        // Ignore storage errors
      }
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [showSwipeHint]);

  useEffect(() => {
    if (isHeroHovered || heroProducts.length <= 1) return;
    const timer = window.setInterval(() => {
      lastSwitchTimeRef.current = Date.now();
      setActiveIndex((prev) => (prev + 1) % heroProducts.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [isHeroHovered, heroProducts.length]);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    setIsSwitching(true);
    if (switchPauseTimerRef.current !== null) {
      window.clearTimeout(switchPauseTimerRef.current);
    }
    switchPauseTimerRef.current = window.setTimeout(() => {
      setIsSwitching(false);
    }, 1050);
  }, [activeIndex]);

  useEffect(() => {
    return () => {
      if (switchPauseTimerRef.current !== null) {
        window.clearTimeout(switchPauseTimerRef.current);
      }
    };
  }, []);

  const activeProduct = heroProducts[activeIndex] ?? products[0];
  const activeHasRealImage =
    isRealProductImage(activeProduct.image) && !failedImages[activeProduct.id];

  const activeWhatsAppUrl = buildWhatsAppUrl(
    buildProductInquiryMessage(activeProduct),
  );

  const installationWhatsAppUrl = buildWhatsAppUrl(
    'Hi Flowbell, I would like to request installation or support for cameras, solar, or wiring.',
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const gridFeaturedProducts = useMemo(
    () => products.filter((p) => GRID_FEATURED_IDS.includes(p.id)),
    [],
  );

  const callouts = activeProduct.callouts ?? [];

  const renderCalloutPins = (compact = false) =>
    callouts.map((callout) => {
      const isLeftSide = callout.x < 50;

      return (
        <div
          key={`${activeProduct.id}-${callout.label}`}
          style={{ left: `${callout.x}%`, top: `${callout.y}%` }}
          className="pointer-events-none absolute z-30 h-0 w-0"
        >
          {/* Target dot ON the product */}
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-black bg-white/90 shadow-xs"
          />

          {isLeftSide ? (
            <>
              <svg
                width={compact ? 22 : 52}
                height={compact ? 16 : 42}
                viewBox={compact ? '0 0 22 16' : '0 0 52 42'}
                fill="none"
                aria-hidden="true"
                className="absolute right-0 bottom-0 text-black/80"
              >
                <line
                  x1="1"
                  y1="1"
                  x2={compact ? 21 : 51}
                  y2={compact ? 15 : 41}
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <span
                className={`absolute rounded border border-black/25 bg-white text-xs font-medium text-black shadow-xs whitespace-nowrap ${
                  compact
                    ? 'right-[20px] bottom-[15px] px-2 py-0.5'
                    : 'right-[50px] bottom-[40px] px-3 py-1.5'
                }`}
              >
                {callout.label}
              </span>
            </>
          ) : (
            <>
              <svg
                width={compact ? 16 : 52}
                height={compact ? 20 : 42}
                viewBox={compact ? '0 0 16 20' : '0 0 52 42'}
                fill="none"
                aria-hidden="true"
                className="absolute left-0 top-0 text-black/80"
              >
                <line
                  x1="1"
                  y1="1"
                  x2={compact ? 15 : 51}
                  y2={compact ? 19 : 41}
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <span
                className={`absolute rounded border border-black/25 bg-white text-xs font-medium text-black shadow-xs whitespace-nowrap ${
                  compact
                    ? `left-[14px] top-[18px] px-2 py-0.5 ${
                        callout.x > 70 ? '-translate-x-[72%]' : '-translate-x-[28%]'
                      }`
                    : 'left-[50px] top-[40px] px-3 py-1.5'
                }`}
              >
                {callout.label}
              </span>
            </>
          )}
        </div>
      );
    });

  const renderHeroProductVisual = (compact = false) => {
    if (activeHasRealImage) {
      const webpSrc = getWebpVariant(activeProduct.image);
      const dims = getImageDimensions(activeProduct.image);
      const isFirstHero = activeIndex === 0;
      const imgEl = (
        <img
          src={activeProduct.image}
          alt={activeProduct.name}
          width={dims.width}
          height={dims.height}
          loading={isFirstHero ? 'eager' : 'lazy'}
          fetchPriority={isFirstHero ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onError={() =>
            setFailedImages((prev) => ({ ...prev, [activeProduct.id]: true }))
          }
          className={
            compact
              ? 'block max-h-[calc(42dvh-105px)] min-h-[160px] max-w-[66vw] md:max-h-[290px] md:max-w-[310px] w-auto h-auto object-contain select-none'
              : 'block max-h-[min(520px,calc((100vh-260px)*0.86))] max-w-[35vw] xl:max-w-[475px] 2xl:max-w-[520px] w-auto h-auto object-contain select-none'
          }
        />
      );

      if (compact) {
        return (
          <div className="relative inline-flex items-center justify-center transition-transform duration-300 ease-out group-hover/product:-translate-y-3 max-h-[calc(42dvh-95px)] max-w-[70vw] md:max-h-[300px] md:max-w-[320px]">
            {webpSrc ? (
              <picture className="contents">
                <source srcSet={webpSrc} type="image/webp" />
                {imgEl}
              </picture>
            ) : (
              imgEl
            )}
            {renderCalloutPins(true)}
          </div>
        );
      }

      return (
        <div className="inline-flex max-h-full max-w-full flex-col items-center">
          <motion.div
            animate={isSwitching ? { y: 0 } : { y: [0, -6, 0] }}
            transition={
              isSwitching
                ? { duration: 0.2, ease: 'easeOut' }
                : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative inline-flex max-h-full max-w-full items-center justify-center"
          >
            <div className="relative inline-flex items-center justify-center transition-transform duration-300 ease-out group-hover/product:-translate-y-2">
              {webpSrc ? (
                <picture className="contents">
                  <source srcSet={webpSrc} type="image/webp" />
                  {imgEl}
                </picture>
              ) : (
                imgEl
              )}
              {renderCalloutPins(false)}
            </div>
          </motion.div>

          {/* Centered soft blurred oval floor shadow (~70% of product width, shrinks subtly as product floats up) */}
          <motion.div
            aria-hidden="true"
            animate={
              isSwitching
                ? { scaleX: 1, scaleY: 1, opacity: 1 }
                : { scaleX: [1, 0.86, 1], scaleY: [1, 0.82, 1], opacity: [1, 0.72, 1] }
            }
            transition={
              isSwitching
                ? { duration: 0.2, ease: 'easeOut' }
                : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
            }
            className="mx-auto mt-3 h-6 w-[70%] rounded-full bg-black/25 blur-[26px] transition-transform duration-300 ease-out group-hover/product:scale-90"
          />
        </div>
      );
    }

    if (compact) {
      return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-black/10 bg-white text-center shadow-lg transition-transform duration-300 ease-out group-hover/product:-translate-y-3 h-[190px] w-[190px] md:h-[250px] md:w-[250px] p-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-offwhite border border-black/10">
            <Zap className="h-7 w-7 text-black fill-black" aria-hidden="true" />
          </div>
          <p className="mt-3 font-heading text-sm sm:text-base font-bold text-black leading-snug">
            {activeProduct.name}
          </p>
        </div>
      );
    }

    return (
      <div className="inline-flex flex-col items-center">
        <motion.div
          animate={isSwitching ? { y: 0 } : { y: [0, -6, 0] }}
          transition={
            isSwitching
              ? { duration: 0.2, ease: 'easeOut' }
              : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
          }
          className="flex flex-col items-center justify-center rounded-2xl border border-black/10 bg-white text-center shadow-lg transition-transform duration-300 ease-out group-hover/product:-translate-y-2 h-[290px] w-[290px] xl:h-[330px] xl:w-[330px] p-7"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-offwhite border border-black/10">
            <Zap className="h-7 w-7 text-black fill-black" aria-hidden="true" />
          </div>
          <p className="mt-3 font-heading text-sm sm:text-base font-bold text-black leading-snug">
            {activeProduct.name}
          </p>
        </motion.div>

        <motion.div
          aria-hidden="true"
          animate={
            isSwitching
              ? { scaleX: 1, scaleY: 1, opacity: 1 }
              : { scaleX: [1, 0.86, 1], scaleY: [1, 0.82, 1], opacity: [1, 0.72, 1] }
          }
          transition={
            isSwitching
              ? { duration: 0.2, ease: 'easeOut' }
              : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
          }
          className="mx-auto mt-3 h-6 w-[70%] rounded-full bg-black/25 blur-[26px] transition-transform duration-300 ease-out group-hover/product:scale-90"
        />
      </div>
    );
  };

  return (
    <div>
      {/* 1. Split Hero (fits viewport calc(100vh - 72px) min 640px on desktop, white left 58% / yellow right 42%) */}
      <section
        aria-label="Featured product showcase"
        onMouseEnter={() => setIsHeroHovered(true)}
        onMouseLeave={() => setIsHeroHovered(false)}
        className="relative bg-white text-black border-b border-black/10 lg:flex lg:flex-col lg:min-h-[max(640px,calc(100vh-72px))]"
      >
        {/* Main Hero Split Stage */}
        <div className="relative flex flex-col lg:flex-1 lg:min-h-[540px] overflow-x-clip">
          {/* Desktop 58% / 42% Background Split */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden lg:grid lg:grid-cols-[58fr_42fr]"
          >
            <div className="bg-white" />
            <div className="relative bg-yellow overflow-hidden">
              {/* Soft lighter-yellow radial glow behind product for depth */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_46%,var(--yellow-soft)_0%,var(--yellow-hover)_35%,transparent_72%)] opacity-85" />

              {/* Subtle darker yellow floor gradient at bottom of yellow panel */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-black/[0.08] via-yellow-pressed/45 to-transparent" />

              {/* 5% opacity oversized lightning-bolt watermark */}
              <svg
                viewBox="0 0 240 360"
                fill="none"
                className="absolute right-8 top-1/2 -translate-y-1/2 h-[82%] w-auto text-black opacity-[0.05]"
              >
                <path
                  d="M148 10L34 198H116L88 350L206 154H124L148 10Z"
                  fill="currentColor"
                />
              </svg>
            </div>
          </div>

          {/* Mobile Top Yellow Product Panel (~42% viewport height on <768px) */}
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex lg:hidden h-[42dvh] min-h-[290px] max-h-[375px] md:h-auto md:min-h-[360px] md:max-h-none items-center justify-center bg-yellow px-4 pt-3 pb-13 md:py-8 overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,var(--yellow-soft)_0%,var(--yellow-hover)_38%,transparent_72%)] opacity-85"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-black/[0.08] via-yellow-pressed/45 to-transparent"
            />
            <svg
              viewBox="0 0 240 360"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 h-[78%] w-auto text-black opacity-[0.05]"
            >
              <path
                d="M148 10L34 198H116L88 350L206 154H124L148 10Z"
                fill="currentColor"
              />
            </svg>

            {/* First-visit "Swipe" hint (fades out after 3s) */}
            <AnimatePresence>
              {showSwipeHint && (
                <motion.span
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="md:hidden pointer-events-none absolute top-2.5 right-3 z-30 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-xs font-medium text-white shadow-xs"
                >
                  <span>Swipe</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`mobile-img-${activeProduct.id}`}
                initial={{ opacity: 0, x: 42 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -42 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="group/product relative z-10 flex w-full max-w-[340px] flex-col items-center justify-center"
              >
                {renderHeroProductVisual(true)}

                <div
                  aria-hidden="true"
                  className="mx-auto mt-1 h-4 w-40 rounded-full bg-black/25 blur-[22px] transition-all duration-300 ease-out group-hover/product:scale-75 group-hover/product:opacity-70"
                />
              </motion.div>
            </AnimatePresence>

            {/* Overlaid Mobile Product Thumbnail Switcher at bottom center */}
            <div
              className="md:hidden absolute bottom-1.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5"
              role="tablist"
              aria-label="Featured products"
            >
              {heroProducts.map((item, idx) => {
                const isSelected = idx === activeIndex;
                const thumbHasRealImg =
                  isRealProductImage(item.image) && !failedImages[item.id];
                const thumbWebp = getWebpVariant(item.image);

                return (
                  <button
                    key={`mobile-thumb-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Show ${item.name}`}
                    onClick={() => switchToIndex(idx)}
                    className="flex h-11 w-11 items-center justify-center cursor-pointer"
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center overflow-hidden rounded-full transition-all ${
                        isSelected
                          ? 'bg-white ring-2 ring-black ring-offset-2 ring-offset-yellow shadow-xs'
                          : 'bg-white/75 border border-black/20'
                      }`}
                    >
                      {thumbHasRealImg ? (
                        thumbWebp ? (
                          <picture className="contents">
                            <source srcSet={thumbWebp} type="image/webp" />
                            <img
                              src={item.image}
                              alt={item.name}
                              width={32}
                              height={32}
                              loading="lazy"
                              className="h-full w-full object-contain p-1"
                            />
                          </picture>
                        ) : (
                          <img
                            src={item.image}
                            alt={item.name}
                            width={32}
                            height={32}
                            loading="lazy"
                            className="h-full w-full object-contain p-1"
                          />
                        )
                      ) : (
                        <Zap className="h-3.5 w-3.5 text-black fill-black" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Foreground Left Copy Column */}
          <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-1 items-center px-4 py-4 sm:px-8 md:py-9 lg:px-10">
            <div className="w-full lg:w-[35%] xl:w-[36%] lg:max-w-[430px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`text-${activeProduct.id}`}
                  initial={{ opacity: 0, x: 32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -32 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-grey">
                    {siteConfig.brandName} · {activeProduct.category}
                  </p>

                  <h1 className="mt-1.5 md:mt-3 font-heading text-[28px] font-extrabold leading-[1.08] tracking-tight text-black sm:text-[36px] md:text-[40px] lg:text-[54px] xl:text-[64px] 2xl:text-[70px] line-clamp-2">
                    {activeProduct.name}
                  </h1>

                  <p className="mt-2 md:mt-4 max-w-md text-sm sm:text-base leading-snug md:leading-relaxed text-grey line-clamp-2 md:line-clamp-3">
                    {activeProduct.description}
                  </p>

                  <p className="mt-2.5 md:mt-4 font-heading text-xl md:text-2xl font-bold text-black tabular-nums">
                    {formatNaira(activeProduct.price)}
                  </p>

                  <div className="mt-3.5 md:mt-6 flex flex-nowrap md:flex-wrap items-center gap-2.5 md:gap-3.5">
                    {activeProduct.price !== null ? (
                      <button
                        type="button"
                        onClick={() => addToCart(activeProduct, 1)}
                        className="flex-1 md:flex-none inline-flex min-h-[46px] md:min-h-[48px] items-center justify-center gap-2 rounded-lg bg-black px-4 md:px-6 py-2.5 md:py-3 text-sm font-bold text-white transition-colors hover:bg-charcoal cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingBag className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                        <span>Add to Cart</span>
                      </button>
                    ) : (
                      <a
                        href={activeWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 md:flex-none inline-flex min-h-[46px] md:min-h-[48px] items-center justify-center gap-2 rounded-lg bg-black px-4 md:px-6 py-2.5 md:py-3 text-sm font-bold text-white transition-colors hover:bg-charcoal whitespace-nowrap"
                      >
                        <MessageCircle className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                        <span>Ask on WhatsApp</span>
                      </a>
                    )}

                    <Link
                      to={`/product/${activeProduct.id}`}
                      className="flex-1 md:flex-none inline-flex min-h-[46px] md:min-h-[48px] items-center justify-center rounded-lg border border-black bg-white px-4 md:px-6 py-2.5 md:py-3 text-sm font-semibold text-black transition-colors hover:bg-offwhite whitespace-nowrap"
                    >
                      Learn More
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Circular Product Thumbnail Switcher (Desktop & Tablet >= 768px) */}
              <div
                className="hidden md:flex mt-8 items-center gap-3.5"
                role="tablist"
                aria-label="Featured products"
              >
                {heroProducts.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  const thumbHasRealImg =
                    isRealProductImage(item.image) && !failedImages[item.id];
                  const thumbWebp = getWebpVariant(item.image);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-label={`Show ${item.name}`}
                      title={item.name}
                      onMouseEnter={() => switchToIndex(idx)}
                      onClick={() => switchToIndex(idx)}
                      className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-full transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-yellow-soft ring-2 ring-black ring-offset-2 ring-offset-white border border-black/25'
                          : 'bg-offwhite border border-black/20 hover:border-black'
                      }`}
                    >
                      {thumbHasRealImg ? (
                        thumbWebp ? (
                          <picture className="contents">
                            <source srcSet={thumbWebp} type="image/webp" />
                            <img
                              src={item.image}
                              alt={item.name}
                              width={44}
                              height={44}
                              loading="lazy"
                              className="h-full w-full object-contain p-1.5"
                            />
                          </picture>
                        ) : (
                          <img
                            src={item.image}
                            alt={item.name}
                            width={44}
                            height={44}
                            loading="lazy"
                            className="h-full w-full object-contain p-1.5"
                          />
                        )
                      ) : (
                        <Zap
                          className="h-4 w-4 text-black fill-black"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Desktop Large Product Centered on the 58% / 42% Split Line */}
          <div
            onMouseEnter={handleProductImageMouseEnter}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="hidden lg:flex group/product absolute left-[58%] top-4 bottom-16 z-20 w-[40vw] max-w-[540px] -translate-x-1/2 items-center justify-center cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`desktop-img-${activeProduct.id}`}
                initial={{ opacity: 0, x: 42 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -42 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex h-full w-full flex-col items-center justify-center"
              >
                {renderHeroProductVisual(false)}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Prev/Next Arrows & Counter grouped at bottom of yellow panel */}
          <div className="hidden lg:flex absolute bottom-3.5 left-[58%] right-0 z-30 items-center justify-center gap-3 pointer-events-none">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous featured product"
              className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-black/20 bg-white/90 text-black shadow-xs transition-colors hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-[36px] text-center font-heading text-xs font-bold tracking-wider text-black/85 tabular-nums select-none">
              {activeIndex + 1} / {heroProducts.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next featured product"
              className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-black/20 bg-white/90 text-black shadow-xs transition-colors hover:bg-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Full-Width Hero Bottom Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-[58fr_42fr] border-t border-black/10">
          {/* Left 58%: White strip with thin dividers & 4 single-line fact blocks */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-black/10">
            {siteConfig.heroFacts.map((fact) => (
              <div key={fact.label} className="bg-white px-2.5 sm:px-3.5 xl:px-5 py-3.5 text-left">
                <p className="font-heading text-[11px] sm:text-xs xl:text-[13px] font-bold text-black whitespace-nowrap">
                  {fact.value}
                </p>
                <p className="mt-0.5 text-[11px] sm:text-xs text-grey whitespace-nowrap">
                  {fact.label}
                </p>
              </div>
            ))}
          </div>

          {/* Right 42%: Darker Yellow (#F2C200) Order on WhatsApp Block (Desktop) */}
          <a
            href={activeWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:flex flex-col items-center justify-center bg-yellow-pressed px-6 py-4 text-black transition-colors hover:bg-yellow border-t border-black/10 lg:border-t-0"
          >
            <span className="font-heading text-base font-bold text-black">
              Order on WhatsApp
            </span>
            <span className="mt-0.5 text-sm font-semibold text-black/85 tabular-nums">
              {formatNaira(activeProduct.price)}
            </span>
          </a>
        </div>
      </section>

      {/* Slim 4-Category Quick Links Row (2x2 on mobile, 4 across on desktop) */}
      <nav
        aria-label="Category quick links"
        className="border-b border-black/10 bg-white text-black"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/shop?category=${encodeURIComponent(category)}`}
              className="flex min-h-[48px] items-center justify-between gap-2 border-r border-b border-black/10 even:border-r-0 [&:nth-child(n+3)]:border-b-0 md:border-b-0 md:even:border-r md:last:border-r-0 px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold text-black transition-colors hover:bg-yellow-soft"
            >
              <span>{category}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-black/70" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </nav>

      {/* Fixed Mobile Bottom Bar (56px tall + safe-area padding, product & price left, Cart + Order on WhatsApp right) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-black/15 bg-yellow-pressed text-black px-3 sm:px-4 pb-[env(safe-area-inset-bottom)] shadow-lg">
        <div className="flex h-[56px] items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="font-heading text-xs font-bold text-black truncate">
              {activeProduct.name}
            </p>
            <p className="text-xs font-extrabold text-black tabular-nums">
              {formatNaira(activeProduct.price)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="relative flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-lg border border-black/15 bg-white px-2 text-black hover:bg-offwhite cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-yellow px-1 py-0.5 text-[11px] font-bold text-black tabular-nums">
                {cartCount}
              </span>
            </button>

            <a
              href={activeWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-black px-3 sm:px-4 text-xs font-bold text-white hover:bg-charcoal whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Large Image-Based Category Gallery on Off-White */}
      <section className="bg-offwhite text-black">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-18">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-heading text-2xl font-bold text-black sm:text-3xl">
                Shop by Category
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-black/70">
                Browse {products.length} electrical and smart-home products across four departments.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-yellow px-4 py-2 text-sm font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed whitespace-nowrap self-start sm:self-auto"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {CATEGORIES.map((category) => {
              const count = categoryCounts[category] ?? 0;
              const imageSrc = CATEGORY_IMAGES[category];

              return (
                <Link
                  key={category}
                  to={`/shop?category=${encodeURIComponent(category)}`}
                  className="group relative block aspect-[16/10] min-h-[220px] sm:min-h-[240px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-200 hover:border-yellow hover:shadow-lg"
                >
                  <img
                    src={imageSrc}
                    alt={category}
                    width={1000}
                    height={747}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                    <div>
                      <span className="inline-block rounded bg-yellow px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-black tabular-nums">
                        {count} {count === 1 ? 'Product' : 'Products'}
                      </span>
                      <h3 className="mt-2 font-heading text-2xl font-bold text-white sm:text-[26px]">
                        {category}
                      </h3>
                    </div>
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-yellow text-black shadow-xs transition-colors group-hover:bg-yellow-hover">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured Products Grid on Off-White with White Cards */}
      <section className="border-t border-black/10 bg-offwhite text-black">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-18">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-heading text-2xl font-bold text-black sm:text-3xl">
                Featured Products
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-black/70">
                Selected items from our lighting, security camera, and power ranges.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-black/20 bg-white px-4 py-2 text-sm font-bold text-black shadow-xs transition-colors hover:border-yellow hover:bg-yellow whitespace-nowrap self-start sm:self-auto"
            >
              <span>Explore All Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {gridFeaturedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Installation & Support (Single WhatsApp CTA Band) */}
      <section id="installation" className="border-t border-white/10 bg-charcoal text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:py-18 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-yellow">
              Services
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">
              Installation &amp; Support
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-white/75">
              Need help setting up security cameras, solar lighting, or property wiring? Request
              installation directly with our team on WhatsApp.
            </p>
            <div className="mt-7">
              <a
                href={installationWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-sm font-bold text-black shadow-sm transition-colors hover:bg-yellow-hover active:bg-yellow-pressed whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Request Installation on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-white/10 border-y border-white/10">
            {INSTALLATION_SERVICES.map((service) => (
              <div
                key={service.index}
                className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 py-5"
              >
                <span className="font-heading text-sm font-bold text-yellow tabular-nums shrink-0">
                  {service.index}
                </span>
                <div>
                  <h3 className="font-heading text-base font-bold text-white">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/75">
                    {service.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
