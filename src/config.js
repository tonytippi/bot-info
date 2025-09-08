const dotenv = require('dotenv');
dotenv.config();

const config = {
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
  aptosNodeUrl: process.env.APTOS_NODE_URL || 'https://fullnode.mainnet.aptoslabs.com/v1',
  hyperionCoinTypes: (process.env.HYPERION_COIN_TYPES || '').split(',').map(s => s.trim()).filter(Boolean),
  goblinCoinTypes: (process.env.GOBLIN_COIN_TYPES || '').split(',').map(s => s.trim()).filter(Boolean),
  priceFallbackSymbol: process.env.PRICE_FALLBACK_SYMBOL || 'APT'
};

module.exports = { config };

