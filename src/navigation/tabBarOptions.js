import { Platform } from 'react-native';
import { COLORS } from '../theme';

export const BASE_TAB_SCREEN_OPTIONS = {
  headerShown: false,
  tabBarActiveTintColor: COLORS.primary,
  tabBarInactiveTintColor: COLORS.textSecondary,
  tabBarHideOnKeyboard: true,
  tabBarLabelStyle: {
    fontSize: 10,
    fontWeight: '700',
    marginBottom: Platform.OS === 'ios' ? 0 : 4,
  },
  tabBarItemStyle: {
    paddingVertical: 2,
  },
  tabBarStyle: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: Platform.OS === 'ios' ? 18 : 8,
    paddingTop: 8,
    height: Platform.OS === 'ios' ? 82 : 66,
  },
};
