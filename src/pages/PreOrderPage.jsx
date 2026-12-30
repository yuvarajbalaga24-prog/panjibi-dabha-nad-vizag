import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Clock,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createPreOrder, formatOrderStatus } from '../supabase/dbService';
import { isSupabaseConfigured } from '../supabase/client';
import {
  buildWhatsAppUrl,
  formatOrderWhatsAppMessage,
  isValidIndianPhone,
} from '../utils/whatsapp';

export default function PreOrderPage() {
  const { items, updateQuantity, removeItem, totalAmount, clearCart } = useCart();
  const { user } = useAuth();

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    customerName: user?.displayName || '',
    customerPhone: '',
    pickupDate: today,
    pickupTime: '19:30',
    specialInstructions: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Please add at least one dish from the menu before submitting a pre-order.');
      return;
    }
    if (!form.customerName.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!isValidIndianPhone(form.customerPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!isSupabaseConfigured) {
      setError(
        'Supabase backend is not configured in .env yet. You can still place your order directly via WhatsApp below.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        userId: user?.uid || null,
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        pickupDate: form.pickupDate,
        pickupTime: form.pickupTime,
        specialInstructions: form.specialInstructions.trim(),
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
        estimatedTotal: totalAmount,
      };
      const res = await createPreOrder(payload);
      setConfirmedOrder({
        ...payload,
        ...res,
        estimatedTotal: res.totalAmount ?? payload.estimatedTotal,
        status: 'pending',
      });
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleWhatsAppFallback() {
    const msg = formatOrderWhatsAppMessage({
      customerName: form.customerName || 'Guest',
      items,
      totalAmount,
      fulfillmentType: `Pickup on ${form.pickupDate} at ${form.pickupTime}`,
      specialInstructions: form.specialInstructions,
    });
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="card-surface p-8 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-brand-brown">
            Status: {formatOrderStatus(confirmedOrder.status)} (Awaiting Restaurant Confirmation)
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-brand-brown">
            Pre-Order Request Submitted!
          </h1>
          <p className="mt-2 text-sm text-brand-brown/75">
            Your unique Order ID is{' '}
            <strong className="font-mono text-brand-red">{confirmedOrder.orderCode}</strong>.
          </p>
          <p className="mt-1 text-xs text-brand-brown/60">
            Note: No online payment was collected. This is an order request until confirmed by New
            Dhaba City Punjab.
          </p>

          <div className="mt-6 rounded-2xl bg-brand-cream p-5 text-left text-sm space-y-2">
            <p>
              <strong>Pickup Time:</strong> {confirmedOrder.pickupDate} at{' '}
              {confirmedOrder.pickupTime}
            </p>
            <p>
              <strong>Estimated Total:</strong> ₹{confirmedOrder.estimatedTotal} (Pay at Pickup)
            </p>
            <div className="pt-2 border-t border-amber-900/10">
              <p className="font-bold mb-1">Items:</p>
              {confirmedOrder.items.map((it) => (
                <div key={it.id} className="flex justify-between text-xs py-0.5">
                  <span>
                    {it.name} × {it.quantity}
                  </span>
                  <span>₹{it.price * it.quantity}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/menu" className="btn-primary">
              Back to Menu
            </Link>
            <button
              onClick={() => {
                const msg = formatOrderWhatsAppMessage({
                  customerName: confirmedOrder.customerName,
                  items: confirmedOrder.items,
                  totalAmount: confirmedOrder.estimatedTotal,
                  fulfillmentType: `Pre-Order #${confirmedOrder.orderCode} (${confirmedOrder.pickupDate} ${confirmedOrder.pickupTime})`,
                  specialInstructions: confirmedOrder.specialInstructions,
                });
                window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
              }}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Share Order on WhatsApp
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-orange">
          Skip the Wait
        </span>
        <h1 className="mt-1 font-display text-4xl font-bold text-brand-brown">
          Online Pre-Order for Pickup
        </h1>
        <p className="mt-2 text-sm text-brand-brown/75">
          Select your dishes, choose a pickup date & time, and submit your pre-order request. Pay at
          the counter upon confirmation.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Cart Summary */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card-surface p-6">
            <div className="flex items-center justify-between border-b border-amber-900/10 pb-3">
              <h2 className="font-display text-xl font-bold text-brand-brown">
                Order Summary
              </h2>
              <Link to="/menu" className="text-xs font-bold text-brand-orange hover:underline">
                + Add More Items
              </Link>
            </div>

            {items.length === 0 ? (
              <div className="py-10 text-center">
                <ShoppingBag className="mx-auto h-10 w-10 text-brand-orange/40" />
                <p className="mt-2 text-sm font-semibold text-brand-brown">Your cart is empty</p>
                <Link to="/menu" className="btn-primary mt-4 py-2 px-5 text-xs">
                  Browse Menu
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-4 space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-sm border-b border-amber-900/5 pb-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-brand-brown truncate">{item.name}</p>
                        <p className="text-xs text-brand-brown/60">₹{item.price} each</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="rounded bg-brand-cream p-1"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center font-bold text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="rounded bg-brand-cream p-1"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="ml-1 text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-base font-extrabold text-brand-brown">
                  <span>Estimated Total</span>
                  <span className="text-brand-red">₹{totalAmount}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Pickup Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 card-surface p-6 md:p-8 space-y-5">
          <h2 className="font-display text-xl font-bold text-brand-brown">Pickup Details</h2>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-brown">
                Customer Name *
              </label>
              <input
                type="text"
                required
                placeholder="Your full name"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-brown">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                placeholder="10-digit Indian mobile"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-brown">
                Pickup Date *
              </label>
              <input
                type="date"
                required
                min={today}
                value={form.pickupDate}
                onChange={(e) => setForm({ ...form, pickupDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-brown">
                Pickup Time *
              </label>
              <input
                type="time"
                required
                value={form.pickupTime}
                onChange={(e) => setForm({ ...form, pickupTime: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-brown">
              Special Instructions (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="e.g., Less spicy, extra raita, drive-through pickup"
              value={form.specialInstructions}
              onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="rounded-xl bg-brand-cream p-3 text-xs text-brand-brown/80 flex items-start gap-2">
            <Clock className="h-4 w-4 shrink-0 text-brand-orange mt-0.5" />
            <span>
              No online payment is collected. Submitting sends a pre-order request to our kitchen;
              status updates from Pending → Accepted → Preparing → Ready for Pickup.
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Submitting Pre-Order...' : 'Submit Pre-Order Request'}
            </button>
            <button
              type="button"
              onClick={handleWhatsAppFallback}
              disabled={items.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <MessageCircle className="h-4 w-4" />
              Order via WhatsApp
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
