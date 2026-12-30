import { useEffect, useState } from 'react';
import { Award, Gift, Star, LogOut, Cake, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { isSupabaseConfigured } from '../supabase/client';
import {
  fetchOrCreateLoyaltyAccount,
  fetchUserLoyaltyTransactions,
} from '../supabase/dbService';
import { isValidIndianPhone } from '../utils/whatsapp';

export default function LoyaltyPage() {
  const { user, login, registerCustomer, logout } = useAuth();
  const { loyaltyRules } = useSettings();
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', birthday: '' });
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) {
      setAccount(null);
      setTransactions([]);
      return;
    }
    fetchOrCreateLoyaltyAccount(user).then(setAccount).catch(() => {});
    fetchUserLoyaltyTransactions(user.uid).then(setTransactions).catch(() => {});
  }, [user]);

  async function handleAuth(e) {
    e.preventDefault();
    setError('');
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured in .env yet. Connect Supabase to enable Loyalty accounts.');
      return;
    }
    if (authMode === 'register' && form.phone && !isValidIndianPhone(form.phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setLoading(true);
    try {
      if (authMode === 'login') {
        await login(form.email, form.password);
      } else {
        const newUser = await registerCustomer(form);
        await fetchOrCreateLoyaltyAccount(newUser, {
          name: form.name,
          phone: form.phone,
          birthday: form.birthday,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const requiredMeals = Number(loyaltyRules?.mealsRequiredForFree || 9);
  const currentStamps = account?.stamps || 0;
  const remaining = Math.max(0, requiredMeals - currentStamps);
  const rewardReady = currentStamps >= requiredMeals;

  const isBirthdayMonth = (() => {
    if (!account?.birthday) return false;
    const bMonth = account.birthday.split('-')[1];
    const curMonth = String(new Date().getMonth() + 1).padStart(2, '0');
    return bMonth === curMonth;
  })();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold/25 px-4 py-1.5 text-xs font-bold text-brand-brown">
          <Award className="h-4 w-4 text-brand-orange" />
          Digital Loyalty Program
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-brand-brown">
          Punjab Foodie Rewards
        </h1>
        <p className="mt-2 text-sm text-brand-brown/75">
          Earn 1 verified stamp for every qualifying completed meal — your 10th eligible meal is
          FREE, plus enjoy a special birthday discount!
        </p>
      </div>

      {!user ? (
        <div className="mt-10 grid gap-8 md:grid-cols-2 items-start">
          {/* Program rules preview */}
          <div className="card-surface p-6 md:p-8 bg-gradient-to-br from-brand-brown to-brand-red text-white">
            <h2 className="font-display text-2xl font-bold text-brand-gold">How It Works</h2>
            <ul className="mt-5 space-y-3 text-sm text-amber-50">
              <li className="flex items-start gap-2.5">
                <Star className="h-5 w-5 shrink-0 text-brand-gold" />
                <span>Register for your unique Punjab Foodie Rewards ID.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-gold" />
                <span>
                  Show your Customer ID at the counter after completing a qualifying meal to receive
                  a verified loyalty stamp.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Gift className="h-5 w-5 shrink-0 text-brand-gold" />
                <span>Collect 9 stamps and get your 10th eligible meal FREE!</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Cake className="h-5 w-5 shrink-0 text-brand-gold" />
                <span>
                  Get a {loyaltyRules?.birthdayDiscountPercent || 15}% Birthday Discount coupon
                  during your birthday month.
                </span>
              </li>
            </ul>
            <p className="mt-6 rounded-xl bg-white/10 p-3 text-xs text-amber-100">
              Eligibility: {loyaltyRules?.eligiblePurchaseNote}
            </p>
          </div>

          {/* Auth form */}
          <form onSubmit={handleAuth} className="card-surface p-6 md:p-8 space-y-4">
            <div className="flex rounded-full bg-brand-cream p-1">
              {['login', 'register'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setAuthMode(m);
                    setError('');
                  }}
                  className={`flex-1 rounded-full py-2 text-xs font-bold capitalize transition ${
                    authMode === m ? 'bg-brand-orange text-white' : 'text-brand-brown/70'
                  }`}
                >
                  {m === 'login' ? 'Member Login' : 'Create Rewards Account'}
                </button>
              ))}
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {authMode === 'register' && (
              <>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
                <input
                  type="tel"
                  required
                  placeholder="10-digit Indian Mobile Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                />
                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-brown/70">
                    Birthday Date (for Birthday Coupon)
                  </label>
                  <input
                    type="date"
                    value={form.birthday}
                    onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                    className="input-field"
                  />
                </div>
              </>
            )}

            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 characters)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field"
            />

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading
                ? 'Please wait...'
                : authMode === 'login'
                ? 'Sign In to Loyalty Card'
                : 'Join Punjab Foodie Rewards'}
            </button>
          </form>
        </div>
      ) : (
        <div className="mt-10 space-y-8">
          {/* Digital Loyalty Card */}
          <div className="rounded-3xl bg-gradient-to-br from-brand-brown via-brand-brown to-brand-red p-6 md:p-8 text-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">
                  Punjab Foodie Rewards Card
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold">
                  {account?.name || user.displayName}
                </h2>
                <p className="mt-1 text-xs text-amber-200">
                  Unique Customer ID:{' '}
                  <span className="font-mono font-bold text-white">
                    {account?.customerCode || 'Loading...'}
                  </span>
                </p>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold hover:bg-white/25"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>

            {/* 10 Meal Stamps Grid */}
            <div className="mt-6 grid grid-cols-5 gap-3 sm:grid-cols-10">
              {Array.from({ length: 10 }).map((_, idx) => {
                const mealNum = idx + 1;
                const isTenth = mealNum === 10;
                const stamped = !isTenth && idx < currentStamps;
                return (
                  <div
                    key={mealNum}
                    className={`flex flex-col items-center justify-center rounded-2xl p-3 text-center border ${
                      isTenth
                        ? rewardReady
                          ? 'bg-brand-gold text-brand-brown border-white animate-pulse'
                          : 'bg-white/10 border-brand-gold/40 text-brand-gold'
                        : stamped
                        ? 'bg-brand-orange text-white border-brand-gold'
                        : 'bg-white/10 border-white/15 text-white/50'
                    }`}
                  >
                    <span className="text-lg">{isTenth ? '🎁' : stamped ? '⭐' : '○'}</span>
                    <span className="mt-1 text-[10px] font-bold">
                      {isTenth ? 'FREE!' : `Meal ${mealNum}`}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3 text-center">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs text-amber-200">Total Completed Meals</p>
                <p className="mt-1 text-2xl font-extrabold">{account?.totalMeals || 0}</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs text-amber-200">Meals Until Free Reward</p>
                <p className="mt-1 text-2xl font-extrabold text-brand-gold">
                  {rewardReady ? 'Ready to Redeem!' : remaining}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs text-amber-200">Free Meals Redeemed</p>
                <p className="mt-1 text-2xl font-extrabold">{account?.rewardsRedeemed || 0}</p>
              </div>
            </div>

            {isBirthdayMonth && (
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-brand-gold p-4 text-brand-brown">
                <Cake className="h-6 w-6 shrink-0" />
                <div className="text-xs">
                  <p className="font-bold">
                    Happy Birthday Month! Coupon: NDCP-BDAY{loyaltyRules?.birthdayDiscountPercent || 15}
                  </p>
                  <p>
                    Show your Customer ID ({account?.customerCode}) at the restaurant to claim{' '}
                    {loyaltyRules?.birthdayDiscountPercent || 15}% off.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Transaction History */}
          <div className="card-surface p-6">
            <h3 className="font-display text-xl font-bold text-brand-brown">
              Verified Stamp & Reward History
            </h3>
            {transactions.length === 0 ? (
              <p className="mt-3 text-sm text-brand-brown/60">
                No verified stamps recorded yet. Present your Customer ID when completing a
                qualifying meal.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-amber-900/10">
                {transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-semibold text-brand-brown">
                        {tx.type === 'reward_redeemed'
                          ? '🎁 Free 10th Meal Redeemed'
                          : '⭐ Verified Meal Stamp Awarded'}
                      </p>
                      {tx.billReference && (
                        <p className="text-xs text-brand-brown/60">Ref: {tx.billReference}</p>
                      )}
                    </div>
                    <span
                      className={`font-bold ${
                        tx.stampsDelta > 0 ? 'text-emerald-700' : 'text-brand-orange'
                      }`}
                    >
                      {tx.stampsDelta > 0 ? `+${tx.stampsDelta}` : tx.stampsDelta} stamps
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
