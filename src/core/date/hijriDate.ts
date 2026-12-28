export function formatHijriDateAr(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(date);
    } catch {
      return formatGregorianDateAr(date);
    }
  }
}

export function formatGregorianDateAr(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('ar');
  }
}

export function getGreetingByHour(hour: number): {
  titleAr: string;
  subtitleAr: string;
  suggestedCategory: 'morning' | 'evening' | 'after_prayer' | 'sleep';
} {
  if (hour >= 4 && hour < 12) {
    return {
      titleAr: 'صباح الذكر والسكينة',
      subtitleAr: 'ابدأ يومك بأذكار الصباح وحصّن قلبك بطمأنينة الذكر',
      suggestedCategory: 'morning',
    };
  }
  if (hour >= 12 && hour < 16) {
    return {
      titleAr: 'طاب يومك بذكر الله',
      subtitleAr: 'تفقّد مواقيت صلاتك واجعل لسانك رطباً بالتسبيح والاستغفار',
      suggestedCategory: 'after_prayer',
    };
  }
  if (hour >= 16 && hour < 21) {
    return {
      titleAr: 'مساء السكينة والطمأنينة',
      subtitleAr: 'أذكار المساء حرزٌ لك من كل سوء وبركةٌ في ليلتك',
      suggestedCategory: 'evening',
    };
  }
  return {
    titleAr: 'ليلةٌ مباركة وهادئة',
    subtitleAr: 'اختم يومك بأذكار النوم والاستغفار وصلاة الوتر',
    suggestedCategory: 'sleep',
  };
}
