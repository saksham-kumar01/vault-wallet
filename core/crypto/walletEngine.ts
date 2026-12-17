import { ethers } from 'ethers';

export interface GeneratedWallet {
    mnemonic: string;
    address: string;
    privateKey: string;
}

/**
 * Generates a new 12-word BIP-39 mnemonic and derives the default Ethereum account (m/44'/60'/0'/0/0).
 */
export function generateNewWallet(): GeneratedWallet {
    const entropy = ethers.randomBytes(16); // 128 bits = 12 words
    const mnemonic = ethers.Mnemonic.fromEntropy(entropy).phrase;
    const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic);

    return {
        mnemonic,
        address: hdNode.address,
        privateKey: hdNode.privateKey,
    };
}

/**
 * Validates and imports an existing 12 or 24-word seed phrase.
 */
export function importWalletFromMnemonic(phrase: string): GeneratedWallet {
    const cleaned = phrase.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!ethers.Mnemonic.isValidMnemonic(cleaned)) {
        throw new Error('Invalid seed phrase. Please check your words and try again.');
    }

    const hdNode = ethers.HDNodeWallet.fromPhrase(cleaned);
    return {
        mnemonic: cleaned,
        address: hdNode.address,
        privateKey: hdNode.privateKey,
    };
}