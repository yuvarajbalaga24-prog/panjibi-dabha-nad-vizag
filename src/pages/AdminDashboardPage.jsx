import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Sparkles,
  Users,
  UserCheck,
  Award,
  PartyPopper,
  ShoppingBag,
  MessageSquare,
  Image as ImageIcon,
  Clock,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Check,
  X,
  Upload,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { isSupabaseConfigured } from '../supabase/client';
import {
  FESTIVAL_LIST,
  MENU_CATEGORIES,
  RESTAURANT_INFO,
} from '../data/restaurantData';
import { DAYS_ORDER, DAY_LABELS } from '../utils/hours';
import {
  fetchMenuItems,
  saveMenuItem,
  deleteMenuItem,
  seedInitialMenuIfEmpty,
  uploadImageFile,
  saveTodaysSpecial,
  saveOpeningHours,
  saveLoyaltyRules,
  fetchAllOrders,
  updateOrderStatus,
  fetchAllLeads,
  deleteLead,
  fetchAllFeedback,
  updateFeedbackStatus,
  deleteFeedback,
  fetchAllLoyaltyAccounts,
  adminRecordLoyaltyAction,
  fetchFestivalCampaigns,
  createFestivalCampaign,
  triggerFestivalCampaignSend,
  fetchGalleryItems,
  addGalleryItem,
  deleteGalleryItem,
  fetchAllUsers,
  ORDER_STATUS_OPTIONS,
} from '../supabase/dbService';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'menu', label: 'Food Menu', icon: UtensilsCrossed },
  { id: 'special', label: "Today's Special", icon: Sparkles },
  { id: 'orders', label: 'Online Orders', icon: ShoppingBag },
  { id: 'loyalty', label: 'Loyalty Program', icon: Award },
  { id: 'festivals', label: 'Festival Greetings', icon: PartyPopper },
  { id: 'leads', label: 'Customer Leads', icon: Users },
  { id: 'customers', label: 'Customers', icon: UserCheck },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'hours', label: 'Opening Hours', icon: Clock },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const ORDER_STATUSES = ORDER_STATUS_OPTIONS;

