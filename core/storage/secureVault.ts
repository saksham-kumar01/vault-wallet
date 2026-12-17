import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

const MNEMONIC_KEY = 'vault_wallet_mnemonic_v1';

export async function saveMnemonicToVault(mnemonic: string): Promise<void> {
    await SecureStore.setItemAsync(MNEMONIC_KEY, mnemonic, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
}

export async function getMnemonicFromVault(): Promise<string | null> {
    return await SecureStore.getItemAsync(MNEMONIC_KEY);
}

export async function clearVault(): Promise<void> {
    await SecureStore.deleteItemAsync(MNEMONIC_KEY);
}

export async function authenticateWithBiometrics(
    reason = 'Unlock Vault Wallet'
): Promise<boolean> {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    // Fallback for emulators or devices without biometrics set up
    if (!hasHardware || !isEnrolled) return true;

    const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        fallbackLabel: 'Use Device Passcode',
        cancelLabel: 'Cancel',
    });

    return result.success;
}