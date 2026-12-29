import { useEffect, useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { fetchGalleryItems } from '../firebase/dbService';

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    fetchGalleryItems().then(setItems);
  }, []);

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered =
    category === 'All' ? items : items.filter((item) => item.category === category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
          Food & Ambience
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-brand-brown">Photo Gallery</h1>
        <p className="mt-2 text-sm text-brand-brown/75">
          A glimpse of our Punjabi dishes, sizzling tandoori platters, biryanis, fresh naan, and
          family dining space.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              category === cat
                ? 'bg-brand-orange text-white shadow-sm'
                : 'bg-white text-brand-brown border border-amber-900/15 hover:bg-amber-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <button
            key={item.id}
            onClick={() => setLightbox(item)}
            className="group relative overflow-hidden rounded-2xl bg-brand-brown text-left shadow-warm"
          >
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-110 group-hover:opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-90" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-gold">
                  {item.category}
                </span>
                <h3 className="font-display text-lg font-bold">{item.title}</h3>
              </div>
              <ZoomIn className="h-5 w-5 text-white/80" />
            </div>
          </button>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close preview"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightbox.image}
              alt={lightbox.title}
              className="max-h-[80vh] w-full rounded-2xl object-contain"
            />
            <div className="mt-3 text-center text-white">
              <p className="font-display text-xl font-bold">{lightbox.title}</p>
              <p className="text-xs text-brand-gold">{lightbox.category}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
