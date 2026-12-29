import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Star, ExternalLink } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function Footer() {
  return (
    <footer className="bg-brand-brown text-brand-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="font-display text-2xl font-bold text-white">{RESTAURANT_INFO.name}</h3>
          <p className="telugu-text mt-1 text-sm font-semibold text-brand-gold">
            {RESTAURANT_INFO.teluguName}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-amber-100/80">
            {RESTAURANT_INFO.cuisine}. Serving families, travellers, students, and food lovers in
            Visakhapatnam with Dine-in, Drive-through & No-contact delivery.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-brand-gold">
            <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
            <span>
              {RESTAURANT_INFO.googleRating}/5 ({RESTAURANT_INFO.googleReviewsCount.toLocaleString()}{' '}
              Google Reviews)
            </span>
          </div>
        </div>

        <div>
          <h4 className="font-display text-lg font-semibold text-brand-gold">Explore</h4>
          <ul className="mt-4 space-y-2 text-sm text-amber-100/80">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/menu" className="hover:text-white">Digital Menu & QR</Link></li>
            <li><Link to="/specials" className="hover:text-white">Today’s Special</Link></li>
            <li><Link to="/gallery" className="hover:text-white">Food Gallery</Link></li>
            <li><Link to="/loyalty" className="hover:text-white">Punjab Foodie Rewards</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg font-semibold text-brand-gold">Orders & Policies</h4>
          <ul className="mt-4 space-y-2 text-sm text-amber-100/80">
            <li><Link to="/pre-order" className="hover:text-white">Online Pre-Order</Link></li>
            <li><Link to="/feedback" className="hover:text-white">Customer Feedback</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact & Directions</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
            <li><Link to="/admin" className="hover:text-white">Admin Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg font-semibold text-brand-gold">Visit Us</h4>
          <ul className="mt-4 space-y-3 text-sm text-amber-100/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
              <span>{RESTAURANT_INFO.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-brand-orange" />
              <a href="tel:+917799334695" className="hover:text-white">
                {RESTAURANT_INFO.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-brand-orange" />
              <span>Open Daily • Closes at {RESTAURANT_INFO.closingTimeDisplay}</span>
            </li>
          </ul>
          <a
            href={RESTAURANT_INFO.mapsQueryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-gold hover:underline"
          >
            Get Directions on Google Maps <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-amber-100/60">
        © {new Date().getFullYear()} {RESTAURANT_INFO.name} ({RESTAURANT_INFO.teluguName}). All
        rights reserved. Average price: {RESTAURANT_INFO.averagePrice}.
      </div>
    </footer>
  );
}
