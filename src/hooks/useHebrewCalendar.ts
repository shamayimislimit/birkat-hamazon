import { useEffect, useState } from 'react';
import { HebrewCalendarEvent } from '@/types/birkat';
import { appNow, hebrewDateAt, occasionsOn } from '@/lib/occasions';

const compute = (): HebrewCalendarEvent => {
  const now = appNow();
  const hd = hebrewDateAt(now);
  const occasions = occasionsOn(hd);
  return {
    isRoshChodesh: occasions.has('onRoshChodesh'),
    isChanukah: occasions.has('chanukah'),
    isShabbat: hd.getDay() === 6,
    isYomTov: false,
    occasions,
  };
};

export const useHebrewCalendar = (): HebrewCalendarEvent => {
  const [calendar, setCalendar] = useState(compute);
  // An app left open across sunset: recompute when it comes back to the foreground
  useEffect(() => {
    const refresh = () => document.visibilityState === 'visible' && setCalendar(compute());
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);
  return calendar;
};
