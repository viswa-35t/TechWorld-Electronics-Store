import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, GitCompareArrows } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { LoadingSpinner, ErrorAlert } from '../components/LoadingSpinner';
import { useCompare } from '../context/CompareContext';
import { CATEGORIES } from '../utils/formatters';

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { compareCount } = useCompare();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [brand, setBrand] = useState(searchParams.get('brand') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === 'true');
  const [sort, setSort] = useState(
    searchParams.get('sort') || (searchParams.get('search') ? 'relevance' : 'newest')
  );
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Sync URL query params when navigated from Navbar search/category links
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCat = searchParams.get('category') || 'All';
    const urlBrand = searchParams.get('brand') || 'All';
    const urlSort = searchParams.get('sort');
    setSearch(urlSearch);
    setCategory(urlCat);
    setBrand(urlBrand);
    setSort(urlSort || (urlSearch ? 'relevance' : 'newest'));
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (brand !== 'All') params.set('brand', brand);
      if (minPrice !== '') params.set('minPrice', minPrice);
      if (maxPrice !== '') params.set('maxPrice', maxPrice);
      if (inStockOnly) params.set('inStock', 'true');
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '12');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setBrands(data.brands || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, category, brand, minPrice, maxPrice, inStockOnly, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const applyCategory = (cat) => {
    setCategory(cat);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setBrand('All');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  const getPageNumbers = () => {
    const totalPages = pagination.pages || 1;
    const current = pagination.page || 1;
    const pages = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(totalPages, current + 2);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
            {search.trim() ? `Search Results for "${search.trim()}"` : 'Electronics Catalog'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {products.length} of {pagination.total} matching verified products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-80 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                const val = e.target.value;
                setSearch(val);
                if (val.trim()) setSort('relevance');
                setPage(1);
              }}
              placeholder="Search iPhone 17, HP Laptop, JBL Speaker..."
              className="input-field pl-9 pr-9"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSort('newest');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort products"
            className="input-field w-auto"
          >
            {search.trim() && <option value="relevance">Sort: Best Match</option>}
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {['All', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => applyCategory(cat)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              category === cat
                ? 'bg-navy-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3">
          <div className="card sticky top-28 p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-navy-900">
                <SlidersHorizontal className="h-4 w-4 text-brand-600" />
                Filters
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => applyCategory(e.target.value)}
                  className="input-field"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Brand
                </label>
                <select
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setPage(1);
                  }}
                  className="input-field"
                >
                  <option value="All">All Brands ({brands.length})</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Price Range (₹)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Min ₹"
                    className="input-field"
                  />
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Max ₹"
                    className="input-field"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => {
                    setInStockOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                In Stock Only
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <LoadingSpinner message="Searching TechWorld catalog..." />
          ) : error ? (
            <ErrorAlert message={error} onRetry={fetchProducts} />
          ) : products.length === 0 ? (
            <div className="card p-12 text-center">
              <h3 className="text-lg font-bold text-navy-900">No products found</h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                {search.trim()
                  ? `We could not find any products matching "${search.trim()}" with the active filters. Try checking spelling or clearing filters.`
                  : 'Try adjusting your category, brand, or price range filters.'}
              </p>
              <button type="button" onClick={resetFilters} className="btn-primary mt-5">
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-outline px-3.5 py-2 text-xs"
                  >
                    Previous
                  </button>

                  {getPageNumbers().map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        num === pagination.page
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-500'
                      }`}
                    >
                      {num}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                    className="btn-outline px-3.5 py-2 text-xs"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Floating Compare Bar */}
      {compareCount > 0 && (
        <div className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-4 rounded-2xl border border-navy-700 bg-navy-900 px-5 py-3 text-white shadow-2xl">
          <span className="text-sm font-medium">
            <strong className="text-brand-400">{compareCount}</strong> / 4 selected for comparison
          </span>
          <Link to="/compare" className="btn-primary px-4 py-1.5 text-xs">
            <GitCompareArrows className="h-4 w-4" />
            Compare Now
          </Link>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
