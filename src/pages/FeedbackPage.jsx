import { useEffect, useState } from 'react';
import { Star, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { fetchApprovedFeedback, submitCustomerFeedback } from '../supabase/dbService';
import { isSupabaseConfigured } from '../supabase/client';

function StarSelector({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-semibold text-brand-brown">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onChange(num)}
            className="p-0.5"
            aria-label={`${label} ${num} stars`}
          >
            <Star
              className={`h-5 w-5 transition ${
                num <= value ? 'fill-brand-gold text-brand-gold' : 'text-amber-900/20'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    overallRating: 5,
    foodRating: 5,
    serviceRating: 5,
    cleanlinessRating: 5,
    comment: '',
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchApprovedFeedback().then(setReviews).catch(() => {});
  }, []);

  const websiteAverage =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.overallRating || 0), 0) / reviews.length).toFixed(1)
      : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    if (!isSupabaseConfigured) {
      setStatus({
        type: 'error',
        message: 'Supabase is not configured in .env yet. Connect Supabase to store feedback.',
      });
      return;
    }
    setSubmitting(true);
    try {
      await submitCustomerFeedback(form);
      setStatus({
        type: 'success',
        message: 'Thank you for your feedback! It will appear publicly once approved by our team.',
      });
      setForm({
        name: '',
        phone: '',
        overallRating: 5,
        foodRating: 5,
        serviceRating: 5,
        cleanlinessRating: 5,
        comment: '',
      });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
          We Value Your Voice
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-brand-brown">
          Customer Feedback & Reviews
        </h1>
        <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs font-semibold">
          <span className="rounded-full bg-white px-4 py-2 shadow-sm border border-amber-900/10">
            Google Rating: ⭐ {RESTAURANT_INFO.googleRating}/5 (
            {RESTAURANT_INFO.googleReviewsCount.toLocaleString()} reviews)
          </span>
          <span className="rounded-full bg-white px-4 py-2 shadow-sm border border-amber-900/10">
            Website Feedback Avg:{' '}
            {websiteAverage ? `⭐ ${websiteAverage}/5 (${reviews.length} approved)` : 'No moderated reviews yet'}
          </span>
        </div>

        <div className="mt-5">
          <a
            href={RESTAURANT_INFO.googleReviewUrl || RESTAURANT_INFO.mapsQueryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            Write a Google Review
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="lg:col-span-5 card-surface p-6 md:p-8 space-y-4">
          <h2 className="font-display text-2xl font-bold text-brand-brown">Share Your Review</h2>

          {status.message && (
            <div
              className={`flex items-start gap-2 rounded-xl p-3 text-xs font-medium ${
                status.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <input
            type="text"
            required
            placeholder="Your Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
          <input
            type="tel"
            placeholder="Mobile Number (Optional)"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input-field"
          />

          <div className="rounded-xl bg-brand-cream p-4 space-y-2.5">
            <StarSelector
              label="Overall Rating"
              value={form.overallRating}
              onChange={(v) => setForm({ ...form, overallRating: v })}
            />
            <StarSelector
              label="Food Quality"
              value={form.foodRating}
              onChange={(v) => setForm({ ...form, foodRating: v })}
            />
            <StarSelector
              label="Service"
              value={form.serviceRating}
              onChange={(v) => setForm({ ...form, serviceRating: v })}
            />
            <StarSelector
              label="Cleanliness"
              value={form.cleanlinessRating}
              onChange={(v) => setForm({ ...form, cleanlinessRating: v })}
            />
          </div>

          <textarea
            rows={4}
            required
            placeholder="Tell us about your favourite dishes and dining experience..."
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            className="input-field"
          />

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-bold text-brand-brown">
            Approved Guest Testimonials
          </h2>
          {reviews.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-brand-brown/70">
              No approved website testimonials yet. Submit your review on the left!
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {reviews.map((r) => (
                <div key={r.id} className="card-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-brand-brown">{r.name}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange">
                      <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
                      {r.overallRating}/5
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-brand-brown/80">“{r.comment}”</p>
                  <div className="mt-3 flex gap-3 text-[11px] text-brand-brown/60">
                    <span>Food: {r.foodRating}/5</span>
                    <span>Service: {r.serviceRating}/5</span>
                    <span>Cleanliness: {r.cleanlinessRating}/5</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
