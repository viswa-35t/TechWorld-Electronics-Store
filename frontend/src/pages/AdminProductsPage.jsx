import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, X, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner, ErrorAlert } from '../components/LoadingSpinner';
import { CATEGORIES, CATEGORY_SPEC_PRESETS, formatCurrency, handleImageError } from '../utils/formatters';

const IMAGE_PRESETS = [
  {
    label: 'Apple iPhone 17 Pro',
    value: 'https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/apple/494741636/0/iQgf7SUmL5-8GM_ts62Oi-Apple-iPhone-17-Pro-494741636-i-1-1200Wx1200H.jpeg',
  },
  {
    label: 'Samsung Galaxy S26 Ultra',
    value: 'https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/samsung/494743142/0/pQAXLpFhpL-Xx1pAdIr10q-SamsungS26Ultra-494743142-i-1.jpg',
  },
  {
    label: 'Apple MacBook Air 13',
    value: 'https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/apple/494743488/0/AMg8wrPjL5-pzGzs6tE9i-MBA-13SKB-494743488-i-1.jpg',
  },
  {
    label: 'Dell Inspiron 14 Plus',
    value: 'https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/dell/494583352/0/vW4Hn723Sp-gv2tlKwMY-494583352-1.jpg',
  },
  {
    label: 'Sony WH-1000XM5 Headphones',
    value: 'https://www.sony.co.in/image/623af7b9b246c988fc3f3264a4de278c?fmt=png-alpha&wid=1578&hei=1050&bgcolor=F6F9FF',
  },
  {
    label: 'Apple Watch Ultra 2',
    value: 'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/ultra-case-unselect-gallery-1-202609_GEO_IN?wid=900&fmt=jpeg&qlt=85&.v=1787876542977',
  },
  {
    label: 'Apple iPad Air 11',
    value: 'https://store.storeimages.cdn-apple.com/1/as-images.apple.com/is/ipad-air-finish-select-gallery-202405-11inch-starlight-wifi?wid=900&fmt=jpeg&qlt=85&.v=1713820129979',
  },
  {
    label: 'Canon EOS R50 Mirrorless',
    value: 'https://in.canon/media/image/2023/02/06/c83adfc2fcaf473f9935b6962f114b45_EOS%20R50%20Black%20RF-S18-45mm.png',
  },
  {
    label: 'Samsung T7 Shield 2TB SSD',
    value: 'https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/original/samsung/493178097/0/SNyEOv9A-a-a-daH5rgY-Samsung-Hard-Disk-Drives-493178097.jpg',
  },
];

const emptyForm = (category = 'Smartphones') => ({
  name: '',
  brand: '',
  category,
  image: IMAGE_PRESETS[0].value,
  price: '',
  originalPrice: '',
  stock: '10',
  description: '',
  featured: false,
  specRows: (CATEGORY_SPEC_PRESETS[category] || []).map((key) => ({ key, value: '' })),
});

const AdminProductsPage = () => {
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '250', sort: 'newest' });
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter !== 'All') params.set('category', categoryFilter);
      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm('Smartphones'));
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    const existingSpecs = Object.entries(product.specifications || {}).map(([key, value]) => ({
      key,
      value,
    }));
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      image: product.image,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      stock: String(product.stock),
      description: product.description,
      featured: Boolean(product.featured),
      specRows:
        existingSpecs.length > 0
          ? existingSpecs
          : (CATEGORY_SPEC_PRESETS[product.category] || []).map((key) => ({ key, value: '' })),
    });
    setModalOpen(true);
  };

  const handleCategoryChange = (newCategory) => {
    if (!editingId) {
      setForm((prev) => ({
        ...prev,
        category: newCategory,
        specRows: (CATEGORY_SPEC_PRESETS[newCategory] || []).map((key) => ({ key, value: '' })),
      }));
    } else {
      setForm((prev) => ({ ...prev, category: newCategory }));
    }
  };

  const updateSpecRow = (index, field, val) => {
    setForm((prev) => {
      const updated = [...prev.specRows];
      updated[index] = { ...updated[index], [field]: val };
      return { ...prev, specRows: updated };
    });
  };

  const addSpecRow = () => {
    setForm((prev) => ({
      ...prev,
      specRows: [...prev.specRows, { key: '', value: '' }],
    }));
  };

  const removeSpecRow = (index) => {
    setForm((prev) => ({
      ...prev,
      specRows: prev.specRows.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const specifications = {};
    form.specRows.forEach((row) => {
      const k = row.key.trim();
      const v = row.value.trim();
      if (k && v) {
        specifications[k] = v;
      }
    });

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category,
      image: form.image.trim(),
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      stock: parseInt(form.stock, 10) || 0,
      description: form.description.trim(),
      featured: form.featured,
      specifications,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        showToast('Product updated successfully', 'success');
      } else {
        await api.post('/products', payload);
        showToast('Product created successfully', 'success');
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      return;
    }
    try {
      await api.delete(`/products/${product._id}`);
      showToast(`Deleted "${product.name}"`, 'info');
      await loadProducts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete product', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy-900">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add new hardware, update pricing, manage stock quantities, and edit technical specs.
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or brand..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field sm:w-52"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="mt-6">
        {loading ? (
          <LoadingSpinner message="Loading inventory..." />
        ) : error ? (
          <ErrorAlert message={error} onRetry={loadProducts} />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Rating</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            onError={handleImageError}
                            className="h-12 w-14 rounded-lg border border-slate-200 bg-white object-contain p-1"
                          />
                          <div>
                            <p className="font-bold text-navy-900">{prod.name}</p>
                            <p className="text-xs text-slate-500">
                              {prod.brand}
                              {prod.featured && (
                                <span className="ml-2 rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                                  Featured
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                        {prod.category}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-navy-900">
                        {formatCurrency(prod.price)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                            prod.stock === 0
                              ? 'bg-rose-100 text-rose-700'
                              : prod.stock <= 5
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {prod.stock} units
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {prod.averageRating > 0 ? prod.averageRating.toFixed(1) : '—'} ({prod.reviewCount})
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(prod)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-brand-500 hover:text-brand-600"
                            title="Edit product"
                            aria-label={`Edit ${prod.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(prod)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete product"
                            aria-label={`Delete ${prod.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                        No products found matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-xl font-extrabold text-navy-900">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="input-field"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    placeholder="Optional"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Image Preset
                  </label>
                  <select
                    value={IMAGE_PRESETS.some((p) => p.value === form.image) ? form.image : ''}
                    onChange={(e) => e.target.value && setForm({ ...form, image: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Custom path/URL</option>
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Image Path or URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600"
                    />
                    Feature this product on the Home Page
                  </label>
                </div>
              </div>

              {/* Specifications Editor */}
              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-navy-900">Technical Specifications</h3>
                  <button
                    type="button"
                    onClick={addSpecRow}
                    className="text-xs font-semibold text-brand-600 hover:underline"
                  >
                    + Add Spec Field
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {form.specRows.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Spec name (e.g. RAM)"
                        value={row.key}
                        onChange={(e) => updateSpecRow(idx, 'key', e.target.value)}
                        className="input-field flex-1"
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g. 16 GB)"
                        value={row.value}
                        onChange={(e) => updateSpecRow(idx, 'value', e.target.value)}
                        className="input-field flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => removeSpecRow(idx)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Remove specification"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
