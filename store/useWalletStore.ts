import { DEFAULT_CHAIN_ID } from '../core/web3/chains';
import { create } from 'zustand';
import {
    generateNewWallet,
    importWalletFromMnemonic,
} from '../core/crypto/walletEngine';
import {
    authenticateWithBiometrics,
    clearVault,
    getMnemonicFromVault,
    saveMnemonicToVault,
} from '../core/storage/secureVault';

interface WalletState {
    address: string | null;
    mnemonic: string | null;
    hasWallet: boolean;
    isLocked: boolean;
    isLoading: boolean;
    activeChainId: number;
    setActiveChain: (chainId: number) => void;



    checkExistingWallet: () => Promise<void>;
    createWallet: () => Promise<string>;
    importWallet: (phrase: string) => Promise<void>;
    unlockWallet: () => Promise<boolean>;
    lockWallet: () => void;
    resetWallet: () => Promise<void>;
}

export const useWalletStore = create<WalletState>((set) => ({
    address: null,
    mnemonic: null,
    hasWallet: false,
    isLocked: true,
    isLoading: true,
    activeChainId: DEFAULT_CHAIN_ID,
    setActiveChain: (chainId: number) => set({ activeChainId: chainId }),


    checkExistingWallet: async () => {
        set({ isLoading: true });
        const stored = await getMnemonicFromVault();
        if (stored) {
            const wallet = importWalletFromMnemonic(stored);
            set({
                address: wallet.address,
                hasWallet: true,
                isLocked: true,
                isLoading: false,
            });
        } else {
            set({ hasWallet: false, isLocked: false, isLoading: false });
        }
    },

    createWallet: async () => {
        const wallet = generateNewWallet();
        await saveMnemonicToVault(wallet.mnemonic);
        set({
            address: wallet.address,
            mnemonic: wallet.mnemonic,
            hasWallet: true,
            isLocked: false,
        });
        return wallet.mnemonic;
    },

    importWallet: async (phrase: string) => {
        const wallet = importWalletFromMnemonic(phrase);
        await saveMnemonicToVault(wallet.mnemonic);
        set({
            address: wallet.address,
            mnemonic: wallet.mnemonic,
            hasWallet: true,
            isLocked: false,
        });
    },

    unlockWallet: async () => {
        const ok = await authenticateWithBiometrics('Unlock your crypto vault');
        if (!ok) return false;

        const stored = await getMnemonicFromVault();
        if (!stored) return false;

        const wallet = importWalletFromMnemonic(stored);
        set({ address: wallet.address, mnemonic: wallet.mnemonic, isLocked: false });
        return true;
    },

    lockWallet: () => set({ mnemonic: null, isLocked: true }),

    resetWallet: async () => {
        await clearVault();
        set({ address: null, mnemonic: null, hasWallet: false, isLocked: false });
    },
}));