import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ShoppingBag, Phone, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/menu', label: 'Menu' },
  { to: '/specials', label: "Today's Special" },
  { to: '/gallery', label: 'Gallery' },
  { to: '/loyalty', label: 'Rewards' },
  { to: '/pre-order', label: 'Pre-Order' },
  { to: '/feedback', label: 'Feedback' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, setIsOpen } = useCart();
  const { liveStatus } = useSettings();
  const { isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-amber-900/10 bg-brand-cream/95 backdrop-blur-md">
      {/* Top utility bar */}
      <div className="bg-brand-brown text-brand-cream text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  liveStatus.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
                }`}
              />
              <span className="font-semibold">{liveStatus.label}</span>
              <span className="hidden sm:inline text-amber-200/80">
                • Closes {RESTAURANT_INFO.closingTimeDisplay}
              </span>
            </span>
            <span className="hidden md:inline text-amber-200/80">
              | {RESTAURANT_INFO.shortLocation}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${RESTAURANT_INFO.phoneDisplay.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1 font-medium text-brand-gold hover:text-white"
            >
              <Phone className="h-3 w-3" />
              {RESTAURANT_INFO.phoneDisplay}
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-amber-200/80 hover:text-white"
            >
              <ShieldCheck className="h-3 w-3" />
              {isAdmin ? 'Admin Dashboard' : 'Admin'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange text-white shadow-glow transition-transform group-hover:scale-105">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-lg font-bold leading-tight text-brand-brown">
              {RESTAURANT_INFO.name}
            </span>
            <span className="telugu-text block text-xs font-semibold text-brand-red">
              {RESTAURANT_INFO.teluguName}
            </span>
          </div>
        </Link>

        {/* Desktop links */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-orange text-white shadow-sm'
                    : 'text-brand-brown/80 hover:bg-amber-900/5 hover:text-brand-orange'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full bg-brand-brown px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-red"
            aria-label="Open Cart"
          >
            <ShoppingBag className="h-4 w-4 text-brand-gold" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-orange px-1.5 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl p-2 text-brand-brown hover:bg-amber-900/10 lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-amber-900/10 bg-white px-4 py-4 lg:hidden">
          <nav className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-brand-orange text-white'
                      : 'bg-brand-cream/60 text-brand-brown hover:bg-brand-cream'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
