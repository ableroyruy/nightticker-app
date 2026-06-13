export const API = {
  // Hyperliquid API endpoints
  WS_URL: 'wss://api.hyperliquid.xyz/ws',
  REST_URL: 'https://api.hyperliquid.xyz/info',

  // Reconnection settings
  RECONNECT_DELAY: 3000,
  META_REFRESH_INTERVAL: 60000, // 1 minute

  // DEX identifier for XYZ market
  DEX: 'xyz',
};

export const STORAGE_KEYS = {
  FAVORITES: 'nightticker_favorites',
  RECENT_SEARCHES: 'nightticker_recent_searches',
  LANGUAGE: 'nightticker_language',
};

export const LIMITS = {
  RECENT_SEARCHES: 10,
  TOP_GAINERS: 5,
  TOP_LOSERS: 5,
  RELATED_STOCKS: 10,
};
