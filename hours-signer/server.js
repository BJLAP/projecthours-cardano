// server.js  — run THIS file, not app.js

// 1) Force a V3-capable serialization lib BEFORE any other imports:
process.env.LUCID_CARDANO_SERIALIZATION_LIB = "@dcspark/cardano-multiplatform-lib-nodejs";

// 2) Ensure Web Crypto exists (for keygen etc.)
const { webcrypto } = await import("node:crypto");
globalThis.crypto ??= webcrypto;

// 3) Now load your app (which imports lucid-cardano later)
await import("./app.js");
