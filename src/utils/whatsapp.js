import { RESTAURANT_INFO } from '../data/restaurantData';

export function buildWhatsAppUrl(message) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${RESTAURANT_INFO.phoneE164}?text=${encoded}`;
}

export function formatOrderWhatsAppMessage({
  customerName,
  items,
  totalAmount,
  fulfillmentType = 'Pickup',
  specialInstructions = '',
}) {
  const lines = [
    `Hello ${RESTAURANT_INFO.name}! I would like to place an order request:`,
    '',
    `Customer Name: ${customerName || 'Guest'}`,
    `Preference: ${fulfillmentType}`,
    '',
    'Selected Items:',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} x ${item.quantity} — ₹${item.price} each (Subtotal: ₹${
          item.price * item.quantity
        })`
    ),
    '',
    `Total Estimated Amount: ₹${totalAmount}`,
  ];

  if (specialInstructions.trim()) {
    lines.push(`Special Instructions: ${specialInstructions.trim()}`);
  }

  lines.push(
    '',
    'Note: Please confirm item availability, final pricing, and preparation time.'
  );

  return lines.join('\n');
}

export function formatSingleItemWhatsAppMessage(item) {
  return formatOrderWhatsAppMessage({
    customerName: 'Guest',
    items: [{ name: item.name, quantity: 1, price: item.price }],
    totalAmount: item.price,
    fulfillmentType: 'Pickup / Delivery',
  });
}

export function isValidIndianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) return true;
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return true;
  }
  return false;
}

export function normalizeIndianPhone10(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}