export default function AdminDashboardPage() {
  const { user, isAdmin, loading, login, logout } = useAuth();
  const { openingHours, todaysSpecial, loyaltyRules, refreshSettings } = useSettings();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [banner, setBanner] = useState('');

  // Data states
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loyaltyAccounts, setLoyaltyAccounts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [galleryList, setGalleryList] = useState([]);

  // Forms
  const [menuForm, setMenuForm] = useState({
    id: null,
    name: '',
    category: 'Biryani',
    price: '',
    isSamplePrice: true,
    isVeg: false,
    description: '',
    image: '/images/chicken-biryani.jpg',
    available: true,
  });
  const [specialForm, setSpecialForm] = useState(todaysSpecial);
  const [hoursForm, setHoursForm] = useState(openingHours);
  const [rulesForm, setRulesForm] = useState(loyaltyRules);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Punjabi Food',
    image: '/images/hero-feast.jpg',
  });
  const [festivalForm, setFestivalForm] = useState({
    festivalName: FESTIVAL_LIST[0].name,
    message: FESTIVAL_LIST[0].template,
    offerText: '',
    scheduledFor: '',
    recipientIds: [],
  });
  const [billRef, setBillRef] = useState('');

  useEffect(() => {
    setSpecialForm(todaysSpecial);
    setHoursForm(openingHours);
    setRulesForm(loyaltyRules);
  }, [todaysSpecial, openingHours, loyaltyRules]);

  async function loadAllAdminData() {
    if (!isSupabaseConfigured || !isAdmin) return;
    const [m, o, l, u, la, c, f, g] = await Promise.all([
      fetchMenuItems(),
      fetchAllOrders(),
      fetchAllLeads(),
      fetchAllUsers(),
      fetchAllLoyaltyAccounts(),
      fetchFestivalCampaigns(),
      fetchAllFeedback(),
      fetchGalleryItems(),
    ]);
    setMenuItems(m);
    setOrders(o);
    setLeads(l);
    setCustomers(u);
    setLoyaltyAccounts(la);
    setCampaigns(c);
    setFeedbackList(f);
    setGalleryList(g);
  }

  useEffect(() => {
    if (isAdmin) {
      loadAllAdminData().catch((e) => setBanner(e.message));
    }
  }, [isAdmin]);

  async function handleAdminLogin(e) {
    e.preventDefault();
    setAuthError('');
    try {
      await login(loginForm.email, loginForm.password);
    } catch (err) {
      setAuthError(err.message);
    }
  }

  if (loading) {
    return <div className="p-16 text-center text-sm">Checking administrator session...</div>;
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="card-surface p-8 space-y-4">
          <div className="flex items-center gap-2 text-brand-red font-bold">
            <AlertTriangle className="h-6 w-6" />
            <h1 className="font-display text-2xl">Supabase Configuration Required</h1>
          </div>
          <p className="text-sm text-brand-brown/80">
            Configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>{' '}
            in your <code>.env</code> file to enable the Admin Dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <form onSubmit={handleAdminLogin} className="card-surface p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-brand-brown">Admin Login</h1>
          <p className="text-xs text-brand-brown/70">
            Sign in with an authorized administrator account for {RESTAURANT_INFO.name}.
          </p>
          {user && !isAdmin && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              Signed in as {user.email}, which does not have administrator permissions.{' '}
              <button type="button" onClick={logout} className="underline font-bold">
                Sign Out
              </button>
            </div>
          )}
          {authError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {authError}
            </div>
          )}
          <input
            type="email"
            required
            placeholder="Admin Email"
            value={loginForm.email}
            onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
            className="input-field"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={loginForm.password}
            onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full">
            Sign In to Dashboard
          </button>
        </form>
      </div>
    );
  }

  // Stats
  const pendingOrdersCount = orders.filter(
    (o) => String(o.status || '').toLowerCase() === 'pending'
  ).length;
  const completedOrdersCount = orders.filter(
    (o) => String(o.status || '').toLowerCase() === 'ready_for_pickup'
  ).length;
  const totalRewardsRedeemed = loyaltyAccounts.reduce(
    (sum, a) => sum + Number(a.rewardsRedeemed || 0),
    0
  );
  const optedInLeads = leads.filter((l) => l.consent && !l.unsubscribed);

  async function handleImageUpload(e, folder, onUrl) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setBanner('Uploading image to Supabase Storage...');
      const url = await uploadImageFile(file, folder);
      onUrl(url);
      setBanner('Image uploaded successfully.');
    } catch (err) {
      setBanner(`Upload failed: ${err.message}`);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-900/10 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-brown">Admin Dashboard</h1>
          <p className="text-xs text-brand-brown/70">
            Signed in as {user.email} • {RESTAURANT_INFO.name}
          </p>
        </div>
        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-900/20 px-4 py-2 text-xs font-semibold text-brand-brown hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      {banner && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-amber-50 border border-brand-gold px-4 py-2.5 text-xs font-semibold text-brand-brown">
          <span>{banner}</span>
          <button onClick={() => setBanner('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="card-surface p-3 flex flex-row lg:flex-col gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition ${
                    activeTab === t.id
                      ? 'bg-brand-orange text-white shadow-sm'
                      : 'text-brand-brown/80 hover:bg-brand-cream'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: 'Total Customers', value: customers.length },
                { label: 'Registered Leads (Opt-in)', value: `${leads.length} (${optedInLeads.length})` },
                { label: 'Total Pre-Orders', value: orders.length },
                { label: 'Pending Orders', value: pendingOrdersCount },
                { label: 'Completed Orders', value: completedOrdersCount },
                { label: 'Loyalty Rewards Redeemed', value: totalRewardsRedeemed },
                { label: 'Customer Feedback Count', value: feedbackList.length },
              ].map((stat) => (
                <div key={stat.label} className="card-surface p-5">
                  <p className="text-xs font-semibold text-brand-brown/60">{stat.label}</p>
                  <p className="mt-2 font-display text-3xl font-bold text-brand-brown">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* 2. FOOD MENU MANAGEMENT */}
          {activeTab === 'menu' && (
            <div className="space-y-6">
              <div className="card-surface p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-brand-brown">
                    {menuForm.id ? 'Edit Dish' : 'Add New Menu Item'}
                  </h2>
                  <button
                    type="button"
                    onClick={async () => {
                      const count = await seedInitialMenuIfEmpty();
                      setBanner(
                        count > 0
                          ? `Seeded ${count} initial dishes into Firestore.`
                          : 'Menu collection already contains items.'
                      );
                      loadAllAdminData();
                    }}
                    className="btn-outline py-1.5 px-3 text-xs"
                  >
                    Seed Default Menu
                  </button>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await saveMenuItem(menuForm, menuForm.id);
                    setBanner('Menu item saved.');
                    setMenuForm({
                      id: null,
                      name: '',
                      category: 'Biryani',
                      price: '',
                      isSamplePrice: true,
                      isVeg: false,
                      description: '',
                      image: '/images/chicken-biryani.jpg',
                      available: true,
                    });
                    loadAllAdminData();
                  }}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    placeholder="Dish Name"
                    value={menuForm.name}
                    onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                    className="input-field"
                  />
                  <select
                    value={menuForm.category}
                    onChange={(e) => setMenuForm({ ...menuForm, category: e.target.value })}
                    className="input-field"
                  >
                    {MENU_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    required
                    placeholder="Price (₹)"
                    value={menuForm.price}
                    onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                    className="input-field"
                  />
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={menuForm.isVeg}
                        onChange={(e) => setMenuForm({ ...menuForm, isVeg: e.target.checked })}
                      />
                      Vegetarian
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={menuForm.isSamplePrice}
                        onChange={(e) =>
                          setMenuForm({ ...menuForm, isSamplePrice: e.target.checked })
                        }
                      />
                      Sample Price
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={menuForm.available}
                        onChange={(e) =>
                          setMenuForm({ ...menuForm, available: e.target.checked })
                        }
                      />
                      Available
                    </label>
                  </div>
                  <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Image URL"
                      value={menuForm.image}
                      onChange={(e) => setMenuForm({ ...menuForm, image: e.target.value })}
                      className="input-field flex-1"
                    />
                    <label className="btn-secondary py-2 px-4 text-xs cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e, 'menu', (url) =>
                            setMenuForm((prev) => ({ ...prev, image: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Dish description"
                    value={menuForm.description}
                    onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                    className="input-field sm:col-span-2"
                  />
                  <button type="submit" className="btn-primary sm:col-span-2">
                    <Plus className="h-4 w-4" />
                    {menuForm.id ? 'Update Dish' : 'Add Dish'}
                  </button>
                </form>
              </div>

              <div className="card-surface p-6 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-amber-900/10 text-brand-brown/60">
                      <th className="pb-2">Dish</th>
                      <th className="pb-2">Category</th>
                      <th className="pb-2">Price</th>
                      <th className="pb-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-900/10">
                    {menuItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 font-semibold">{item.name}</td>
                        <td className="py-2.5">{item.category}</td>
                        <td className="py-2.5">₹{item.price}</td>
                        <td className="py-2.5 text-right space-x-2">
                          <button
                            onClick={() => setMenuForm(item)}
                            className="text-brand-orange font-semibold hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={async () => {
                              await deleteMenuItem(item.id);
                              loadAllAdminData();
                            }}
                            className="text-red-600 font-semibold hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. TODAY'S SPECIAL */}
          {activeTab === 'special' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveTodaysSpecial(specialForm);
                await refreshSettings();
                setBanner("Today's Special updated dynamically.");
              }}
              className="card-surface p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-brand-brown">
                Manage Today’s Special
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Dish Name"
                  value={specialForm.dishName || ''}
                  onChange={(e) => setSpecialForm({ ...specialForm, dishName: e.target.value })}
                  className="input-field"
                />
                <input
                  type="number"
                  required
                  placeholder="Price (₹)"
                  value={specialForm.price || ''}
                  onChange={(e) => setSpecialForm({ ...specialForm, price: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Special Offer Badge"
                  value={specialForm.offerBadge || ''}
                  onChange={(e) => setSpecialForm({ ...specialForm, offerBadge: e.target.value })}
                  className="input-field"
                />
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={specialForm.available !== false}
                    onChange={(e) =>
                      setSpecialForm({ ...specialForm, available: e.target.checked })
                    }
                  />
                  Available on Homepage
                </label>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Start Date (Optional)</label>
                  <input
                    type="date"
                    value={specialForm.startDate || ''}
                    onChange={(e) => setSpecialForm({ ...specialForm, startDate: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">End Date (Auto-hide after)</label>
                  <input
                    type="date"
                    value={specialForm.endDate || ''}
                    onChange={(e) => setSpecialForm({ ...specialForm, endDate: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={specialForm.image || ''}
                    onChange={(e) => setSpecialForm({ ...specialForm, image: e.target.value })}
                    className="input-field flex-1"
                  />
                  <label className="btn-secondary py-2 px-4 text-xs cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e, 'specials', (url) =>
                          setSpecialForm((prev) => ({ ...prev, image: url }))
                        )
                      }
                    />
                  </label>
                </div>
                <textarea
                  rows={3}
                  placeholder="Description"
                  value={specialForm.description || ''}
                  onChange={(e) => setSpecialForm({ ...specialForm, description: e.target.value })}
                  className="input-field sm:col-span-2"
                />
              </div>
              <button type="submit" className="btn-primary">
                Save Today’s Special
              </button>
            </form>
          )}

          {/* 4. ONLINE ORDERS */}
          {activeTab === 'orders' && (
            <div className="card-surface p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-brand-brown">
                Online Pre-Orders ({orders.length})
              </h2>
              {orders.length === 0 ? (
                <p className="text-sm text-brand-brown/60">No pre-orders yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-amber-900/15 bg-brand-cream/40 p-4 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-brand-red">
                          {order.orderCode}
                        </span>
                        <select
                          value={String(order.status || 'pending').toLowerCase()}
                          onChange={async (e) => {
                            try {
                              await updateOrderStatus(order.id, e.target.value);
                              setBanner(`Order ${order.orderCode} status updated.`);
                              await loadAllAdminData();
                            } catch (err) {
                              setBanner(`Failed to update order status: ${err.message}`);
                            }
                          }}
                          className="rounded-lg border border-amber-900/20 bg-white px-2.5 py-1 font-semibold"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <p>
                        <strong>{order.customerName}</strong> • {order.customerPhone} • Pickup:{' '}
                        {order.pickupDate} {order.pickupTime}
                      </p>
                      <p className="text-brand-brown/80">
                        {order.items?.map((i) => `${i.name} × ${i.quantity}`).join(', ')} —{' '}
                        <strong>₹{order.estimatedTotal}</strong>
                      </p>
                      {order.specialInstructions && (
                        <p className="italic text-brand-brown/70">
                          Note: {order.specialInstructions}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. LOYALTY PROGRAM */}
          {activeTab === 'loyalty' && (
            <div className="space-y-6">
              <div className="card-surface p-6 space-y-3">
                <h2 className="font-display text-xl font-bold text-brand-brown">
                  Verify & Award Loyalty Stamps
                </h2>
                <input
                  type="text"
                  placeholder="Optional Bill / Receipt Reference (e.g., BILL-1042)"
                  value={billRef}
                  onChange={(e) => setBillRef(e.target.value)}
                  className="input-field max-w-md"
                />
                <div className="divide-y divide-amber-900/10">
                  {loyaltyAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-brand-brown">
                          {acc.name} ({acc.customerCode})
                        </p>
                        <p className="text-brand-brown/70">
                          Stamps: {acc.stamps || 0}/9 • Total Meals: {acc.totalMeals || 0} •
                          Redeemed: {acc.rewardsRedeemed || 0}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            try {
                              await adminRecordLoyaltyAction({
                                accountId: acc.id,
                                action: 'award_stamp',
                                billReference: billRef,
                              });
                              setBanner(`Awarded 1 verified stamp to ${acc.customerCode}.`);
                              loadAllAdminData();
                            } catch (err) {
                              setBanner(err.message);
                            }
                          }}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          + Award Verified Stamp
                        </button>
                        <button
                          disabled={(acc.stamps || 0) < 9}
                          onClick={async () => {
                            try {
                              await adminRecordLoyaltyAction({
                                accountId: acc.id,
                                action: 'redeem_reward',
                                billReference: billRef,
                              });
                              setBanner(`Redeemed free 10th meal for ${acc.customerCode}.`);
                              loadAllAdminData();
                            } catch (err) {
                              setBanner(err.message);
                            }
                          }}
                          className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40"
                        >
                          Redeem Free Meal
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveLoyaltyRules(rulesForm);
                  await refreshSettings();
                  setBanner('Loyalty eligibility rules updated.');
                }}
                className="card-surface p-6 space-y-3"
              >
                <h3 className="font-display text-lg font-bold text-brand-brown">
                  Loyalty Eligibility Settings
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="number"
                    value={rulesForm.mealsRequiredForFree || 9}
                    onChange={(e) =>
                      setRulesForm({ ...rulesForm, mealsRequiredForFree: Number(e.target.value) })
                    }
                    className="input-field"
                    placeholder="Meals required before free meal (9)"
                  />
                  <input
                    type="number"
                    value={rulesForm.birthdayDiscountPercent || 15}
                    onChange={(e) =>
                      setRulesForm({
                        ...rulesForm,
                        birthdayDiscountPercent: Number(e.target.value),
                      })
                    }
                    className="input-field"
                    placeholder="Birthday discount %"
                  />
                  <input
                    type="text"
                    value={rulesForm.eligiblePurchaseNote || ''}
                    onChange={(e) =>
                      setRulesForm({ ...rulesForm, eligiblePurchaseNote: e.target.value })
                    }
                    className="input-field sm:col-span-2"
                    placeholder="Eligible purchase terms"
                  />
                </div>
                <button type="submit" className="btn-outline py-2 px-4 text-xs">
                  Save Loyalty Rules
                </button>
              </form>
            </div>
          )}

          {/* 6. FESTIVAL GREETINGS (WhatsApp Business API) */}
          {activeTab === 'festivals' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-amber-900/20 bg-amber-50 p-4 text-xs text-brand-brown">
                <strong>Official WhatsApp Business API Integration:</strong> Automated festival
                sending executes via Firebase Cloud Function <code>sendFestivalCampaign</code> using
                Meta Graph API. Server credentials (<code>WHATSAPP_PHONE_NUMBER_ID</code> &{' '}
                <code>WHATSAPP_ACCESS_TOKEN</code>) must be configured in Firebase Functions
                environment. No simulated sending is performed.
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const id = await createFestivalCampaign(festivalForm);
                  setBanner('Festival campaign saved.');
                  if (!festivalForm.scheduledFor) {
                    const res = await triggerFestivalCampaignSend(id);
                    setBanner(
                      res.configured
                        ? `Campaign processed: ${res.sentCount} sent, ${res.failedCount} failed.`
                        : res.message
                    );
                  }
                  loadAllAdminData();
                }}
                className="card-surface p-6 space-y-4"
              >
                <h2 className="font-display text-xl font-bold text-brand-brown">
                  Create Festival Greeting Campaign
                </h2>
                <select
                  value={festivalForm.festivalName}
                  onChange={(e) => {
                    const found = FESTIVAL_LIST.find((f) => f.name === e.target.value);
                    setFestivalForm({
                      ...festivalForm,
                      festivalName: e.target.value,
                      message: found ? found.template : festivalForm.message,
                    });
                  }}
                  className="input-field"
                >
                  {FESTIVAL_LIST.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={5}
                  value={festivalForm.message}
                  onChange={(e) => setFestivalForm({ ...festivalForm, message: e.target.value })}
                  className="input-field"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Promotional Offer (e.g., 10% off on Family Biryani)"
                    value={festivalForm.offerText}
                    onChange={(e) =>
                      setFestivalForm({ ...festivalForm, offerText: e.target.value })
                    }
                    className="input-field"
                  />
                  <input
                    type="datetime-local"
                    value={festivalForm.scheduledFor}
                    onChange={(e) =>
                      setFestivalForm({ ...festivalForm, scheduledFor: e.target.value })
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold text-brand-brown">
                    Select Opted-In Customers ({optedInLeads.length} eligible):
                  </p>
                  <div className="max-h-40 overflow-y-auto rounded-xl border border-amber-900/15 p-3 space-y-1.5 text-xs">
                    {optedInLeads.map((l) => (
                      <label key={l.id} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={festivalForm.recipientIds.includes(l.id)}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...festivalForm.recipientIds, l.id]
                              : festivalForm.recipientIds.filter((id) => id !== l.id);
                            setFestivalForm({ ...festivalForm, recipientIds: next });
                          }}
                        />
                        <span>
                          {l.name} ({l.phone})
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn-primary">
                  <Send className="h-4 w-4" />
                  {festivalForm.scheduledFor ? 'Schedule Campaign' : 'Send via WhatsApp API'}
                </button>
              </form>

              <div className="card-surface p-6 space-y-3">
                <h3 className="font-display text-lg font-bold text-brand-brown">
                  Campaign Delivery Tracking
                </h3>
                {campaigns.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-900/10 pb-2 text-xs"
                  >
                    <div>
                      <p className="font-bold">{c.festivalName}</p>
                      <p className="text-brand-brown/60">
                        Status: {c.deliveryStatus} • Sent: {c.sentCount || 0} • Failed:{' '}
                        {c.failedCount || 0}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. CUSTOMER LEADS */}
          {activeTab === 'leads' && (
            <div className="card-surface p-6 overflow-x-auto">
              <h2 className="font-display text-xl font-bold text-brand-brown mb-4">
                Customer Leads ({leads.length})
              </h2>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-amber-900/10 text-brand-brown/60">
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Phone</th>
                    <th className="pb-2">Birthday</th>
                    <th className="pb-2">WhatsApp Consent</th>
                    <th className="pb-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/10">
                  {leads.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2 font-semibold">{l.name}</td>
                      <td className="py-2">{l.phone}</td>
                      <td className="py-2">{l.birthday || '—'}</td>
                      <td className="py-2">
                        {l.unsubscribed ? 'Unsubscribed' : l.consent ? 'Opted In' : 'No'}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          onClick={async () => {
                            await deleteLead(l.id);
                            loadAllAdminData();
                          }}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 8. CUSTOMER MANAGEMENT */}
          {activeTab === 'customers' && (
            <div className="card-surface p-6 overflow-x-auto">
              <h2 className="font-display text-xl font-bold text-brand-brown mb-4">
                Registered Customers ({customers.length})
              </h2>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-amber-900/10 text-brand-brown/60">
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Email</th>
                    <th className="pb-2">Phone</th>
                    <th className="pb-2">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/10">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 font-semibold">{c.name || '—'}</td>
                      <td className="py-2">{c.email}</td>
                      <td className="py-2">{c.phone || '—'}</td>
                      <td className="py-2 uppercase font-bold">{c.role || 'customer'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 9. CUSTOMER FEEDBACK */}
          {activeTab === 'feedback' && (
            <div className="card-surface p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-brand-brown">
                Moderate Customer Feedback ({feedbackList.length})
              </h2>
              {feedbackList.map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl border border-amber-900/15 p-4 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      {f.name} • ⭐ {f.overallRating}/5 ({f.status})
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          await updateFeedbackStatus(f.id, 'approved');
                          loadAllAdminData();
                        }}
                        className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-white"
                      >
                        <Check className="h-3 w-3" /> Approve
                      </button>
                      <button
                        onClick={async () => {
                          await updateFeedbackStatus(f.id, 'hidden');
                          loadAllAdminData();
                        }}
                        className="inline-flex items-center gap-1 rounded bg-amber-600 px-2.5 py-1 text-white"
                      >
                        Hide
                      </button>
                      <button
                        onClick={async () => {
                          await deleteFeedback(f.id);
                          loadAllAdminData();
                        }}
                        className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-white"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-brand-brown/80">“{f.comment}”</p>
                </div>
              ))}
            </div>
          )}

          {/* 10. GALLERY MANAGEMENT */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await addGalleryItem(galleryForm);
                  setBanner('Gallery photo added.');
                  loadAllAdminData();
                }}
                className="card-surface p-6 grid gap-3 sm:grid-cols-2"
              >
                <h2 className="font-display text-xl font-bold text-brand-brown sm:col-span-2">
                  Add Gallery Photo
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Photo Title"
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  required
                  placeholder="Category (e.g., Tandoori, Biryani, Interior)"
                  value={galleryForm.category}
                  onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                  className="input-field"
                />
                <div className="sm:col-span-2 flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Image URL"
                    value={galleryForm.image}
                    onChange={(e) => setGalleryForm({ ...galleryForm, image: e.target.value })}
                    className="input-field flex-1"
                  />
                  <label className="btn-secondary py-2 px-4 text-xs cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e, 'gallery', (url) =>
                          setGalleryForm((prev) => ({ ...prev, image: url }))
                        )
                      }
                    />
                  </label>
                </div>
                <button type="submit" className="btn-primary sm:col-span-2">
                  Add to Gallery
                </button>
              </form>

              <div className="grid gap-4 sm:grid-cols-3">
                {galleryList.map((g) => (
                  <div key={g.id} className="card-surface overflow-hidden">
                    <img src={g.image} alt={g.title} className="h-36 w-full object-cover" />
                    <div className="flex items-center justify-between p-3 text-xs">
                      <span className="font-bold truncate">{g.title}</span>
                      <button
                        onClick={async () => {
                          await deleteGalleryItem(g.id);
                          loadAllAdminData();
                        }}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 11. OPENING HOURS */}
          {activeTab === 'hours' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveOpeningHours(hoursForm);
                await refreshSettings();
                setBanner('Opening hours updated.');
              }}
              className="card-surface p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-brand-brown">
                Configure Opening Hours
              </h2>
              <div className="space-y-3">
                {DAYS_ORDER.map((day) => {
                  const cfg = hoursForm[day] || { open: '11:00', close: '00:00', closed: false };
                  return (
                    <div
                      key={day}
                      className="grid grid-cols-4 items-center gap-3 text-xs border-b border-amber-900/10 pb-2"
                    >
                      <span className="font-bold">{DAY_LABELS[day]}</span>
                      <input
                        type="time"
                        value={cfg.open}
                        disabled={cfg.closed}
                        onChange={(e) =>
                          setHoursForm({
                            ...hoursForm,
                            [day]: { ...cfg, open: e.target.value },
                          })
                        }
                        className="input-field py-1.5"
                      />
                      <input
                        type="time"
                        value={cfg.close}
                        disabled={cfg.closed}
                        onChange={(e) =>
                          setHoursForm({
                            ...hoursForm,
                            [day]: { ...cfg, close: e.target.value },
                          })
                        }
                        className="input-field py-1.5"
                      />
                      <label className="flex items-center gap-1.5 font-semibold">
                        <input
                          type="checkbox"
                          checked={Boolean(cfg.closed)}
                          onChange={(e) =>
                            setHoursForm({
                              ...hoursForm,
                              [day]: { ...cfg, closed: e.target.checked },
                            })
                          }
                        />
                        Closed
                      </label>
                    </div>
                  );
                })}
              </div>
              <input
                type="text"
                placeholder="Holiday Closure Notice (Optional)"
                value={hoursForm.holidayNotice || ''}
                onChange={(e) => setHoursForm({ ...hoursForm, holidayNotice: e.target.value })}
                className="input-field"
              />
              <button type="submit" className="btn-primary">
                Save Operating Hours
              </button>
            </form>
          )}

          {/* 12. WEBSITE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="card-surface p-6 space-y-4 text-sm">
              <h2 className="font-display text-xl font-bold text-brand-brown">
                Website & Integration Status
              </h2>
              <div className="space-y-2 text-xs">
                <p>
                  <strong>Restaurant:</strong> {RESTAURANT_INFO.name} ({RESTAURANT_INFO.teluguName})
                </p>
                <p>
                  <strong>Contact / WhatsApp Ordering:</strong> {RESTAURANT_INFO.phoneDisplay}
                </p>
                <p>
                  <strong>Supabase Backend:</strong>{' '}
                  <span className="font-bold text-emerald-700">Connected</span>
                </p>
                <p>
                  <strong>WhatsApp Business Cloud API:</strong> Configured server-side in{' '}
                  <code>functions/index.js</code> via <code>WHATSAPP_PHONE_NUMBER_ID</code> and{' '}
                  <code>WHATSAPP_ACCESS_TOKEN</code>.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
