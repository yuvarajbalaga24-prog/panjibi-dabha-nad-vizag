import { supabase, isSupabaseConfigured } from './client';
import {
  INITIAL_MENU_ITEMS,
  DEFAULT_OPENING_HOURS,
  DEFAULT_TODAYS_SPECIAL,
  DEFAULT_GALLERY_ITEMS,
  MENU_CATEGORIES,
} from '../data/restaurantData';

function requireDb() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.'
    );
  }
}

// --- STORAGE (Image Uploads) ---
export async function uploadImageFile(file, folder = 'menu') {
  requireDb();
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const path = `${folder}/${safeName}`;
  const { error } = await supabase.storage
    .from('restaurant-images')
    .upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('restaurant-images').getPublicUrl(path);
  return data.publicUrl;
}

// --- MENU ITEMS (categories + products) ---
export async function fetchMenuItems() {
  if (!isSupabaseConfigured || !supabase) return INITIAL_MENU_ITEMS;
  const { data, error } = await supabase
    .from('products')
    .select('id, name, description, price, image_url, is_available, is_veg, is_sample_price, category_id, categories(name)')
    .order('id', { ascending: true });

  if (error || !data || data.length === 0) return INITIAL_MENU_ITEMS;

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.categories?.name || 'Biryani',
    categoryId: row.category_id,
    price: Number(row.price),
    isSamplePrice: row.is_sample_price !== false,
    isVeg: Boolean(row.is_veg),
    description: row.description || '',
    image: row.image_url || '/images/hero-feast.jpg',
    available: row.is_available !== false,
  }));
}

async function getOrCreateCategoryId(categoryName) {
  const { data: existing } = await supabase
    .from('categories')
    .select('id')
    .eq('name', categoryName)
    .maybeSingle();
  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from('categories')
    .insert({ name: categoryName, description: `${categoryName} dishes` })
    .select('id')
    .single();
  if (error) throw error;
  return created.id;
}

export async function saveMenuItem(item, id = null) {
  requireDb();
  const categoryId = await getOrCreateCategoryId(item.category || 'Biryani');
  const payload = {
    name: item.name,
    category_id: categoryId,
    price: Number(item.price),
    is_sample_price: Boolean(item.isSamplePrice),
    is_veg: Boolean(item.isVeg),
    description: item.description || '',
    image_url: item.image || '/images/hero-feast.jpg',
    is_available: item.available !== false,
  };

  if (id) {
    const { error } = await supabase.from('products').update(payload).eq('id', id);
    if (error) throw error;
    return id;
  }
  const { data, error } = await supabase.from('products').insert(payload).select('id').single();
  if (error) throw error;
  return data.id;
}

