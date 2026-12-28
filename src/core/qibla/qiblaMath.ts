const KAABA_LAT = 21.422487;
const KAABA_LON = 39.826206;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371;

/**
 * Computes great-circle initial bearing from given coordinates to the Kaaba
 * in degrees clockwise from true North (0 - 360).
 */
export function calculateQiblaBearing(latitude: number, longitude: number): number {
  const lat1 = latitude * DEG_TO_RAD;
  const lat2 = KAABA_LAT * DEG_TO_RAD;
  const deltaLon = (KAABA_LON - longitude) * DEG_TO_RAD;

  const y = Math.sin(deltaLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLon);

  const bearing = Math.atan2(y, x) * RAD_TO_DEG;
  return (bearing + 360) % 360;
}

/**
 * Computes distance from given coordinates to the Kaaba in kilometers.
 */
export function calculateDistanceToKaabaKm(latitude: number, longitude: number): number {
  const lat1 = latitude * DEG_TO_RAD;
  const lat2 = KAABA_LAT * DEG_TO_RAD;
  const dLat = (KAABA_LAT - latitude) * DEG_TO_RAD;
  const dLon = (KAABA_LON - longitude) * DEG_TO_RAD;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

export function getCardinalDirectionAr(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  if (normalized >= 337.5 || normalized < 22.5) return 'الشمال';
  if (normalized < 67.5) return 'الشمال الشرقي';
  if (normalized < 112.5) return 'الشرق';
  if (normalized < 157.5) return 'الجنوب الشرقي';
  if (normalized < 202.5) return 'الجنوب';
  if (normalized < 247.5) return 'الجنوب الغربي';
  if (normalized < 292.5) return 'الغرب';
  return 'الشمال الغربي';
}
