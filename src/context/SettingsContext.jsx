import { createContext, useContext, useEffect, useState } from 'react';
import { fetchRestaurantSettings } from '../firebase/dbService';
import { DEFAULT_OPENING_HOURS, DEFAULT_TODAYS_SPECIAL } from '../data/restaurantData';
import { getLiveOpenStatus } from '../utils/hours';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [openingHours, setOpeningHours] = useState(DEFAULT_OPENING_HOURS);
  const [todaysSpecial, setTodaysSpecial] = useState(DEFAULT_TODAYS_SPECIAL);
  const [loyaltyRules, setLoyaltyRules] = useState({
    mealsRequiredForFree: 9,
    birthdayDiscountPercent: 15,
    eligiblePurchaseNote: 'Valid on dine-in & takeaway orders above ₹250.',
  });
  const [liveStatus, setLiveStatus] = useState(() => getLiveOpenStatus(DEFAULT_OPENING_HOURS));

  async function refreshSettings() {
    try {
      const data = await fetchRestaurantSettings();
      setOpeningHours(data.openingHours);
      setTodaysSpecial(data.todaysSpecial);
      setLoyaltyRules(data.loyaltyRules);
      setLiveStatus(getLiveOpenStatus(data.openingHours));
    } catch {
      // Keep defaults if offline or unconfigured
    }
  }

  useEffect(() => {
    refreshSettings();
    const timer = setInterval(() => {
      setLiveStatus(getLiveOpenStatus(openingHours));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setLiveStatus(getLiveOpenStatus(openingHours));
  }, [openingHours]);

  return (
    <SettingsContext.Provider
      value={{
        openingHours,
        todaysSpecial,
        loyaltyRules,
        liveStatus,
        refreshSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
