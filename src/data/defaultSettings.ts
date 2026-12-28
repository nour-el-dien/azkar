import type { AppSettings, ReminderItem } from '../domain/models';
import { CITIES_CATALOG } from './citiesCatalog';

export const DEFAULT_REMINDERS: ReminderItem[] = [
  {
    id: 'rem_morning',
    titleAr: 'أذكار الصباح',
    descriptionAr: 'تذكير بقراءة أذكار الصباح بعد صلاة الفجر أو قبل الشروق',
    time: '06:00',
    enabled: true,
    kind: 'adhkar',
  },
  {
    id: 'rem_duha',
    titleAr: 'صلاة الضحى',
    descriptionAr: 'صلاة الأوابين، صدقة عن كل سُلامى من جسدك',
    time: '09:30',
    enabled: false,
    kind: 'sunnah',
  },
  {
    id: 'rem_evening',
    titleAr: 'أذكار المساء',
    descriptionAr: 'تذكير بقراءة أذكار المساء بعد صلاة العصر وقبل الغروب',
    time: '16:30',
    enabled: true,
    kind: 'adhkar',
  },
  {
    id: 'rem_mulk',
    titleAr: 'سورة الملك',
    descriptionAr: 'المانعة من عذاب القبر، اقرأها قبل النوم',
    time: '21:30',
    enabled: false,
    kind: 'sunnah',
  },
  {
    id: 'rem_sleep',
    titleAr: 'أذكار النوم',
    descriptionAr: 'اختم يومك بذكر الله والاستغفار وسورة الإخلاص والمعوذتين',
    time: '22:30',
    enabled: true,
    kind: 'adhkar',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  fontScale: 1.05,
  calculationMethod: 'umm_al_qura',
  asrSchool: 'shafi',
  location: CITIES_CATALOG[0],
  hapticsEnabled: true,
  soundEnabled: true,
  autoAdvanceDhikr: true,
  quickAdhkarMode: false,
  use24HourClock: false,
  adhanTone: 'makkah_soft',
  adhanVolume: 0.65,
  recitationRate: 0.9,
  prayerAlerts: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
    minutesBefore: 5,
  },
  reminders: DEFAULT_REMINDERS,
};
