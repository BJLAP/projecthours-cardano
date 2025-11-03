// Force V3-capable lib BEFORE lucid loads
process.env.LUCID_CARDANO_SERIALIZATION_LIB = "@emurgo/cardano-serialization-lib-nodejs";

// Ensure WebCrypto exists
const { webcrypto } = await import("node:crypto");
globalThis.crypto ??= webcrypto;

// Load lucid AFTER the env is set
const { Lucid } = await import("lucid-cardano");

// Load blueprint
import blueprint from "./plutus.json" with { type: "json" };
console.log("Blueprint plutusVersion:", blueprint.preamble.plutusVersion);

const anchor = blueprint.validators.find(v => v.title === "anchor.anchor.spend");
if (!anchor) throw new Error("anchor.anchor.spend not in blueprint");

const anchorScript = { type: "PlutusV3", script: anchor.compiledCode };
console.log("anchorScript len:", anchorScript.script.length);

// No network needed for address derivation
const lucid = await Lucid.new(undefined, "Preprod");
const addr = lucid.utils.validatorToAddress(anchorScript);
console.log("OK, address:", addr);
