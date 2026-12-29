const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();
const db = getFirestore();

async function assertAdmin(auth) {
  if (!auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  if (auth.token && auth.token.admin === true) {
    return true;
  }
  const userSnap = await db.collection('users').doc(auth.uid).get();
  if (!userSnap.exists || userSnap.data().role !== 'admin') {
    throw new HttpsError('permission-denied', 'Administrator privileges required.');
  }
  return true;
}

function normalizeIndianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return null;
}

/**
 * Official Meta WhatsApp Business Cloud API sender.
 * Requires WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN in Firebase Functions environment/secrets.
 */
async function sendWhatsAppMessage(toPhone, textBody) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v20.0';

  if (!phoneNumberId || !accessToken) {
    return {
      ok: false,
      reason: 'NOT_CONFIGURED',
      message:
        'WhatsApp Business API credentials (WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN) are not configured.',
    };
  }

  const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: toPhone,
      type: 'text',
      text: { preview_url: false, body: textBody },
    }),
  });

  const payload = await response.json();
  if (!response.ok) {
    return {
      ok: false,
      reason: 'API_ERROR',
      message: payload?.error?.message || 'WhatsApp API request failed.',
    };
  }

  return {
    ok: true,
    messageId: payload?.messages?.[0]?.id || null,
  };
}

/**
 * Admin-triggered Festival Greeting Campaign via Official WhatsApp Business API.
 */
