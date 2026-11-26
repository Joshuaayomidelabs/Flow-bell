import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CATEGORIES, siteConfig } from '../config/siteConfig';

function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

export function Footer() {
  const [logoFailed, setLogoFailed] = useState(false);
  const { pathname } = useLocation();
  const hasStickyBottomBar = pathname === '/' || pathname.startsWith('/product/');

  const hasEmail = Boolean(siteConfig.email.trim());
  const hasInstagram = Boolean(siteConfig.socials.instagram.trim());
  const hasTikTok = Boolean(siteConfig.socials.tiktok.trim());

  return (
    <footer
      className={`border-t border-white/15 bg-black text-white ${
        hasStickyBottomBar ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 md:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              {!logoFailed && (
                <img
                  src={siteConfig.logoPath}
                  alt="Flowbell logo"
                  width={44}
                  height={44}
                  loading="lazy"
                  onError={() => setLogoFailed(true)}
                  className="h-11 w-11 rounded-full object-cover"
                />
              )}
              <div>
                <p className="font-heading text-base font-bold text-white">
                  {siteConfig.fullName}
                </p>
                <p className="text-xs text-white/65">{siteConfig.location}</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              {siteConfig.tagline}
            </p>
            <p className="mt-2.5 text-xs font-semibold tracking-wide text-yellow">
              {siteConfig.brandLine}
            </p>
          </div>

          {/* Categories & Pages */}
          <div className="md:col-span-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-yellow">
              Catalog
            </h3>
            <ul className="mt-3 space-y-0.5 text-sm">
              <li>
                <Link
                  to="/shop"
                  className="inline-flex min-h-[44px] items-center text-white/80 hover:text-yellow transition-colors"
                >
                  All Products
                </Link>
              </li>
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/shop?category=${encodeURIComponent(category)}`}
                    className="inline-flex min-h-[44px] items-center text-white/80 hover:text-yellow transition-colors"
                  >
                    {category}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center text-white/80 hover:text-yellow transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details from siteConfig */}
          <div className="md:col-span-4">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-yellow">
              Contact
            </h3>
            <dl className="mt-3 space-y-2 text-sm text-white/80">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <dt className="sr-only">Phone numbers</dt>
                <dd>
                  <a
                    href={toTelHref(siteConfig.phone1)}
                    className="inline-flex min-h-[44px] items-center hover:text-yellow transition-colors tabular-nums"
                  >
                    {siteConfig.phone1}
                  </a>
                </dd>
                <span aria-hidden="true" className="text-white/30">·</span>
                <dd>
                  <a
                    href={toTelHref(siteConfig.phone2)}
                    className="inline-flex min-h-[44px] items-center hover:text-yellow transition-colors tabular-nums"
                  >
                    {siteConfig.phone2}
                  </a>
                </dd>
              </div>

              {hasEmail && (
                <div>
                  <dt className="sr-only">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="inline-flex min-h-[44px] items-center hover:text-yellow transition-colors"
                    >
                      {siteConfig.email}
                    </a>
                  </dd>
                </div>
              )}

              <div>
                <dt className="sr-only">Address</dt>
                <dd className="text-white/80 leading-relaxed">{siteConfig.address}</dd>
              </div>
              <div>
                <dt className="sr-only">Delivery</dt>
                <dd className="text-white/70">Delivery: {siteConfig.delivery}</dd>
              </div>
              <div>
                <dt className="sr-only">Opening Hours</dt>
                <dd className="text-white/70">{siteConfig.openingHours}</dd>
              </div>
            </dl>

            {(hasInstagram || hasTikTok) && (
              <div className="mt-5 flex items-center gap-3">
                {hasInstagram && (
                  <a
                    href={siteConfig.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Flowbell on Instagram"
                    title="Instagram"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white/85 transition-colors hover:border-yellow hover:text-yellow"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>
                )}
                {hasTikTok && (
                  <a
                    href={siteConfig.socials.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Flowbell on TikTok"
                    title="TikTok"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white/85 transition-colors hover:border-yellow hover:text-yellow"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-xs text-white/55 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p>
            © {new Date().getFullYear()} {siteConfig.fullName}
          </p>
          <p>{siteConfig.brandLine}</p>
        </div>
      </div>
    </footer>
  );
}
