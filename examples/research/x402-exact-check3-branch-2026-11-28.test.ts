// Cases for check 3 (Network Supported Check) of the Nano exact scheme, run by pursekeeper against
// x402nano/exact branch limit-networks-to-supported at commit 8493e2f23791ac06a5240bd2b402ab2dcb249e5f.
// Not part of that branch. To re-run: copy this file into src/typescript/test/unit/ of a checkout of the branch,
// `npm ci --include=dev --ignore-scripts`, then `npx vitest run src/typescript/test/unit/<this file>`.
// It uses the branch's own mock signer, so no node is asked: a pair that passes checks 3 and 4 answers isValid true.
// The printed table is x402-exact-check3-branch-2026-11-28.json next to this file.
import { describe, it, expect } from "vitest";
import { x402Facilitator } from "@x402/core/facilitator";
import { ExactNanoScheme as FacilitatorExactNanoScheme } from "../../facilitator";
import { MOCK_SIGNER, MOCK_PAYMENT_PAYLOAD, MOCK_PAYMENT_REQUIREMENT_A } from "./setup";

const out: Record<string, unknown>[] = [];
const run = async (label: string, f: () => Promise<any>) => {
  let r: any;
  try { const v = await f(); r = { isValid: v.isValid, invalidReason: v.invalidReason ?? null }; }
  catch (e: any) { r = { threw: String(e?.message ?? e) }; }
  out.push({ label, ...r });
  return r;
};
const P = (n: string) => ({ ...MOCK_PAYMENT_PAYLOAD, accepted: { ...MOCK_PAYMENT_PAYLOAD.accepted, network: n } }) as any;
const R = (n: string) => ({ ...MOCK_PAYMENT_REQUIREMENT_A, network: n }) as any;

describe("pk check 3", () => {
  it("runs the table", async () => {
    const scheme = new FacilitatorExactNanoScheme(MOCK_SIGNER);
    const pairs: [string, string][] = [
      ["nano:mainnet", "nano:mainnet"],
      ["nano:dev", "nano:mainnet"],
      ["nano:mainnet", "nano:dev"],
      ["nano:dev", "nano:dev"],
      ["nano:*", "nano:*"],
      ["nano:*", "nano:mainnet"],
      ["nano:mainnet", "nano:*"],
      ["nano:testnet", "nano:mainnet"],
      ["nano:mainnet", "nano:testnet"],
      ["nano:testnet", "nano:testnet"],
      ["nano:betanet", "nano:betanet"],
      ["nano:Mainnet", "nano:mainnet"],
      ["NANO:mainnet", "nano:mainnet"],
      ["nano:mainnet ", "nano:mainnet"],
      ["raiblocks:mainnet", "nano:mainnet"],
    ];
    for (const [a, r] of pairs) await run(`direct accepted=${JSON.stringify(a)} requirements=${JSON.stringify(r)}`, () => scheme.verify(P(a), R(r)));
    // through @x402/core: one name registered
    const f1 = new x402Facilitator(); f1.register("nano:mainnet" as any, new FacilitatorExactNanoScheme(MOCK_SIGNER));
    for (const [a, r] of [["nano:dev", "nano:mainnet"], ["nano:mainnet", "nano:dev"], ["nano:dev", "nano:dev"], ["nano:testnet", "nano:testnet"]] as [string, string][])
      await run(`core[mainnet] accepted=${a} requirements=${r}`, () => f1.verify(P(a), R(r)));
    // through @x402/core: two names registered in one call
    const f2 = new x402Facilitator(); f2.register(["nano:mainnet", "nano:testnet"] as any, new FacilitatorExactNanoScheme(MOCK_SIGNER));
    for (const [a, r] of [["nano:dev", "nano:mainnet"], ["nano:mainnet", "nano:dev"], ["nano:dev", "nano:dev"], ["nano:betanet", "nano:betanet"], ["nano:testnet", "nano:testnet"]] as [string, string][])
      await run(`core[mainnet,testnet] accepted=${a} requirements=${r}`, () => f2.verify(P(a), R(r)));
    out.push({ label: "core[mainnet,testnet] getSupported", kinds: f2.getSupported().kinds.map((k: any) => k.network) });
    console.log("PKTABLE " + JSON.stringify(out));
    expect(out.length).toBeGreaterThan(0);
  });
});
