# Objective
- A Telegram bot which can check the price of some tokens like APT, AMI on the Aptos network.
- This bot can check the current balance of an address on Hyperion pools (https://hyperion.xyz/pools?tab=Positions)
- This bot can check the current balance of an address on Goblin Vault (https://goblin.fi/vault)

---

## Implementation (Node.js + Docker)

This repo contains a Node.js Telegram bot with:
- Price lookup for APT (CoinGecko) and other tokens (DexScreener search)
- Balance lookup for configured Hyperion pool LP coin types
- Balance lookup for configured Goblin vault share coin types

Balances are read directly from the Aptos chain via the official JSON-RPC using the `aptos` SDK. You provide the relevant coin types to check via environment variables.

### Commands
- `/price <token|coinType>`: Returns estimated USD price. Supports `APT` and attempts a DexScreener search for other tokens or coin types.
- `/hyperion <address>`: Returns balances for configured Hyperion pool coin types under the given address.
- `/goblin <address>`: Returns balances for configured Goblin vault coin types under the given address.

### Prerequisites
- Telegram bot token (create via @BotFather)
- Node.js 18+ (for local runs) or Docker

### Configure
Create a `.env` (or use environment variables) based on `.env.example`:

```
TELEGRAM_BOT_TOKEN=<your_telegram_bot_token>
APTOS_NODE_URL=https://fullnode.mainnet.aptoslabs.com/v1

# Replace with actual coin types used by Hyperion/Goblin on Aptos
HYPERION_COIN_TYPES=0x<hyperion_addr>::pool::LPTokenA-APT,0x<hyperion_addr>::pool::LPTokenB-APT
GOBLIN_COIN_TYPES=0x<goblin_addr>::vault::VaultShare
```

Notes:
- Coin types must be full type strings, e.g. `0x1::aptos_coin::AptosCoin`.
- The bot reads balances using `0x1::coin::CoinStore<coinType>` and formats them using `0x1::coin::CoinInfo<coinType>` decimals.

### Run locally
```
npm install
npm start
```

### Docker
Build and run with Docker:
```
docker build -t aptos-telegram-bot .
docker run --rm \
  -e TELEGRAM_BOT_TOKEN=$TELEGRAM_BOT_TOKEN \
  -e APTOS_NODE_URL=https://fullnode.mainnet.aptoslabs.com/v1 \
  -e HYPERION_COIN_TYPES="0x<hyperion_addr>::pool::LPTokenA-APT,0x<hyperion_addr>::pool::LPTokenB-APT" \
  -e GOBLIN_COIN_TYPES="0x<goblin_addr>::vault::VaultShare" \
  aptos-telegram-bot
```

### Examples
- `/price APT` → Fetches APT price via CoinGecko.
- `/price 0x1::aptos_coin::AptosCoin` → Attempts price via DexScreener search.
- `/hyperion 0xabc...` → Returns balances of configured Hyperion LP coin types.
- `/goblin 0xabc...` → Returns balances of configured Goblin vault coin types.

### Notes & Limitations
- Price data for non-APT tokens depends on DexScreener search availability on Aptos and may not exist for all tokens; in that case, the bot reports it as unavailable.
- Hyperion/Goblin commands rely on you providing the correct coin types representing LP shares or vault shares. If you share the exact coin types, the bot will report balances correctly.
- All on-chain reads use the configured `APTOS_NODE_URL` (defaults to mainnet).
