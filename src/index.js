const TelegramBot = require('node-telegram-bot-api');
const { config } = require('./config');
const { createAptosClient, getCoinBalancePretty, isAptosAddress } = require('./services/aptos');
const { getPriceUSD } = require('./services/price');

if (!config.telegramToken) {
  console.error('Error: TELEGRAM_BOT_TOKEN is not set.');
  process.exit(1);
}

const bot = new TelegramBot(config.telegramToken, { polling: true });
const aptos = createAptosClient(config.aptosNodeUrl);

function helpText() {
  return [
    'Aptos Helper Bot — Commands:',
    '/price <token|coinType> – Price in USD (APT supported, others via DexScreener search)',
    '/hyperion <address> – Balances for configured Hyperion pool coin types',
    '/goblin <address> – Balances for configured Goblin vault coin types',
    '—',
    'Configure coin types via HYPERION_COIN_TYPES and GOBLIN_COIN_TYPES env vars.'
  ].join('\n');
}

bot.onText(/^\/start|^\/help/i, async (msg) => {
  bot.sendMessage(msg.chat.id, helpText());
});

bot.onText(/^\/price\s+(.+)/i, async (msg, match) => {
  const chatId = msg.chat.id;
  const arg = (match?.[1] || '').trim();
  if (!arg) return bot.sendMessage(chatId, 'Usage: /price <token|coinType>');
  try {
    const res = await getPriceUSD(arg);
    if (!res) return bot.sendMessage(chatId, `Price unavailable for "${arg}".`);
    bot.sendMessage(chatId, `${res.token.toUpperCase()} ≈ $${res.priceUsd.toFixed(4)} (source: ${res.source})`);
  } catch (err) {
    bot.sendMessage(chatId, `Error fetching price: ${err.message || err}`);
  }
});

async function balancesForCoinTypes(address, coinTypes) {
  const results = [];
  for (const ct of coinTypes) {
    try {
      const bal = await getCoinBalancePretty(aptos, address, ct);
      results.push(bal);
    } catch (e) {
      results.push({ coinType: ct, symbol: ct.split('::').pop(), formatted: '0', error: String(e) });
    }
  }
  return results;
}

bot.onText(/^\/hyperion\s+(.+)/i, async (msg, match) => {
  const chatId = msg.chat.id;
  const address = (match?.[1] || '').trim();
  if (!isAptosAddress(address)) return bot.sendMessage(chatId, 'Usage: /hyperion <aptos_address>');
  if (!config.hyperionCoinTypes.length) {
    return bot.sendMessage(chatId, 'Server not configured. Set HYPERION_COIN_TYPES to a comma-separated list of Hyperion pool coin types.');
  }
  try {
    const list = await balancesForCoinTypes(address, config.hyperionCoinTypes);
    const lines = list.map(b => `${b.symbol}: ${b.formatted}`);
    bot.sendMessage(chatId, ['Hyperion balances:', `Address: ${address}`, ...lines].join('\n'));
  } catch (err) {
    bot.sendMessage(chatId, `Error: ${err.message || err}`);
  }
});

bot.onText(/^\/goblin\s+(.+)/i, async (msg, match) => {
  const chatId = msg.chat.id;
  const address = (match?.[1] || '').trim();
  if (!isAptosAddress(address)) return bot.sendMessage(chatId, 'Usage: /goblin <aptos_address>');
  if (!config.goblinCoinTypes.length) {
    return bot.sendMessage(chatId, 'Server not configured. Set GOBLIN_COIN_TYPES to a comma-separated list of Goblin vault share coin types.');
  }
  try {
    const list = await balancesForCoinTypes(address, config.goblinCoinTypes);
    const lines = list.map(b => `${b.symbol}: ${b.formatted}`);
    bot.sendMessage(chatId, ['Goblin balances:', `Address: ${address}`, ...lines].join('\n'));
  } catch (err) {
    bot.sendMessage(chatId, `Error: ${err.message || err}`);
  }
});

console.log('Bot is running. Send /help to see commands.');

