import { STATUS_CONFIG } from '../constants/status';

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function getSignalementCoordinates(signalement) {
  if (!signalement) {
    return null;
  }

  const candidates = [
    [signalement.latitude, signalement.longitude],
    [signalement.lat, signalement.lng],
    [signalement.location?.latitude, signalement.location?.longitude],
    [signalement.location?.lat, signalement.location?.lng],
    [signalement.position?.latitude, signalement.position?.longitude],
    [signalement.position?.lat, signalement.position?.lng],
    [signalement.localisation?.latitude, signalement.localisation?.longitude],
    [signalement.localisation?.lat, signalement.localisation?.lng],
    [signalement.coordinates?.latitude, signalement.coordinates?.longitude],
    [signalement.coordinates?.lat, signalement.coordinates?.lng],
    [signalement.gps?.latitude, signalement.gps?.longitude],
    [signalement.gps?.lat, signalement.gps?.lng],
  ];

  if (Array.isArray(signalement.coordinates) && signalement.coordinates.length >= 2) {
    candidates.push([signalement.coordinates[1], signalement.coordinates[0]]);
  }

  if (Array.isArray(signalement.location?.coordinates) && signalement.location.coordinates.length >= 2) {
    candidates.push([signalement.location.coordinates[1], signalement.location.coordinates[0]]);
  }

  for (const [latitude, longitude] of candidates) {
    const lat = toNumber(latitude);
    const lng = toNumber(longitude);
    if (lat !== null && lng !== null) {
      return { latitude: lat, longitude: lng };
    }
  }

  return null;
}

export function getSignalementAddress(signalement) {
  return [signalement?.adresse, signalement?.ville].filter(Boolean).join(', ');
}

export function formatSignalementDate(date) {
  if (!date) {
    return '-';
  }

  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getMapMarkers(signalements = []) {
  return signalements
    .map((signalement) => {
      const coordinates = getSignalementCoordinates(signalement);
      if (!coordinates) {
        return null;
      }

      return {
        ...signalement,
        ...coordinates,
        status: STATUS_CONFIG[signalement.statut] || STATUS_CONFIG.signale,
      };
    })
    .filter(Boolean);
}
