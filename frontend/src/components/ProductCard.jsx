import { Link } from 'react-router-dom';
import { ShoppingCart, GitCompareArrows, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { formatCurrency, getDiscountPercent, handleImageError } from '../utils/formatters';
import StarRating from './StarRating';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isInCompare, toggleCompare } = useCompare();

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const inCompare = isInCompare(product._id);
  const outOfStock = product.stock < 1;

  return (
    <div className="card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Image */}
      <Link to={`/products/${product._id}`} className="relative block aspect-[4/3] overflow-hidden border-b border-slate-100 bg-white p-4">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={handleImageError}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white shadow">
              -{discount}%
            </span>
          )}
          {outOfStock ? (
            <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white shadow">
              Out of Stock
            </span>
          ) : product.stock <= 5 ? (
            <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-semibold text-navy-950 shadow">
              Only {product.stock} left
            </span>
          ) : null}
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold uppercase tracking-wider text-brand-600">{product.brand}</span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
            {product.category}
          </span>
        </div>

        <Link
          to={`/products/${product._id}`}
          className="mt-1.5 line-clamp-2 text-base font-bold text-slate-900 transition hover:text-brand-600"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="mt-2 flex items-center gap-2">
          <StarRating rating={product.averageRating} size="sm" />
          <span className="text-xs font-medium text-slate-500">
            {product.averageRating > 0 ? product.averageRating.toFixed(1) : 'New'} ({product.reviewCount || 0})
          </span>
        </div>

        {/* Price + Actions */}
        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-navy-900">{formatCurrency(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs font-medium text-slate-400 line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, 1)}
              className="btn-primary flex-1 px-3 py-2 text-xs"
            >
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? 'Unavailable' : 'Add to Cart'}
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              title={inCompare ? 'Remove from comparison' : 'Add to comparison'}
              aria-label={inCompare ? 'Remove from comparison' : 'Add to comparison'}
              className={`inline-flex items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                inCompare
                  ? 'border-brand-600 bg-brand-50 text-brand-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-brand-500 hover:text-brand-600'
              }`}
            >
              {inCompare ? <Check className="h-4 w-4" /> : <GitCompareArrows className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
