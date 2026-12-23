import { usePriceStore } from '../store/usePriceStore';

const STREAMS = [
    'btcusdt@ticker',
    'ethusdt@ticker',
    'solusdt@ticker',
    'bnbusdt@ticker',
    'xrpusdt@ticker',
    'dogeusdt@ticker',
    'adausdt@ticker',
    'avaxusdt@ticker',
    'linkusdt@ticker',
    'polusdt@ticker',
    'arbusdt@ticker',
];

const WS_URL = `wss://stream.binance.com:9443/stream?streams=${STREAMS.join('/')}`;

const PAIR_TO_SYMBOL: Record<string, string> = {
    BTCUSDT: 'BTC',
    ETHUSDT: 'ETH',
    SOLUSDT: 'SOL',
    BNBUSDT: 'BNB',
    XRPUSDT: 'XRP',
    DOGEUSDT: 'DOGE',
    ADAUSDT: 'ADA',
    AVAXUSDT: 'AVAX',
    LINKUSDT: 'LINK',
    POLUSDT: 'POL',
    ARBUSDT: 'ARB',
};

let ws: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let shouldReconnect = false;

export function startPriceStream() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        return;
    }

    shouldReconnect = true;
    ws = new WebSocket(WS_URL);

    ws.onopen = () => {
        usePriceStore.getState().setConnected(true);
    };

    ws.onmessage = (event) => {
        try {
            const payload = JSON.parse(event.data);
            const data = payload?.data;
            if (!data?.s) return;

            const symbol = PAIR_TO_SYMBOL[data.s];
            if (!symbol) return;

            usePriceStore.getState().updateTicker({
                symbol,
                pair: data.s,
                price: parseFloat(data.c),
                changePercent: parseFloat(data.P),
                lastUpdated: Date.now(),
            });
        } catch {

        }
    };

    ws.onerror = () => {
        usePriceStore.getState().setConnected(false);
    };

    ws.onclose = () => {
        usePriceStore.getState().setConnected(false);
        ws = null;
        if (shouldReconnect) {
            reconnectTimer = setTimeout(startPriceStream, 3000);
        }
    };
}

export function stopPriceStream() {
    shouldReconnect = false;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (ws) {
        ws.close();
        ws = null;
    }
}