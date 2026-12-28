import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  clearPersistedData,
  getTodayDateKey,
  getYesterdayDateKey,
  loadPersistedData,
  savePersistedData,
} from '../core/storage/storageService';
import {
  calculatePrayerTimes,
  formatPrayerClock,
  getNextPrayerInfo,
  PRAYER_LABELS_AR,
  type NextPrayerInfo,
} from '../core/prayer/prayerCalculator';
import { showLocalNotification } from '../core/notifications/notificationService';
import { playTasbihClick, triggerHaptic } from '../core/audio/audioFeedback';
import { playAdhanChime } from '../core/audio/adhanAudio';
import { ADHKAR_ITEMS } from '../data/adhkarCatalog';
import { DEFAULT_SETTINGS } from '../data/defaultSettings';
import { TASBIH_PRESETS } from '../data/tasbihPresets';
import type {
  AdhkarCategoryId,
  AppSettings,
  DailyPrayerLog,
  DhikrItem,
  FardPrayerKey,
  GoodDeedCategory,
  GoodDeedEntry,
  NavTab,
  PersistedAppData,
  PrayerLogStatus,
  PrayerTimesResult,
  ReminderItem,
  TasbihPreset,
  ToastMessage,
  ToolsSectionTab,
} from '../domain/models';

export type PrayerSectionTab = 'times' | 'tracker' | 'calendar' | 'qibla';

export const EMPTY_PRAYER_LOG: DailyPrayerLog = {
  fajr: 'none',
  dhuhr: 'none',
  asr: 'none',
  maghrib: 'none',
  isha: 'none',
};

interface AppContextValue {
  now: Date;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  prayerSection: PrayerSectionTab;
  openPrayerSection: (section: PrayerSectionTab) => void;
  toolsSection: ToolsSectionTab;
  openToolsSection: (section: ToolsSectionTab) => void;
  selectedCategory: AdhkarCategoryId | 'favorites' | null;
  openAdhkarCategory: (category: AdhkarCategoryId | 'favorites' | null) => void;

  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  toggleTheme: () => void;

  favorites: string[];
  toggleFavorite: (dhikrId: string) => void;

  favoriteNames: number[];
  toggleFavoriteName: (number: number) => void;

  bookmarkedSurahs: string[];
  toggleSurahBookmark: (surahId: string) => void;
  completedSurahsToday: string[];
  toggleSurahCompletedToday: (surahId: string) => void;

  prayerLogs: Record<string, DailyPrayerLog>;
  todayPrayerLog: DailyPrayerLog;
  setPrayerLogStatus: (
    dateKey: string,
    prayer: FardPrayerKey,
    status: PrayerLogStatus
  ) => void;
  cycleTodayPrayerStatus: (prayer: FardPrayerKey) => void;
  prayerStreakDays: number;

  fastingDays: Record<string, boolean>;
  toggleFastingDay: (dateKey: string) => void;

  goodDeeds: GoodDeedEntry[];
  addGoodDeed: (entry: {
    category: GoodDeedCategory;
    titleAr: string;
    noteAr?: string;
    amountLabel?: string;
    dateKey?: string;
  }) => void;
  deleteGoodDeed: (id: string) => void;

  dailyTasbihHistory: Record<string, number>;
  dailyAdhkarHistory: Record<string, number>;

  allAdhkar: DhikrItem[];
  customAdhkar: DhikrItem[];
  addCustomDhikr: (item: Omit<DhikrItem, 'id' | 'isCustom'>) => void;
  deleteCustomDhikr: (id: string) => void;

  dhikrCounts: Record<string, number>;
  incrementDhikr: (dhikr: DhikrItem) => boolean;
  resetDhikr: (dhikrId: string) => void;
  resetCategoryProgress: (categoryId: AdhkarCategoryId) => void;
  getCategoryProgress: (categoryId: AdhkarCategoryId) => {
    completedItems: number;
    totalItems: number;
    percent: number;
  };

  allTasbihPresets: TasbihPreset[];
  activeTasbihPreset: TasbihPreset;
  tasbihSessionCount: number;
  tasbihRoundsCompleted: number;
  tasbihTodayTotal: number;
  tasbihLifetimeTotal: number;
  selectTasbihPreset: (id: string) => void;
  tapTasbih: () => boolean;
  resetTasbihSession: () => void;
  addCustomTasbihPreset: (label: string, targetCount: number) => void;
  deleteCustomTasbihPreset: (id: string) => void;

