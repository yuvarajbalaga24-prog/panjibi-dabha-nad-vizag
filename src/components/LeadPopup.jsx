import { useEffect, useState } from 'react';
import { X, Gift, CheckCircle2, AlertCircle } from 'lucide-react';
import { submitCustomerLead, unsubscribeCustomerLead } from '../supabase/dbService';
import { isValidIndianPhone, normalizeIndianPhone10 } from '../utils/whatsapp';
import { isSupabaseConfigured } from '../supabase/client';

const SESSION_KEY = 'ndcp_lead_popup_seen';

export default function LeadPopup() {
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState('subscribe'); // 'subscribe' | 'unsubscribe'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [birthday, setBirthday] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const timer = setTimeout(() => {
      if (!sessionStorage.getItem(SESSION_KEY)) {
        sessionStorage.setItem(SESSION_KEY, '1');
        setVisible(true);
      }
    }, 10000);

    const handleMouseLeave = (e) => {
      if (e.clientY <= 5 && !sessionStorage.getItem(SESSION_KEY)) {
        sessionStorage.setItem(SESSION_KEY, '1');
        setVisible(true);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  function dismiss() {
    sessionStorage.setItem(SESSION_KEY, '1');
    setVisible(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!isValidIndianPhone(phone)) {
      setStatus({ type: 'error', message: 'Please enter a valid 10-digit Indian mobile number.' });
      return;
    }

    if (mode === 'unsubscribe') {
      if (!isSupabaseConfigured) {
        setStatus({
          type: 'error',
          message: 'Supabase is not configured yet. Please contact +91 77993 34695 to unsubscribe.',
        });
        return;
      }
      setSubmitting(true);
      try {
        await unsubscribeCustomerLead(phone);
        setStatus({
          type: 'success',
          message: 'You have been unsubscribed from promotional WhatsApp messages.',
        });
      } catch (err) {
        setStatus({ type: 'error', message: err.message });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!name.trim()) {
      setStatus({ type: 'error', message: 'Please enter your name.' });
      return;
    }
    if (!consent) {
      setStatus({
        type: 'error',
        message: 'Please tick the consent box to receive promotional WhatsApp offers.',
      });
      return;
    }

    if (!isSupabaseConfigured) {
      setStatus({
        type: 'error',
        message: 'Supabase backend is not configured in .env yet. Connect Supabase to save leads.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitCustomerLead({
        name,
        phone,
        phoneNormalized: normalizeIndianPhone10(phone),
        birthday,
        consent,
      });
      if (res.duplicate) {
        setStatus({
          type: 'success',
          message: 'You are already registered in our Food Lovers Community!',
        });
      } else {
        setStatus({
          type: 'success',
          message: 'Thank you for joining! Watch your WhatsApp for exclusive offers & festival deals.',
        });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-brand-cream shadow-2xl border border-brand-gold/40">
        <button
          onClick={dismiss}
          className="absolute right-4 top-4 rounded-full bg-white/80 p-1.5 text-brand-brown hover:bg-white"
          aria-label="Close offer popup"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="bg-gradient-to-r from-brand-orange to-brand-red px-6 py-6 text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            <Gift className="h-3.5 w-3.5" />
            Punjab Foodie Community
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold">
            {mode === 'subscribe' ? 'Get Exclusive Food Offers!' : 'Unsubscribe from Offers'}
          </h2>
          <p className="mt-1 text-sm text-amber-50">
            {mode === 'subscribe'
              ? 'Join our food lovers community and receive special discounts and festival offers.'
              : 'Enter your mobile number to opt out of promotional WhatsApp messages.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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

          {mode === 'subscribe' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-brown">
                Customer Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Sai Kiran"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-brown">
              Indian Mobile Number *
            </label>
            <input
              type="tel"
              required
              placeholder="10-digit mobile number (e.g. 9876543210)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field"
            />
          </div>

          {mode === 'subscribe' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-brown">
                  Birthday Date (Optional — for Birthday Specials)
                </label>
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="input-field"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-brand-brown/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-amber-900/30 text-brand-orange focus:ring-brand-orange"
                />
                <span>
                  I explicitly consent to receive promotional offers and festival greetings on
                  WhatsApp from New Dhaba City Punjab. I can unsubscribe anytime.
                </span>
              </label>
            </>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting
              ? 'Processing...'
              : mode === 'subscribe'
              ? 'Join & Get Offers'
              : 'Unsubscribe'}
          </button>

          <div className="flex items-center justify-between text-xs text-brand-brown/60 pt-1">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'subscribe' ? 'unsubscribe' : 'subscribe');
                setStatus({ type: '', message: '' });
              }}
              className="underline hover:text-brand-orange"
            >
              {mode === 'subscribe' ? 'Unsubscribe existing number' : 'Back to registration'}
            </button>
            <button type="button" onClick={dismiss} className="hover:text-brand-brown">
              No thanks
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
