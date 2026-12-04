import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, handleImageError } from '../utils/formatters';
import { LoadingSpinner } from '../components/LoadingSpinner';

const CartPage = () => {
  const {
    items,
    subtotal,
    shippingFee,
    totalAmount,
    itemCount,
    cartLoading,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (cartLoading) {
    return <LoadingSpinner message="Loading your shopping cart..." />;
  }

  const freeShippingRemaining = Math.max(0, 999 - subtotal);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">Shopping Cart</h1>
          <p className="mt-1 text-sm text-slate-600">
            {itemCount} item{itemCount === 1 ? '' : 's'} in your cart
          </p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={clearCart} className="btn-outline text-xs text-rose-600">
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card mt-8 p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-navy-900">Your cart is empty</h2>
          <p className="mt-1 text-sm text-slate-500">
            Discover flagship electronics, laptops, headphones, and accessories in our catalog.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Start Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-8">
            {items.map(({ product, quantity }) => {
              const lineTotal = product.price * quantity;
              const exceedsStock = quantity > product.stock;

              return (
                <div
                  key={product._id}
                  className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      to={`/products/${product._id}`}
                      className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                        className="h-full w-full object-contain"
                      />
                    </Link>

                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                        {product.brand}
                      </span>
                      <Link
                        to={`/products/${product._id}`}
                        className="block text-base font-bold text-navy-900 hover:text-brand-600"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-sm font-semibold text-slate-600">
                        {formatCurrency(product.price)} each
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </p>
                      {exceedsStock && (
                        <p className="mt-1 text-xs font-semibold text-rose-600">
                          Quantity exceeds available stock ({product.stock}). Please reduce.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-xl border border-slate-300 bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product._id, quantity - 1, product.stock)}
                        className="px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="min-w-[2.25rem] text-center text-sm font-bold text-navy-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= product.stock}
                        onClick={() => updateQuantity(product._id, quantity + 1, product.stock)}
                        className="px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <div className="min-w-[90px] text-right">
                      <p className="text-base font-extrabold text-navy-900">
                        {formatCurrency(lineTotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(product._id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Remove ${product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="card sticky top-28 p-6">
              <h2 className="text-lg font-extrabold text-navy-900">Order Summary</h2>

              <div className="mt-4 rounded-xl bg-blue-50 p-3 text-xs font-medium text-blue-900">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-brand-600" />
                  {freeShippingRemaining === 0 ? (
                    <span>You unlocked FREE shipping on this order!</span>
                  ) : (
                    <span>
                      Add <strong>{formatCurrency(freeShippingRemaining)}</strong> more for free
                      shipping.
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-3 border-b border-slate-200 pb-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({itemCount} items)</span>
                  <span className="font-semibold text-navy-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-navy-900">
                    {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex justify-between text-base font-extrabold text-navy-900">
                <span>Total</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>

              <button
                type="button"
                onClick={() => navigate(isAuthenticated ? '/checkout' : '/login?redirect=/checkout')}
                className="btn-primary mt-6 w-full py-3"
              >
                {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-brand-600" />
                Cash on Delivery payment supported
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
