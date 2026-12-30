import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found | Flowbell';
  }, []);

  return (
    <div className="bg-offwhite text-black">
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 sm:py-28">
        <span className="inline-block rounded bg-yellow px-3 py-1 font-heading text-xs font-bold uppercase tracking-[0.16em] text-black">
          404 Error
        </span>
        <h1 className="mt-4 font-heading text-4xl font-extrabold text-black sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-black/70">
          The page you are looking for does not exist or may have been moved.
        </p>

        <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-black px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-charcoal"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/shop"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-yellow px-6 py-3 text-sm font-bold text-black shadow-xs transition-colors hover:bg-yellow-hover active:bg-yellow-pressed"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Browse Shop</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
