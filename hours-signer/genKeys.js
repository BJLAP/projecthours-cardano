import { webcrypto } from "node:crypto";
globalThis.crypto ??= webcrypto;   // ensure Web Crypto is available

import { generatePrivateKey, getAddressDetails, Lucid } from "lucid-cardano";

const sk = generatePrivateKey(); // now truly random each run
console.log("Private key:", sk);

const lucid = await Lucid.new(undefined, "Preprod"); // offline is fine
lucid.selectWalletFromPrivateKey(sk);
const addr = await lucid.wallet.address();
const vkh = getAddressDetails(addr).paymentCredential.hash;
console.log("Address:", addr);
console.log("VerificationKeyHash:", vkh);
