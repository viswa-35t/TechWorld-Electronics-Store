import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShoppingCart,
  GitCompareArrows,
  Check,
  ShieldCheck,
  Truck,
  ArrowLeft,
  Trash2,
  PackageCheck,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/StarRating';
import { LoadingSpinner, ErrorAlert } from '../components/LoadingSpinner';
import { formatCurrency, formatDate, getDiscountPercent, handleImageError } from '../utils/formatters';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { addToCart } = useCart();
  const { isInCompare, toggleCompare, compareCount } = useCompare();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [breakdown, setBreakdown] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);

  // Review form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProductAndReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, revRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/reviews/product/${id}`),
      ]);
      setProduct(prodRes.data.product);
      setReviews(revRes.data.reviews || []);
      setBreakdown(revRes.data.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load product details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProductAndReviews();
    setQuantity(1);
  }, [loadProductAndReviews]);

  const userAlreadyReviewed =
    isAuthenticated && reviews.some((rev) => rev.user === user?._id || rev.user?._id === user?._id);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !comment.trim()) {
      showToast('Please enter both a review title and comment', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      const { data } = await api.post('/reviews', {
        productId: product._id,
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      showToast('Thank you! Your review has been published.', 'success');
      setTitle('');
      setComment('');
      setRating(5);
      setProduct((prev) => ({
        ...prev,
        averageRating: data.averageRating,
        reviewCount: data.reviewCount,
      }));
      await loadProductAndReviews();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      showToast('Review deleted', 'info');
      await loadProductAndReviews();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete review', 'error');
    }
  };

  if (loading) return <LoadingSpinner message="Loading product details..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorAlert message={error} onRetry={loadProductAndReviews} />
      </div>
    );
  }
  if (!product) return null;

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const specEntries = Object.entries(product.specifications || {});
  const inCompare = isInCompare(product._id);
  const outOfStock = product.stock < 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link to="/products" className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
        <span>/</span>
        <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-navy-900">
          {product.category}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-navy-900">{product.name}</span>
      </div>

      {/* Main Product Hero */}
      <div className="card grid grid-cols-1 gap-8 p-6 lg:grid-cols-12 lg:p-8">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="aspect-[4/3] w-full object-contain"
            />
          </div>
        </div>

        <div className="flex flex-col lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
              {product.brand}
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {product.category}
            </span>
            {outOfStock ? (
              <span className="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">
                Out of Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <PackageCheck className="h-3.5 w-3.5" />
                In Stock ({product.stock} available)
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            {product.name}
          </h1>

          {/* Rating Summary */}
          <div className="mt-3 flex items-center gap-3">
            <StarRating rating={product.averageRating} size="md" />
            <span className="text-sm font-semibold text-slate-700">
              {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'No ratings yet'}
            </span>
            <span className="text-sm text-slate-500">({product.reviewCount} reviews)</span>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-navy-900">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-lg font-medium text-slate-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
                <span className="rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          <p className="mt-4 leading-relaxed text-slate-600">{product.description}</p>

          {/* Quantity + Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
            {!outOfStock && (
              <div className="flex items-center rounded-xl border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-bold text-navy-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-3.5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, quantity)}
              className="btn-primary flex-1 py-3 text-sm sm:flex-initial sm:px-8"
            >
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={() => toggleCompare(product)}
              className={`btn-outline py-3 ${
                inCompare ? 'border-brand-600 bg-brand-50 text-brand-700' : ''
              }`}
            >
              {inCompare ? <Check className="h-4 w-4" /> : <GitCompareArrows className="h-4 w-4" />}
              {inCompare ? 'In Compare List' : 'Compare'}
            </button>

            {compareCount >= 2 && (
              <Link to="/compare" className="text-sm font-semibold text-brand-600 hover:underline">
                View Comparison ({compareCount})
              </Link>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-brand-600" />
              <span>Free shipping on orders ₹999+ (₹99 flat rate otherwise)</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              <span>Cash on Delivery available at checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Specifications */}
      <section className="card mt-8 p-6 lg:p-8">
        <h2 className="text-xl font-extrabold text-navy-900">Technical Specifications</h2>
        {specEntries.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No specifications listed for this product.</p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-200">
                {specEntries.map(([specKey, specVal], idx) => (
                  <tr key={specKey} className={idx % 2 === 0 ? 'bg-slate-50/70' : 'bg-white'}>
                    <th className="w-1/3 px-4 py-3 font-semibold text-navy-900 sm:w-1/4">
                      {specKey}
                    </th>
                    <td className="px-4 py-3 text-slate-700">{specVal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Reviews & Ratings Section */}
      <section className="card mt-8 p-6 lg:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Rating Breakdown + Form */}
          <div className="lg:col-span-5">
            <h2 className="text-xl font-extrabold text-navy-900">Customer Reviews</h2>
            <div className="mt-4 flex items-center gap-4 rounded-2xl bg-navy-900 p-5 text-white">
              <div>
                <p className="text-4xl font-extrabold">
                  {product.averageRating > 0 ? product.averageRating.toFixed(1) : '0.0'}
                </p>
                <p className="text-xs text-slate-300">out of 5</p>
              </div>
              <div>
                <StarRating rating={product.averageRating} size="md" />
                <p className="mt-1 text-xs text-slate-300">
                  Based on {product.reviewCount} verified review{product.reviewCount === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = breakdown[star] || 0;
                const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-10 font-semibold text-slate-700">{star} star</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-8 text-right text-slate-500">{count}</span>
                  </div>
                );
              })}
            </div>

            {/* Write a Review */}
            <div className="mt-8 border-t border-slate-200 pt-6">
              <h3 className="text-base font-bold text-navy-900">Write a Review</h3>
              {!isAuthenticated ? (
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Please{' '}
                  <Link to="/login" className="font-semibold text-brand-600 hover:underline">
                    log in
                  </Link>{' '}
                  to share your review for this product.
                </div>
              ) : userAlreadyReviewed ? (
                <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm font-medium text-blue-900">
                  You have already submitted a review for this product.
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Your Rating
                    </label>
                    <StarRating rating={rating} interactive onChange={setRating} size="lg" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Review Title
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Summarize your experience"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Review Comment
                    </label>
                    <textarea
                      rows={4}
                      required
                      maxLength={1000}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share details on build quality, performance, battery life..."
                      className="input-field"
                    />
                  </div>
                  <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Review List */}
          <div className="lg:col-span-7">
            <h3 className="text-base font-bold text-navy-900">
              Verified Feedback ({reviews.length})
            </h3>

            {reviews.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                No reviews yet for this product. Be the first customer to review it!
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => {
                  const canDelete =
                    isAuthenticated && (rev.user === user?._id || isAdmin);
                  return (
                    <div key={rev._id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <StarRating rating={rev.rating} size="sm" />
                            <span className="text-sm font-bold text-navy-900">{rev.title}</span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            By <strong className="text-slate-700">{rev.userName}</strong> on{' '}
                            {formatDate(rev.createdAt)}
                          </p>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev._id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete review"
                            aria-label="Delete review"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">{rev.comment}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetailsPage;
