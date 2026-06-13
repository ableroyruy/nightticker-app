import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { StockCategory, StockSector } from '@/types/market';

// Root Stack Navigator
export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  StockDetail: { symbol: string; slug: string };
  Category: { category: StockCategory };
  Sector: { sector: StockSector };
  PopularRanking: undefined;
  Disclaimer: undefined;
  Privacy: undefined;
  Settings: undefined;
};

// Bottom Tab Navigator
export type MainTabParamList = {
  Home: undefined;
  Ranking: { filter?: 'gainers' | 'losers'; category?: StockCategory };
  Search: undefined;
  Favorites: undefined;
};

// Screen Props Types
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
  BottomTabScreenProps<MainTabParamList, T>;

// Combined Props for screens that need both stack and tab navigation
export type HomeScreenProps = MainTabScreenProps<'Home'>;
export type RankingScreenProps = MainTabScreenProps<'Ranking'>;
export type SearchScreenProps = MainTabScreenProps<'Search'>;
export type FavoritesScreenProps = MainTabScreenProps<'Favorites'>;
export type StockDetailScreenProps = RootStackScreenProps<'StockDetail'>;
export type CategoryScreenProps = RootStackScreenProps<'Category'>;
export type SectorScreenProps = RootStackScreenProps<'Sector'>;
export type DisclaimerScreenProps = RootStackScreenProps<'Disclaimer'>;
export type PrivacyScreenProps = RootStackScreenProps<'Privacy'>;
export type SettingsScreenProps = RootStackScreenProps<'Settings'>;

// Declare global navigation types for useNavigation hook
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
