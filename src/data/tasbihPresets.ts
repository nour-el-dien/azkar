import type { TasbihPreset } from '../domain/models';

export const TASBIH_PRESETS: TasbihPreset[] = [
  {
    id: 'subhanallah',
    label: 'سُبْحَانَ اللَّهِ',
    sublabel: 'تُسَبّح الله وتنزّهه',
    targetCount: 33,
  },
  {
    id: 'alhamdulillah',
    label: 'الْحَمْدُ لِلَّهِ',
    sublabel: 'تملأ الميزان',
    targetCount: 33,
  },
  {
    id: 'allahuakbar',
    label: 'اللَّهُ أَكْبَرُ',
    sublabel: 'تعظيماً للخالق',
    targetCount: 34,
  },
  {
    id: 'istighfar',
    label: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    sublabel: 'طلب المغفرة والفرج',
    targetCount: 100,
  },
  {
    id: 'tahlil',
    label: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    sublabel: 'أفضل ما قلت أنا والنبيون',
    targetCount: 100,
  },
  {
    id: 'subhanallah_wabihamdihi',
    label: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    sublabel: 'حُطّت خطاياه وإن كانت مثل زبد البحر',
    targetCount: 100,
  },
  {
    id: 'salawat',
    label: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    sublabel: 'من صلى عليّ واحدةً صلى الله عليه عشراً',
    targetCount: 100,
  },
  {
    id: 'hawqala',
    label: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    sublabel: 'كنزٌ من كنوز الجنة',
    targetCount: 33,
  },
];
