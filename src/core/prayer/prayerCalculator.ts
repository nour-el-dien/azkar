import type { AsrSchool, CalculationMethodId, PrayerTimesResult } from '../../domain/models';

export interface CalculationMethodConfig {
  id: CalculationMethodId;
  nameAr: string;
  regionAr: string;
  fajrAngle: number;
  ishaAngle?: number;
  ishaIntervalMinutes?: number;
  dhuhrOffsetMinutes?: number;
  maghribOffsetMinutes?: number;
}

export const CALCULATION_METHODS: Record<CalculationMethodId, CalculationMethodConfig> = {
  umm_al_qura: {
    id: 'umm_al_qura',
    nameAr: 'أم القرى',
    regionAr: 'المملكة العربية السعودية',
    fajrAngle: 18.5,
    ishaIntervalMinutes: 90,
  },
  egypt: {
    id: 'egypt',
    nameAr: 'الهيئة المصرية العامة للمساحة',
    regionAr: 'مصر وأفريقيا',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  mwl: {
    id: 'mwl',
    nameAr: 'رابطة العالم الإسلامي',
    regionAr: 'أوروبا وآسيا والعالم',
    fajrAngle: 18,
    ishaAngle: 17,
  },
  karachi: {
    id: 'karachi',
    nameAr: 'جامعة العلوم الإسلامية بكراتشي',
    regionAr: 'باكستان والهند',
    fajrAngle: 18,
    ishaAngle: 18,
  },
  isna: {
    id: 'isna',
    nameAr: 'الجمعية الإسلامية لأمريكا الشمالية',
    regionAr: 'أمريكا الشمالية',
    fajrAngle: 15,
    ishaAngle: 15,
  },
  dubai: {
    id: 'dubai',
    nameAr: 'الهيئة العامة للشؤون الإسلامية',
    regionAr: 'الإمارات والخليج',
    fajrAngle: 18.2,
    ishaAngle: 18.2,
  },
};

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function dsin(d: number): number {
  return Math.sin(d * DEG_TO_RAD);
}
function dcos(d: number): number {
  return Math.cos(d * DEG_TO_RAD);
}
function dtan(d: number): number {
  return Math.tan(d * DEG_TO_RAD);
}
function darccos(x: number): number {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD_TO_DEG;
}
function darcsin(x: number): number {
  return Math.asin(Math.max(-1, Math.min(1, x))) * RAD_TO_DEG;
}
function darctan2(y: number, x: number): number {
  return Math.atan2(y, x) * RAD_TO_DEG;
}
function darccot(x: number): number {
  return Math.atan(1 / x) * RAD_TO_DEG;
}
function fixAngle(a: number): number {
  return a - 360 * Math.floor(a / 360);
}
function fixHour(h: number): number {
  return h - 24 * Math.floor(h / 24);
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function sunPosition(jd: number): { declination: number; equationOfTime: number } {
  const d = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * d;

  const ra = darctan2(dcos(e) * dsin(l), dcos(l)) / 15;
  const eqTime = q / 15 - fixHour(ra);
  const decl = darcsin(dsin(e) * dsin(l));

  return { declination: decl, equationOfTime: eqTime };
}

function computeMidDay(jd: number, t: number): number {
  const { equationOfTime } = sunPosition(jd + t);
  return fixHour(12 - equationOfTime);
}

function computeSunAngleTime(
  jd: number,
  latitude: number,
  angle: number,
  t: number,
  ccw: boolean
): number {
  const { declination } = sunPosition(jd + t);
  const noon = computeMidDay(jd, t);
  const cosH = (-dsin(angle) - dsin(declination) * dsin(latitude)) / (dcos(declination) * dcos(latitude));
  const clamped = Math.max(-1, Math.min(1, cosH));
  const delta = darccos(clamped) / 15;
  return noon + (ccw ? -delta : delta);
}

function computeAsrTime(jd: number, latitude: number, factor: number, t: number): number {
  const { declination } = sunPosition(jd + t);
  const angle = -darccot(factor + dtan(Math.abs(latitude - declination)));
  return computeSunAngleTime(jd, latitude, angle, t, false);
}

function hoursToLocalDate(baseDate: Date, hours: number): Date {
  const result = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 0, 0, 0, 0);
  const totalMinutes = Math.round(hours * 60);
  result.setMinutes(totalMinutes);
  return result;
}

export function calculatePrayerTimes(
  date: Date,
  latitude: number,
  longitude: number,
  timezoneOffsetHours: number,
  methodId: CalculationMethodId,
  asrSchool: AsrSchool
): PrayerTimesResult {
  const method = CALCULATION_METHODS[methodId];
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - longitude / (15 * 24);
  const asrFactor = asrSchool === 'hanafi' ? 2 : 1;

  const tzAdjust = timezoneOffsetHours - longitude / 15;

  let fajrH = computeSunAngleTime(jd, latitude, method.fajrAngle, 5 / 24, true) + tzAdjust;
  let sunriseH = computeSunAngleTime(jd, latitude, 0.833, 6 / 24, true) + tzAdjust;
  let dhuhrH = computeMidDay(jd, 12 / 24) + tzAdjust + (method.dhuhrOffsetMinutes ?? 1) / 60;
  let asrH = computeAsrTime(jd, latitude, asrFactor, 13 / 24) + tzAdjust;
  let sunsetH = computeSunAngleTime(jd, latitude, 0.833, 18 / 24, false) + tzAdjust;
  let maghribH = sunsetH + (method.maghribOffsetMinutes ?? 0) / 60;
  let ishaH =
    method.ishaIntervalMinutes !== undefined
      ? maghribH + method.ishaIntervalMinutes / 60
      : computeSunAngleTime(jd, latitude, method.ishaAngle ?? 17, 19.5 / 24, false) + tzAdjust;

  // Normalize values gently inside 0..24 range if needed
  fajrH = fixHour(fajrH);
  sunriseH = fixHour(sunriseH);
  dhuhrH = fixHour(dhuhrH);
  asrH = fixHour(asrH);
  maghribH = fixHour(maghribH);
  ishaH = fixHour(ishaH);

  const fajr = hoursToLocalDate(date, fajrH);
  const sunrise = hoursToLocalDate(date, sunriseH);
  const dhuhr = hoursToLocalDate(date, dhuhrH);
  const asr = hoursToLocalDate(date, asrH);
  const maghrib = hoursToLocalDate(date, maghribH);
  const isha = hoursToLocalDate(date, ishaH);

  // Night duration from Maghrib to next day's Fajr
  const nextFajr = new Date(fajr.getTime() + 24 * 60 * 60 * 1000);
  const nightMs = Math.max(0, nextFajr.getTime() - maghrib.getTime());
  const midnight = new Date(maghrib.getTime() + nightMs / 2);
  const lastThirdStart = new Date(nextFajr.getTime() - nightMs / 3);

  return {
    fajr,
    sunrise,
    dhuhr,
    asr,
    maghrib,
    isha,
    midnight,
    lastThirdStart,
  };
}

export const PRAYER_LABELS_AR: Record<keyof Pick<PrayerTimesResult, 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'>, string> = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

export interface NextPrayerInfo {
  key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  labelAr: string;
  time: Date;
  previousTime: Date;
  remainingMs: number;
  progressPercent: number;
}

export function getNextPrayerInfo(
  now: Date,
  times: PrayerTimesResult,
  tomorrowFajr: Date
): NextPrayerInfo {
  const ordered: Array<{
    key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
    time: Date;
  }> = [
    { key: 'fajr', time: times.fajr },
    { key: 'sunrise', time: times.sunrise },
    { key: 'dhuhr', time: times.dhuhr },
    { key: 'asr', time: times.asr },
    { key: 'maghrib', time: times.maghrib },
    { key: 'isha', time: times.isha },
  ];

  const nowMs = now.getTime();
  for (let i = 0; i < ordered.length; i++) {
    const entry = ordered[i];
    if (entry.time.getTime() > nowMs) {
      const prevTime =
        i === 0
          ? new Date(times.isha.getTime() - 24 * 60 * 60 * 1000)
          : ordered[i - 1].time;
      const total = Math.max(1, entry.time.getTime() - prevTime.getTime());
      const elapsed = Math.max(0, nowMs - prevTime.getTime());
      return {
        key: entry.key,
        labelAr: PRAYER_LABELS_AR[entry.key],
        time: entry.time,
        previousTime: prevTime,
        remainingMs: Math.max(0, entry.time.getTime() - nowMs),
        progressPercent: Math.min(100, Math.round((elapsed / total) * 100)),
      };
    }
  }

  // After Isha -> next is tomorrow's Fajr
  const total = Math.max(1, tomorrowFajr.getTime() - times.isha.getTime());
  const elapsed = Math.max(0, nowMs - times.isha.getTime());
  return {
    key: 'fajr',
    labelAr: PRAYER_LABELS_AR.fajr,
    time: tomorrowFajr,
    previousTime: times.isha,
    remainingMs: Math.max(0, tomorrowFajr.getTime() - nowMs),
    progressPercent: Math.min(100, Math.round((elapsed / total) * 100)),
  };
}

export function formatPrayerClock(date: Date, use24Hour: boolean): string {
  const h = date.getHours();
  const m = date.getMinutes().toString().padStart(2, '0');
  if (use24Hour) {
    return `${h.toString().padStart(2, '0')}:${m}`;
  }
  const period = h >= 12 ? 'م' : 'ص';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${period}`;
}

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}
