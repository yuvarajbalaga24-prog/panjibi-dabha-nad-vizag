import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, MessageCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatOrderWhatsAppMessage } from '../utils/whatsapp';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, clearCart, totalAmount } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [preference, setPreference] = useState('Pickup');
  const [instructions, setInstructions] = useState('');
  const navigate = useNavigate();

  if (!isOpen) return null;

  function handleWhatsAppOrder() {
    if (items.length === 0) return;
    const message = formatOrderWhatsAppMessage({
      customerName: customerName.trim() || 'Guest',
      items,
      totalAmount,
      fulfillmentType: preference,
      specialInstructions: instructions,
    });
    window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-brand-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-amber-900/10 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-brand-orange" />
            <h2 className="font-display text-xl font-bold text-brand-brown">Your Order Cart</h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-full p-1.5 text-brand-brown/70 hover:bg-amber-900/10"
            aria-label="Close Cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-12 w-12 text-brand-orange/40 mb-3" />
              <p className="font-display text-lg font-semibold text-brand-brown">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-brand-brown/60">
                Add biryani, tandoori starters, or naan from our menu.
              </p>
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/menu');
                }}
                className="btn-primary mt-5"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-sm border border-amber-900/10"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="truncate text-sm font-semibold text-brand-brown">
                        {item.name}
                      </h4>
                      <p className="text-xs text-brand-brown/60">₹{item.price} each</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="rounded-lg bg-brand-cream p-1 text-brand-brown hover:bg-brand-orange hover:text-white"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="rounded-lg bg-brand-cream p-1 text-brand-brown hover:bg-brand-orange hover:text-white"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="ml-1 rounded-lg p-1 text-red-500 hover:bg-red-50"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-white p-4 space-y-3 border border-amber-900/10">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-brown/60">
                  Quick WhatsApp Order Details
                </h3>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="input-field"
                />
                <div className="grid grid-cols-2 gap-2">
                  {['Pickup', 'Delivery'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPreference(type)}
                      className={`rounded-xl py-2 text-xs font-semibold border transition ${
                        preference === type
                          ? 'border-brand-orange bg-brand-orange/10 text-brand-orange'
                          : 'border-amber-900/15 text-brand-brown/70'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  placeholder="Special instructions (spice level, extra chutney, etc.)"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="input-field"
                />
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-amber-900/10 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between text-base font-bold text-brand-brown">
              <span>Estimated Total</span>
              <span className="text-brand-red">₹{totalAmount}</span>
            </div>
            <p className="text-[11px] text-brand-brown/60">
              * Orders are confirmed only after restaurant confirmation via WhatsApp or dashboard.
            </p>
            <button
              onClick={handleWhatsAppOrder}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Order on WhatsApp
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/pre-order');
                }}
                className="btn-primary flex-1"
              >
                Online Pre-Order <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={clearCart}
                className="rounded-full border border-amber-900/20 px-4 py-2 text-xs font-semibold text-brand-brown/70 hover:bg-red-50 hover:text-red-600"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
