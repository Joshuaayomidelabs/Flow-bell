import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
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
import { ProductCard } from '../components/ProductCard';

const HERO_PRODUCT_IDS = [11, 29, 21, 27];
const GRID_FEATURED_IDS = [1, 11, 16, 19, 21, 26];

const CATEGORY_IMAGES: Record<string, string> = {
  Lighting: '/categories/lighting.jpg',
  'Security Cameras': '/categories/security-cameras.jpg',
  'Solar & Power': '/categories/solar-power.jpg',
  Accessories: '/categories/accessories.jpg',
};

const HERO_IMAGE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  '/products/triple-lens-camera.webp': { width: 900, height: 731 },
  '/products/itel-power-tank.webp': { width: 810, height: 640 },
  '/products/rivo-power-bank-50k.webp': { width: 546, height: 900 },
  '/products/hd-solar-security-camera.webp': { width: 804, height: 900 },
  '/products/desk-lamp.webp': { width: 440, height: 670 },
  '/products/led-bulb-48w.webp': { width: 560, height: 660 },
  '/products/led-bulb-80w.webp': { width: 650, height: 610 },
  '/products/photo-video-led-light.webp': { width: 700, height: 570 },
  '/products/rivo-power-bank-30k.webp': { width: 605, height: 950 },
  '/products/xg-solar-flood-light-200w.webp': { width: 810, height: 670 },
  '/products/akt-usb-extension.webp': { width: 225, height: 1000 },
  '/products/tower-power-socket.webp': { width: 470, height: 890 },
  '/products/two-sided-extension.webp': { width: 620, height: 580 },
  '/products/hikvision-intercom-kit.webp': { width: 790, height: 380 },
  '/products/akt-panel-light-12w.webp': { width: 910, height: 760 },
  '/placeholder-product.svg': { width: 400, height: 300 },
};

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

function getHeroImageDimensions(src: string): { width: number; height: number } {
  return HERO_IMAGE_DIMENSIONS[src] ?? { width: 800, height: 800 };
}

