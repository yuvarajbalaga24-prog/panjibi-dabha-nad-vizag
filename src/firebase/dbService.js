import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { db, storage, functions, isFirebaseConfigured } from './config';
import {
  INITIAL_MENU_ITEMS,
  DEFAULT_OPENING_HOURS,
  DEFAULT_TODAYS_SPECIAL,
  DEFAULT_GALLERY_ITEMS,
} from '../data/restaurantData';

function requireDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase is not configured yet. Add your Firebase credentials in .env to enable live database operations.'
    );
  }
}

export async function uploadImageFile(file, folder = 'menu') {
  requireDb();
  if (!storage) throw new Error('Firebase Storage is not initialized.');
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const storageRef = ref(storage, `${folder}/${safeName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

// --- MENU ITEMS ---
export async function fetchMenuItems() {
  if (!isFirebaseConfigured || !db) return INITIAL_MENU_ITEMS;
  const snap = await getDocs(collection(db, 'menu_items'));
  if (snap.empty) return INITIAL_MENU_ITEMS;
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveMenuItem(item, id = null) {
  requireDb();
  const payload = {
    name: item.name,
    category: item.category,
    price: Number(item.price),
    isSamplePrice: Boolean(item.isSamplePrice),
    isVeg: Boolean(item.isVeg),
    description: item.description || '',
    image: item.image || '/images/hero-feast.jpg',
    available: item.available !== false,
    updatedAt: serverTimestamp(),
  };
  if (id) {
    await setDoc(doc(db, 'menu_items', id), payload, { merge: true });
    return id;
  }
  const refDoc = await addDoc(collection(db, 'menu_items'), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function deleteMenuItem(id) {
  requireDb();
  await deleteDoc(doc(db, 'menu_items', id));
}

export async function seedInitialMenuIfEmpty() {
  requireDb();
  const snap = await getDocs(collection(db, 'menu_items'));
  if (!snap.empty) return 0;
  for (const item of INITIAL_MENU_ITEMS) {
    await setDoc(doc(db, 'menu_items', item.id), {
      ...item,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  return INITIAL_MENU_ITEMS.length;
}

// --- RESTAURANT SETTINGS (Opening Hours, Today's Special, Loyalty Rules) ---
export async function fetchRestaurantSettings() {
  if (!isFirebaseConfigured || !db) {
    return {
      openingHours: DEFAULT_OPENING_HOURS,
      todaysSpecial: DEFAULT_TODAYS_SPECIAL,
      loyaltyRules: {
        mealsRequiredForFree: 9,
        birthdayDiscountPercent: 15,
        eligiblePurchaseNote: 'Valid on dine-in & takeaway orders above ₹250.',
      },
    };
  }
  const [hoursSnap, specialSnap, loyaltySnap] = await Promise.all([
    getDoc(doc(db, 'restaurant_settings', 'opening_hours')),
    getDoc(doc(db, 'restaurant_settings', 'todays_special')),
    getDoc(doc(db, 'restaurant_settings', 'loyalty_rules')),
  ]);

  return {
    openingHours: hoursSnap.exists() ? hoursSnap.data() : DEFAULT_OPENING_HOURS,
    todaysSpecial: specialSnap.exists() ? specialSnap.data() : DEFAULT_TODAYS_SPECIAL,
    loyaltyRules: loyaltySnap.exists()
      ? loyaltySnap.data()
      : {
          mealsRequiredForFree: 9,
          birthdayDiscountPercent: 15,
          eligiblePurchaseNote: 'Valid on dine-in & takeaway orders above ₹250.',
        },
  };
}

export async function saveOpeningHours(hours) {
  requireDb();
  await setDoc(
    doc(db, 'restaurant_settings', 'opening_hours'),
    { ...hours, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function saveTodaysSpecial(special) {
  requireDb();
  await setDoc(
    doc(db, 'restaurant_settings', 'todays_special'),
    { ...special, price: Number(special.price), updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function saveLoyaltyRules(rules) {
  requireDb();
  await setDoc(
    doc(db, 'restaurant_settings', 'loyalty_rules'),
    { ...rules, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

// --- ORDERS (Pre-Order System) ---
export async function createPreOrder(orderData) {
  requireDb();
  const orderCode = `NDCP-${Date.now().toString().slice(-6)}`;
  const docRef = await addDoc(collection(db, 'orders'), {
    ...orderData,
    orderCode,
    status: 'Pending',
    paymentStatus: 'Pay at Pickup (No online payment collected)',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: docRef.id, orderCode };
}

export async function fetchAllOrders() {
  requireDb();
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchUserOrders(userId) {
  requireDb();
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateOrderStatus(orderId, status) {
  requireDb();
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

// --- CUSTOMER LEADS ---
export async function submitCustomerLead({ name, phone, phoneNormalized, birthday, consent }) {
  requireDb();
  const existing = await getDocs(
    query(collection(db, 'customer_leads'), where('phoneNormalized', '==', phoneNormalized), limit(1))
  );
  if (!existing.empty) {
    return { duplicate: true, id: existing.docs[0].id };
  }
  const refDoc = await addDoc(collection(db, 'customer_leads'), {
    name: name.trim(),
    phone: phone.trim(),
    phoneNormalized,
    birthday: birthday || '',
    consent: Boolean(consent),
    unsubscribed: false,
    createdAt: serverTimestamp(),
  });
  return { duplicate: false, id: refDoc.id };
}

export async function unsubscribeCustomerLead(phone) {
  requireDb();
  if (!functions) throw new Error('Firebase Functions not initialized.');
  const fn = httpsCallable(functions, 'unsubscribeLead');
  const res = await fn({ phone });
  return res.data;
}

export async function fetchAllLeads() {
  requireDb();
  const q = query(collection(db, 'customer_leads'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteLead(id) {
  requireDb();
  await deleteDoc(doc(db, 'customer_leads', id));
}

// --- FEEDBACK & REVIEWS ---
export async function fetchApprovedFeedback() {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'feedback'),
    where('status', '==', 'approved'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchAllFeedback() {
  requireDb();
  const q = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function submitCustomerFeedback(data) {
  requireDb();
  const docRef = await addDoc(collection(db, 'feedback'), {
    name: data.name.trim(),
    phone: data.phone?.trim() || '',
    overallRating: Number(data.overallRating),
    foodRating: Number(data.foodRating),
    serviceRating: Number(data.serviceRating),
    cleanlinessRating: Number(data.cleanlinessRating),
    comment: data.comment.trim(),
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateFeedbackStatus(id, status) {
  requireDb();
  await updateDoc(doc(db, 'feedback', id), { status, updatedAt: serverTimestamp() });
}

export async function deleteFeedback(id) {
  requireDb();
  await deleteDoc(doc(db, 'feedback', id));
}

// --- GALLERY ---
export async function fetchGalleryItems() {
  if (!isFirebaseConfigured || !db) return DEFAULT_GALLERY_ITEMS;
  const snap = await getDocs(collection(db, 'gallery'));
  if (snap.empty) return DEFAULT_GALLERY_ITEMS;
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addGalleryItem(item) {
  requireDb();
  const refDoc = await addDoc(collection(db, 'gallery'), {
    ...item,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function deleteGalleryItem(id) {
  requireDb();
  await deleteDoc(doc(db, 'gallery', id));
}

// --- LOYALTY PROGRAM ---
export async function fetchOrCreateLoyaltyAccount(user, extra = {}) {
  requireDb();
  const q = query(collection(db, 'loyalty_accounts'), where('userId', '==', user.uid), limit(1));
  const snap = await getDocs(q);
  if (!snap.empty) {
    const docSnap = snap.docs[0];
    return { id: docSnap.id, ...docSnap.data() };
  }
  const customerCode = `PFR-${user.uid.slice(0, 6).toUpperCase()}`;
  const payload = {
    userId: user.uid,
    customerCode,
    name: extra.name || user.displayName || 'Food Lover',
    email: user.email || '',
    phone: extra.phone || '',
    birthday: extra.birthday || '',
    stamps: 0,
    totalMeals: 0,
    rewardsRedeemed: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const refDoc = await addDoc(collection(db, 'loyalty_accounts'), payload);
  return { id: refDoc.id, ...payload };
}

export async function fetchAllLoyaltyAccounts() {
  requireDb();
  const snap = await getDocs(collection(db, 'loyalty_accounts'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchUserLoyaltyTransactions(userId) {
  requireDb();
  const q = query(
    collection(db, 'loyalty_transactions'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function adminRecordLoyaltyAction({ accountId, action, billReference }) {
  requireDb();
  if (!functions) throw new Error('Firebase Functions not initialized.');
  const fn = httpsCallable(functions, 'recordLoyaltyAction');
  const res = await fn({ accountId, action, billReference });
  return res.data;
}

// --- FESTIVAL CAMPAIGNS ---
export async function fetchFestivalCampaigns() {
  requireDb();
  const q = query(collection(db, 'festival_campaigns'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createFestivalCampaign(campaign) {
  requireDb();
  const refDoc = await addDoc(collection(db, 'festival_campaigns'), {
    ...campaign,
    deliveryStatus: campaign.scheduledFor ? 'Scheduled' : 'Draft',
    sentCount: 0,
    failedCount: 0,
    createdAt: serverTimestamp(),
  });
  return refDoc.id;
}

export async function triggerFestivalCampaignSend(campaignId) {
  requireDb();
  if (!functions) throw new Error('Firebase Functions not initialized.');
  const fn = httpsCallable(functions, 'sendFestivalCampaign');
  const res = await fn({ campaignId });
  return res.data;
}

// --- ADMIN USERS ---
export async function fetchAllUsers() {
  requireDb();
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
