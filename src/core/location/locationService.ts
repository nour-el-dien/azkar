import type { CityLocation } from '../../domain/models';

export interface GeolocationOutcome {
  ok: boolean;
  location?: CityLocation;
  errorAr?: string;
}

export function requestCurrentLocation(): Promise<GeolocationOutcome> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({
        ok: false,
        errorAr: 'المتصفح الحالي لا يدعم خدمة تحديد الموقع الجغرافي.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tzOffsetHours = -new Date().getTimezoneOffset() / 60;
        resolve({
          ok: true,
          location: {
            id: 'gps-current',
            nameAr: 'موقعي الحالي',
            countryAr: `${pos.coords.latitude.toFixed(2)}°، ${pos.coords.longitude.toFixed(2)}°`,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            timezoneOffsetHours: tzOffsetHours,
            isGPS: true,
          },
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          resolve({
            ok: false,
            errorAr: 'تم رفض إذن الموقع. يمكنك اختيار مدينتك يدوياً من القائمة أدناه.',
          });
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          resolve({
            ok: false,
            errorAr: 'تعذر تحديد الموقع حالياً. يرجى اختيار المدينة يدوياً.',
          });
        } else {
          resolve({
            ok: false,
            errorAr: 'انتهت مهلة تحديد الموقع. حاول مجدداً أو اختر مدينة.',
          });
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      }
    );
  });
}
