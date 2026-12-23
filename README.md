# 🔐 Vault Wallet

**A non-custodial, multi-chain EVM cryptocurrency wallet built with React Native, Expo, and TypeScript.**

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Ethers.js](https://img.shields.io/badge/Ethers.js-2535A0?style=for-the-badge&logo=ethereum&logoColor=white)

Vault Wallet is a mobile-first Web3 wallet engineered for secure key management, multi-chain testnet asset tracking, real-time market streaming, and seamless peer-to-peer transfers—built from the ground up with native cryptographic polyfills and hardware-backed security.

---

## ✨ Key Features

- **Non-Custodial HD Wallet Management:** Generate new 12-word BIP-39 recovery phrases or import existing wallets securely using `@scure/bip39` and `ethers`.
- **Hardware-Backed Security & Biometrics:** Private keys and mnemonics are encrypted at rest via `expo-secure-store` (iOS Keychain / Android Keystore) and gated behind biometric authentication (`expo-local-authentication`).
- **Multi-Chain EVM Support:** Switch seamlessly across multiple EVM testnets with live RPC balance fetching and unified portfolio valuation.
- **Real-Time Market Streaming:** Live token prices and 24-hour percentage changes streamed directly over Binance WebSockets, complete with **All Assets**, **Gainers**, and **Losers** filtering.
- **Send & Receive Flows:** Sign and broadcast native token transfers with address validation and gas estimation, or receive funds with one-tap address copying and shareable wallet details.

---

## 🌐 Supported Networks

| Network | Chain ID | Native Token | Environment |
| :--- | :---: | :---: | :---: |
| **Ethereum Sepolia** | `11155111` | ETH | Testnet |
| **Polygon Amoy** | `80002` | POL | Testnet |
| **Arbitrum Sepolia** | `421614` | ETH | Testnet |

---

## 📱 App Preview

> *Add your screenshots in an `assets/screenshots/` folder to populate the gallery below.*

| Wallet Dashboard | Live Markets | Send & Receive |
| :---: | :---: | :---: |
| ![Dashboard](assets/screenshots/dashboard.png) | ![Markets](assets/screenshots/markets.png) | ![Send Receive](assets/screenshots/send-receive.png) |

---

## 🛠️ Tech Stack

- **Framework:** React Native, Expo (Expo Router), TypeScript
- **Blockchain & Cryptography:** `ethers`, `@scure/bip39`, React Native crypto polyfills (`react-native-get-random-values`)
- **Security:** `expo-secure-store`, `expo-local-authentication`
- **Real-Time Data:** Binance WebSocket API, Multi-Chain JSON-RPC Providers

---

## 📂 Project Structure

```text
vault-wallet/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Bottom tab navigation & theme config
│   │   ├── index.tsx          # Portfolio dashboard & multi-chain balances
│   │   └── markets.tsx        # Real-time WebSocket market tracker & filters
│   ├── onboarding/            # Wallet creation & mnemonic import flows
│   ├── send.tsx               # Transaction signing & broadcasting
│   ├── receive.tsx            # Public address display & copy/share
│   └── _layout.tsx            # Root layout, polyfills & biometric gate
├── services/                  # RPC providers, wallet utils & WebSocket clients
├── constants/                 # Network configs, chain IDs & theme tokens
└── assets/                    # App icons, splash screen & screenshots
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Expo Go** app on iOS/Android (or an Android Emulator / iOS Simulator)

### Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/saksham-kumar01/vault-wallet.git](https://github.com/saksham-kumar01/vault-wallet.git)
   cd vault-wallet
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables** *(if using custom Alchemy/Infura RPC URLs)*
   Create a `.env` file in the root directory:
   ```env
   EXPO_PUBLIC_SEPOLIA_RPC_URL=your_sepolia_rpc_url
   EXPO_PUBLIC_AMOY_RPC_URL=your_polygon_amoy_rpc_url
   EXPO_PUBLIC_ARBITRUM_SEPOLIA_RPC_URL=your_arbitrum_sepolia_rpc_url
   ```

4. **Start the Expo development server**
   ```bash
   npx expo start
   ```
   Scan the QR code with **Expo Go** on your mobile device, or press `a` for Android / `i` for iOS.

---

## 🛡️ Security Architecture & Disclaimer

- **Client-Side Only:** All cryptographic key generation and transaction signing happen locally on the device. Private keys and seed phrases are never transmitted to any external server.
- **Testnet Use Only:** Vault Wallet is configured for EVM **testnets** for development and demonstration purposes. Do not import seed phrases containing real mainnet funds.

---

## 🗺️ Roadmap

- [ ] ERC-20 token discovery and custom token imports
- [ ] On-chain transaction history feed per network
- [ ] QR code scanner for recipient wallet addresses
- [ ] WalletConnect v2 integration for dApp interactions

---

## 👨‍💻 Author

**Saksham Rajput**
- GitHub: [@saksham-kumar01](https://github.com/saksham-kumar01)
- LinkedIn: [Saksham Rajput](https://www.linkedin.com/in/saksham-rajput-411886235/)

---

## 📄 License

This project is licensed under the MIT License.
