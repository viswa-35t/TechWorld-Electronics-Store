import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Banknote, ShieldCheck, ArrowRight, Package } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime, handleImageError } from '../utils/formatters';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { items, subtotal, shippingFee, totalAmount, clearCart } = useCart();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod] = useState('Cash on Delivery');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setError('Please complete all required delivery address fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          notes: notes.trim(),
        },
        paymentMethod,
        items: items.map((i) => ({
          productId: i.product._id,
          quantity: i.quantity,
        })),
      };

      const { data } = await api.post('/orders', payload);
      setConfirmedOrder(data.order);
      await clearCart();
      showToast(`Order ${data.order.orderId} placed successfully!`, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to place your order. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="card p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Thank you for shopping with TechWorld. Your order has been received and is now pending
            confirmation.
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left text-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Order ID</p>
                <p className="font-mono text-base font-extrabold text-brand-700">
                  {confirmedOrder.orderId}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Order Date</p>
                <p className="font-semibold text-navy-900">
                  {formatDateTime(confirmedOrder.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Payment Method</p>
                <p className="font-semibold text-navy-900">{confirmedOrder.paymentMethod}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Total Amount</p>
                <p className="text-base font-extrabold text-navy-900">
                  {formatCurrency(confirmedOrder.totalAmount)}
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Delivering To</p>
              <p className="mt-1 font-medium text-navy-900">
                {confirmedOrder.shippingAddress.fullName} &bull;{' '}
                {confirmedOrder.shippingAddress.phone}
              </p>
              <p className="text-slate-600">
                {confirmedOrder.shippingAddress.address}, {confirmedOrder.shippingAddress.city}{' '}
                {confirmedOrder.shippingAddress.postalCode}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/orders" className="btn-primary">
              <Package className="h-4 w-4" />
              View My Orders
            </Link>
            <Link to="/products" className="btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <div className="card p-10">
          <h1 className="text-2xl font-bold text-navy-900">Your cart is empty</h1>
          <p className="mt-2 text-sm text-slate-600">
            Add products to your cart before proceeding to checkout.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">Checkout</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your delivery details and confirm your Cash on Delivery order.
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Shipping & Payment */}
        <div className="space-y-6 lg:col-span-7">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
              {error}
            </div>
          )}

          <div className="card p-6">
            <h2 className="text-lg font-bold text-navy-900">Delivery Information</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Recipient full name"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="input-field"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Street Delivery Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Apt number, street name, landmark"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Postal / ZIP Code
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Optional"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Delivery Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate code or call instructions"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold text-navy-900">Payment Method</h2>
            <div className="mt-4 rounded-xl border-2 border-brand-600 bg-brand-50/60 p-4">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  checked
                  readOnly
                  name="paymentMethod"
                  className="h-4 w-4 text-brand-600"
                />
                <Banknote className="h-5 w-5 text-brand-600" />
                <div>
                  <p className="text-sm font-bold text-navy-900">Cash on Delivery (COD)</p>
                  <p className="text-xs text-slate-600">
                    Pay in cash directly to our courier upon inspecting your delivery package.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="card sticky top-28 p-6">
            <h2 className="text-lg font-bold text-navy-900">Order Review</h2>

            <div className="mt-4 divide-y divide-slate-100">
              {items.map(({ product, quantity }) => (
                <div key={product._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="h-12 w-14 rounded-lg border border-slate-200 bg-white object-contain p-1"
                    />
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{product.name}</p>
                      <p className="text-xs text-slate-500">
                        Qty: {quantity} &times; {formatCurrency(product.price)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-navy-900">
                    {formatCurrency(product.price * quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-navy-900">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping Fee</span>
                <span className="font-semibold text-navy-900">
                  {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-navy-900">
                <span>Total Due on Delivery</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-6 w-full py-3 text-base"
            >
              {submitting ? 'Placing Order...' : 'Place Order (Cash on Delivery)'}
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-brand-600" />
              Stock availability is verified in real time
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
