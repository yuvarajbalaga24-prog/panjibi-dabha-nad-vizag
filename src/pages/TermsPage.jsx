import { RESTAURANT_INFO } from '../data/restaurantData';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <div className="card-surface p-8 md:p-10 space-y-6">
        <h1 className="font-display text-3xl font-bold text-brand-brown">
          Terms & Conditions
        </h1>
        <p className="text-sm text-brand-brown/80">
          By using the {RESTAURANT_INFO.name} website, you agree to the following terms:
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-brand-brown">
            1. Menu Pricing & Availability
          </h2>
          <p className="text-sm text-brand-brown/80 leading-relaxed">
            Prices marked as sample estimates on the digital menu are subject to confirmation by
            restaurant management. Dish availability may vary based on daily kitchen preparation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-brand-brown">
            2. Online Pre-Orders & WhatsApp Orders
          </h2>
          <p className="text-sm text-brand-brown/80 leading-relaxed">
            Submitting a pre-order or WhatsApp message constitutes an order request. An order is
            confirmed only after our restaurant team accepts and confirms preparation. No online
            payment is collected on this website; payment is settled at pickup or delivery.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-brand-brown">
            3. Punjab Foodie Rewards
          </h2>
          <p className="text-sm text-brand-brown/80 leading-relaxed">
            Loyalty stamps are awarded solely by authorized restaurant administrators for verified,
            completed qualifying meals. Duplicate reward redemptions are strictly prohibited.
          </p>
        </section>
      </div>
    </div>
  );
}