export function HomePage() {
  const { cartCount, openCart } = useCart();
  const shouldReduceMotion = useReducedMotion();
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const heroProducts = useMemo(
    () =>
      HERO_PRODUCT_IDS.map((id) => products.find((p) => p.id === id)).filter(
        (p): p is NonNullable<typeof p> => Boolean(p),
      ),
    [],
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

  const addressParts = siteConfig.address
    .split(',')
    .map((part) => part.replace(/\s*State$/i, '').trim())
    .filter(Boolean);
  const shortLocation =
    addressParts.length >= 2
      ? addressParts.slice(-2).join(', ')
      : siteConfig.location;
  const factsAddress =
    addressParts.length >= 3
      ? addressParts.slice(-3).join(', ')
      : siteConfig.address;

  const phoneHref = `tel:${siteConfig.phone1.replace(/[^+\d]/g, '')}`;
  const heroOrderWhatsAppUrl = buildWhatsAppUrl(
    'Hello Flowbell! I would like to place an order.',
  );
  const installationWhatsAppUrl = buildWhatsAppUrl(
    'Hi Flowbell, I would like to request installation or support for cameras, solar, or wiring.',
  );

  const storeFacts = [
    { value: siteConfig.phone1, label: 'Phone' },
    { value: 'Direct orders', label: 'WhatsApp' },
    { value: factsAddress, label: 'Address' },
    { value: 'Licensed', label: 'Electric solutions' },
  ];

  return (
    <div>
      {/* 1. Hero Section (2-column ~560px desktop, stacked on mobile < 1024px) */}
      <section aria-label="Flowbell store highlights" className="bg-white text-black">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:min-h-[560px] lg:py-10 flex items-center">
          <div className="grid w-full grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Top: Label, Headline, Description, Primary CTAs */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
              }
              className="lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-grey">
                LICENSED ELECTRIC SOLUTIONS · LAGOS
              </p>

              <h1 className="mt-3 font-heading text-[32px] font-extrabold leading-[1.18] tracking-tight text-black sm:text-[40px] lg:text-[44px] xl:text-[48px]">
                <span className="block">Powering Homes.</span>
                <span className="mt-1.5 block">
                  <span className="inline rounded-sm bg-yellow px-2 py-0.5 box-decoration-clone">
                    Securing Properties.
                  </span>
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-grey">
                Quality lighting, security cameras, solar and power products. Order directly on
                WhatsApp.
              </p>

              <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:flex-wrap">
                <Link
                  to="/shop"
                  className="inline-flex min-h-[48px] w-full lg:w-auto items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-sm font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap"
                >
                  <span>Shop products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href={heroOrderWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] w-full lg:w-auto items-center justify-center gap-2 rounded-lg border border-black bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-offwhite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </motion.div>

            {/* Right Column: Rounded Yellow Panel with Staggered 2x2 Product Collage */}
            <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2">
              <div className="relative overflow-hidden rounded-2xl bg-yellow p-4 sm:p-5 lg:p-6">
                {/* Faint decorative lightning-bolt watermark */}
                <svg
                  viewBox="0 0 240 360"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-[84%] w-auto text-black opacity-[0.06]"
                >
                  <path
                    d="M148 10L34 198H116L88 350L206 154H124L148 10Z"
                    fill="currentColor"
                  />
                </svg>

                <div className="relative z-10 grid grid-cols-2 gap-3 sm:gap-4 lg:pb-4">
                  {heroProducts.map((product, idx) => {
                    const dims = getHeroImageDimensions(product.image);
                    const isStaggered = idx % 2 === 1;
                    const imgFailed = Boolean(failedImages[product.id]);

                    return (
                      <motion.div
                        key={product.id}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : {
                                duration: 0.4,
                                delay: idx * 0.06,
                                ease: [0.16, 1, 0.3, 1],
                              }
                        }
                        className={isStaggered ? 'lg:translate-y-4' : ''}
                      >
                        <Link
                          to={`/product/${product.id}`}
                          className="group flex h-full flex-col justify-between rounded-xl bg-white p-2.5 sm:p-3.5 text-black shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                        >
                          <div className="flex h-28 sm:h-32 lg:h-36 w-full items-center justify-center overflow-hidden rounded-lg bg-white p-1.5">
                            {imgFailed ? (
                              <div className="flex flex-col items-center justify-center text-black/70">
                                <Zap className="h-6 w-6 text-black" aria-hidden="true" />
                              </div>
                            ) : (
                              <img
                                src={product.image}
                                alt={product.name}
                                width={dims.width}
                                height={dims.height}
                                loading="eager"
                                fetchPriority="high"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [product.id]: true,
                                  }))
                                }
                                className="max-h-full max-w-full w-auto h-auto rounded-[10px] overflow-hidden object-contain transition-transform duration-300 group-hover:scale-105"
                              />
                            )}
                          </div>

                          <div className="mt-2.5">
                            <p className="font-heading text-xs sm:text-sm font-bold leading-snug text-black line-clamp-2">
                              {product.name}
                            </p>
                            <p className="mt-1 font-heading text-xs sm:text-sm font-bold text-black/80 tabular-nums">
                              {formatNaira(product.price)}
                            </p>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Left Bottom: Compact Icon Highlights (rendered under collage on mobile) */}
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-black/80">
              <a
                href={phoneHref}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-black hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black tabular-nums"
              >
                <Phone className="h-4 w-4 shrink-0 text-black" aria-hidden="true" />
                <span>{siteConfig.phone1}</span>
              </a>
              <span className="inline-flex min-h-[44px] items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-black" aria-hidden="true" />
                <span>{shortLocation}</span>
              </span>
              <span className="inline-flex min-h-[44px] items-center gap-1.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-black" aria-hidden="true" />
                <span>Direct orders on WhatsApp</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Full-Width Facts Bar */}
      <section aria-label="Store details" className="border-y border-black/10 bg-black/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px lg:grid-cols-4">
          {storeFacts.map((fact) => (
            <div key={fact.label} className="bg-white px-3.5 sm:px-5 py-4 text-left">
              <p className="font-heading text-xs sm:text-sm font-bold text-black leading-snug tabular-nums">
                {fact.value}
              </p>
              <p className="mt-0.5 text-xs text-grey">{fact.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Category Tiles Row (4 across on desktop, 2x2 on mobile) */}
      <section className="bg-offwhite text-black">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <h2 className="font-heading text-2xl font-bold text-black sm:text-3xl">
              Shop by category
            </h2>
            <Link
              to="/shop"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-yellow px-4 py-2 text-sm font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap self-start sm:self-auto"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {CATEGORIES.map((category) => {
              const count = categoryCounts[category] ?? 0;
              const imageSrc = CATEGORY_IMAGES[category];

              return (
                <Link
                  key={category}
                  to={`/shop?category=${encodeURIComponent(category)}`}
                  className="group relative block aspect-[4/3] sm:aspect-[4/5] min-h-[175px] overflow-hidden rounded-2xl border-2 border-black/10 bg-charcoal shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-yellow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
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
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <h3 className="font-heading text-base sm:text-lg lg:text-xl font-bold text-white leading-snug">
                      {category}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm font-medium text-yellow tabular-nums">
                      {count} {count === 1 ? 'product' : 'products'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Fixed Mobile Bottom Bar (56px tall + safe-area padding) */}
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
              href={heroOrderWhatsAppUrl}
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

      {/* 4. Featured Products Grid on Off-White with White Cards */}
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
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-black/20 bg-white px-4 py-2 text-sm font-bold text-black shadow-xs transition-colors hover:border-yellow hover:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black whitespace-nowrap self-start sm:self-auto"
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

      {/* 5. Installation & Support (Single WhatsApp CTA Band) */}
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
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-sm font-bold text-black shadow-sm transition-colors hover:bg-yellow-hover active:bg-yellow-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow whitespace-nowrap"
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
