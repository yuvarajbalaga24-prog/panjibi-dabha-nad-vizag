import { useEffect, useMemo, useState } from 'react';
import { Search, QrCode, Info } from 'lucide-react';
import { MENU_CATEGORIES } from '../data/restaurantData';
import { fetchMenuItems } from '../supabase/dbService';
import MenuCard from '../components/MenuCard';
import QrMenuModal from '../components/QrMenuModal';

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [dietFilter, setDietFilter] = useState('all'); // 'all' | 'veg' | 'nonveg'
  const [search, setSearch] = useState('');
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    fetchMenuItems()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (dietFilter === 'veg' && !item.isVeg) return false;
      if (dietFilter === 'nonveg' && item.isVeg) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [items, category, dietFilter, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
            Digital Menu
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold text-brand-brown">
            Explore Our Punjabi Menu
          </h1>
          <p className="mt-2 text-sm text-brand-brown/75">
            Freshly cooked biryanis, tandoori starters, clay-oven breads, curries, and lassi.
          </p>
        </div>

        <button onClick={() => setQrOpen(true)} className="btn-secondary">
          <QrCode className="h-4 w-4" />
          Download Our QR Menu
        </button>
      </div>

      {/* Sample price notice */}
      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-brand-gold/50 bg-amber-50 px-4 py-3 text-xs text-brand-brown">
        <Info className="h-4 w-4 shrink-0 text-brand-orange mt-0.5" />
        <span>
          Prices marked <strong>Sample Est.</strong> are editable sample menu prices that can be
          updated anytime by the restaurant administrator in the dashboard.
        </span>
      </div>

      {/* Search & Filters */}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-brown/40" />
          <input
            type="text"
            placeholder="Search biryani, tandoori, naan, lassi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'veg', label: 'Veg Only' },
            { id: 'nonveg', label: 'Non-Veg' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setDietFilter(opt.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
                dietFilter === opt.id
                  ? 'border-brand-orange bg-brand-orange text-white'
                  : 'border-amber-900/15 bg-white text-brand-brown hover:bg-brand-cream'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {MENU_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              category === cat
                ? 'bg-brand-brown text-white shadow-sm'
                : 'bg-white text-brand-brown/80 border border-amber-900/10 hover:bg-amber-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-amber-100/70" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-12 card-surface p-10 text-center">
          <p className="font-display text-xl font-bold text-brand-brown">No dishes found</p>
          <p className="mt-1 text-sm text-brand-brown/70">
            Try clearing your search or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <QrMenuModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
