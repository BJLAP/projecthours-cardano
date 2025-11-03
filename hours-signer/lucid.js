export async function lucidPreprod(blockfrostKey) {
  const { Lucid, Blockfrost } = await import("lucid-cardano"); // dynamic
  return await Lucid.new(
    new Blockfrost("https://cardano-preprod.blockfrost.io/api/v0", blockfrostKey),
    "Preprod"
  );
}
