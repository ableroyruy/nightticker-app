import { useEffect, useRef, useCallback } from 'react';
import { API } from '@/constants/api';
import { useTickerStore } from '@/store/tickerStore';

interface WebSocketMessage {
  channel: string;
  data: {
    mids?: Record<string, string>;
    [key: string]: unknown;
  };
}

interface MetaResponse {
  universe: Array<{ name: string }>;
}

interface AssetCtx {
  prevDayPx?: string;
}

/**
 * WebSocket hook for Hyperliquid ticker data.
 * Data source: Hyperliquid Market Prices (for informational purposes only)
 */
export function useHyperliquidTicker() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const metaIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevDayPricesRef = useRef<Record<string, number>>({});
  const isConnectingRef = useRef(false);

  const setTicker = useTickerStore((state) => state.setTicker);
  const setStatus = useTickerStore((state) => state.setStatus);
  const setLastUpdate = useTickerStore((state) => state.setLastUpdate);

  // Fetch meta data via REST API to get prevDayPx
  const fetchMetaData = useCallback(async () => {
    try {
      const response = await fetch(API.REST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'metaAndAssetCtxs', dex: API.DEX }),
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length >= 2) {
          const meta = data[0] as MetaResponse;
          const assetCtxs = data[1] as AssetCtx[];
          const universe = meta?.universe || [];

          assetCtxs.forEach((ctx, index) => {
            const coin = universe[index]?.name;
            if (coin && ctx.prevDayPx) {
              const symbol = `xyz:${coin}`;
              const prevDayPx = parseFloat(ctx.prevDayPx);
              if (!isNaN(prevDayPx)) {
                prevDayPricesRef.current[symbol] = prevDayPx;
              }
            }
          });
        }
      }
    } catch (error) {
      console.warn('Failed to fetch meta data:', error);
    }
  }, []);

  // Process ticker data from WebSocket
  const processTickerData = useCallback(
    (data: WebSocketMessage['data']) => {
      if (!data.mids) return;

      Object.entries(data.mids).forEach(([rawSymbol, midPx]) => {
        const price = parseFloat(midPx);
        if (isNaN(price)) return;

        // Normalize symbol - add xyz: prefix if not present
        const symbol = rawSymbol.startsWith('xyz:') ? rawSymbol : `xyz:${rawSymbol}`;

        // Get prevDayPx from cached meta data
        const prevDayPx = prevDayPricesRef.current[symbol] || price;
        const change24h = price - prevDayPx;
        const changePercent24h = prevDayPx !== 0 ? (change24h / prevDayPx) * 100 : 0;

        setTicker(symbol, {
          price,
          prevDayPx,
          change24h,
          changePercent24h,
        });
      });

      setLastUpdate(new Date());
    },
    [setTicker, setLastUpdate]
  );

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN || isConnectingRef.current) {
      return;
    }

    isConnectingRef.current = true;
    setStatus('connecting');

    // Fetch meta data first
    fetchMetaData();

    const ws = new WebSocket(API.WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      isConnectingRef.current = false;
      setStatus('connected');

      // Subscribe to allMids for real-time prices
      ws.send(
        JSON.stringify({
          method: 'subscribe',
          subscription: { type: 'allMids', dex: API.DEX },
        })
      );

      // Set up periodic meta data refresh for prevDayPx
      if (metaIntervalRef.current) {
        clearInterval(metaIntervalRef.current);
      }
      metaIntervalRef.current = setInterval(fetchMetaData, API.META_REFRESH_INTERVAL);
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        if (message.channel === 'allMids' && message.data) {
          processTickerData(message.data);
        }
      } catch (error) {
        console.warn('Failed to parse WebSocket message:', error);
      }
    };

    ws.onerror = () => {
      isConnectingRef.current = false;
      setStatus('disconnected');
    };

    ws.onclose = () => {
      isConnectingRef.current = false;
      setStatus('disconnected');

      // Clear meta refresh interval
      if (metaIntervalRef.current) {
        clearInterval(metaIntervalRef.current);
        metaIntervalRef.current = null;
      }

      // Attempt reconnection after delay
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      reconnectTimeoutRef.current = setTimeout(connect, API.RECONNECT_DELAY);
    };
  }, [setStatus, fetchMetaData, processTickerData]);

  // Disconnect from WebSocket
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (metaIntervalRef.current) {
      clearInterval(metaIntervalRef.current);
      metaIntervalRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setStatus('disconnected');
  }, [setStatus]);

  // Connect on mount, disconnect on unmount
  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  return {
    connect,
    disconnect,
  };
}
