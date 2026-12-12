/* ============================================================
   SKELETAL APE SOCIETY - SITE CONFIG (the only file to edit)
   After deploy you normally edit NOTHING here: run `scripts/export-site.js` once (it writes js/deployment.js
   with the on-chain settings contract) and from then on update links from the terminal with
   `scripts/set-site.js` (mint link, collection link, ...). The values below are only fallbacks.
   ============================================================ */
window.SAS_CONFIG = {
  chain: "robinhood",              // robinhood | robinhoodTestnet
  contract: "",                    // NFT contract address (from OpenSea after deploy). The Collection page reads it.
  maxSupply: 9999,
  mintDate: "2027-01-01T00:00:00+05:30",

  /* OpenSea links (paste after deploy) */
  openseaMintUrl: "",              // the OpenSea mint / drop page
  openseaCollectionUrl: "",        // https://opensea.io/collection/<slug>
  openseaItemUrl: "",              // optional item link template, e.g. "https://opensea.io/item/robinhood/{contract}/{id}"


  /* Rewards (contract addresses after deploy) */
  skullDraw: { contract: "" },     // Skull Draw: winner of the month
  vault: { contract: "" },         // Bone Vault: creator earnings
  siteConfig: "",                  // SASSiteConfig address (export-site.js writes it into js/deployment.js)
  selectedCollections: [],         // shown before the Skull Draw contract is live, e.g. [{ name: "Partner", contract: "0x..." }]
  vaultMaxPerWinnerEth: 0.01,

  revealDate: "",                  // optional, e.g. "2027-01-20": shows the evolution dates before the reveal
  roadmap: { onchain: "now", evolution: "next", draw: "next", vault: "next", q2: "soon" },  // done | now | next | soon
  rpcUrl: "",
  links: { x: "", discord: "" }
};
