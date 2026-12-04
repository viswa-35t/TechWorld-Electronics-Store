import { Link } from 'react-router-dom';
import { Cpu, Mail, Phone, MapPin, Truck, ShieldCheck } from 'lucide-react';
import { CATEGORIES } from '../utils/formatters';

const Footer = () => {
  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600">
                <Cpu className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                Tech<span className="text-brand-400">World</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Your trusted destination for flagship smartphones, workstation laptops, studio audio,
              smartwatches, cameras, and certified tech accessories.
            </p>
            <div className="mt-4 flex flex-col gap-1.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-brand-400" />
                Free shipping on orders over ₹999
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-400" />
                Cash on Delivery available nationwide
              </span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Categories</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/products?category=${encodeURIComponent(category)}`}
                    className="text-slate-400 transition hover:text-brand-400"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Store Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link to="/products" className="text-slate-400 transition hover:text-brand-400">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/compare" className="text-slate-400 transition hover:text-brand-400">
                  Compare Products
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="text-slate-400 transition hover:text-brand-400">
                  Customer Reviews
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-slate-400 transition hover:text-brand-400">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-slate-400 transition hover:text-brand-400">
                  My Orders
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Customer Support</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <span>450 Innovation Blvd, Suite 300, Tech Park</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brand-400" />
                <span>+1 (800) 555-0199</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-400" />
                <span>support@techworld-store.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} TechWorld Electronics &amp; Gadgets. All rights reserved.</p>
          <p>Secure JWT Auth &bull; Cash on Delivery Checkout</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
