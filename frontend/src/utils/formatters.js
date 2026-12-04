export const CATEGORIES = [
  'Smartphones',
  'Smartwatches',
  'Laptops',
  'Headphones and Earbuds',
  'Tablets',
  'Cameras',
  'Speakers',
  'TVs and Monitors',
  'Gaming Consoles and Accessories',
  'Keyboards and Mice',
  'Computer Accessories',
  'Power Banks and Chargers',
  'Smart Home Devices',
  'Printers',
  'Storage Devices',
];

export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export const CATEGORY_SPEC_PRESETS = {
  Smartphones: ['Display size', 'Processor', 'RAM', 'Storage', 'Camera', 'Battery', 'Operating system'],
  Smartwatches: ['Display', 'Connectivity', 'Sensors', 'Battery life', 'Water resistance', 'Compatibility'],
  Laptops: ['Processor', 'RAM', 'Storage', 'Display', 'Graphics', 'Operating system'],
  'Headphones and Earbuds': ['Type', 'Connectivity', 'Battery life', 'Noise cancellation'],
  Tablets: ['Display', 'Processor', 'RAM', 'Storage', 'Battery', 'Operating system'],
  Cameras: ['Sensor', 'Video', 'Autofocus', 'Mount', 'Storage'],
  Speakers: ['Type', 'Output', 'Connectivity', 'Battery life'],
  'TVs and Monitors': ['Type', 'Screen size', 'Resolution', 'Connectivity'],
  'Gaming Consoles and Accessories': ['Platform', 'Type', 'Connectivity'],
  'Keyboards and Mice': ['Type', 'Connectivity', 'Compatibility'],
  'Computer Accessories': ['Category', 'Connectivity', 'Compatibility'],
  'Power Banks and Chargers': ['Capacity', 'Output', 'Interface', 'Safety'],
  'Smart Home Devices': ['Connectivity', 'Type', 'Compatibility'],
  Printers: ['Technology', 'Functions', 'Connectivity'],
  'Storage Devices': ['Capacity', 'Type', 'Interface', 'Compatibility'],
};

export const FALLBACK_PRODUCT_IMAGE = '/images/fallback-product.svg';

export const handleImageError = (e) => {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = 'true';
  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
};

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  const hasPaise = Math.round(num * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: hasPaise ? 2 : 0,
  }).format(num);
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateString));
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
};

export const getDiscountPercent = (price, originalPrice) => {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
};

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Pending':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Confirmed':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Shipped':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'Delivered':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};
