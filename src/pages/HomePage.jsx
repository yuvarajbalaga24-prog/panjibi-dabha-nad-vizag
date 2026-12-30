import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Star,
  Utensils,
  Car,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
  QrCode,
  Sparkles,
  MapPin,
  Phone,
  Award,
} from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { useSettings } from '../context/SettingsContext';
import { fetchMenuItems, fetchApprovedFeedback } from '../supabase/dbService';
import { isSpecialActive } from '../utils/hours';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import MenuCard from '../components/MenuCard';
import OpeningHoursCard from '../components/OpeningHoursCard';
import QrMenuModal from '../components/QrMenuModal';

export default function HomePage() {
  const { todaysSpecial } = useSettings();
  const [featuredMenu, setFeaturedMenu] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    fetchMenuItems().then((items) => setFeaturedMenu(items.slice(0, 6)));
    fetchApprovedFeedback().then((items) => setTestimonials(items.slice(0, 3)));
  }, []);

  const specialVisible = isSpecialActive(todaysSpecial);
  const heroWhatsAppUrl = buildWhatsAppUrl(
    `Hello ${RESTAURANT_INFO.name}! I would like to place an order.`
  );

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-brand-brown text-white">
        <img
          src="/images/hero-feast.jpg"
          alt="Authentic Punjabi food feast at New Dhaba City Punjab"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-brown/95 via-brand-brown/80 to-brand-brown/40" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-gold/20 border border-brand-gold/40 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-gold">
              <Sparkles className="h-3.5 w-3.5" />
              {RESTAURANT_INFO.badge}
            </span>

            <div className="mt-4">
              <p className="text-sm font-semibold tracking-wide text-amber-200">
                {RESTAURANT_INFO.name}
              </p>
              <p className="telugu-text text-base font-bold text-brand-gold">
                {RESTAURANT_INFO.teluguName}
              </p>
            </div>

            <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              {RESTAURANT_INFO.heroHeading}
            </h1>

            <p className="mt-5 text-base leading-relaxed text-amber-100/90 sm:text-lg">
              {RESTAURANT_INFO.heroSubtitle}
            </p>

            {/* Rating & Price pills */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
                <Star className="h-4 w-4 fill-brand-gold text-brand-gold" />
                <span>
                  {RESTAURANT_INFO.googleRating}/5 ({RESTAURANT_INFO.googleReviewsCount.toLocaleString()}{' '}
                  Google Reviews)
                </span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
                <span>{RESTAURANT_INFO.averagePrice}</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/menu" className="btn-primary px-7 py-3.5 text-base">
                Explore Our Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={heroWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-5 w-5" />
                Order on WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* TODAY'S SPECIAL (Dynamic) */}
      {specialVisible && (
        <section className="mx-auto max-w-7xl px-4 -mt-10 relative z-10">
          <div className="card-surface overflow-hidden border-2 border-brand-gold/60 bg-gradient-to-br from-white to-brand-cream p-6 md:p-8">
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-5">
                <img
                  src={todaysSpecial.image || '/images/chicken-biryani.jpg'}
                  alt={todaysSpecial.dishName}
                  className="h-64 w-full rounded-2xl object-cover shadow-warm"
                />
              </div>
              <div className="md:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-red/10 px-3.5 py-1 text-xs font-bold text-brand-red">
                  <Sparkles className="h-3.5 w-3.5" />
                  {todaysSpecial.offerBadge || "Today's Special"}
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold text-brand-brown sm:text-3xl">
                  {todaysSpecial.dishName}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-brand-brown/80 sm:text-base">
                  {todaysSpecial.description}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <span className="text-2xl font-extrabold text-brand-red">
                    ₹{todaysSpecial.price}
                  </span>
                  <Link to="/pre-order" className="btn-primary">
                    Pre-Order Now
                  </Link>
                  <Link to="/specials" className="btn-outline">
                    View Special Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ABOUT & SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative">
            <img
              src="/images/restaurant-interior.jpg"
              alt="New Dhaba City Punjab interior in Visakhapatnam"
              loading="lazy"
              className="h-[380px] w-full rounded-3xl object-cover shadow-warm"
            />
            <div className="absolute -bottom-4 left-6 rounded-2xl bg-brand-orange px-5 py-3 text-white shadow-glow">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-100">
                Visakhapatnam
              </p>
              <p className="font-display text-lg font-bold">Family-Friendly Punjabi Dining</p>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
              About Our Restaurant
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-brand-brown sm:text-4xl">
              Warm Punjabi Hospitality Near Vizag Airport
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-brand-brown/80 sm:text-base">
              At New Dhaba City Punjab, we bring together rich North Indian spices, clay-oven
              tandoori dishes, aromatic biryanis, and freshly baked breads in a welcoming,
              family-friendly setting along the Vizag–Srikakulam Highway.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="card-surface p-4">
                <Utensils className="h-6 w-6 text-brand-orange" />
                <h3 className="mt-2 font-bold text-sm text-brand-brown">Dine-In</h3>
                <p className="mt-1 text-xs text-brand-brown/70">
                  Comfortable seating for families, students & groups.
                </p>
              </div>
              <div className="card-surface p-4">
                <Car className="h-6 w-6 text-brand-orange" />
                <h3 className="mt-2 font-bold text-sm text-brand-brown">Drive-Through</h3>
                <p className="mt-1 text-xs text-brand-brown/70">
                  Quick highway pickup for travellers & commuters.
                </p>
              </div>
              <div className="card-surface p-4">
                <ShieldCheck className="h-6 w-6 text-brand-orange" />
                <h3 className="mt-2 font-bold text-sm text-brand-brown">No-Contact Delivery</h3>
                <p className="mt-1 text-xs text-brand-brown/70">
                  Hygienically packed meals delivered safely.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/about" className="btn-outline">
                Read More About Us
              </Link>
              <Link to="/loyalty" className="btn-secondary">
                <Award className="h-4 w-4" />
                Join Punjab Foodie Rewards
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED MENU + QR DOWNLOAD */}
      <section className="bg-white py-16 border-y border-amber-900/10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
                Our Popular Dishes
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-brand-brown sm:text-4xl">
                Signature Biryani, Tandoori & Naan
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setQrOpen(true)} className="btn-secondary">
                <QrCode className="h-4 w-4" />
                Download Our QR Menu
              </button>
              <Link to="/menu" className="btn-primary">
                Full Menu <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredMenu.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS (Approved only) */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
            Guest Experiences
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold text-brand-brown">
            What Our Guests Say
          </h2>
          <p className="mt-2 text-sm text-brand-brown/75">
            Google Rating: ⭐ {RESTAURANT_INFO.googleRating}/5 across{' '}
            {RESTAURANT_INFO.googleReviewsCount.toLocaleString()} reviews.
          </p>
        </div>

        {testimonials.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.id} className="card-surface p-6">
                <div className="flex items-center gap-1 text-brand-gold">
                  {Array.from({ length: t.overallRating || 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-brand-gold" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-brand-brown/85">
                  “{t.comment}”
                </p>
                <p className="mt-4 text-xs font-bold text-brand-brown">— {t.name}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 card-surface p-8 text-center">
            <p className="text-sm text-brand-brown/75">
              Visited us recently? Share your dining experience — approved guest reviews appear here!
            </p>
            <Link to="/feedback" className="btn-primary mt-4">
              Share Your Feedback
            </Link>
          </div>
        )}
      </section>

      {/* HOURS & GOOGLE MAPS */}
      <section className="bg-brand-cream/70 py-16 border-t border-amber-900/10">
        <div className="mx-auto max-w-7xl px-4 grid gap-8 lg:grid-cols-2">
          <OpeningHoursCard />

          <div className="card-surface overflow-hidden flex flex-col">
            <div className="p-6 pb-4">
              <div className="flex items-center gap-2 text-brand-orange font-bold text-xs uppercase tracking-wider">
                <MapPin className="h-4 w-4" />
                Find Us in Visakhapatnam
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-brand-brown">
                {RESTAURANT_INFO.shortLocation}
              </h3>
              <p className="mt-1 text-xs text-brand-brown/75">{RESTAURANT_INFO.address}</p>
            </div>
            <div className="flex-1 min-h-[260px]">
              <iframe
                title="New Dhaba City Punjab Location"
                src={RESTAURANT_INFO.mapsEmbedUrl}
                className="h-full w-full min-h-[260px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 border-t border-amber-900/10">
              <a
                href="tel:+917799334695"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-brown hover:text-brand-orange"
              >
                <Phone className="h-4 w-4 text-brand-orange" />
                {RESTAURANT_INFO.phoneDisplay}
              </a>
              <a
                href={RESTAURANT_INFO.mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary py-2 px-4 text-xs"
              >
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </section>

      <QrMenuModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
