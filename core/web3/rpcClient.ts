import { ethers } from 'ethers';
import { SUPPORTED_CHAINS } from './chains';

export function getProvider(chainId: number): ethers.JsonRpcProvider {
    const chain = SUPPORTED_CHAINS[chainId];
    if (!chain) throw new Error(`Unsupported chain ID: ${chainId}`);
    return new ethers.JsonRpcProvider(chain.rpcUrl, chain.id, {
        staticNetwork: true,
    });
}

export async function fetchNativeBalance(
    address: string,
    chainId: number
): Promise<string> {
    const provider = getProvider(chainId);
    const balanceWei = await provider.getBalance(address);
    const formatted = ethers.formatEther(balanceWei);
    // Trim to 4 decimal places for clean UI display
    return Number(formatted).toFixed(4);
}