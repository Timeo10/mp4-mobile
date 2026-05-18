export const STATUS_CONFIG = {
  signale: {
    label: 'Signalé',
    color: '#F59E0B',
    bg: '#FEF3C7',
    icon: 'flag-outline',
    mapColor: '#D97706',
  },
  en_cours: {
    label: 'En cours',
    color: '#3B82F6',
    bg: '#DBEAFE',
    icon: 'time-outline',
    mapColor: '#2563EB',
  },
  collecte: {
    label: 'Collecté',
    color: '#10B981',
    bg: '#D1FAE5',
    icon: 'checkmark-circle-outline',
    mapColor: '#059669',
  },
  valide: {
    label: 'Validé',
    color: '#8B5CF6',
    bg: '#EDE9FE',
    icon: 'star-outline',
    mapColor: '#7C3AED',
  },
  refuse: {
    label: 'Refusé',
    color: '#EF4444',
    bg: '#FEE2E2',
    icon: 'close-circle-outline',
    mapColor: '#DC2626',
  },
};

export const STATUS_OPTIONS = ['signale', 'en_cours', 'collecte', 'valide', 'refuse'];

export function getStatusConfig(status) {
  return STATUS_CONFIG[status] || STATUS_CONFIG.signale;
}
