import { Clock, Phone, AlertTriangle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { DAYS_ORDER, DAY_LABELS, formatTime12h } from '../utils/hours';
import { RESTAURANT_INFO } from '../data/restaurantData';

export default function OpeningHoursCard() {
  const { openingHours, liveStatus } = useSettings();

  return (
    <div className="card-surface p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-900/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange/15 text-brand-orange">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-brand-brown">Opening Hours</h3>
            <p className="text-xs text-brand-brown/60">Visakhapatnam (IST)</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            liveStatus.isOpen
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              liveStatus.isOpen ? 'bg-emerald-500' : 'bg-red-500'
            }`}
          />
          {liveStatus.label}
        </span>
      </div>

      {openingHours?.holidayNotice && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 border border-brand-gold/50 p-3 text-xs text-brand-brown">
          <AlertTriangle className="h-4 w-4 shrink-0 text-brand-orange mt-0.5" />
          <span>{openingHours.holidayNotice}</span>
        </div>
      )}

      <div className="mt-4 divide-y divide-amber-900/10">
        {DAYS_ORDER.map((dayKey) => {
          const cfg = openingHours?.[dayKey] || { open: '11:00', close: '00:00', closed: false };
          const isToday = liveStatus.dayKey === dayKey;
          return (
            <div
              key={dayKey}
              className={`flex items-center justify-between py-2.5 text-sm ${
                isToday ? 'font-bold text-brand-orange' : 'text-brand-brown/85'
              }`}
            >
              <span>
                {DAY_LABELS[dayKey]} {isToday && <span className="text-xs">(Today)</span>}
              </span>
              <span>
                {cfg.closed
                  ? 'Closed'
                  : `${formatTime12h(cfg.open)} – ${formatTime12h(cfg.close)}`}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between rounded-xl bg-brand-cream px-4 py-3 text-xs font-semibold text-brand-brown">
        <span>Need table or takeaway info?</span>
        <a
          href="tel:+917799334695"
          className="inline-flex items-center gap-1.5 text-brand-red hover:underline"
        >
          <Phone className="h-3.5 w-3.5" />
          {RESTAURANT_INFO.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