export async function deleteMenuItem(id) {
  requireDb();
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function seedInitialMenuIfEmpty() {
  requireDb();
  const { count } = await supabase.from('products').select('id', { count: 'exact', head: true });
  if (count && count > 0) return 0;

  const categoryMap = {};
  for (const catName of MENU_CATEGORIES.filter((c) => c !== 'All')) {
    categoryMap[catName] = await getOrCreateCategoryId(catName);
  }

  const rows = INITIAL_MENU_ITEMS.map((item) => ({
    category_id: categoryMap[item.category],
    name: item.name,
    description: item.description,
    price: Number(item.price),
    image_url: item.image,
    is_available: item.available !== false,
    is_veg: Boolean(item.isVeg),
    is_sample_price: Boolean(item.isSamplePrice),
  }));

  const { error } = await supabase.from('products').insert(rows);
  if (error) throw error;
  return rows.length;
}

// --- RESTAURANT SETTINGS ---
export async function fetchRestaurantSettings() {
  const defaults = {
    openingHours: DEFAULT_OPENING_HOURS,
    todaysSpecial: DEFAULT_TODAYS_SPECIAL,
    loyaltyRules: {
      mealsRequiredForFree: 9,
      birthdayDiscountPercent: 15,
      eligiblePurchaseNote: 'Valid on dine-in & takeaway orders above ₹250.',
    },
  };
  if (!isSupabaseConfigured || !supabase) return defaults;

  const { data, error } = await supabase.from('restaurant_settings').select('key, value');
  if (error || !data) return defaults;

  const map = Object.fromEntries(data.map((r) => [r.key, r.value]));
  return {
    openingHours: map.opening_hours || defaults.openingHours,
    todaysSpecial: map.todays_special || defaults.todaysSpecial,
    loyaltyRules: map.loyalty_rules || defaults.loyaltyRules,
  };
}

export async function saveOpeningHours(hours) {
  requireDb();
  const { error } = await supabase
    .from('restaurant_settings')
    .upsert({ key: 'opening_hours', value: hours, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function saveTodaysSpecial(special) {
  requireDb();
  const { error } = await supabase.from('restaurant_settings').upsert({
    key: 'todays_special',
    value: { ...special, price: Number(special.price) },
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function saveLoyaltyRules(rules) {
  requireDb();
  const { error } = await supabase
    .from('restaurant_settings')
    .upsert({ key: 'loyalty_rules', value: rules, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready_for_pickup', label: 'Ready for Pickup' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const ORDER_STATUS_LABELS = Object.fromEntries(
  ORDER_STATUS_OPTIONS.map((o) => [o.value, o.label])
);

export function formatOrderStatus(status) {
  const key = String(status || 'pending').toLowerCase();
  return ORDER_STATUS_LABELS[key] || status;
}

// --- ORDERS (Server-side price verification via RPC) ---
export async function createPreOrder(orderData) {
  requireDb();
  const hasNumericIds = orderData.items.every((i) => typeof i.id === 'number' || /^\d+$/.test(String(i.id)));
  if (!hasNumericIds) {
    throw new Error(
      'Menu items are currently using offline sample IDs. Please ask the Admin to click "Seed Default Menu" in Admin Dashboard → Food Menu first.'
    );
  }

  const { data, error } = await supabase.rpc('create_verified_order', {
    p_customer_name: orderData.customerName,
    p_customer_phone: orderData.customerPhone,
    p_pickup_date: orderData.pickupDate,
    p_pickup_time: orderData.pickupTime,
    p_special_instructions: orderData.specialInstructions || '',
    p_items: orderData.items.map((i) => ({
      product_id: Number(i.id),
      quantity: Number(i.quantity),
    })),
  });
  if (error) throw error;
  return { id: data.id, orderCode: data.order_code, totalAmount: data.total_amount };
}

export async function fetchAllOrders() {
  requireDb();
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(id, quantity, price, product_id, products(name))')
    .order('created_at', { ascending: false });
  if (error) throw error;

  return (data || []).map((o) => ({
    id: o.id,
    orderCode: o.order_code || `ORD-${o.id}`,
    customerName: o.customer_name || 'Guest',
    customerPhone: o.customer_phone || '',
    pickupDate: o.pickup_date || '',
    pickupTime: o.pickup_time || '',
    specialInstructions: o.special_instructions || '',
    estimatedTotal: Number(o.total_amount || 0),
    status: o.status,
    items: (o.order_items || []).map((it) => ({
      id: it.product_id,
      name: it.products?.name || `Item #${it.product_id}`,
      quantity: it.quantity,
      price: Number(it.price),
    })),
  }));
}

export async function updateOrderStatus(orderId, status) {
  requireDb();
  const normalized = String(status || '').toLowerCase();
  const { error } = await supabase.from('orders').update({ status: normalized }).eq('id', orderId);
  if (error) throw error;
}

// --- CUSTOMER LEADS ---
export async function submitCustomerLead({ name, phone, phoneNormalized, birthday, consent }) {
  requireDb();
  const { error } = await supabase.from('customer_leads').insert({
    name: name.trim(),
    phone: phone.trim(),
    phone_normalized: phoneNormalized,
    birthday: birthday || '',
    consent: Boolean(consent),
    unsubscribed: false,
  });

  if (error) {
    if (error.code === '23505') return { duplicate: true };
    throw error;
  }
  return { duplicate: false };
}

export async function unsubscribeCustomerLead(phone) {
  requireDb();
  const { data, error } = await supabase.rpc('unsubscribe_lead', { p_phone: phone });
  if (error) throw error;
  return { updated: data };
}

export async function fetchAllLeads() {
  requireDb();
  const { data, error } = await supabase
    .from('customer_leads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function deleteLead(id) {
  requireDb();
  const { error } = await supabase.from('customer_leads').delete().eq('id', id);
  if (error) throw error;
}

// --- FEEDBACK & REVIEWS ---
export async function fetchApprovedFeedback() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('feedback')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data || []).map((f) => ({
    id: f.id,
    name: f.name,
    overallRating: f.overall_rating,
    foodRating: f.food_rating,
    serviceRating: f.service_rating,
    cleanlinessRating: f.cleanliness_rating,
    comment: f.comment,
    status: f.status,
  }));
}

export async function fetchAllFeedback() {
  requireDb();
  const { data, error } = await supabase
    .from('feedback')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((f) => ({
    id: f.id,
    name: f.name,
    phone: f.phone,
    overallRating: f.overall_rating,
    foodRating: f.food_rating,
    serviceRating: f.service_rating,
    cleanlinessRating: f.cleanliness_rating,
    comment: f.comment,
    status: f.status,
  }));
}

export async function submitCustomerFeedback(data) {
  requireDb();
  const { error } = await supabase.from('feedback').insert({
    name: data.name.trim(),
    phone: data.phone?.trim() || '',
    overall_rating: Number(data.overallRating),
    food_rating: Number(data.foodRating),
    service_rating: Number(data.serviceRating),
    cleanliness_rating: Number(data.cleanlinessRating),
    comment: data.comment.trim(),
    status: 'pending',
  });
  if (error) throw error;
}

export async function updateFeedbackStatus(id, status) {
  requireDb();
  const { error } = await supabase
    .from('feedback')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteFeedback(id) {
  requireDb();
  const { error } = await supabase.from('feedback').delete().eq('id', id);
  if (error) throw error;
}

// --- GALLERY ---
export async function fetchGalleryItems() {
  if (!isSupabaseConfigured || !supabase) return DEFAULT_GALLERY_ITEMS;
  const { data, error } = await supabase
    .from('gallery')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data || data.length === 0) return DEFAULT_GALLERY_ITEMS;
  return data.map((g) => ({
    id: g.id,
    title: g.title,
    category: g.category,
    image: g.image_url,
  }));
}

export async function addGalleryItem(item) {
  requireDb();
  const { error } = await supabase.from('gallery').insert({
    title: item.title,
    category: item.category,
    image_url: item.image,
  });
  if (error) throw error;
}

export async function deleteGalleryItem(id) {
  requireDb();
  const { error } = await supabase.from('gallery').delete().eq('id', id);
  if (error) throw error;
}

// --- LOYALTY PROGRAM ---
function mapLoyaltyAccount(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    customerCode: row.customer_code,
    name: row.name,
    email: row.email,
    phone: row.phone,
    birthday: row.birthday,
    stamps: row.stamps,
    totalMeals: row.total_meals,
    rewardsRedeemed: row.rewards_redeemed,
  };
}

export async function fetchOrCreateLoyaltyAccount(user, extra = {}) {
  requireDb();
  const userId = user.id || user.uid;
  const { data: existing } = await supabase
    .from('loyalty_accounts')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (existing) return mapLoyaltyAccount(existing);

  const customerCode = `PFR-${userId.slice(0, 6).toUpperCase()}`;
  const { data: created, error } = await supabase
    .from('loyalty_accounts')
    .insert({
      user_id: userId,
      customer_code: customerCode,
      name: extra.name || user.displayName || 'Food Lover',
      email: user.email || '',
      phone: extra.phone || '',
      birthday: extra.birthday || '',
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapLoyaltyAccount(created);
}

export async function fetchAllLoyaltyAccounts() {
  requireDb();
  const { data, error } = await supabase.from('loyalty_accounts').select('*');
  if (error) throw error;
  return (data || []).map(mapLoyaltyAccount);
}

export async function fetchUserLoyaltyTransactions(userId) {
  requireDb();
  const { data, error } = await supabase
    .from('loyalty_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data || []).map((tx) => ({
    id: tx.id,
    type: tx.type,
    stampsDelta: tx.stamps_delta,
    billReference: tx.bill_reference,
  }));
}

export async function adminRecordLoyaltyAction({ accountId, action, billReference }) {
  requireDb();
  const { data, error } = await supabase.rpc('record_loyalty_action', {
    p_account_id: accountId,
    p_action: action,
    p_bill_reference: billReference || '',
  });
  if (error) throw error;
  return data;
}

// --- FESTIVAL CAMPAIGNS ---
export async function fetchFestivalCampaigns() {
  requireDb();
  const { data, error } = await supabase
    .from('festival_campaigns')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((c) => ({
    id: c.id,
    festivalName: c.festival_name,
    message: c.message,
    offerText: c.offer_text,
    deliveryStatus: c.delivery_status,
    sentCount: c.sent_count,
    failedCount: c.failed_count,
  }));
}

export async function createFestivalCampaign(campaign) {
  requireDb();
  const { data, error } = await supabase
    .from('festival_campaigns')
    .insert({
      festival_name: campaign.festivalName,
      message: campaign.message,
      offer_text: campaign.offerText || '',
      scheduled_for: campaign.scheduledFor || '',
      recipient_ids: campaign.recipientIds || [],
      delivery_status: campaign.scheduledFor ? 'Scheduled' : 'Saved (WhatsApp API Edge Function Required)',
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function triggerFestivalCampaignSend() {
  return {
    configured: false,
    message:
      'Campaign saved in Supabase. Automated WhatsApp sending requires deploying a Supabase Edge Function with WHATSAPP_PHONE_NUMBER_ID & WHATSAPP_ACCESS_TOKEN.',
  };
}

// --- ADMIN USERS ---
export async function fetchAllUsers() {
  requireDb();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((p) => ({
    id: p.id,
    name: p.full_name,
    email: p.email,
    phone: p.phone,
    role: p.role,
  }));
}
