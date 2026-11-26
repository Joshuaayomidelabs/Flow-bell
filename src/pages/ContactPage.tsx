import React, { useState } from 'react';
import { ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { buildWhatsAppUrl } from '../utils/format';

function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

export function ContactPage() {
  const [senderName, setSenderName] = useState('');
  const [inquiry, setInquiry] = useState('');
  const [sentPreview, setSentPreview] = useState(false);

  const hasEmail = Boolean(siteConfig.email.trim());
  const hasInstagram = Boolean(siteConfig.socials.instagram.trim());
  const hasTikTok = Boolean(siteConfig.socials.tiktok.trim());

  const handleQuickInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `Hi Flowbell, my name is ${senderName.trim() || 'a customer'}. ${
      inquiry.trim() || 'I have a question about your products.'
    }`;
    setSentPreview(true);
    const link = document.createElement('a');
    link.href = buildWhatsAppUrl(text);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-offwhite text-black">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
        <div className="border-b border-black/10 pb-6">
          <span className="inline-block rounded bg-yellow px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.16em] text-black">
            {siteConfig.location}
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-black sm:text-4xl">
            Contact Flowbell
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-black/75">
            {siteConfig.tagline}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Visit our store + Clean typographic contact list */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow text-black">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-heading text-lg font-bold text-black">
                  Visit our store
                </h2>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-black/85">
                {siteConfig.address}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-black">
                <a
                  href={toTelHref(siteConfig.phone1)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 hover:underline decoration-yellow decoration-2 underline-offset-4 tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5 text-black/70" aria-hidden="true" />
                  <span>{siteConfig.phone1}</span>
                </a>
                <a
                  href={toTelHref(siteConfig.phone2)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 hover:underline decoration-yellow decoration-2 underline-offset-4 tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5 text-black/70" aria-hidden="true" />
                  <span>{siteConfig.phone2}</span>
                </a>
              </div>

              <div className="mt-4">
                <a
                  href={siteConfig.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-charcoal"
                >
                  <span>Get directions</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <dl className="divide-y divide-black/10 border border-black/10 bg-white rounded-2xl px-6 shadow-xs">
              <div className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <dt className="text-xs font-bold uppercase tracking-wider text-black/65">
                  Phone
                </dt>
                <dd className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-black tabular-nums">
                  <a
                    href={toTelHref(siteConfig.phone1)}
                    className="inline-flex min-h-[44px] items-center hover:underline decoration-yellow decoration-2 underline-offset-4"
                  >
                    {siteConfig.phone1}
                  </a>
                  <span aria-hidden="true" className="text-black/30">·</span>
                  <a
                    href={toTelHref(siteConfig.phone2)}
                    className="inline-flex min-h-[44px] items-center hover:underline decoration-yellow decoration-2 underline-offset-4"
                  >
                    {siteConfig.phone2}
                  </a>
                </dd>
              </div>

              <div className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <dt className="text-xs font-bold uppercase tracking-wider text-black/65">
                  WhatsApp
                </dt>
                <dd className="text-sm font-semibold text-black tabular-nums">
                  <a
                    href={buildWhatsAppUrl('Hi Flowbell, I have a question about your products.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center hover:underline decoration-yellow decoration-2 underline-offset-4"
                  >
                    {siteConfig.phone1}
                  </a>
                </dd>
              </div>

              {hasEmail && (
                <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                  <dt className="text-xs font-bold uppercase tracking-wider text-black/65">
                    Email
                  </dt>
                  <dd className="text-sm font-semibold text-black">
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="hover:underline decoration-yellow decoration-2 underline-offset-4"
                    >
                      {siteConfig.email}
                    </a>
                  </dd>
                </div>
              )}

              <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <dt className="text-xs font-bold uppercase tracking-wider text-black/65">
                  Opening Hours
                </dt>
                <dd className="text-sm font-medium text-black">{siteConfig.openingHours}</dd>
              </div>

              <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <dt className="text-xs font-bold uppercase tracking-wider text-black/65">
                  Delivery
                </dt>
                <dd className="text-sm font-medium text-black">{siteConfig.delivery}</dd>
              </div>

              {(hasInstagram || hasTikTok) && (
                <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <dt className="text-xs font-bold uppercase tracking-wider text-black/65">
                    Social
                  </dt>
                  <dd className="flex items-center gap-3 text-sm font-semibold">
                    {hasInstagram && (
                      <a
                        href={siteConfig.socials.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Flowbell on Instagram"
                        title="Instagram"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/15 bg-offwhite text-black transition-colors hover:border-black hover:bg-yellow"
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
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/15 bg-offwhite text-black transition-colors hover:border-black hover:bg-yellow"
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
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Right: Quick Inquiry Composer */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleQuickInquiry}
              className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 shadow-sm space-y-5"
            >
              <h2 className="font-heading text-xl font-bold text-black">
                Send an Inquiry
              </h2>
              <p className="text-base text-black/70">
                Ask about product pricing, availability, or installation.
              </p>

              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-semibold text-black mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your full name"
                  className="h-12 w-full rounded-lg border border-black/20 bg-offwhite px-3.5 text-base text-black placeholder:text-black/45 focus:border-yellow focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-black mb-1.5"
                >
                  Product or Question
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={inquiry}
                  onChange={(e) => setInquiry(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full rounded-lg border border-black/20 bg-offwhite p-3.5 text-base text-black placeholder:text-black/45 focus:border-yellow focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-base font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Message on WhatsApp</span>
              </button>

              {sentPreview && (
                <p className="rounded bg-yellow-soft px-3 py-2 text-xs text-black font-medium">
                  Message prepared. If WhatsApp did not open, click{' '}
                  <a
                    href={buildWhatsAppUrl(
                      `Hi Flowbell, my name is ${senderName.trim() || 'a customer'}. ${inquiry.trim()}`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 font-bold"
                  >
                    here to open WhatsApp
                  </a>
                  .
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
