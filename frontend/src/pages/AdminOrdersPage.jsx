import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, X, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner, ErrorAlert } from '../components/LoadingSpinner';
import {
  ORDER_STATUSES,
  formatCurrency,
  formatDateTime,
  getStatusBadgeClass,
  handleImageError,
} from '../utils/formatters';

const AdminOrdersPage = () => {
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/admin/orders?${params.toString()}`);
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load customer orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/admin/orders/${orderId}/status`, {
        status: newStatus,
      });
      showToast(data.message, 'success');
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data.order);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to update order status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy-900">
          Order Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review customer orders, inspect line items, and update fulfillment status.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, recipient, phone..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-52"
        >
          <option value="All">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="mt-6">
        {loading ? (
          <LoadingSpinner message="Loading customer orders..." />
        ) : error ? (
          <ErrorAlert message={error} onRetry={loadOrders} />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Order ID</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Items</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs font-bold text-brand-700">{order.orderId}</p>
                        <p className="text-[11px] text-slate-400">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-navy-900">
                          {order.shippingAddress?.fullName || order.user?.name}
                        </p>
                        <p className="text-xs text-slate-500">{order.shippingAddress?.phone}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
                      </td>
                      <td className="px-4 py-3.5 font-bold text-navy-900">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={order.status}
                          disabled={updatingId === order._id}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          aria-label={`Update status for ${order.orderId}`}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold focus:outline-none ${getStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-white text-slate-900">
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-500 hover:text-brand-600"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                        No orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-sm font-extrabold text-brand-700">
                  {selectedOrder.orderId}
                </p>
                <p className="text-xs text-slate-500">
                  Placed on {formatDateTime(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm">
              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Customer &amp; Shipping</p>
                  <p className="mt-1 font-bold text-navy-900">
                    {selectedOrder.shippingAddress.fullName}
                  </p>
                  <p className="text-slate-600">{selectedOrder.shippingAddress.phone}</p>
                  <p className="text-slate-600">
                    {selectedOrder.shippingAddress.address}, {selectedOrder.shippingAddress.city}{' '}
                    {selectedOrder.shippingAddress.postalCode}
                  </p>
                  {selectedOrder.shippingAddress.notes && (
                    <p className="mt-1 text-xs italic text-slate-500">
                      Note: {selectedOrder.shippingAddress.notes}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Order &amp; Payment</p>
                  <p className="mt-1 text-slate-700">
                    Account: <strong>{selectedOrder.user?.email}</strong>
                  </p>
                  <p className="text-slate-700">
                    Payment: <strong>{selectedOrder.paymentMethod}</strong>
                  </p>
                  <div className="mt-2">
                    <label className="mr-2 text-xs font-semibold text-slate-500">Status:</label>
                    <select
                      value={selectedOrder.status}
                      disabled={updatingId === selectedOrder._id}
                      onChange={(e) => handleStatusChange(selectedOrder._id, e.target.value)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${getStatusBadgeClass(
                        selectedOrder.status
                      )}`}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-white text-slate-900">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Order Items
                </h3>
                <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          onError={handleImageError}
                          className="h-11 w-12 rounded-lg border border-slate-200 bg-white object-contain p-1"
                        />
                        <div>
                          <p className="font-semibold text-navy-900">{item.name}</p>
                          <p className="text-xs text-slate-500">
                            {item.quantity} &times; {formatCurrency(item.price)}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-navy-900">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 border-t border-slate-200 pt-4 text-sm">
                <p className="text-slate-600">
                  Subtotal: <strong>{formatCurrency(selectedOrder.subtotal)}</strong>
                </p>
                <p className="text-slate-600">
                  Shipping:{' '}
                  <strong>
                    {selectedOrder.shippingFee === 0
                      ? 'FREE'
                      : formatCurrency(selectedOrder.shippingFee)}
                  </strong>
                </p>
                <p className="text-lg font-extrabold text-navy-900">
                  Total: {formatCurrency(selectedOrder.totalAmount)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
