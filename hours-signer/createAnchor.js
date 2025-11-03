import blueprint from "./plutus.json" with { type: "json" };
import { lucidPreprod } from "./lucid.js";

function spendingValidator(title) {
  const v = blueprint.validators.find(x => x.title === title);
  if (!v) throw new Error(`Validator ${title} not found; have: ${blueprint.validators.map(y=>y.title).join(", ")}`);
  if (!v.compiledCode) throw new Error(`Validator ${title} missing compiledCode`);
  return { type: "PlutusV3", script: v.compiledCode };
}

export async function createAnchor({ blockfrostKey, issuerSk, dryRun = false }) {
  const { Data } = await import("lucid-cardano");               // dynamic
  const lucid = await lucidPreprod(blockfrostKey);
  lucid.selectWalletFromPrivateKey(issuerSk);

  const anchorScript = spendingValidator("anchor.anchor.spend");
  console.log("anchorScript preview:", { type: anchorScript.type, len: anchorScript.script.length });

  const anchorAddr = lucid.utils.validatorToAddress(anchorScript);

  const tx = await lucid.newTx()
    .payToContract(anchorAddr, { inline: Data.void() }, { lovelace: 2_000_000n })
    .complete();

  const signed = await tx.sign().complete();
  if (dryRun) return { cbor: signed.toString(), anchorAddr };

  const txHash = await signed.submit();
  const [u] = (await lucid.utxosByAddress(anchorAddr)).sort((a,b)=> a.txHash < b.txHash ? 1 : -1);
  return { txHash, outputIndex: u.outputIndex, anchorAddr };
}
