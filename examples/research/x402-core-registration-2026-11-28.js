// Which network names does @x402/core hand to a scheme instance? Dummy scheme, no network calls, no keys.
const { x402Facilitator } = require('@x402/core/facilitator');
const mk = () => { const seen = []; return { seen, scheme: 'exact', caipFamily: 'nano:*', getExtra: () => undefined, getSigners: () => [],
  verify: async (p, r) => { seen.push(r.network); return { isValid: false, invalidReason: 'reached_scheme', payer: '' }; },
  settle: async (p, r) => ({ success: false, errorReason: 'reached_scheme', transaction: '', network: r.network, payer: '' }) }; };
const names = ['nano:mainnet', 'nano:testnet', 'nano:betanet', 'nano:dev', 'nano:*', 'nano:anything', 'eip155:8453'];
(async () => {
  const out = {};
  for (const [label, reg] of [['one network: nano:mainnet', 'nano:mainnet'], ['two networks: [nano:mainnet, nano:testnet]', ['nano:mainnet', 'nano:testnet']], ['three networks', ['nano:mainnet', 'nano:betanet', 'nano:testnet']], ['literal nano:*', 'nano:*']]) {
    const s = mk(); const f = new x402Facilitator(); f.register(reg, s);
    const rows = {};
    for (const n of names) {
      const req = { scheme: 'exact', network: n, asset: 'XNO', amount: '1', payTo: 'nano_1xug1q5t7nxoj3ywwzokiea9jz8fq8qfgzp8pbyfr3co3e5xgj755uofu8ue', maxTimeoutSeconds: 60 };
      try { const r = await f.verify({ x402Version: 2, accepted: req, payload: {} }, req); rows[n] = 'scheme called -> ' + r.invalidReason; }
      catch (e) { rows[n] = 'THROWS: ' + e.message; }
    }
    let sup; try { sup = f.getSupported().kinds.map(k => k.network); } catch (e) { sup = 'getSupported throws: ' + e.message; }
    out[label] = { supported_kinds: sup, rows };
  }
  console.log(JSON.stringify(out, null, 1));
})();
