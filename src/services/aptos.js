const { AptosClient } = require('aptos');

function createAptosClient(nodeUrl) {
  return new AptosClient(nodeUrl);
}

function parseCoinTypeParts(coinType) {
  const [addr, module, name] = coinType.split('::');
  if (!addr || !module || !name) {
    throw new Error(`Invalid coin type: ${coinType}`);
  }
  return { addr, module, name };
}

async function getAccountResourceSafe(client, account, resourceType) {
  try {
    return await client.getAccountResource(account, resourceType);
  } catch (e) {
    if (e?.status === 404 || /not found/i.test(String(e))) return null;
    throw e;
  }
}

async function getCoinInfo(client, coinType) {
  const { addr } = parseCoinTypeParts(coinType);
  const res = await getAccountResourceSafe(client, addr, `0x1::coin::CoinInfo<${coinType}>`);
  if (!res) return null;
  const data = res.data;
  return {
    symbol: data.symbol,
    name: data.name,
    decimals: Number(data.decimals)
  };
}

async function getCoinBalanceRaw(client, account, coinType) {
  const res = await getAccountResourceSafe(client, account, `0x1::coin::CoinStore<${coinType}>`);
  if (!res) return '0';
  return res.data.coin.value; // string
}

function formatUnits(valueStr, decimals) {
  // Avoid float precision errors using string slicing
  const negative = valueStr.startsWith('-');
  const v = negative ? valueStr.slice(1) : valueStr;
  const pad = decimals - v.length + 1;
  const whole = pad > 0 ? '0' : v.slice(0, v.length - decimals);
  const frac = pad > 0 ? '0'.repeat(pad) + v : v.slice(v.length - decimals);
  const trimmedFrac = frac.replace(/0+$/, '');
  return (negative ? '-' : '') + (trimmedFrac ? `${whole}.${trimmedFrac}` : whole);
}

async function getCoinBalancePretty(client, account, coinType) {
  const info = await getCoinInfo(client, coinType);
  const raw = await getCoinBalanceRaw(client, account, coinType);
  if (!info) {
    return { coinType, symbol: coinType.split('::').pop(), decimals: 0, raw, formatted: raw };
  }
  const formatted = info.decimals > 0 ? formatUnits(raw, info.decimals) : raw;
  return { coinType, symbol: info.symbol, decimals: info.decimals, raw, formatted, name: info.name };
}

function isAptosAddress(s) {
  return typeof s === 'string' && /^0x[0-9a-fA-F]+$/.test(s);
}

module.exports = {
  createAptosClient,
  getCoinInfo,
  getCoinBalanceRaw,
  getCoinBalancePretty,
  isAptosAddress,
};