  updateReminder: (id: string, partial: Partial<ReminderItem>) => void;
  addReminder: (titleAr: string, descriptionAr: string, time: string) => void;
  deleteReminder: (id: string) => void;

  prayerTimes: PrayerTimesResult;
  tomorrowFajr: Date;
  nextPrayer: NextPrayerInfo;

  streakDays: number;
  totalDailyAdhkarCompleted: number;
  toasts: ToastMessage[];
  pushToast: (title: string, body?: string) => void;
  dismissToast: (id: string) => void;

  exportBackupJson: () => string;
  importBackupJson: (raw: string) => { ok: boolean; messageAr: string };
  resetAllLocalData: () => void;
}

function buildInitialData(): PersistedAppData {
  const today = getTodayDateKey();
  const saved = loadPersistedData();

  const mergedSettings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...(saved?.settings ?? {}),
    location: saved?.settings?.location ?? DEFAULT_SETTINGS.location,
    prayerAlerts: {
      ...DEFAULT_SETTINGS.prayerAlerts,
      ...(saved?.settings?.prayerAlerts ?? {}),
    },
    reminders:
      saved?.settings?.reminders && saved.settings.reminders.length > 0
        ? saved.settings.reminders
        : DEFAULT_SETTINGS.reminders,
  };

  const savedProgress = saved?.dailyProgress;
  const isSameDay = savedProgress?.dateKey === today;

  return {
    settings: mergedSettings,
    favorites: saved?.favorites ?? [],
    favoriteNames: saved?.favoriteNames ?? [],
    bookmarkedSurahs: saved?.bookmarkedSurahs ?? ['mulk'],
    customAdhkar: saved?.customAdhkar ?? [],
    customTasbihPresets: saved?.customTasbihPresets ?? [],
    dailyProgress: isSameDay
      ? {
          dateKey: savedProgress.dateKey,
          dhikrCounts: savedProgress.dhikrCounts ?? {},
          tasbihTodayTotal: savedProgress.tasbihTodayTotal ?? 0,
          completedSurahsToday: savedProgress.completedSurahsToday ?? [],
        }
      : {
          dateKey: today,
          dhikrCounts: {},
          tasbihTodayTotal: 0,
          completedSurahsToday: [],
        },
    dailyTasbihHistory: saved?.dailyTasbihHistory ?? {},
    dailyAdhkarHistory: saved?.dailyAdhkarHistory ?? {},
    prayerLogs: saved?.prayerLogs ?? {},
    fastingDays: saved?.fastingDays ?? {},
    goodDeeds: saved?.goodDeeds ?? [],
    tasbih: saved?.tasbih ?? {
      activePresetId: TASBIH_PRESETS[0].id,
      sessionCount: 0,
      roundsCompleted: 0,
      lifetimeTotal: 0,
    },
    streakDays: saved?.streakDays ?? 1,
    lastActiveDateKey: saved?.lastActiveDateKey ?? today,
    firedRemindersToday: saved?.firedRemindersToday ?? {},
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PersistedAppData>(buildInitialData);
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [prayerSection, setPrayerSection] = useState<PrayerSectionTab>('times');
  const [toolsSection, setToolsSection] = useState<ToolsSectionTab>('names');
  const [selectedCategory, setSelectedCategory] = useState<
    AdhkarCategoryId | 'favorites' | null
  >(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const dataRef = useRef(data);

  useEffect(() => {
    dataRef.current = data;
    savePersistedData(data);
  }, [data]);

  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        data.settings.theme === 'dark' ? '#0B120F' : '#0F5132'
      );
    }
  }, [data.settings.theme]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = new Date();
      setNow(current);
      const todayKey = getTodayDateKey(current);
      if (dataRef.current.dailyProgress.dateKey !== todayKey) {
        setData((prev) => {
          const isConsecutive = prev.lastActiveDateKey === getYesterdayDateKey(current);
          return {
            ...prev,
            dailyProgress: {
              dateKey: todayKey,
              dhikrCounts: {},
              tasbihTodayTotal: 0,
              completedSurahsToday: [],
            },
            firedRemindersToday: {},
            streakDays: isConsecutive ? prev.streakDays + 1 : 1,
            lastActiveDateKey: todayKey,
          };
        });
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, body?: string) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, body }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 5000);
    },
    [dismissToast]
  );

  const prayerTimes = useMemo(() => {
    const { latitude, longitude, timezoneOffsetHours } = data.settings.location;
    return calculatePrayerTimes(
      now,
      latitude,
      longitude,
      timezoneOffsetHours,
      data.settings.calculationMethod,
      data.settings.asrSchool
    );
  }, [
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    data.settings.location.latitude,
    data.settings.location.longitude,
    data.settings.location.timezoneOffsetHours,
    data.settings.calculationMethod,
    data.settings.asrSchool,
  ]);

  const tomorrowFajr = useMemo(() => {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const { latitude, longitude, timezoneOffsetHours } = data.settings.location;
    return calculatePrayerTimes(
      tomorrow,
      latitude,
      longitude,
      timezoneOffsetHours,
      data.settings.calculationMethod,
      data.settings.asrSchool
    ).fajr;
  }, [
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    data.settings.location.latitude,
    data.settings.location.longitude,
    data.settings.location.timezoneOffsetHours,
    data.settings.calculationMethod,
    data.settings.asrSchool,
  ]);

  const nextPrayer = useMemo(
    () => getNextPrayerInfo(now, prayerTimes, tomorrowFajr),
    [now, prayerTimes, tomorrowFajr]
  );

  useEffect(() => {
    const checkReminders = () => {
      const current = new Date();
      const todayKey = getTodayDateKey(current);
      const hh = current.getHours().toString().padStart(2, '0');
      const mm = current.getMinutes().toString().padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const snapshot = dataRef.current;

      snapshot.settings.reminders.forEach((rem) => {
        if (!rem.enabled || rem.time !== currentHHMM) return;
        const fireKey = `rem_${rem.id}`;
        if (snapshot.firedRemindersToday[fireKey] === todayKey) return;

        setData((prev) => ({
          ...prev,
          firedRemindersToday: {
            ...prev.firedRemindersToday,
            [fireKey]: todayKey,
          },
        }));

        showLocalNotification(`أذكاري · ${rem.titleAr}`, rem.descriptionAr);
        pushToast(rem.titleAr, rem.descriptionAr);
      });

      const minutesBefore = snapshot.settings.prayerAlerts.minutesBefore;
      const checkKeys: FardPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
      checkKeys.forEach((pKey) => {
        if (!snapshot.settings.prayerAlerts[pKey]) return;
        const pTime = prayerTimes[pKey];
        const alertDate = new Date(pTime.getTime() - minutesBefore * 60 * 1000);
        const ahh = alertDate.getHours().toString().padStart(2, '0');
        const amm = alertDate.getMinutes().toString().padStart(2, '0');
        if (`${ahh}:${amm}` !== currentHHMM) return;

        const fireKey = `prayer_${pKey}_${minutesBefore}`;
        if (snapshot.firedRemindersToday[fireKey] === todayKey) return;

        setData((prev) => ({
          ...prev,
          firedRemindersToday: {
            ...prev.firedRemindersToday,
            [fireKey]: todayKey,
          },
        }));

        const pLabel = PRAYER_LABELS_AR[pKey];
        const timeStr = formatPrayerClock(pTime, snapshot.settings.use24HourClock);
        const body =
          minutesBefore === 0
            ? `حان الآن موعد صلاة ${pLabel} (${timeStr})`
            : `يتبقى ${minutesBefore} دقائق على صلاة ${pLabel} (${timeStr})`;
        showLocalNotification(`تنبيه الصلاة · ${pLabel}`, body);
        if (snapshot.settings.adhanTone !== 'silent') {
          playAdhanChime(snapshot.settings.adhanTone, snapshot.settings.adhanVolume);
        }
        pushToast(`صلاة ${pLabel}`, body);
      });
    };

    const timer = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(timer);
  }, [prayerTimes, pushToast]);

  const allAdhkar = useMemo(
    () => [...ADHKAR_ITEMS, ...data.customAdhkar],
    [data.customAdhkar]
  );

  const allTasbihPresets = useMemo(
    () => [...TASBIH_PRESETS, ...data.customTasbihPresets],
    [data.customTasbihPresets]
  );

  const activeTasbihPreset = useMemo(() => {
    return (
      allTasbihPresets.find((p) => p.id === data.tasbih.activePresetId) ??
      TASBIH_PRESETS[0]
    );
  }, [allTasbihPresets, data.tasbih.activePresetId]);

  const openPrayerSection = useCallback((section: PrayerSectionTab) => {
    setPrayerSection(section);
    setActiveTab('prayer');
  }, []);

  const openToolsSection = useCallback((section: ToolsSectionTab) => {
    setToolsSection(section);
    setActiveTab('tools');
  }, []);

  const openAdhkarCategory = useCallback(
    (category: AdhkarCategoryId | 'favorites' | null) => {
      setSelectedCategory(category);
      setActiveTab('adhkar');
    },
    []
  );

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const toggleFavorite = useCallback((dhikrId: string) => {
    setData((prev) => {
      const exists = prev.favorites.includes(dhikrId);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== dhikrId)
          : [...prev.favorites, dhikrId],
      };
    });
  }, []);

  const toggleFavoriteName = useCallback((num: number) => {
    setData((prev) => {
      const exists = prev.favoriteNames.includes(num);
      return {
        ...prev,
        favoriteNames: exists
          ? prev.favoriteNames.filter((n) => n !== num)
          : [...prev.favoriteNames, num],
      };
    });
  }, []);

  const toggleSurahBookmark = useCallback((surahId: string) => {
    setData((prev) => {
      const exists = prev.bookmarkedSurahs.includes(surahId);
      return {
        ...prev,
        bookmarkedSurahs: exists
          ? prev.bookmarkedSurahs.filter((id) => id !== surahId)
          : [...prev.bookmarkedSurahs, surahId],
      };
    });
  }, []);

  const toggleSurahCompletedToday = useCallback((surahId: string) => {
    setData((prev) => {
      const list = prev.dailyProgress.completedSurahsToday ?? [];
      const exists = list.includes(surahId);
      return {
        ...prev,
        dailyProgress: {
          ...prev.dailyProgress,
          completedSurahsToday: exists
            ? list.filter((id) => id !== surahId)
            : [...list, surahId],
        },
        lastActiveDateKey: getTodayDateKey(),
      };
    });
  }, []);

  const todayKey = getTodayDateKey(now);
  const todayPrayerLog: DailyPrayerLog = useMemo(
    () => ({
      ...EMPTY_PRAYER_LOG,
      ...(data.prayerLogs[todayKey] ?? {}),
    }),
    [data.prayerLogs, todayKey]
  );

  const setPrayerLogStatus = useCallback(
    (dateKey: string, prayer: FardPrayerKey, status: PrayerLogStatus) => {
      setData((prev) => {
        const existing = {
          ...EMPTY_PRAYER_LOG,
          ...(prev.prayerLogs[dateKey] ?? {}),
        };
        if (prev.settings.hapticsEnabled) {
          triggerHaptic(10);
        }
        return {
          ...prev,
          prayerLogs: {
            ...prev.prayerLogs,
            [dateKey]: {
              ...existing,
              [prayer]: status,
            },
          },
          lastActiveDateKey: getTodayDateKey(),
        };
      });
    },
    []
  );

  const cycleTodayPrayerStatus = useCallback(
    (prayer: FardPrayerKey) => {
      const order: PrayerLogStatus[] = ['none', 'prayed', 'jamaah', 'late'];
      const current = todayPrayerLog[prayer];
      const next = order[(order.indexOf(current) + 1) % order.length];
      setPrayerLogStatus(todayKey, prayer, next);
    },
    [todayPrayerLog, todayKey, setPrayerLogStatus]
  );

  const prayerStreakDays = useMemo(() => {
    let streak = 0;
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (let i = 0; i < 365; i++) {
      const key = getTodayDateKey(cursor);
      const log = data.prayerLogs[key];
      const done =
        log &&
        (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as FardPrayerKey[]).every(
          (k) => log[k] === 'prayed' || log[k] === 'jamaah' || log[k] === 'late'
        );
      if (done) {
        streak++;
      } else if (i > 0) {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }, [data.prayerLogs, now]);

  const toggleFastingDay = useCallback(
    (dateKey: string) => {
      setData((prev) => {
        const nextVal = !prev.fastingDays[dateKey];
        const nextMap = { ...prev.fastingDays };
        if (nextVal) {
          nextMap[dateKey] = true;
        } else {
          delete nextMap[dateKey];
        }
        return {
          ...prev,
          fastingDays: nextMap,
        };
      });
      pushToast('تم تحديث سجل الصيام', 'حُفظت الحالة محلياً على جهازك.');
    },
    [pushToast]
  );

  const addGoodDeed = useCallback(
    (entry: {
      category: GoodDeedCategory;
      titleAr: string;
      noteAr?: string;
      amountLabel?: string;
      dateKey?: string;
    }) => {
      const cleanTitle = entry.titleAr.trim();
      if (!cleanTitle) return;
      const newEntry: GoodDeedEntry = {
        id: `deed_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        dateKey: entry.dateKey ?? getTodayDateKey(),
        category: entry.category,
        titleAr: cleanTitle,
        noteAr: entry.noteAr?.trim() || undefined,
        amountLabel: entry.amountLabel?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        goodDeeds: [newEntry, ...prev.goodDeeds],
      }));
      pushToast('تقبّل الله منك', 'حُفظ العمل الصالح في سجلك الخاص.');
    },
    [pushToast]
  );

  const deleteGoodDeed = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      goodDeeds: prev.goodDeeds.filter((d) => d.id !== id),
    }));
  }, []);

  const addCustomDhikr = useCallback(
    (item: Omit<DhikrItem, 'id' | 'isCustom'>) => {
      const newItem: DhikrItem = {
        ...item,
        id: `custom_${Date.now()}`,
        isCustom: true,
      };
      setData((prev) => ({
        ...prev,
        customAdhkar: [newItem, ...prev.customAdhkar],
      }));
      pushToast('تمت إضافة الذكر', 'حُفظ الذكر محلياً في جهازك.');
    },
    [pushToast]
  );

  const deleteCustomDhikr = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      customAdhkar: prev.customAdhkar.filter((item) => item.id !== id),
      favorites: prev.favorites.filter((fav) => fav !== id),
    }));
  }, []);

  const incrementDhikr = useCallback((dhikr: DhikrItem): boolean => {
    let justCompleted = false;
    setData((prev) => {
      const current = prev.dailyProgress.dhikrCounts[dhikr.id] ?? 0;
      if (current >= dhikr.targetCount) {
        return prev;
      }
      const next = current + 1;
      justCompleted = next >= dhikr.targetCount;
      if (prev.settings.hapticsEnabled) {
        triggerHaptic(justCompleted ? [18, 40, 24] : 10);
      }
      if (prev.settings.soundEnabled) {
        playTasbihClick(justCompleted);
      }
      const dKey = getTodayDateKey();
      const nextAdhkarHist = justCompleted
        ? {
            ...prev.dailyAdhkarHistory,
            [dKey]: (prev.dailyAdhkarHistory[dKey] ?? 0) + 1,
          }
        : prev.dailyAdhkarHistory;

      return {
        ...prev,
        dailyProgress: {
          ...prev.dailyProgress,
          dhikrCounts: {
            ...prev.dailyProgress.dhikrCounts,
            [dhikr.id]: next,
          },
        },
        dailyAdhkarHistory: nextAdhkarHist,
        lastActiveDateKey: dKey,
      };
    });
    return justCompleted;
  }, []);

  const resetDhikr = useCallback((dhikrId: string) => {
    setData((prev) => {
      const nextCounts = { ...prev.dailyProgress.dhikrCounts };
      delete nextCounts[dhikrId];
      return {
        ...prev,
        dailyProgress: {
          ...prev.dailyProgress,
          dhikrCounts: nextCounts,
        },
      };
    });
  }, []);

  const resetCategoryProgress = useCallback(
    (categoryId: AdhkarCategoryId) => {
      setData((prev) => {
        const nextCounts = { ...prev.dailyProgress.dhikrCounts };
        allAdhkar
          .filter((item) => item.categoryId === categoryId)
          .forEach((item) => {
            delete nextCounts[item.id];
          });
        return {
          ...prev,
          dailyProgress: {
            ...prev.dailyProgress,
            dhikrCounts: nextCounts,
          },
        };
      });
    },
    [allAdhkar]
  );

  const getCategoryProgress = useCallback(
    (categoryId: AdhkarCategoryId) => {
      const items = allAdhkar.filter((item) => item.categoryId === categoryId);
      const totalItems = items.length;
      if (totalItems === 0) {
        return { completedItems: 0, totalItems: 0, percent: 0 };
      }
      const completedItems = items.filter(
        (item) => (data.dailyProgress.dhikrCounts[item.id] ?? 0) >= item.targetCount
      ).length;
      return {
        completedItems,
        totalItems,
        percent: Math.round((completedItems / totalItems) * 100),
      };
    },
    [allAdhkar, data.dailyProgress.dhikrCounts]
  );

  const selectTasbihPreset = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasbih: {
        ...prev.tasbih,
        activePresetId: id,
        sessionCount: 0,
      },
    }));
  }, []);

  const tapTasbih = useCallback((): boolean => {
    let completedRound = false;
    setData((prev) => {
      const preset =
        [...TASBIH_PRESETS, ...prev.customTasbihPresets].find(
          (p) => p.id === prev.tasbih.activePresetId
        ) ?? TASBIH_PRESETS[0];
      const nextSession = prev.tasbih.sessionCount + 1;
      const reachedTarget = nextSession >= preset.targetCount;
      completedRound = reachedTarget;

      if (prev.settings.hapticsEnabled) {
        triggerHaptic(reachedTarget ? [20, 40, 20] : 10);
      }
      if (prev.settings.soundEnabled) {
        playTasbihClick(reachedTarget);
      }
      const dKey = getTodayDateKey();

      return {
        ...prev,
        tasbih: {
          ...prev.tasbih,
          sessionCount: reachedTarget ? 0 : nextSession,
          roundsCompleted: reachedTarget
            ? prev.tasbih.roundsCompleted + 1
            : prev.tasbih.roundsCompleted,
          lifetimeTotal: prev.tasbih.lifetimeTotal + 1,
        },
        dailyProgress: {
          ...prev.dailyProgress,
          tasbihTodayTotal: prev.dailyProgress.tasbihTodayTotal + 1,
        },
        dailyTasbihHistory: {
          ...prev.dailyTasbihHistory,
          [dKey]: (prev.dailyTasbihHistory[dKey] ?? 0) + 1,
        },
        lastActiveDateKey: dKey,
      };
    });
    return completedRound;
  }, []);

  const resetTasbihSession = useCallback(() => {
    setData((prev) => ({
      ...prev,
      tasbih: {
        ...prev.tasbih,
        sessionCount: 0,
      },
    }));
  }, []);

  const addCustomTasbihPreset = useCallback(
    (label: string, targetCount: number) => {
      const cleanLabel = label.trim();
      if (!cleanLabel) return;
      const clampedTarget = Math.max(1, Math.min(10000, Math.round(targetCount)));
      const newPreset: TasbihPreset = {
        id: `tcustom_${Date.now()}`,
        label: cleanLabel,
        targetCount: clampedTarget,
        isCustom: true,
      };
      setData((prev) => ({
        ...prev,
        customTasbihPresets: [...prev.customTasbihPresets, newPreset],
        tasbih: {
          ...prev.tasbih,
          activePresetId: newPreset.id,
          sessionCount: 0,
        },
      }));
      pushToast('تمت إضافة التسبيح', `الهدف اليومي: ${clampedTarget}`);
    },
    [pushToast]
  );

  const deleteCustomTasbihPreset = useCallback((id: string) => {
    setData((prev) => {
      const nextCustom = prev.customTasbihPresets.filter((p) => p.id !== id);
      const nextActive =
        prev.tasbih.activePresetId === id
          ? TASBIH_PRESETS[0].id
          : prev.tasbih.activePresetId;
      return {
        ...prev,
        customTasbihPresets: nextCustom,
        tasbih: {
          ...prev.tasbih,
          activePresetId: nextActive,
          sessionCount:
            prev.tasbih.activePresetId === id ? 0 : prev.tasbih.sessionCount,
        },
      };
    });
  }, []);

  const updateReminder = useCallback((id: string, partial: Partial<ReminderItem>) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        reminders: prev.settings.reminders.map((r) =>
          r.id === id ? { ...r, ...partial } : r
        ),
      },
    }));
  }, []);

  const addReminder = useCallback(
    (titleAr: string, descriptionAr: string, time: string) => {
      const cleanTitle = titleAr.trim();
      if (!cleanTitle) return;
      const newRem: ReminderItem = {
        id: `rem_${Date.now()}`,
        titleAr: cleanTitle,
        descriptionAr: descriptionAr.trim() || 'تذكير يومي بذكر الله تعالى',
        time,
        enabled: true,
        kind: 'adhkar',
      };
      setData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          reminders: [...prev.settings.reminders, newRem],
        },
      }));
      pushToast('تم حفظ التذكير', `سيصلك تنبيه الساعة ${time}`);
    },
    [pushToast]
  );

  const deleteReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        reminders: prev.settings.reminders.filter((r) => r.id !== id),
      },
    }));
  }, []);

  const totalDailyAdhkarCompleted = useMemo(() => {
    return allAdhkar.filter(
      (item) => (data.dailyProgress.dhikrCounts[item.id] ?? 0) >= item.targetCount
    ).length;
  }, [allAdhkar, data.dailyProgress.dhikrCounts]);

  const exportBackupJson = useCallback((): string => {
    return JSON.stringify(
      {
        app: 'adhkari',
        schemaVersion: 3,
        exportedAt: new Date().toISOString(),
        data: dataRef.current,
      },
      null,
      2
    );
  }, []);

  const importBackupJson = useCallback(
    (raw: string): { ok: boolean; messageAr: string } => {
      try {
        const parsed = JSON.parse(raw) as {
          app?: string;
          data?: Partial<PersistedAppData>;
        };
        const candidate = parsed?.data ?? (parsed as Partial<PersistedAppData>);
        if (!candidate || typeof candidate !== 'object' || !candidate.settings) {
          return {
            ok: false,
            messageAr: 'الملف غير صالح أو لا يطابق صيغة نسخة أذكاري الاحتياطية.',
          };
        }

        const today = getTodayDateKey();
        const merged: PersistedAppData = {
          settings: {
            ...DEFAULT_SETTINGS,
            ...candidate.settings,
            location: candidate.settings.location ?? DEFAULT_SETTINGS.location,
            prayerAlerts: {
              ...DEFAULT_SETTINGS.prayerAlerts,
              ...(candidate.settings.prayerAlerts ?? {}),
            },
            reminders:
              Array.isArray(candidate.settings.reminders) &&
              candidate.settings.reminders.length > 0
                ? candidate.settings.reminders
                : DEFAULT_SETTINGS.reminders,
          },
          favorites: Array.isArray(candidate.favorites) ? candidate.favorites : [],
          favoriteNames: Array.isArray(candidate.favoriteNames)
            ? candidate.favoriteNames
            : [],
          bookmarkedSurahs: Array.isArray(candidate.bookmarkedSurahs)
            ? candidate.bookmarkedSurahs
            : ['mulk'],
          customAdhkar: Array.isArray(candidate.customAdhkar)
            ? candidate.customAdhkar
            : [],
          customTasbihPresets: Array.isArray(candidate.customTasbihPresets)
            ? candidate.customTasbihPresets
            : [],
          dailyProgress: candidate.dailyProgress ?? {
            dateKey: today,
            dhikrCounts: {},
            tasbihTodayTotal: 0,
            completedSurahsToday: [],
          },
          dailyTasbihHistory:
            candidate.dailyTasbihHistory &&
            typeof candidate.dailyTasbihHistory === 'object'
              ? candidate.dailyTasbihHistory
              : {},
          dailyAdhkarHistory:
            candidate.dailyAdhkarHistory &&
            typeof candidate.dailyAdhkarHistory === 'object'
              ? candidate.dailyAdhkarHistory
              : {},
          prayerLogs:
            candidate.prayerLogs && typeof candidate.prayerLogs === 'object'
              ? candidate.prayerLogs
              : {},
          fastingDays:
            candidate.fastingDays && typeof candidate.fastingDays === 'object'
              ? candidate.fastingDays
              : {},
          goodDeeds: Array.isArray(candidate.goodDeeds) ? candidate.goodDeeds : [],
          tasbih: candidate.tasbih ?? {
            activePresetId: TASBIH_PRESETS[0].id,
            sessionCount: 0,
            roundsCompleted: 0,
            lifetimeTotal: 0,
          },
          streakDays:
            typeof candidate.streakDays === 'number' ? candidate.streakDays : 1,
          lastActiveDateKey: candidate.lastActiveDateKey ?? today,
          firedRemindersToday: {},
        };

        setData(merged);
        pushToast('تمت استعادة البيانات بنجاح', 'أُعيدت جميع سجلاتك وأذكارك وإعداداتك.');
        return { ok: true, messageAr: 'تمت استعادة النسخة الاحتياطية بنجاح.' };
      } catch {
        return {
          ok: false,
          messageAr: 'تعذّر قراءة ملف JSON. تأكد من سلامة الملف وحاول مجدداً.',
        };
      }
    },
    [pushToast]
  );

  const resetAllLocalData = useCallback(() => {
    clearPersistedData();
    const today = getTodayDateKey();
    setData({
      settings: DEFAULT_SETTINGS,
      favorites: [],
      favoriteNames: [],
      bookmarkedSurahs: ['mulk'],
      customAdhkar: [],
      customTasbihPresets: [],
      dailyProgress: {
        dateKey: today,
        dhikrCounts: {},
        tasbihTodayTotal: 0,
        completedSurahsToday: [],
      },
      dailyTasbihHistory: {},
      dailyAdhkarHistory: {},
      prayerLogs: {},
      fastingDays: {},
      goodDeeds: [],
      tasbih: {
        activePresetId: TASBIH_PRESETS[0].id,
        sessionCount: 0,
        roundsCompleted: 0,
        lifetimeTotal: 0,
      },
      streakDays: 1,
      lastActiveDateKey: today,
      firedRemindersToday: {},
    });
    pushToast('تمت إعادة ضبط البيانات', 'أعيدت جميع الإعدادات إلى الوضع الافتراضي.');
  }, [pushToast]);

  const value: AppContextValue = {
    now,
    activeTab,
    setActiveTab,
    prayerSection,
    openPrayerSection,
    toolsSection,
    openToolsSection,
    selectedCategory,
    openAdhkarCategory,
    settings: data.settings,
    updateSettings,
    toggleTheme,
    favorites: data.favorites,
    toggleFavorite,
    favoriteNames: data.favoriteNames,
    toggleFavoriteName,
    bookmarkedSurahs: data.bookmarkedSurahs,
    toggleSurahBookmark,
    completedSurahsToday: data.dailyProgress.completedSurahsToday ?? [],
    toggleSurahCompletedToday,
    prayerLogs: data.prayerLogs,
    todayPrayerLog,
    setPrayerLogStatus,
    cycleTodayPrayerStatus,
    prayerStreakDays,
    fastingDays: data.fastingDays,
    toggleFastingDay,
    goodDeeds: data.goodDeeds,
    addGoodDeed,
    deleteGoodDeed,
    dailyTasbihHistory: data.dailyTasbihHistory,
    dailyAdhkarHistory: data.dailyAdhkarHistory,
    allAdhkar,
    customAdhkar: data.customAdhkar,
    addCustomDhikr,
    deleteCustomDhikr,
    dhikrCounts: data.dailyProgress.dhikrCounts,
    incrementDhikr,
    resetDhikr,
    resetCategoryProgress,
    getCategoryProgress,
    allTasbihPresets,
    activeTasbihPreset,
    tasbihSessionCount: data.tasbih.sessionCount,
    tasbihRoundsCompleted: data.tasbih.roundsCompleted,
    tasbihTodayTotal: data.dailyProgress.tasbihTodayTotal,
    tasbihLifetimeTotal: data.tasbih.lifetimeTotal,
    selectTasbihPreset,
    tapTasbih,
    resetTasbihSession,
    addCustomTasbihPreset,
    deleteCustomTasbihPreset,
    updateReminder,
    addReminder,
    deleteReminder,
    prayerTimes,
    tomorrowFajr,
    nextPrayer,
    streakDays: data.streakDays,
    totalDailyAdhkarCompleted,
    toasts,
    pushToast,
    dismissToast,
    exportBackupJson,
    importBackupJson,
    resetAllLocalData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
