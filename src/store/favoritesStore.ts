import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FavoriteAsset, MarketType } from '@/types/market';
import { STORAGE_KEYS } from '@/constants/api';

interface FavoritesStore {
  favorites: FavoriteAsset[];
  isLoaded: boolean;

  loadFavorites: () => Promise<void>;
  addFavorite: (asset: Omit<FavoriteAsset, 'addedAt'>) => Promise<void>;
  removeFavorite: (symbol: string, market: MarketType) => Promise<void>;
  toggleFavorite: (asset: Omit<FavoriteAsset, 'addedAt'>) => Promise<void>;
  isFavorite: (symbol: string, market: MarketType) => boolean;
  clearFavorites: () => Promise<void>;
}

export const useFavoritesStore = create<FavoritesStore>((set, get) => ({
  favorites: [],
  isLoaded: false,

  loadFavorites: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES);
      if (stored) {
        const favorites = JSON.parse(stored) as FavoriteAsset[];
        set({ favorites, isLoaded: true });
      } else {
        set({ favorites: [], isLoaded: true });
      }
    } catch (error) {
      console.warn('Failed to load favorites:', error);
      set({ favorites: [], isLoaded: true });
    }
  },

  addFavorite: async (asset) => {
    const { favorites } = get();
    const existingIndex = favorites.findIndex(
      (f) => f.symbol === asset.symbol && f.market === asset.market
    );

    if (existingIndex !== -1) {
      return; // Already exists
    }

    const newFavorite: FavoriteAsset = {
      ...asset,
      addedAt: Date.now(),
    };

    const newFavorites = [...favorites, newFavorite];

    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify(newFavorites)
      );
      set({ favorites: newFavorites });
    } catch (error) {
      console.warn('Failed to save favorite:', error);
    }
  },

  removeFavorite: async (symbol, market) => {
    const { favorites } = get();
    const newFavorites = favorites.filter(
      (f) => !(f.symbol === symbol && f.market === market)
    );

    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify(newFavorites)
      );
      set({ favorites: newFavorites });
    } catch (error) {
      console.warn('Failed to remove favorite:', error);
    }
  },

  toggleFavorite: async (asset) => {
    const { isFavorite, addFavorite, removeFavorite } = get();

    if (isFavorite(asset.symbol, asset.market)) {
      await removeFavorite(asset.symbol, asset.market);
    } else {
      await addFavorite(asset);
    }
  },

  isFavorite: (symbol, market) => {
    const { favorites } = get();
    return favorites.some((f) => f.symbol === symbol && f.market === market);
  },

  clearFavorites: async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.FAVORITES);
      set({ favorites: [] });
    } catch (error) {
      console.warn('Failed to clear favorites:', error);
    }
  },
}));

// Selectors
export const selectFavorites = (state: FavoritesStore) => state.favorites;

export const selectIsLoaded = (state: FavoritesStore) => state.isLoaded;

export const selectIsFavorite = (symbol: string, market: MarketType) =>
  (state: FavoritesStore) =>
    state.favorites.some((f) => f.symbol === symbol && f.market === market);
