import { RESTAURANT_INFO } from '../data/restaurantData';

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:py-16">
      <div className="card-surface p-8 md:p-10 space-y-6">
        <h1 className="font-display text-3xl font-bold text-brand-brown">Privacy Policy</h1>
        <p className="text-sm text-brand-brown/80">
          {RESTAURANT_INFO.name} ({RESTAURANT_INFO.teluguName}) respects your privacy and protects
          your personal contact information.
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-brand-brown">
            1. Information We Collect
          </h2>
          <p className="text-sm text-brand-brown/80 leading-relaxed">
            When you submit an online pre-order, join our Punjab Foodie Rewards loyalty program,
            leave feedback, or opt in to our Food Lovers Community, we may collect your name, mobile
            number, email address, and optional birthday date.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-brand-brown">
            2. Promotional WhatsApp Consent & Unsubscribe
          </h2>
          <p className="text-sm text-brand-brown/80 leading-relaxed">
            We only send promotional offers or festival greetings via WhatsApp to customers who have
            given explicit opt-in consent. You may unsubscribe at any time using the popup
            unsubscribe option or by calling {RESTAURANT_INFO.phoneDisplay}.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-brand-brown">
            3. Data Protection
          </h2>
          <p className="text-sm text-brand-brown/80 leading-relaxed">
            Customer phone numbers and account records are stored securely in Google Firebase
            Firestore with role-based access rules. We never sell or rent your personal information.
          </p>
        </section>
      </div>
    </div>
  );
}
