import blueprint from "./plutus.json" with { type: "json" };
import { lucidPreprod } from "./lucid.js";

function spendingValidator(title) {
  const v = blueprint.validators.find(x => x.title === title);
  if (!v) throw new Error(`Validator ${title} not found`);
  return { type: "PlutusV3", script: v.compiledCode };
}
function mintingPolicy(title, lucid, params) {
  const v = blueprint.validators.find(x => x.title === title);
  if (!v) throw new Error(`Validator ${title} not found`);
  return { type: "PlutusV3", script: lucid.utils.applyParamsToScript(v.compiledCode, params) };
}

export async function mintOrBurn(args) {
  const { Data, fromText } = await import("lucid-cardano");     // dynamic
  const { blockfrostKey, issuerSk, approverSk, assetName, issuerPkhHex, employeeAddress, anchorRef, redeemer, dryRun = false } = args;

  const lucid = await lucidPreprod(blockfrostKey);

  const assetNameBytes = fromText(assetName);
  const policyScript = mintingPolicy("hourspolicy.hourspolicy.mint", lucid, [assetNameBytes, issuerPkhHex]);
  const policyId = lucid.utils.mintingPolicyToId(policyScript);
  const unit = policyId + assetNameBytes;

  const anchorScript = spendingValidator("anchor.anchor.spend");

  const amount = ("Approve" in redeemer.action) ? BigInt(redeemer.minutes) : -BigInt(redeemer.minutes);

  let tx = await lucid.newTx()
    .collectFrom([anchorRef])
    .attachSpendingValidator(anchorScript)
    .mintAssets({ [unit]: amount })
    .attachMintingPolicy(policyScript)
    .attachMintingPolicyRedeemer(Data.to(redeemer));

  if ("Approve" in redeemer.action) {
    tx = tx.payToAddress(employeeAddress, { [unit]: BigInt(redeemer.minutes), lovelace: 2_000_000n });
  }

  const completed = await tx.complete();
  const withApprover = await (await completed.signWithPrivateKey(approverSk)).complete();
  const fullySigned  = await (await withApprover.signWithPrivateKey(issuerSk)).complete();

  if (dryRun) return { cbor: fullySigned.toString(), policyId, unit };

  const txHash = await fullySigned.submit();
  return { txHash, policyId, unit };
}
