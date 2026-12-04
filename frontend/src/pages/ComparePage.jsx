import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GitCompareArrows,
  Plus,
  X,
  ShoppingCart,
  Trash2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import api from '../api/axios';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/StarRating';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency, handleImageError } from '../utils/formatters';

const ComparePage = () => {
  const { compareItems, addToCompare, removeFromCompare, clearCompare } = useCompare();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [allProducts, setAllProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [comparisonData, setComparisonData] = useState(null);
  const [highlightDiffs, setHighlightDiffs] = useState(true);
  const [loading, setLoading] = useState(false);

  // Load catalog options for dropdown selector
  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const { data } = await api.get('/products?limit=250&sort=name');
        setAllProducts(data.products || []);
      } catch {
        // Non-blocking
      }
    };
    loadCatalog();
  }, []);

  // Fetch server-computed comparison when 2-4 products are selected
  useEffect(() => {
    const fetchComparison = async () => {
      if (compareItems.length < 2) {
        setComparisonData(null);
        return;
      }
      setLoading(true);
      try {
        const ids = compareItems.map((p) => p._id).join(',');
        const { data } = await api.get(`/products/compare?ids=${ids}`);
        setComparisonData(data);
      } catch (err) {
        showToast(err.response?.data?.message || 'Unable to compare selected products', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchComparison();
  }, [compareItems, showToast]);

  const handleAddSelected = () => {
    if (!selectedProductId) return;
    const found = allProducts.find((p) => p._id === selectedProductId);
    if (found) {
      addToCompare(found);
      setSelectedProductId('');
    }
  };

  const availableOptions = allProducts.filter(
    (p) => !compareItems.some((selected) => selected._id === p._id)
  );

  const products = comparisonData?.products || compareItems;
  const specRows = comparisonData?.specComparison || [];

  const priceValues = products.map((p) => p.price);
  const pricesDiffer = new Set(priceValues).size > 1;
  const brandsDiffer = new Set(products.map((p) => p.brand)).size > 1;
  const categoriesDiffer = new Set(products.map((p) => p.category)).size > 1;
  const ratingsDiffer = new Set(products.map((p) => p.averageRating)).size > 1;
  const stockDiffer = new Set(products.map((p) => p.stock > 0)).size > 1;

  const rowClass = (differs) =>
    highlightDiffs && differs ? 'bg-blue-50/75' : 'bg-white';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
            <GitCompareArrows className="h-4 w-4" />
            Side-by-Side Comparison
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy-900">
            Compare Electronics
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select 2 to 4 products to compare pricing, ratings, and technical specifications side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm">
            <input
              type="checkbox"
              checked={highlightDiffs}
              onChange={(e) => setHighlightDiffs(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <Sparkles className="h-4 w-4 text-brand-600" />
            Highlight Differences
          </label>
          {compareItems.length > 0 && (
            <button type="button" onClick={clearCompare} className="btn-outline text-xs">
              <Trash2 className="h-4 w-4 text-rose-500" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Add Product Selector */}
      <div className="card mt-6 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Add Product to Compare ({compareItems.length}/4 selected)
            </label>
            <select
              value={selectedProductId}
              disabled={compareItems.length >= 4}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="input-field"
            >
              <option value="">
                {compareItems.length >= 4
                  ? 'Maximum of 4 products reached — remove one to add another'
                  : 'Choose a product from TechWorld catalog...'}
              </option>
              {availableOptions.map((prod) => (
                <option key={prod._id} value={prod._id}>
                  [{prod.category}] {prod.brand} — {prod.name} ({formatCurrency(prod.price)})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={!selectedProductId || compareItems.length >= 4}
            onClick={handleAddSelected}
            className="btn-primary sm:mt-5"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Guidance when < 2 products */}
      {compareItems.length < 2 ? (
        <div className="card mt-6 p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-navy-900">
            {compareItems.length === 0
              ? 'No products selected for comparison'
              : 'Select at least 1 more product to compare'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Use the selector above or click the Compare button on any product card in the catalog.
            You need between 2 and 4 products to view the side-by-side matrix.
          </p>

          {compareItems.length === 1 && (
            <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <span className="text-sm font-semibold text-navy-900">{compareItems[0].name}</span>
              <button
                type="button"
                onClick={() => removeFromCompare(compareItems[0]._id)}
                className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Remove product"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-6">
            <Link to="/products" className="btn-outline">
              Browse Products Catalog
            </Link>
          </div>
        </div>
      ) : loading ? (
        <LoadingSpinner message="Building comparison matrix..." />
      ) : (
        /* Responsive Comparison Table */
        <div className="card mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="w-48 p-4 align-top text-xs font-bold uppercase tracking-wider text-slate-500">
                    Product Overview
                  </th>
                  {products.map((product) => (
                    <th key={product._id} className="min-w-[210px] border-l border-slate-200 p-4 align-top">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => removeFromCompare(product._id)}
                          title="Remove from comparison"
                          aria-label={`Remove ${product.name}`}
                          className="absolute right-0 top-0 rounded-lg border border-slate-200 bg-white p-1 text-slate-500 shadow-sm hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <Link to={`/products/${product._id}`} className="block">
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            onError={handleImageError}
                            className="aspect-[4/3] w-full rounded-xl border border-slate-100 bg-white object-contain p-2"
                          />
                          <span className="mt-3 block text-xs font-bold uppercase tracking-wider text-brand-600">
                            {product.brand}
                          </span>
                          <span className="mt-0.5 block text-base font-bold text-navy-900 hover:text-brand-600">
                            {product.name}
                          </span>
                        </Link>
                        <button
                          type="button"
                          disabled={product.stock < 1}
                          onClick={() => addToCart(product, 1)}
                          className="btn-primary mt-3 w-full py-2 text-xs"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          {product.stock < 1 ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                <tr className={rowClass(pricesDiffer)}>
                  <td className="p-4 font-semibold text-navy-900">
                    <div className="flex items-center justify-between gap-2">
                      <span>Price</span>
                      {highlightDiffs && pricesDiffer && (
                        <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                          Differs
                        </span>
                      )}
                    </div>
                  </td>
                  {products.map((p) => (
                    <td key={p._id} className="border-l border-slate-200 p-4 font-extrabold text-navy-900">
                      {formatCurrency(p.price)}
                    </td>
                  ))}
                </tr>

                <tr className={rowClass(brandsDiffer)}>
                  <td className="p-4 font-semibold text-navy-900">
                    <div className="flex items-center justify-between gap-2">
                      <span>Brand</span>
                      {highlightDiffs && brandsDiffer && (
                        <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                          Differs
                        </span>
                      )}
                    </div>
                  </td>
                  {products.map((p) => (
                    <td key={p._id} className="border-l border-slate-200 p-4 text-slate-700">
                      {p.brand}
                    </td>
                  ))}
                </tr>

                <tr className={rowClass(categoriesDiffer)}>
                  <td className="p-4 font-semibold text-navy-900">
                    <div className="flex items-center justify-between gap-2">
                      <span>Category</span>
                      {highlightDiffs && categoriesDiffer && (
                        <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                          Differs
                        </span>
                      )}
                    </div>
                  </td>
                  {products.map((p) => (
                    <td key={p._id} className="border-l border-slate-200 p-4 text-slate-700">
                      {p.category}
                    </td>
                  ))}
                </tr>

                <tr className={rowClass(ratingsDiffer)}>
                  <td className="p-4 font-semibold text-navy-900">
                    <div className="flex items-center justify-between gap-2">
                      <span>Customer Rating</span>
                      {highlightDiffs && ratingsDiffer && (
                        <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                          Differs
                        </span>
                      )}
                    </div>
                  </td>
                  {products.map((p) => (
                    <td key={p._id} className="border-l border-slate-200 p-4">
                      <div className="flex items-center gap-2">
                        <StarRating rating={p.averageRating} size="sm" />
                        <span className="text-xs font-medium text-slate-600">
                          {p.averageRating > 0 ? p.averageRating.toFixed(1) : 'New'} ({p.reviewCount || 0})
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>

                <tr className={rowClass(stockDiffer)}>
                  <td className="p-4 font-semibold text-navy-900">Availability</td>
                  {products.map((p) => (
                    <td key={p._id} className="border-l border-slate-200 p-4">
                      {p.stock > 0 ? (
                        <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                          In Stock ({p.stock})
                        </span>
                      ) : (
                        <span className="rounded-md bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                          Out of Stock
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Specification Header */}
                <tr className="bg-navy-900 text-white">
                  <td colSpan={products.length + 1} className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider">
                    Technical Specifications Comparison
                  </td>
                </tr>

                {specRows.map((row) => (
                  <tr key={row.key} className={rowClass(row.hasDifference)}>
                    <td className="p-4 font-semibold text-navy-900">
                      <div className="flex items-center justify-between gap-2">
                        <span>{row.key}</span>
                        {highlightDiffs && row.hasDifference && (
                          <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                            Differs
                          </span>
                        )}
                      </div>
                    </td>
                    {row.values.map((val, idx) => (
                      <td
                        key={`${row.key}-${products[idx]?._id}`}
                        className={`border-l border-slate-200 p-4 ${
                          highlightDiffs && row.hasDifference
                            ? 'font-medium text-navy-900'
                            : 'text-slate-600'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComparePage;
