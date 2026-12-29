import { ShoppingBag, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatSingleItemWhatsAppMessage } from '../utils/whatsapp';

export default function MenuCard({ item }) {
  const { addItem, setIsOpen } = useCart();

  function handleAdd() {
    addItem(item);
    setIsOpen(true);
  }

  const waUrl = buildWhatsAppUrl(formatSingleItemWhatsAppMessage(item));

  return (
    <div className="card-surface overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-48 w-full overflow-hidden bg-amber-100">
        <img
          src={item.image || '/images/hero-feast.jpg'}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand-brown shadow-sm">
          {item.category}
        </span>
        <span
          className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-md bg-white/95 shadow-sm border ${
            item.isVeg ? 'border-emerald-600' : 'border-red-600'
          }`}
          title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          />
        </span>
        {item.available === false && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-xs font-bold uppercase tracking-wider text-white">
            Currently Unavailable
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-brand-brown leading-snug">
            {item.name}
          </h3>
          <div className="text-right shrink-0">
            <span className="text-lg font-extrabold text-brand-red">₹{item.price}</span>
            {item.isSamplePrice && (
              <span className="block text-[10px] font-medium text-brand-brown/50">
                Sample Est.
              </span>
            )}
          </div>
        </div>

        <p className="mt-2 flex-1 text-xs leading-relaxed text-brand-brown/75">
          {item.description}
        </p>

        <div className="mt-4 flex items-center gap-2 pt-3 border-t border-amber-900/10">
          <button
            onClick={handleAdd}
            disabled={item.available === false}
            className="btn-primary flex-1 py-2.5 px-3 text-xs"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Cart
          </button>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
            title="Order this item on WhatsApp"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
