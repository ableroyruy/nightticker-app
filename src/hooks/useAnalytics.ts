import analytics from '@react-native-firebase/analytics';

/**
 * Firebase Analytics helper functions
 */
export function useAnalytics() {
  /**
   * Log when a user views a stock
   */
  const logStockView = async (symbol: string) => {
    try {
      await analytics().logEvent('stock_view', {
        symbol,
      });
    } catch (error) {
      console.warn('Analytics error:', error);
    }
  };

  /**
   * Log when a user opens a news article
   */
  const logNewsOpen = async (country: string, title?: string) => {
    try {
      await analytics().logEvent('news_open', {
        country,
        title: title?.substring(0, 100), // Limit title length
      });
    } catch (error) {
      console.warn('Analytics error:', error);
    }
  };

  /**
   * Log when a user adds a stock to favorites
   */
  const logAddFavorite = async (symbol: string) => {
    try {
      await analytics().logEvent('add_favorite', {
        symbol,
      });
    } catch (error) {
      console.warn('Analytics error:', error);
    }
  };

  /**
   * Log when a user removes a stock from favorites
   */
  const logRemoveFavorite = async (symbol: string) => {
    try {
      await analytics().logEvent('remove_favorite', {
        symbol,
      });
    } catch (error) {
      console.warn('Analytics error:', error);
    }
  };

  /**
   * Log search queries
   */
  const logSearch = async (query: string) => {
    try {
      await analytics().logEvent('search', {
        search_term: query,
      });
    } catch (error) {
      console.warn('Analytics error:', error);
    }
  };

  /**
   * Log screen views
   */
  const logScreenView = async (screenName: string, screenClass?: string) => {
    try {
      await analytics().logScreenView({
        screen_name: screenName,
        screen_class: screenClass || screenName,
      });
    } catch (error) {
      console.warn('Analytics error:', error);
    }
  };

  return {
    logStockView,
    logNewsOpen,
    logAddFavorite,
    logRemoveFavorite,
    logSearch,
    logScreenView,
  };
}
