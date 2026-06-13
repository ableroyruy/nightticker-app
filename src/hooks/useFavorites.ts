import { useEffect } from 'react';
import { useFavoritesStore } from '@/store/favoritesStore';
import { FavoriteAsset, MarketType } from '@/types/market';

/**
 * Hook for managing favorites with AsyncStorage persistence.
 * Favorites are stored locally on the device only.
 */
export function useFavorites() {
  const {
    favorites,
    isLoaded,
    loadFavorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    clearFavorites,
  } = useFavoritesStore();

  // Load favorites on mount
  useEffect(() => {
    if (!isLoaded) {
      loadFavorites();
    }
  }, [isLoaded, loadFavorites]);

  return {
    favorites,
    isLoaded,
    addFavorite: (asset: Omit<FavoriteAsset, 'addedAt'>) => addFavorite(asset),
    removeFavorite: (symbol: string, market: MarketType) =>
      removeFavorite(symbol, market),
    toggleFavorite: (asset: Omit<FavoriteAsset, 'addedAt'>) =>
      toggleFavorite(asset),
    isFavorite: (symbol: string, market: MarketType) =>
      isFavorite(symbol, market),
    clearFavorites,
    favoritesCount: favorites.length,
    hasFavorites: favorites.length > 0,
  };
}
