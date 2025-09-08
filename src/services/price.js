const axios = require('axios');

async function getAptPriceUSD() {
  try {
    const url = 'https://api.coingecko.com/api/v3/simple/price?ids=aptos&vs_currencies=usd';
    const { data } = await axios.get(url, { timeout: 8000 });
    const v = data?.aptos?.usd;
    if (typeof v === 'number') return v;
  } catch (_) {}
  return null;
}

async function getDexScreenerPriceUSD(query) {
  try {
    const { data } = await axios.get(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`, { timeout: 8000 });
    const pairs = Array.isArray(data?.pairs) ? data.pairs : [];
    const aptPair = pairs.find(p => (p?.chainId === 'aptos') && p?.priceUsd);
    if (aptPair && aptPair.priceUsd) return Number(aptPair.priceUsd);
  } catch (_) {}
  return null;
}

async function getPriceUSD(token) {
  const t = token.trim();
  if (/^apt(os)?$/i.test(t)) {
    const p = await getAptPriceUSD();
    if (p != null) return { token: 'APT', priceUsd: p, source: 'coingecko' };
  }
  // Try DexScreener by coin type or symbol
  const p2 = await getDexScreenerPriceUSD(t);
  if (p2 != null) return { token: t, priceUsd: p2, source: 'dexscreener' };
  return null;
}

module.exports = { getPriceUSD };

