export const DAYS_ORDER = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export const DAY_LABELS = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

export function formatTime12h(time24) {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (h === 0 && m === 0) return '12:00 AM';
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

function toMinutes(time24) {
  const [h, m] = time24.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Computes whether the restaurant is currently open in IST (Asia/Kolkata).
 */
export function getLiveOpenStatus(openingHours) {
  if (!openingHours) return { isOpen: false, label: 'Hours Unavailable' };
  const now = new Date();
  const istString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
  const istDate = new Date(istString);

  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayKey = dayNames[istDate.getDay()];
  const todayConfig = openingHours[dayKey];

  if (!todayConfig || todayConfig.closed) {
    return { isOpen: false, label: 'Closed Today', dayKey };
  }

  const currentMins = istDate.getHours() * 60 + istDate.getMinutes();
  const openMins = toMinutes(todayConfig.open || '11:00');
  let closeMins = toMinutes(todayConfig.close || '00:00');
  if (closeMins === 0) closeMins = 24 * 60; // 12:00 AM midnight

  const isOpen = currentMins >= openMins && currentMins < closeMins;
  return {
    isOpen,
    label: isOpen ? 'Open Now' : 'Closed Now',
    todayConfig,
    dayKey,
  };
}

export function isSpecialActive(special) {
  if (!special || !special.available) return false;
  const today = new Date().toISOString().slice(0, 10);
  if (special.startDate && today < special.startDate) return false;
  if (special.endDate && today > special.endDate) return false;
  return true;
}
