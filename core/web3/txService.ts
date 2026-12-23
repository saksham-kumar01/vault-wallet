import { ethers } from 'ethers';
import { getProvider } from './rpcClient';
import { SUPPORTED_CHAINS } from './chains';

export interface GasEstimate {
    gasLimit: bigint;
    maxFeePerGas: bigint;
    estimatedFeeEth: string;
}

export async function estimateNativeTransferGas(
    chainId: number,
    from: string,
    to: string,
    amountEth: string
): Promise<GasEstimate> {
    if (!ethers.isAddress(to)) {
        throw new Error('Invalid recipient address');
    }

    const provider = getProvider(chainId);
    const value = ethers.parseEther(amountEth || '0');

    const [feeData, gasLimit] = await Promise.all([
        provider.getFeeData(),
        provider.estimateGas({ from, to, value }).catch(() => 21000n),
    ]);

    const maxFeePerGas = feeData.maxFeePerGas ?? feeData.gasPrice ?? 0n;
    const totalFeeWei = gasLimit * maxFeePerGas;

    return {
        gasLimit,
        maxFeePerGas,
        estimatedFeeEth: Number(ethers.formatEther(totalFeeWei)).toFixed(6),
    };
}

export async function sendNativeTransaction(
    mnemonic: string,
    chainId: number,
    to: string,
    amountEth: string
): Promise<{ hash: string; explorerUrl: string }> {
    if (!ethers.isAddress(to)) {
        throw new Error('Invalid recipient address');
    }

    const provider = getProvider(chainId);
    const wallet = ethers.HDNodeWallet.fromPhrase(mnemonic).connect(provider);
    const value = ethers.parseEther(amountEth);

    const tx = await wallet.sendTransaction({
        to,
        value,
    });

    const chain = SUPPORTED_CHAINS[chainId];
    return {
        hash: tx.hash,
        explorerUrl: `${chain.explorerUrl}/tx/${tx.hash}`,
    };
}