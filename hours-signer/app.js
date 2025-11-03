import express from "express";


import { createAnchor } from "./createAnchor.js";
import { mintOrBurn } from "./mintOrBurn.js";

const app = express();
app.use(express.json({ limit: "64kb" }));

app.get("/healthz", (_req, res) => res.json({ ok: true, ts: Date.now() }));

app.post("/anchor", async (req, res, next) => {
  try {
    const result = await createAnchor({
      blockfrostKey: process.env.BLOCKFROST_KEY,
      issuerSk: process.env.ISSUER_SK,
      dryRun: !!req.query.dryRun
    });
    res.json(result);
  } catch (e) { next(e); }
});

app.post("/mint-burn", async (req, res, next) => {
  try {
    const result = await mintOrBurn({
      blockfrostKey: process.env.BLOCKFROST_KEY,
      issuerSk: process.env.ISSUER_SK,
      approverSk: process.env.APPROVER_SK,
      ...req.body,
      dryRun: !!req.query.dryRun
    });
    res.json(result);
  } catch (e) { next(e); }
});

import { lucidPreprod } from "./lucid.js";

app.get("/whoami", async (req, res) => {
  const role = (req.query.role ?? "issuer").toString(); // issuer | approver
  const sk = role === "approver" ? process.env.APPROVER_SK : process.env.ISSUER_SK;
  const lucid = await lucidPreprod(process.env.BLOCKFROST_KEY);
  lucid.selectWalletFromPrivateKey(sk);
  const address = await lucid.wallet.address();
  const vkh = lucid.utils.getAddressDetails(address).paymentCredential.hash;
  res.json({ role, address, vkh });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: String(err) });
});

app.listen(process.env.PORT ?? 8080, () => {
  console.log("Signer listening on", process.env.PORT ?? 8080);
});
