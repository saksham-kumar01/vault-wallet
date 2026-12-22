export interface ChainConfig {
    id: number;
    name: string;
    shortName: string;
    symbol: string;
    rpcUrl: string;
    explorerUrl: string;
    accentColor: string;
}

export const SUPPORTED_CHAINS: Record<number, ChainConfig> = {
    11155111: {
        id: 11155111,
        name: 'Ethereum Sepolia',
        shortName: 'Sepolia',
        symbol: 'ETH',
        rpcUrl: 'https://ethereum-sepolia-rpc.publicnode.com',
        explorerUrl: 'https://sepolia.etherscan.io',
        accentColor: '#627EEA',
    },
    80002: {
        id: 80002,
        name: 'Polygon Amoy',
        shortName: 'Amoy',
        symbol: 'POL',
        rpcUrl: 'https://polygon-amoy-bor-rpc.publicnode.com',
        explorerUrl: 'https://amoy.polygonscan.com',
        accentColor: '#8247E5',
    },
    421614: {
        id: 421614,
        name: 'Arbitrum Sepolia',
        shortName: 'Arb Sepolia',
        symbol: 'ETH',
        rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc',
        explorerUrl: 'https://sepolia.arbiscan.io',
        accentColor: '#28A0F0',
    },
};

export const CHAIN_LIST = Object.values(SUPPORTED_CHAINS);
export const DEFAULT_CHAIN_ID = 11155111;