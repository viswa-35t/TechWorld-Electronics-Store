import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Smartphone,
  Laptop,
  Headphones,
  Watch,
  Tablet,
  Camera,
  Speaker,
  Monitor,
  Gamepad2,
  Keyboard,
  Cpu,
  BatteryCharging,
  Home,
  Printer,
  HardDrive,
  Truck,
  ShieldCheck,
  GitCompareArrows,
  Star,
} from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { LoadingSpinner, ErrorAlert } from '../components/LoadingSpinner';
import { handleImageError } from '../utils/formatters';

const CATEGORY_CARDS = [
  { name: 'Smartphones', icon: Smartphone, desc: '5G Flagships & AI Phones' },
  { name: 'Smartwatches', icon: Watch, desc: 'GPS & BT Calling Watches' },
  { name: 'Laptops', icon: Laptop, desc: 'Ultrabooks & Gaming Rigs' },
  { name: 'Headphones and Earbuds', icon: Headphones, desc: 'ANC Headphones & TWS' },
  { name: 'Tablets', icon: Tablet, desc: 'iPads & Android Slates' },
  { name: 'Cameras', icon: Camera, desc: 'Mirrorless & 4K Kits' },
  { name: 'Speakers', icon: Speaker, desc: 'Bluetooth & Soundbars' },
  { name: 'TVs and Monitors', icon: Monitor, desc: '4K Smart TVs & Displays' },
  { name: 'Gaming Consoles and Accessories', icon: Gamepad2, desc: 'PS5, Controllers & Gear' },
  { name: 'Keyboards and Mice', icon: Keyboard, desc: 'Mechanical & Gaming Mice' },
  { name: 'Computer Accessories', icon: Cpu, desc: 'Webcams, Routers & Docks' },
  { name: 'Power Banks and Chargers', icon: BatteryCharging, desc: 'Fast GaN & 20000mAh' },
  { name: 'Smart Home Devices', icon: Home, desc: 'Alexa, Cameras & Plugs' },
  { name: 'Printers', icon: Printer, desc: 'Ink Tank & Laser Printers' },
  { name: 'Storage Devices', icon: HardDrive, desc: 'SSDs, HDDs & Flash Drives' },
];

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [topRatedProducts, setTopRatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [featuredRes, ratedRes] = await Promise.all([
        api.get('/products?featured=true&limit=8'),
        api.get('/products?sort=rating&limit=4'),
      ]);
      setFeaturedProducts(featuredRes.data.products || []);
      setTopRatedProducts(ratedRes.data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load products right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-brand-400/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-300">
              Next-Gen Electronics Store
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
              Upgrade Your Tech with <span className="text-brand-400">TechWorld</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Explore flagship smartphones, pro-grade laptops, active noise-cancelling audio, and
              creator gear. Compare technical specifications side by side and order seamlessly with
              Cash on Delivery.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/products" className="btn-primary px-6 py-3 text-base">
                Shop Electronics
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/compare"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-navy-800/80 px-5 py-3 text-base font-semibold text-white transition hover:border-brand-400 hover:bg-navy-700"
              >
                <GitCompareArrows className="h-5 w-5 text-brand-400" />
                Compare Products
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 border-t border-navy-700/80 pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5 shrink-0 text-brand-400" />
                <span className="text-xs font-medium text-slate-300">Free Shipping Over ₹999</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 shrink-0 text-brand-400" />
                <span className="text-xs font-medium text-slate-300">Cash on Delivery Supported</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="h-5 w-5 shrink-0 text-brand-400" />
                <span className="text-xs font-medium text-slate-300">Verified Customer Reviews</span>
              </div>
            </div>
          </div>

          <div className="hidden lg:col-span-5 lg:block">
            <div className="grid grid-cols-2 gap-4">
              <Link
                to="/products?category=Smartphones"
                className="rounded-2xl border border-navy-700 bg-navy-900/90 p-3 shadow-xl transition hover:border-brand-400"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white p-2">
                  <img
                    src="https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/apple/494741636/0/iQgf7SUmL5-8GM_ts62Oi-Apple-iPhone-17-Pro-494741636-i-1-1200Wx1200H.jpeg"
                    alt="Flagship Smartphones"
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-2.5 text-center text-xs font-semibold text-slate-200">
                  Flagship Smartphones
                </p>
              </Link>
              <Link
                to="/products?category=Laptops"
                className="mt-6 rounded-2xl border border-navy-700 bg-navy-900/90 p-3 shadow-xl transition hover:border-brand-400"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white p-2">
                  <img
                    src="https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/apple/494743488/0/AMg8wrPjL5-pzGzs6tE9i-MBA-13SKB-494743488-i-1.jpg"
                    alt="Pro Laptops"
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-2.5 text-center text-xs font-semibold text-slate-200">
                  Ultrabooks &amp; Laptops
                </p>
              </Link>
              <Link
                to="/products?category=Headphones%20and%20Earbuds"
                className="rounded-2xl border border-navy-700 bg-navy-900/90 p-3 shadow-xl transition hover:border-brand-400"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white p-2">
                  <img
                    src="https://www.sony.co.in/image/623af7b9b246c988fc3f3264a4de278c?fmt=png-alpha&wid=1578&hei=1050&bgcolor=F6F9FF"
                    alt="Studio ANC Headphones"
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-2.5 text-center text-xs font-semibold text-slate-200">
                  Studio ANC Audio
                </p>
              </Link>
              <Link
                to="/products?category=Cameras"
                className="mt-6 rounded-2xl border border-navy-700 bg-navy-900/90 p-3 shadow-xl transition hover:border-brand-400"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white p-2">
                  <img
                    src="https://in.canon/media/image/2023/02/06/c83adfc2fcaf473f9935b6962f114b45_EOS%20R50%20Black%20RF-S18-45mm.png"
                    alt="Mirrorless Cameras"
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-2.5 text-center text-xs font-semibold text-slate-200">
                  Mirrorless Cameras
                </p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-navy-900">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Browse 200+ genuine electronics across 15 specialized categories
            </p>
          </div>
          <Link
            to="/products"
            className="hidden items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 sm:inline-flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
          {CATEGORY_CARDS.map(({ name, icon: Icon, desc }) => (
            <Link
              key={name}
              to={`/products?category=${encodeURIComponent(name)}`}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-navy-900">{name}</h3>
              <p className="mt-0.5 text-[11px] text-slate-500">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-navy-900">
              Featured Electronics
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Hand-picked flagship devices with verified specifications
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            Explore Catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <LoadingSpinner message="Loading featured gadgets..." />
          ) : error ? (
            <ErrorAlert message={error} onRetry={fetchHomeData} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Comparison Callout Banner */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-navy-900 p-8 text-white shadow-lg md:flex-row md:items-center lg:p-10">
          <div className="max-w-2xl">
            <span className="inline-block rounded-lg bg-brand-600/30 px-3 py-1 text-xs font-semibold text-brand-300">
              Side-by-Side Spec Matrix
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Unsure which device fits your workflow?
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Compare up to 4 smartphones, laptops, or accessories side by side with automatic
              difference highlighting across processor, RAM, display, battery, and price.
            </p>
          </div>
          <Link to="/compare" className="btn-primary shrink-0 px-6 py-3 text-base">
            <GitCompareArrows className="h-5 w-5" />
            Launch Comparison Tool
          </Link>
        </div>
      </section>

      {/* Top Rated */}
      {!loading && !error && topRatedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-navy-900">
                Top Rated by Customers
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Highest-rated devices based on verified customer feedback
              </p>
            </div>
            <Link
              to="/reviews"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Read Reviews <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {topRatedProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
