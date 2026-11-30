import { HDate, Location, Zmanim, months } from '@hebcal/core';

// Occasions whose Birkat Hamazon additions are said today. Keys match the rubric keys of
// translations.instructions (onRoshChodesh, onPesach…) plus the 'chanukah' / 'purim' sections.
export type Occasion =
  | 'onRoshChodesh'
  | 'onPesach'
  | 'onSukkot'
  | 'onCholHamoedSukkot'
  | 'onCholHamoed'
  | 'chanukah'
  | 'purim'
  | 'shushanPurim';

const JERUSALEM = Location.lookup('Jerusalem')!;

/** Hebrew date for a moment: the day starts at Jerusalem sunset (an evening meal belongs to the next day). */
export const hebrewDateAt = (now: Date): HDate => {
  const civil = new HDate(now);
  const sunset = new Zmanim(JERUSALEM, now, false).sunset();
  return now >= sunset ? civil.next() : civil;
};

/**
 * Israel calendar, weekday-relevant days only: Yom Tov itself is out of scope for this app
 * (not used on Shabbat / Yom Tov), so Sukkot and Pesach mean their Chol Hamoed days.
 */
export const occasionsOn = (hd: HDate): Set<Occasion> => {
  const set = new Set<Occasion>();
  const day = hd.getDate();
  const month = hd.getMonth();
  const year = hd.getFullYear();

  // Rosh Chodesh: the 30th of the previous month and the 1st (1 Tishrei is Rosh Hashana, not RC)
  if (day === 30 || (day === 1 && month !== months.TISHREI)) set.add('onRoshChodesh');

  // Chanukah: 8 days from 25 Kislev (ends 2 or 3 Tevet depending on the length of Kislev)
  const chanukahDay = hd.deltaDays(new HDate(25, months.KISLEV, year));
  if (chanukahDay >= 0 && chanukahDay < 8) set.add('chanukah');

  // Purim: 14 Adar (Adar II in a leap year)
  const purimMonth = HDate.isLeapYear(year) ? months.ADAR_II : months.ADAR_I;
  if (month === purimMonth && day === 14) set.add('purim');
  // Shushan Purim (15 Adar): Al Hanissim is said in Jerusalem only, shown with an explanation
  if (month === purimMonth && day === 15) set.add('shushanPurim');

  // Chol Hamoed Sukkot in Israel: 16–21 Tishrei (Hoshana Rabba included)
  if (month === months.TISHREI && day >= 16 && day <= 21) {
    set.add('onSukkot');
    set.add('onCholHamoedSukkot');
    set.add('onCholHamoed');
  }

  // Chol Hamoed Pesach in Israel: 16–20 Nisan
  if (month === months.NISAN && day >= 16 && day <= 20) {
    set.add('onPesach');
    set.add('onCholHamoed');
  }

  return set;
};

/** "Now", overridable with ?date=2026-12-05T20:00 to check a given day without changing the phone clock. */
export const appNow = (): Date => {
  const param = new URLSearchParams(window.location.search).get('date');
  const parsed = param ? new Date(param) : null;
  return parsed && !isNaN(parsed.getTime()) ? parsed : new Date();
};
