import { Utensils, Car, ShieldCheck, Users, MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:py-16 space-y-14">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
            About Us
          </span>
          <h1 className="mt-2 font-display text-4xl font-bold text-brand-brown sm:text-5xl">
            {RESTAURANT_INFO.name}
          </h1>
          <p className="telugu-text mt-1 text-base font-bold text-brand-red">
            {RESTAURANT_INFO.teluguName}
          </p>
          <p className="mt-5 text-base leading-relaxed text-brand-brown/85">
            Located along the Vizag–Srikakulam Highway near the Airport in Kakani Nagar,{' '}
            <strong>New Dhaba City Punjab</strong> is a favourite destination in Visakhapatnam for
            authentic Punjabi, North Indian, Tandoori, and Biryani cuisine.
          </p>
          <p className="mt-3 text-base leading-relaxed text-brand-brown/85">
            Whether you are visiting with family for dinner, stopping by as a highway traveller,
            hanging out with college friends, or grabbing a quick meal after work, our kitchen
            prepares every dish fresh with rich Punjabi spices and generous portions at an
            accessible price range of {RESTAURANT_INFO.averagePrice}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/menu" className="btn-primary">
              Explore Our Menu
            </Link>
            <Link to="/pre-order" className="btn-outline">
              Pre-Order for Pickup
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <img
            src="/images/restaurant-interior.jpg"
            alt="Family dining interior at New Dhaba City Punjab"
            className="h-64 w-full rounded-2xl object-cover shadow-warm sm:col-span-2"
          />
          <img
            src="/images/tandoori-chicken.jpg"
            alt="Sizzling Tandoori Chicken"
            className="h-44 w-full rounded-2xl object-cover shadow-warm"
          />
          <img
            src="/images/naan-dal-makhani.jpg"
            alt="Fresh Garlic Naan and Dal Makhani"
            className="h-44 w-full rounded-2xl object-cover shadow-warm"
          />
        </div>
      </div>

      {/* Services */}
      <section>
        <h2 className="font-display text-3xl font-bold text-brand-brown text-center">
          How We Serve You
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="card-surface p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange/15 text-brand-orange">
              <Utensils className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-brand-brown">
              Family-Friendly Dine-In
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-brown/75">
              Spacious, welcoming dining atmosphere designed for families, groups, college
              students, and working professionals. Open daily until 12:00 AM.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange/15 text-brand-orange">
              <Car className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-brand-brown">
              Convenient Drive-Through
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-brown/75">
              Positioned right on the Vizag–Srikakulam Highway near the Airport, making drive-through
              and pre-ordered pickups effortless for travellers.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange/15 text-brand-orange">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-brand-brown">
              No-Contact Delivery
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-brown/75">
              Carefully sealed, hygienic packaging for no-contact delivery so you can enjoy hot
              biryani, tandoori starters, and curries at home.
            </p>
          </div>
        </div>
      </section>

      {/* Why customers choose us */}
      <section className="rounded-3xl bg-brand-brown p-8 md:p-12 text-brand-cream">
        <h2 className="font-display text-3xl font-bold text-white">
          Why Guests Choose New Dhaba City Punjab
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-white/10 p-5">
            <Star className="h-6 w-6 text-brand-gold" />
            <h4 className="mt-3 font-bold text-white">4.1/5 Google Rating</h4>
            <p className="mt-1 text-xs text-amber-100/80">
              Trusted by {RESTAURANT_INFO.googleReviewsCount.toLocaleString()} Google reviewers in
              Visakhapatnam.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-5">
            <Users className="h-6 w-6 text-brand-gold" />
            <h4 className="mt-3 font-bold text-white">Value for Every Table</h4>
            <p className="mt-1 text-xs text-amber-100/80">
              Hearty portions averaging {RESTAURANT_INFO.averagePrice}.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-5">
            <Utensils className="h-6 w-6 text-brand-gold" />
            <h4 className="mt-3 font-bold text-white">Diverse Menu</h4>
            <p className="mt-1 text-xs text-amber-100/80">
              From Tandoori Joint Biryani to Dal Makhani, Garlic Naan, and Special Lassi.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-5">
            <MapPin className="h-6 w-6 text-brand-gold" />
            <h4 className="mt-3 font-bold text-white">Prime Highway Access</h4>
            <p className="mt-1 text-xs text-amber-100/80">
              Easy to reach near Old Airport, Sakethapuram, Kakani Nagar.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
