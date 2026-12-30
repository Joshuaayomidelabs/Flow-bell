import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../config/siteConfig';
import { products } from '../data/products';
import { ProductCard } from '../components/ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const activeCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('q') || '';
  const sortBy = (searchParams.get('sort') as SortOption) || 'featured';

  useEffect(() => {
    document.title =
      activeCategory !== 'All'
        ? `${activeCategory} | Flowbell`
        : 'Shop | Flowbell';
  }, [activeCategory]);

  useEffect(() => {
    if (!filterDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filterDrawerOpen]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (
      !value ||
      (key === 'category' && value === 'All') ||
      (key === 'sort' && value === 'featured')
    ) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = products.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        !normalizedQuery ||
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => {
        if (a.price === null && b.price === null) return a.id - b.id;
        if (a.price === null) return 1;
        if (b.price === null) return -1;
        return a.price - b.price;
      });
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => {
        if (a.price === null && b.price === null) return a.id - b.id;
        if (a.price === null) return 1;
        if (b.price === null) return -1;
        return b.price - a.price;
      });
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }

    return sorted;
  }, [activeCategory, searchQuery, sortBy]);

  const filterTabs = ['All', ...CATEGORIES];
  const activeFilterCount =
    (activeCategory !== 'All' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0);

  return (
    <div className="bg-offwhite text-black min-h-full">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-12">
        {/* Page Header */}
        <div className="border-b border-black/10 pb-6">
          <h1 className="font-heading text-3xl font-extrabold text-black sm:text-4xl">
            Shop Electrical &amp; Smart-Home Products
          </h1>
          <p className="mt-2 max-w-2xl text-base text-black/70">
            Browse our full catalog. Items without a listed price can be inquired about directly on
            WhatsApp for current pricing.
          </p>
        </div>

        {/* Mobile Filter Trigger Bar */}
        <div className="mt-5 flex items-center justify-between gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setFilterDrawerOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-bold text-black shadow-xs hover:bg-yellow-soft cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-yellow px-1.5 text-xs font-bold text-black tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <span className="text-xs font-medium text-black/65 tabular-nums">
            {filteredProducts.length} of {products.length} products
          </span>
        </div>

        {/* Desktop Filter & Search Toolbar */}
        <div className="mt-6 hidden md:block space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Filter Buttons */}
            <div
              role="tablist"
              aria-label="Filter by category"
              className="flex flex-wrap items-center gap-2"
            >
              {filterTabs.map((tab) => {
                const isSelected = activeCategory === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => updateParam('category', tab)}
                    className={`min-h-[44px] rounded-lg px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-yellow text-black shadow-xs'
                        : 'border border-black/15 bg-white text-black hover:border-yellow hover:bg-yellow-soft'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative min-w-[230px]">
                <label htmlFor="shop-search" className="sr-only">
                  Search catalog
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/50"
                  aria-hidden="true"
                />
                <input
                  id="shop-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => updateParam('q', e.target.value)}
                  placeholder="Filter by product name..."
                  className="h-11 w-full rounded-lg border border-black/15 bg-white pl-9 pr-9 text-base text-black placeholder:text-black/45 focus:border-yellow focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => updateParam('q', '')}
                    aria-label="Clear search"
                    className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center text-black/60 hover:text-black cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="relative flex items-center">
                <SlidersHorizontal
                  className="pointer-events-none absolute left-3 h-4 w-4 text-black"
                  aria-hidden="true"
                />
                <label htmlFor="shop-sort" className="sr-only">
                  Sort products
                </label>
                <select
                  id="shop-sort"
                  value={sortBy}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="h-11 w-full sm:w-auto rounded-lg border border-black/15 bg-white pl-9 pr-8 text-base font-medium text-black focus:border-yellow focus:outline-none cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Count */}
          <div className="flex items-center justify-between text-xs text-black/65">
            <span className="tabular-nums font-medium">
              Showing {filteredProducts.length} of {products.length} products
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[44px] rounded bg-yellow px-3 py-1 font-bold text-black hover:bg-yellow-hover cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Product Grid or Empty State (2 cards per row on phones, 3–4 on desktop) */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-black/10 bg-white px-6 py-14 text-center shadow-xs">
            <p className="font-heading text-lg font-bold text-black">
              No matching products found
            </p>
            <p className="mt-2 text-base text-black/70">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-yellow px-6 py-2.5 text-sm font-bold text-black shadow-xs hover:bg-yellow-hover active:bg-yellow-pressed cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="mt-6 md:mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {filterDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <button
            type="button"
            aria-label="Close filter drawer overlay"
            onClick={() => setFilterDrawerOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs cursor-pointer"
          />

          <aside className="relative z-10 flex h-full w-full max-w-sm flex-col bg-white text-black shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-black" aria-hidden="true" />
                <h2 className="font-heading text-lg font-bold text-black">
                  Filter Products
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                aria-label="Close filters"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-black/15 text-black hover:bg-offwhite cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              <div>
                <label
                  htmlFor="mobile-shop-search"
                  className="block text-xs font-bold uppercase tracking-wider text-black/65 mb-2"
                >
                  Search
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/50"
                    aria-hidden="true"
                  />
                  <input
                    id="mobile-shop-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => updateParam('q', e.target.value)}
                    placeholder="Filter by product name..."
                    className="h-12 w-full rounded-lg border border-black/20 bg-offwhite pl-10 pr-4 text-base text-black placeholder:text-black/45 focus:border-black focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-black/65 mb-2.5">
                  Category
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {filterTabs.map((tab) => {
                    const isSelected = activeCategory === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => updateParam('category', tab)}
                        className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-4 py-2.5 text-left text-sm font-bold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-yellow text-black shadow-xs'
                            : 'border border-black/15 bg-offwhite text-black hover:bg-yellow-soft'
                        }`}
                      >
                        <span>{tab}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="mobile-shop-sort"
                  className="block text-xs font-bold uppercase tracking-wider text-black/65 mb-2"
                >
                  Sort By
                </label>
                <select
                  id="mobile-shop-sort"
                  value={sortBy}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="h-12 w-full rounded-lg border border-black/20 bg-offwhite px-3.5 text-base font-medium text-black focus:border-black focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>

            <div className="border-t border-black/10 bg-offwhite px-5 py-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="flex min-h-[48px] w-full items-center justify-center rounded-lg bg-black px-5 py-3 text-sm font-bold text-white hover:bg-charcoal cursor-pointer"
              >
                Show {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'}
              </button>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-black/20 bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-yellow-soft cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
