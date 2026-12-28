import { getTodayDateKey } from '../storage/storageService';

export interface HijriParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
  monthNameAr: string;
}

export interface HijriCalendarDay {
  gregorian: Date;
  dateKey: string;
  hijriDay: number;
  hijriMonth: number;
  hijriYear: number;
  weekdayIndex: number; // 0=Sun..6=Sat
  isToday: boolean;
  isWhiteDay: boolean; // 13, 14, 15
  isMondayOrThursday: boolean;
  specialEventAr?: string;
  fastingRecommended: boolean;
  fastingForbidden: boolean;
}

const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

export function getHijriParts(date: Date): HijriParts {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = fmt.formatToParts(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
    const year = Number(parts.find((p) => p.type === 'year')?.value ?? 1448);
    return {
      year,
      month,
      day,
      monthNameAr: HIJRI_MONTHS_AR[Math.max(0, Math.min(11, month - 1))],
    };
  } catch {
    return {
      year: 1448,
      month: 1,
      day: date.getDate(),
      monthNameAr: HIJRI_MONTHS_AR[0],
    };
  }
}

export function getHijriMonthNameAr(month: number): string {
  return HIJRI_MONTHS_AR[Math.max(0, Math.min(11, month - 1))];
}

function getSpecialEvent(month: number, day: number): {
  label?: string;
  fastingForbidden: boolean;
  fastingBonus: boolean;
} {
  if (month === 1 && day === 9) {
    return { label: 'تاسوعاء', fastingForbidden: false, fastingBonus: true };
  }
  if (month === 1 && day === 10) {
    return { label: 'يوم عاشوراء', fastingForbidden: false, fastingBonus: true };
  }
  if (month === 9 && day === 1) {
    return { label: 'بداية شهر رمضان', fastingForbidden: false, fastingBonus: true };
  }
  if (month === 9 && day === 27) {
    return { label: 'ليلة 27 رمضان', fastingForbidden: false, fastingBonus: true };
  }
  if (month === 10 && day === 1) {
    return { label: 'عيد الفطر المبارك', fastingForbidden: true, fastingBonus: false };
  }
  if (month === 12 && day >= 1 && day <= 8) {
    return {
      label: day === 1 ? 'بداية عشر ذي الحجة' : 'عشر ذي الحجة',
      fastingForbidden: false,
      fastingBonus: true,
    };
  }
  if (month === 12 && day === 9) {
    return { label: 'يوم عرفة', fastingForbidden: false, fastingBonus: true };
  }
  if (month === 12 && day === 10) {
    return { label: 'عيد الأضحى المبارك', fastingForbidden: true, fastingBonus: false };
  }
  if (month === 12 && day >= 11 && day <= 13) {
    return { label: 'أيام التشريق', fastingForbidden: true, fastingBonus: false };
  }
  return { fastingForbidden: false, fastingBonus: false };
}

/**
 * Generates all days belonging to the Hijri month that contains `anchorDate`.
 */
export function buildHijriMonth(anchorDate: Date): {
  year: number;
  month: number;
  monthNameAr: string;
  days: HijriCalendarDay[];
  startDate: Date;
  endDate: Date;
} {
  const anchorParts = getHijriParts(anchorDate);
  const todayKey = getTodayDateKey(new Date());

  // Walk backward to find day 1 of this Hijri month
  const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
  for (let i = 0; i < 32; i++) {
    const prev = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1);
    const p = getHijriParts(prev);
    if (p.month !== anchorParts.month || p.year !== anchorParts.year) break;
    start.setTime(prev.getTime());
  }

  const days: HijriCalendarDay[] = [];
  const cursor = new Date(start.getTime());
  for (let i = 0; i < 32; i++) {
    const parts = getHijriParts(cursor);
    if (i > 0 && (parts.month !== anchorParts.month || parts.year !== anchorParts.year)) break;

    const weekday = cursor.getDay();
    const isMonThu = weekday === 1 || weekday === 4;
    const isWhiteDay = parts.day === 13 || parts.day === 14 || parts.day === 15;
    const ev = getSpecialEvent(parts.month, parts.day);
    const isRamadan = parts.month === 9;

    days.push({
      gregorian: new Date(cursor.getTime()),
      dateKey: getTodayDateKey(cursor),
      hijriDay: parts.day,
      hijriMonth: parts.month,
      hijriYear: parts.year,
      weekdayIndex: weekday,
      isToday: getTodayDateKey(cursor) === todayKey,
      isWhiteDay: isWhiteDay && !isRamadan && !ev.fastingForbidden,
      isMondayOrThursday: isMonThu && !ev.fastingForbidden,
      specialEventAr: ev.label,
      fastingRecommended:
        !ev.fastingForbidden && (isRamadan || ev.fastingBonus || isWhiteDay || isMonThu),
      fastingForbidden: ev.fastingForbidden,
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return {
    year: anchorParts.year,
    month: anchorParts.month,
    monthNameAr: anchorParts.monthNameAr,
    days,
    startDate: days[0]?.gregorian ?? anchorDate,
    endDate: days[days.length - 1]?.gregorian ?? anchorDate,
  };
}

export function getTodayFastingNoticeAr(date: Date = new Date()): string | null {
  const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const todayP = getHijriParts(date);
  const tomorrowP = getHijriParts(tomorrow);

  const checkDay = (d: Date, p: HijriParts, prefix: string): string | null => {
    const ev = getSpecialEvent(p.month, p.day);
    if (ev.fastingForbidden) return null;
    if (p.month === 12 && p.day === 9) return `${prefix} يوم عرفة — يُستحب صيامه لغير الحاج`;
    if (p.month === 1 && p.day === 10) return `${prefix} يوم عاشوراء — يكفّر السنة الماضية`;
    if (p.day === 13 || p.day === 14 || p.day === 15) {
      if (p.month !== 9) return `${prefix} من الأيام البيض (${p.day} ${p.monthNameAr}) — سُنّة الصيام`;
    }
    if (d.getDay() === 1) return `${prefix} يوم الإثنين — سُنّة الصيام`;
    if (d.getDay() === 4) return `${prefix} يوم الخميس — سُنّة الصيام`;
    return null;
  };

  return checkDay(date, todayP, 'اليوم') ?? checkDay(tomorrow, tomorrowP, 'غداً');
}
