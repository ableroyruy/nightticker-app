import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { colors } from '@/constants/theme';

import { TabNavigator } from './TabNavigator';
import { StockDetailScreen } from '@/screens/StockDetailScreen';
import { CategoryScreen } from '@/screens/CategoryScreen';
import { SectorScreen } from '@/screens/SectorScreen';
import { PopularRankingScreen } from '@/screens/PopularRankingScreen';
import { DisclaimerScreen } from '@/screens/DisclaimerScreen';
import { PrivacyScreen } from '@/screens/PrivacyScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.background.primary,
        },
        headerTintColor: colors.text.primary,
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: colors.background.primary,
        },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="StockDetail"
        component={StockDetailScreen}
        options={{
          headerShown: true,
          headerBackTitle: '',
          headerTitle: '',
        }}
      />
      <Stack.Screen
        name="Category"
        component={CategoryScreen}
        options={{
          headerShown: true,
          headerBackTitle: '',
        }}
      />
      <Stack.Screen
        name="Sector"
        component={SectorScreen}
        options={{
          headerShown: true,
          headerBackTitle: '',
        }}
      />
      <Stack.Screen
        name="PopularRanking"
        component={PopularRankingScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Disclaimer"
        component={DisclaimerScreen}
        options={{
          headerShown: true,
          headerTitle: 'Disclaimer',
        }}
      />
      <Stack.Screen
        name="Privacy"
        component={PrivacyScreen}
        options={{
          headerShown: true,
          headerTitle: 'Privacy Policy',
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerShown: true,
          headerTitle: 'Settings',
        }}
      />
    </Stack.Navigator>
  );
}
