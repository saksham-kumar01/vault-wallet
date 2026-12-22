import { create } from 'zustand';

export interface TickerData {
    symbol: string;
    pair: string;
    price: number;
    changePercent: number;
    lastUpdated: number;
}

interface PriceState {
    tickers: Record<string, TickerData>;
    isConnected: boolean;
    updateTicker: (data: TickerData) => void;
    setConnected: (status: boolean) => void;
}

export const usePriceStore = create<PriceState>((set) => ({
    tickers: {},
    isConnected: false,

    updateTicker: (data) =>
        set((state) => ({
            tickers: {
                ...state.tickers,
                [data.symbol]: data,
            },
        })),

    setConnected: (status) => set({ isConnected: status }),
}));