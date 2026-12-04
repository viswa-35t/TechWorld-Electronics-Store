import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquarePlus, Star } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/StarRating';
import { LoadingSpinner, ErrorAlert } from '../components/LoadingSpinner';
import { CATEGORIES, formatDate, handleImageError } from '../utils/formatters';

const ReviewsPage = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ totalReviews: 0, averageRating: 0 });
  const [products, setProducts] = useState([]);
  const [ratingFilter, setRatingFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quick review submission
  const [selectedProductId, setSelectedProductId] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (ratingFilter) params.set('rating', ratingFilter);
      if (categoryFilter !== 'All') params.set('category', categoryFilter);

      const [revRes, prodRes] = await Promise.all([
        api.get(`/reviews?${params.toString()}`),
        api.get('/products?limit=250&sort=name'),
      ]);
      setReviews(revRes.data.reviews || []);
      setSummary(revRes.data.summary || { totalReviews: 0, averageRating: 0 });
      setProducts(prodRes.data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load customer reviews.');
    } finally {
      setLoading(false);
    }
  }, [ratingFilter, categoryFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedProductId) {
      showToast('Please select a product to review', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/reviews', {
        productId: selectedProductId,
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      showToast('Review submitted successfully!', 'success');
      setSelectedProductId('');
      setTitle('');
      setComment('');
      setRating(5);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">
            Customer Reviews &amp; Ratings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Read verified reviews from TechWorld shoppers across every electronics category.
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-navy-900 px-5 py-3 text-white shadow-sm">
          <div className="flex items-center gap-2">
            <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
            <span className="text-2xl font-extrabold">{summary.averageRating.toFixed(1)}</span>
          </div>
          <div className="border-l border-navy-700 pl-4 text-xs text-slate-300">
            <p className="font-semibold text-white">{summary.totalReviews} Reviews</p>
            <p>Filtered average score</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Filters + Write Review */}
        <div className="space-y-6 lg:col-span-4">
          <div className="card p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-navy-900">
              Filter Reviews
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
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
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Star Rating
                </label>
                <select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
              <MessageSquarePlus className="h-5 w-5 text-brand-600" />
              Submit a Product Review
            </h2>
            {!isAuthenticated ? (
              <div className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                Sign in to your customer account to rate and review any product.
                <div className="mt-3">
                  <Link to="/login" className="btn-primary w-full text-xs">
                    Log In to Review
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Select Product
                  </label>
                  <select
                    required
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Choose a product...</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.brand} — {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Rating</label>
                  <StarRating rating={rating} interactive onChange={setRating} size="lg" />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Headline of your review"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Comment</label>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What did you like or dislike?"
                    className="input-field"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? 'Submitting...' : 'Publish Review'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Reviews Feed */}
        <div className="lg:col-span-8">
          {loading ? (
            <LoadingSpinner message="Loading customer reviews..." />
          ) : error ? (
            <ErrorAlert message={error} onRetry={loadData} />
          ) : reviews.length === 0 ? (
            <div className="card p-10 text-center text-sm text-slate-500">
              No reviews match the selected filters.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev._id} className="card p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3.5">
                      <Link
                        to={`/products/${rev.product._id}`}
                        className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-1"
                      >
                        <img
                          src={rev.product.image}
                          alt={rev.product.name}
                          referrerPolicy="no-referrer"
                          onError={handleImageError}
                          className="h-full w-full object-contain"
                        />
                      </Link>
                      <div>
                        <Link
                          to={`/products/${rev.product._id}`}
                          className="text-xs font-bold uppercase tracking-wider text-brand-600 hover:underline"
                        >
                          {rev.product.brand} &bull; {rev.product.name}
                        </Link>
                        <h3 className="mt-1 text-base font-bold text-navy-900">{rev.title}</h3>
                        <div className="mt-1 flex items-center gap-2">
                          <StarRating rating={rev.rating} size="sm" />
                          <span className="text-xs text-slate-500">
                            by <strong className="text-slate-700">{rev.userName}</strong> &bull;{' '}
                            {formatDate(rev.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewsPage;
