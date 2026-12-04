import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Cpu,
  Search,
  ShoppingCart,
  GitCompareArrows,
  User,
  LogOut,
  ShieldCheck,
  Package,
  Menu,
  X,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { CATEGORIES } from '../utils/formatters';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { compareCount } = useCompare();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchTerm(params.get('search') || '');
  }, [location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-400' : 'text-slate-200 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-800 bg-navy-900 text-white shadow-md">
      {/* Top Main Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-white transition hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 shadow-inner">
            <Cpu className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="block text-lg font-extrabold tracking-tight leading-none">
              Tech<span className="text-brand-400">World</span>
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-400">
              Electronics & Gadgets
            </span>
          </div>
        </Link>

        {/* Desktop Search */}
        <form onSubmit={handleSearch} className="hidden flex-1 max-w-md md:flex">
          <div className="relative w-full">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search smartphones, laptops, headphones..."
              className="w-full rounded-xl border border-navy-700 bg-navy-800 py-2 pl-4 pr-11 text-sm text-white placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-brand-600 p-1.5 text-white transition hover:bg-brand-500"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Desktop Links & Actions */}
        <nav className="hidden items-center gap-5 lg:flex">
          <NavLink to="/products" className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/compare" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <GitCompareArrows className="h-4 w-4" />
              Compare
              {compareCount > 0 && (
                <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                  {compareCount}
                </span>
              )}
            </span>
          </NavLink>
          <NavLink to="/reviews" className={navLinkClass}>
            <span className="inline-flex items-center gap-1">
              <Star className="h-4 w-4" />
              Reviews
            </span>
          </NavLink>

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-1.5 rounded-xl border border-navy-700 bg-navy-800 px-3 py-2 text-sm font-medium text-slate-100 transition hover:border-brand-500 hover:bg-navy-700"
          >
            <ShoppingCart className="h-4 w-4 text-brand-400" />
            <span>Cart</span>
            {itemCount > 0 && (
              <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2 border-l border-navy-700 pl-4">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30 transition hover:bg-amber-500/25"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Link>
              )}
              <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-navy-800 hover:text-white"
              >
                <Package className="h-4 w-4 text-brand-400" />
                Orders
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-navy-800 hover:text-white"
                title="View profile"
              >
                <User className="h-4 w-4 text-brand-400" />
                <span className="max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl p-2 text-slate-300 transition hover:bg-navy-800 hover:text-rose-400"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-navy-700 pl-4">
              <Link
                to="/login"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-navy-800 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Quick Buttons */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/compare"
            className="relative rounded-xl border border-navy-700 bg-navy-800 p-2 text-slate-200"
            aria-label="Compare products"
          >
            <GitCompareArrows className="h-5 w-5" />
            {compareCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold">
                {compareCount}
              </span>
            )}
          </Link>
          <Link
            to="/cart"
            className="relative rounded-xl border border-navy-700 bg-navy-800 p-2 text-slate-200"
            aria-label="Shopping cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold">
                {itemCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-xl border border-navy-700 bg-navy-800 p-2 text-slate-200"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Category Strip (Desktop) */}
      <div className="hidden border-t border-navy-800 bg-navy-950/70 lg:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
          <Link
            to="/products"
            className="whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium text-slate-300 transition hover:bg-navy-800 hover:text-white"
          >
            All Categories
          </Link>
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/products?category=${encodeURIComponent(category)}`}
              className="whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium text-slate-300 transition hover:bg-navy-800 hover:text-brand-300"
            >
              {category}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-navy-800 bg-navy-950 px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search electronics..."
                className="w-full rounded-xl border border-navy-700 bg-navy-800 py-2.5 pl-4 pr-11 text-sm text-white placeholder-slate-400 focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-brand-600 p-1.5 text-white"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="space-y-1">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-navy-800"
            >
              All Products
            </Link>
            <Link
              to="/compare"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-navy-800"
            >
              Compare Products ({compareCount})
            </Link>
            <Link
              to="/reviews"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-navy-800"
            >
              Customer Reviews
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-navy-800"
                >
                  My Orders
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-200 hover:bg-navy-800"
                >
                  Profile ({user?.name})
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm font-semibold text-amber-300 hover:bg-navy-800"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-400 hover:bg-navy-800"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-3 flex gap-2 pt-2 border-t border-navy-800">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-xl border border-navy-700 py-2 text-center text-sm font-semibold text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-xl bg-brand-600 py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-navy-800 pt-3">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Categories
            </p>
            <div className="flex flex-wrap gap-1.5 px-2">
              {CATEGORIES.map((category) => (
                <Link
                  key={category}
                  to={`/products?category=${encodeURIComponent(category)}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-navy-800 px-2.5 py-1 text-xs text-slate-300"
                >
                  {category}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
