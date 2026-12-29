import { MapPin, Phone, Navigation, MessageCircle, Car } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import OpeningHoursCard from '../components/OpeningHoursCard';

export default function ContactPage() {
  const waUrl = buildWhatsAppUrl(
    `Hello ${RESTAURANT_INFO.name}! I have a question regarding dining / orders.`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
          Visit or Reach Us
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-brand-brown">Contact Us</h1>
        <p className="mt-2 text-sm text-brand-brown/75">
          Conveniently located on the Vizag–Srikakulam Highway near the Old Airport in
          Visakhapatnam.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="card-surface p-6 md:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="h-6 w-6 shrink-0 text-brand-orange mt-0.5" />
              <div>
                <h3 className="font-display text-lg font-bold text-brand-brown">Address</h3>
                <p className="mt-1 text-sm text-brand-brown/80">{RESTAURANT_INFO.address}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red">
                  <Car className="h-4 w-4" />
                  Landmark: Near Airport, Sakethapuram, Kakani Nagar (Vizag–Srikakulam Highway)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-6 w-6 shrink-0 text-brand-orange mt-0.5" />
              <div>
                <h3 className="font-display text-lg font-bold text-brand-brown">
                  Phone & WhatsApp
                </h3>
                <a
                  href="tel:+917799334695"
                  className="mt-1 block text-base font-bold text-brand-red hover:underline"
                >
                  {RESTAURANT_INFO.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={RESTAURANT_INFO.mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <Navigation className="h-4 w-4" />
                Get Directions
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <OpeningHoursCard />
        </div>

        <div className="card-surface overflow-hidden min-h-[460px] flex flex-col">
          <iframe
            title="New Dhaba City Punjab Google Maps"
            src={RESTAURANT_INFO.mapsEmbedUrl}
            className="h-full w-full min-h-[460px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
