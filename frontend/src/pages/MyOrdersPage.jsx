import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronDown, ChevronUp, MapPin, Banknote, Clock } from 'lucide-react';
import api from '../api/axios';
import { LoadingSpinner, ErrorAlert } from '../components/LoadingSpinner';
import { formatCurrency, formatDateTime, getStatusBadgeClass, handleImageError } from '../utils/formatters';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/my-orders');
      const list = data.orders || [];
      setOrders(list);
      if (list.length > 0) {
        setExpandedId(list[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your order history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  if (loading) return <LoadingSpinner message="Loading your orders..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">My Orders</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track order confirmations, delivery details, and status updates.
        </p>
      </div>

      {error ? (
        <div className="mt-6">
          <ErrorAlert message={error} onRetry={loadOrders} />
        </div>
      ) : orders.length === 0 ? (
        <div className="card mt-8 p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Package className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-navy-900">No orders placed yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Once you place an order, you can track its progress here.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Explore Electronics
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const isOpen = expandedId === order._id;
            return (
              <div key={order._id} className="card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : order._id)}
                  className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left transition hover:bg-slate-50"
                >
                  <div>
                    <p className="font-mono text-sm font-extrabold text-brand-700">
                      {order.orderId}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Placed on {formatDateTime(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${getStatusBadgeClass(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                    <span className="text-base font-extrabold text-navy-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-slate-200 bg-slate-50/50 p-5">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {/* Items */}
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Ordered Items
                        </h3>
                        <div className="mt-3 space-y-3">
                          {order.items.map((item, idx) => (
                            <div
                              key={`${order._id}-${idx}`}
                              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3"
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  referrerPolicy="no-referrer"
                                  onError={handleImageError}
                                  className="h-12 w-14 rounded-lg border border-slate-200 bg-white object-contain p-1"
                                />
                                <div>
                                  <Link
                                    to={`/products/${item.product}`}
                                    className="text-sm font-bold text-navy-900 hover:text-brand-600"
                                  >
                                    {item.name}
                                  </Link>
                                  <p className="text-xs text-slate-500">
                                    Qty: {item.quantity} &times; {formatCurrency(item.price)}
                                  </p>
                                </div>
                              </div>
                              <span className="text-sm font-bold text-navy-900">
                                {formatCurrency(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Shipping & Timeline */}
                      <div className="space-y-4">
                        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                            <MapPin className="h-3.5 w-3.5 text-brand-600" />
                            Delivery &amp; Payment
                          </h3>
                          <p className="mt-2 font-bold text-navy-900">
                            {order.shippingAddress.fullName} ({order.shippingAddress.phone})
                          </p>
                          <p className="text-slate-600">
                            {order.shippingAddress.address}, {order.shippingAddress.city}{' '}
                            {order.shippingAddress.postalCode}
                          </p>
                          <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 text-xs font-semibold text-slate-700">
                            <Banknote className="h-4 w-4 text-brand-600" />
                            Payment: {order.paymentMethod}
                          </div>
                        </div>

                        {order.statusHistory && order.statusHistory.length > 0 && (
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                              <Clock className="h-3.5 w-3.5 text-brand-600" />
                              Status History
                            </h3>
                            <ul className="mt-3 space-y-2 text-xs">
                              {order.statusHistory.map((entry, idx) => (
                                <li key={idx} className="flex items-start justify-between gap-3">
                                  <div>
                                    <span className="font-bold text-navy-900">{entry.status}</span>
                                    {entry.note && (
                                      <span className="ml-1.5 text-slate-500">— {entry.note}</span>
                                    )}
                                  </div>
                                  <span className="shrink-0 text-slate-400">
                                    {formatDateTime(entry.updatedAt)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
