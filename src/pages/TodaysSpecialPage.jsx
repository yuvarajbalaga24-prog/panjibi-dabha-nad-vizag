import { Link } from 'react-router-dom';
import { Sparkles, MessageCircle, Calendar, ShoppingBag } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { isSpecialActive } from '../utils/hours';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function TodaysSpecialPage() {
  const { todaysSpecial } = useSettings();
  const active = isSpecialActive(todaysSpecial);

  const waUrl = buildWhatsAppUrl(
    `Hello ${RESTAURANT_INFO.name}! I would like to order Today's Special: ${todaysSpecial?.dishName} (₹${todaysSpecial?.price}).`
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange/15 px-4 py-1.5 text-xs font-bold text-brand-orange">
          <Sparkles className="h-3.5 w-3.5" />
          Chef’s Highlight
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-brown">Today’s Special</h1>
      </div>

      {!active ? (
        <div className="mt-10 card-surface p-10 text-center">
          <h2 className="font-display text-2xl font-bold text-brand-brown">
            No Active Special Right Now
          </h2>
          <p className="mt-2 text-sm text-brand-brown/75">
            Check out our full digital menu for freshly prepared biryanis, tandoori dishes, and
            naan.
          </p>
          <Link to="/menu" className="btn-primary mt-6">
            Browse Full Menu
          </Link>
        </div>
      ) : (
        <div className="mt-10 card-surface overflow-hidden border-2 border-brand-gold/50">
          <div className="grid md:grid-cols-2">
            <img
              src={todaysSpecial.image || '/images/chicken-biryani.jpg'}
              alt={todaysSpecial.dishName}
              className="h-80 w-full object-cover md:h-full"
            />
            <div className="p-8 flex flex-col justify-center">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-red/10 px-3 py-1 text-xs font-bold text-brand-red">
                {todaysSpecial.offerBadge || 'Special Offer'}
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold text-brand-brown">
                {todaysSpecial.dishName}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-brown/80">
                {todaysSpecial.description}
              </p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-brand-red">
                  ₹{todaysSpecial.price}
                </span>
                <span className="text-xs font-semibold text-emerald-700">● Available Now</span>
              </div>

              {(todaysSpecial.startDate || todaysSpecial.endDate) && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-brand-brown/60">
                  <Calendar className="h-3.5 w-3.5" />
                  Valid {todaysSpecial.startDate || 'now'} to{' '}
                  {todaysSpecial.endDate || 'further notice'}
                </p>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/pre-order" className="btn-primary">
                  <ShoppingBag className="h-4 w-4" />
                  Pre-Order Online
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Order on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
