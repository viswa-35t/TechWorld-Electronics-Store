import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Users,
  ShoppingBag,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  Boxes,
  ClipboardList,
} from 'lucide-react';
import api from '../api/axios';
import { LoadingSpinner, ErrorAlert } from '../components/LoadingSpinner';
import { formatCurrency, formatDateTime, getStatusBadgeClass } from '../utils/formatters';

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingSpinner message="Loading admin dashboard..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10">
        <ErrorAlert message={error} onRetry={loadDashboard} />
      </div>
    );
  }

  const { stats, recentOrders = [], lowStockProducts = [], statusBreakdown = {} } = data || {};

  const statCards = [
    {
      label: 'Total Sales',
      value: formatCurrency(stats?.totalSales || 0),
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Total Products',
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Customers',
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Admin Console
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy-900">
            TechWorld Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor store sales, inventory alerts, and recent customer orders.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/admin/products" className="btn-navy">
            <Boxes className="h-4 w-4" />
            Manage Products
          </Link>
          <Link to="/admin/orders" className="btn-primary">
            <ClipboardList className="h-4 w-4" />
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-navy-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Order Status Pills */}
      <div className="card mt-6 p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Orders by Status
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {Object.entries(statusBreakdown).map(([status, count]) => (
            <div
              key={status}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${getStatusBadgeClass(
                status
              )}`}
            >
              <span>{status}</span>
              <span className="rounded-md bg-white/70 px-2 py-0.5">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders + Low Stock */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="card overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-extrabold text-navy-900">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-brand-700">
                        {order.orderId}
                        <span className="block font-sans text-[11px] font-normal text-slate-400">
                          {formatDateTime(order.createdAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <span className="font-semibold text-navy-900">
                          {order.shippingAddress?.fullName || order.user?.name}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-navy-900">
                        {formatCurrency(order.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Products */}
        <div className="card overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-navy-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low-Stock Alerts (&le; 5)
            </h2>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
            >
              Restock <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">
              All products have healthy inventory levels.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {lowStockProducts.map((prod) => (
                <div key={prod._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <p className="text-sm font-bold text-navy-900">{prod.name}</p>
                    <p className="text-xs text-slate-500">
                      {prod.brand} &bull; {prod.category}
                    </p>
                  </div>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      prod.stock === 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {prod.stock === 0 ? 'Out of Stock' : `${prod.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
