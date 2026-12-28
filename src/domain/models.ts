export type NavTab =
  | 'home'
  | 'adhkar'
  | 'quran'
  | 'prayer'
  | 'tasbih'
  | 'tools'
  | 'settings';

export type ToolsSectionTab = 'names' | 'deeds' | 'report';

export type CalculationMethodId =
  | 'umm_al_qura'
  | 'egypt'
  | 'mwl'
  | 'karachi'
  | 'isna'
  | 'dubai';

export type AsrSchool = 'shafi' | 'hanafi';

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type FardPrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerLogStatus = 'none' | 'prayed' | 'jamaah' | 'late';

export type DailyPrayerLog = Record<FardPrayerKey, PrayerLogStatus>;

export type AdhanToneId = 'makkah_soft' | 'madinah_calm' | 'fajr_chime' | 'silent';

export type GoodDeedCategory =
  | 'sadaqah'
  | 'feeding'
  | 'parents'
  | 'helping'
  | 'kind_word'
  | 'quran_teaching'
  | 'other';

export interface GoodDeedEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD
  category: GoodDeedCategory;
  titleAr: string;
  noteAr?: string;
  amountLabel?: string;
  createdAt: string;
}

export interface AllahNameItem {
  number: number;
  nameAr: string;
  meaningAr: string;
  reflectionAr: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface CityLocation {
  id: string;
  nameAr: string;
  countryAr: string;
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number;
  isGPS?: boolean;
}

export interface PrayerTimesResult {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  midnight: Date;
  lastThirdStart: Date;
}

export type AdhkarCategoryId =
  | 'morning'
  | 'evening'
  | 'after_prayer'
  | 'sleep'
  | 'waking'
  | 'quran_duas'
  | 'prophetic_duas'
  | 'travel_home';

export interface AdhkarCategory {
  id: AdhkarCategoryId;
  titleAr: string;
  subtitleAr: string;
  recommendedTimeAr: string;
  iconName:
    | 'sun'
    | 'moon'
    | 'compass'
    | 'bed'
    | 'sunrise'
    | 'book'
    | 'heart'
    | 'home';
}

export interface DhikrItem {
  id: string;
  categoryId: AdhkarCategoryId;
  text: string;
  reference: string;
  virtue?: string;
  targetCount: number;
  essential?: boolean;
  isCustom?: boolean;
}

export interface SurahAyah {
  number: number;
  text: string;
}

export interface SurahItem {
  id: string;
  nameAr: string;
  revelationAr: 'مكية' | 'مدنية' | 'آيات مختارة';
  subtitleAr: string;
  virtueAr?: string;
  ayahs: SurahAyah[];
  showBismillah?: boolean;
  recommendedTag?: 'يومياً' | 'الجمعة' | 'قبل النوم' | 'التحصين';
}

export interface TasbihPreset {
  id: string;
  label: string;
  sublabel?: string;
  targetCount: number;
  isCustom?: boolean;
}

export interface ReminderItem {
  id: string;
  titleAr: string;
  descriptionAr: string;
  time: string; // HH:mm 24h
  enabled: boolean;
  kind: 'adhkar' | 'sunnah';
}

export interface PrayerAlertSettings {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  minutesBefore: number;
}

export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  theme: ThemeMode;
  fontScale: number; // 0.9 to 1.4
  calculationMethod: CalculationMethodId;
  asrSchool: AsrSchool;
  location: CityLocation;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  autoAdvanceDhikr: boolean;
  quickAdhkarMode: boolean;
  use24HourClock: boolean;
  adhanTone: AdhanToneId;
  adhanVolume: number; // 0 to 1
  recitationRate: number; // 0.7 to 1.2
  prayerAlerts: PrayerAlertSettings;
  reminders: ReminderItem[];
}

export interface ToastMessage {
  id: string;
  title: string;
  body?: string;
}

export interface DailyProgressState {
  dateKey: string; // YYYY-MM-DD
  dhikrCounts: Record<string, number>;
  tasbihTodayTotal: number;
  completedSurahsToday: string[];
}

export interface TasbihState {
  activePresetId: string;
  sessionCount: number;
  roundsCompleted: number;
  lifetimeTotal: number;
}

export interface PersistedAppData {
  settings: AppSettings;
  favorites: string[];
  favoriteNames: number[];
  bookmarkedSurahs: string[];
  customAdhkar: DhikrItem[];
  customTasbihPresets: TasbihPreset[];
  dailyProgress: DailyProgressState;
  dailyTasbihHistory: Record<string, number>; // YYYY-MM-DD -> count
  dailyAdhkarHistory: Record<string, number>; // YYYY-MM-DD -> completed items
  prayerLogs: Record<string, DailyPrayerLog>; // YYYY-MM-DD -> statuses
  fastingDays: Record<string, boolean>; // YYYY-MM-DD -> fasted
  goodDeeds: GoodDeedEntry[];
  tasbih: TasbihState;
  streakDays: number;
  lastActiveDateKey: string;
  firedRemindersToday: Record<string, string>; // key -> YYYY-MM-DD
}
