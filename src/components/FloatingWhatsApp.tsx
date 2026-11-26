import { useLocation } from 'react-router-dom';
import { buildWhatsAppUrl } from '../utils/format';

export function FloatingWhatsApp() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isProductPage = pathname.startsWith('/product/');

  const url = buildWhatsAppUrl(
    'Hello Flowbell! I would like to ask about your electrical and smart-home products.',
  );

  let positionClass = 'bottom-5';
  if (isHome) {
    positionClass = 'bottom-20 lg:bottom-[104px]';
  } else if (isProductPage) {
    positionClass = 'bottom-20 lg:bottom-5';
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Flowbell on WhatsApp"
      className={`hidden md:flex fixed right-4 sm:right-5 z-30 h-12 w-12 items-center justify-center rounded-full bg-yellow text-black shadow-lg border border-black/15 transition-colors hover:bg-yellow-hover active:bg-yellow-pressed ${positionClass}`}
    >
      {/* Official WhatsApp logo icon */}
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-2.99 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.15.32-.29.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.3.15.47.12.64-.07.18-.2.74-.86.94-1.16.19-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.3.15.49.22.56.34.08.12.08.7-.16 1.38z" />
      </svg>
    </a>
  );
}