exports.sendFestivalCampaign = onCall(async (request) => {
  await assertAdmin(request.auth);

  const { campaignId } = request.data || {};
  if (!campaignId) {
    throw new HttpsError('invalid-argument', 'campaignId is required.');
  }

  const campaignRef = db.collection('festival_campaigns').doc(campaignId);
  const campaignSnap = await campaignRef.get();
  if (!campaignSnap.exists) {
    throw new HttpsError('not-found', 'Festival campaign not found.');
  }

  const campaign = campaignSnap.data();
  const recipientIds = Array.isArray(campaign.recipientIds) ? campaign.recipientIds : [];

  if (!process.env.WHATSAPP_PHONE_NUMBER_ID || !process.env.WHATSAPP_ACCESS_TOKEN) {
    await campaignRef.update({
      deliveryStatus: 'Credentials Required',
      lastError:
        'WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN must be set in Firebase Functions environment.',
      updatedAt: FieldValue.serverTimestamp(),
    });
    return {
      sentCount: 0,
      failedCount: recipientIds.length,
      configured: false,
      message: 'WhatsApp Business API credentials are not configured on the server.',
    };
  }

  let sentCount = 0;
  let failedCount = 0;
  const deliveryLogs = [];

  for (const leadId of recipientIds) {
    const leadSnap = await db.collection('customer_leads').doc(leadId).get();
    if (!leadSnap.exists) continue;
    const lead = leadSnap.data();
    if (!lead.consent || lead.unsubscribed) continue;

    const normalized = normalizeIndianPhone(lead.phone);
    if (!normalized) {
      failedCount += 1;
      deliveryLogs.push({ leadId, status: 'failed', reason: 'Invalid phone format' });
      continue;
    }

    const body = campaign.offerText
      ? `${campaign.message}\n\nSpecial Offer: ${campaign.offerText}`
      : campaign.message;

    const res = await sendWhatsAppMessage(normalized, body);
    if (res.ok) {
      sentCount += 1;
      deliveryLogs.push({ leadId, status: 'sent', messageId: res.messageId });
    } else {
      failedCount += 1;
      deliveryLogs.push({ leadId, status: 'failed', reason: res.message });
    }
  }

  await campaignRef.update({
    deliveryStatus: failedCount === 0 ? 'Sent' : sentCount > 0 ? 'Partially Sent' : 'Failed',
    sentCount,
    failedCount,
    deliveryLogs,
    sentAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { sentCount, failedCount, configured: true };
});

/**
 * Scheduled job: checks due festival campaigns every 15 minutes.
 */
exports.processScheduledFestivals = onSchedule('every 15 minutes', async () => {
  if (!process.env.WHATSAPP_PHONE_NUMBER_ID || !process.env.WHATSAPP_ACCESS_TOKEN) {
    return;
  }

  const nowIso = new Date().toISOString();
  const snap = await db
    .collection('festival_campaigns')
    .where('deliveryStatus', '==', 'Scheduled')
    .where('scheduledFor', '<=', nowIso)
    .get();

  for (const docSnap of snap.docs) {
    const campaign = docSnap.data();
    const recipientIds = Array.isArray(campaign.recipientIds) ? campaign.recipientIds : [];
    let sentCount = 0;
    let failedCount = 0;

    for (const leadId of recipientIds) {
      const leadSnap = await db.collection('customer_leads').doc(leadId).get();
      if (!leadSnap.exists) continue;
      const lead = leadSnap.data();
      if (!lead.consent || lead.unsubscribed) continue;
      const normalized = normalizeIndianPhone(lead.phone);
      if (!normalized) continue;

      const body = campaign.offerText
        ? `${campaign.message}\n\nSpecial Offer: ${campaign.offerText}`
        : campaign.message;
      const res = await sendWhatsAppMessage(normalized, body);
      if (res.ok) sentCount += 1;
      else failedCount += 1;
    }

    await docSnap.ref.update({
      deliveryStatus: failedCount === 0 ? 'Sent' : sentCount > 0 ? 'Partially Sent' : 'Failed',
      sentCount,
      failedCount,
      sentAt: FieldValue.serverTimestamp(),
    });
  }
});

/**
 * Unsubscribe a customer lead from promotional WhatsApp messages by phone number.
 */
exports.unsubscribeLead = onCall(async (request) => {
  const { phone } = request.data || {};
  const normalized = normalizeIndianPhone(phone);
  if (!normalized) {
    throw new HttpsError('invalid-argument', 'Valid 10-digit Indian mobile number required.');
  }

  const tenDigit = normalized.slice(-10);
  const snap = await db.collection('customer_leads').where('phoneNormalized', '==', tenDigit).get();
  if (snap.empty) {
    return { updated: 0 };
  }

  const batch = db.batch();
  snap.docs.forEach((d) => {
    batch.update(d.ref, {
      consent: false,
      unsubscribed: true,
      unsubscribedAt: FieldValue.serverTimestamp(),
    });
  });
  await batch.commit();
  return { updated: snap.size };
});

/**
 * Award a verified loyalty stamp or redeem a free 10th meal (Admin only).
 * Prevents duplicate reward redemption via Firestore transaction.
 */
exports.recordLoyaltyAction = onCall(async (request) => {
  await assertAdmin(request.auth);

  const { accountId, action, billReference } = request.data || {};
  if (!accountId || !['award_stamp', 'redeem_reward'].includes(action)) {
    throw new HttpsError('invalid-argument', 'Valid accountId and action are required.');
  }

  const accountRef = db.collection('loyalty_accounts').doc(accountId);
  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(accountRef);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Loyalty account not found.');
    }
    const data = snap.data();

    if (action === 'award_stamp') {
      const nextStamps = (data.stamps || 0) + 1;
      const nextTotalMeals = (data.totalMeals || 0) + 1;
      tx.update(accountRef, {
        stamps: nextStamps,
        totalMeals: nextTotalMeals,
        updatedAt: FieldValue.serverTimestamp(),
      });
      const txRef = db.collection('loyalty_transactions').doc();
      tx.set(txRef, {
        accountId,
        userId: data.userId,
        type: 'stamp_awarded',
        stampsDelta: 1,
        billReference: billReference || '',
        verifiedBy: request.auth.uid,
        createdAt: FieldValue.serverTimestamp(),
      });
      return { stamps: nextStamps, totalMeals: nextTotalMeals };
    }

    // Redeem 10th meal free reward
    if ((data.stamps || 0) < 9) {
      throw new HttpsError(
        'failed-precondition',
        'Customer needs at least 9 completed meals before redeeming the 10th free meal.'
      );
    }

    const nextStamps = Math.max(0, (data.stamps || 0) - 9);
    const nextRedeemed = (data.rewardsRedeemed || 0) + 1;
    tx.update(accountRef, {
      stamps: nextStamps,
      rewardsRedeemed: nextRedeemed,
      lastRedeemedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    const txRef = db.collection('loyalty_transactions').doc();
    tx.set(txRef, {
      accountId,
      userId: data.userId,
      type: 'reward_redeemed',
      stampsDelta: -9,
      billReference: billReference || '',
      verifiedBy: request.auth.uid,
      createdAt: FieldValue.serverTimestamp(),
    });
    return { stamps: nextStamps, rewardsRedeemed: nextRedeemed };
  });

  return result;
});
