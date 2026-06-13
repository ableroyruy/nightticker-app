import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList } from './types';
import { colors } from '@/constants/theme';

import { HomeScreen } from '@/screens/HomeScreen';
import { RankingScreen } from '@/screens/RankingScreen';
import { SearchScreen } from '@/screens/SearchScreen';
import { FavoritesScreen } from '@/screens/FavoritesScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconName =
  | 'home'
  | 'home-outline'
  | 'bar-chart'
  | 'bar-chart-outline'
  | 'search'
  | 'search-outline'
  | 'star'
  | 'star-outline';

const getTabIcon = (
  routeName: keyof MainTabParamList,
  focused: boolean
): TabIconName => {
  switch (routeName) {
    case 'Home':
      return focused ? 'home' : 'home-outline';
    case 'Ranking':
      return focused ? 'bar-chart' : 'bar-chart-outline';
    case 'Search':
      return focused ? 'search' : 'search-outline';
    case 'Favorites':
      return focused ? 'star' : 'star-outline';
    default:
      return 'home-outline';
  }
};

export function TabNavigator() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  // Calculate tab bar height with safe area
  const tabBarHeight = 56 + Math.max(insets.bottom, Platform.OS === 'android' ? 8 : 0);
  const tabBarPaddingBottom = Math.max(insets.bottom, Platform.OS === 'android' ? 8 : 0);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const iconName = getTabIcon(route.name, focused);
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.accent.blue,
        tabBarInactiveTintColor: colors.text.muted,
        tabBarStyle: {
          backgroundColor: colors.background.secondary,
          borderTopColor: colors.border.default,
          borderTopWidth: 1,
          paddingTop: 8,
          paddingBottom: tabBarPaddingBottom,
          height: tabBarHeight,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginBottom: 4,
        },
        headerStyle: {
          backgroundColor: colors.background.primary,
          borderBottomColor: colors.border.default,
          borderBottomWidth: 1,
        },
        headerTintColor: colors.text.primary,
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: t('common.home'),
        }}
      />
      <Tab.Screen
        name="Ranking"
        component={RankingScreen}
        options={{
          tabBarLabel: t('common.ranking'),
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarLabel: t('common.search'),
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          tabBarLabel: t('common.favorites'),
        }}
      />
    </Tab.Navigator>
  );
}
