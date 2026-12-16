/* ============================================================
   SKELETAL APE SOCIETY - SITE CONFIG (the only file to edit)
   After deploy you normally edit NOTHING here: run `scripts/export-site.js` once (it writes deployment.js
   with the on-chain settings contract) and from then on update links from the terminal with
   `scripts/set-site.js` (mint link, collection link, ...). The values below are only fallbacks.
   ============================================================ */
window.SAS_CONFIG = {
  chain: "robinhood",              // robinhood | robinhoodTestnet
  contract: "0x925640271dAaE5c207300c60e1C164AA91bbA028",                    // NFT contract address (from OpenSea after deploy). The Collection page reads it.
  maxSupply: 9999,
  mintDate: "2027-01-01T00:00:00+05:30",

  /* OpenSea links (paste after deploy) */
  openseaMintUrl: "https://opensea.io/collection/skeletal-ape-society/overview",              // the OpenSea mint / drop page
  openseaCollectionUrl: "https://opensea.io/collection/skeletal-ape-society",        // https://opensea.io/collection/<slug>
  openseaItemUrl: "",              // optional item link template, e.g. "https://opensea.io/item/robinhood/{contract}/{id}"


  /* Rewards (contract addresses after deploy) */
  skullDraw: { contract: "0xF69EC0CD76001dcdd7970820D40E08d84978f203" },     // Skull Draw: winner of the month
  vault: { contract: "0x84b685a0Fb37331871fA559886E11A9d3eE2a059" },         // Bone Vault: creator earnings
  siteConfig: "",                  // SASSiteConfig address (export-site.js writes it into deployment.js)
  selectedCollections: [],         // shown before the Skull Draw contract is live, e.g. [{ name: "Partner", contract: "0x..." }]
  vaultMaxPerWinnerEth: 0.01,

  revealDate: "",                  // optional, e.g. "2027-01-20": shows the evolution dates before the reveal
  roadmap: { onchain: "now", evolution: "next", draw: "next", vault: "next", q2: "soon" },  // done | now | next | soon
  rpcUrl: "",
  links: { x: "https://x.com/SkeletalApes", discord: "" },

  /* FCFS page (first 500 free spots). endpoint = your Google Apps Script web app URL (see FCFS-SETUP.md) */
  fcfs: { endpoint: "https://script.google.com/macros/s/AKfycbyDSru5uSBrkwwTL0jqpPzUhbBQdDiZos2EGLL4EMKIOgfYd0nb3XvCj28SnqkZB4mL/exec", xHandle: "SkeletalApes", tweetId: "2133087196752359831", max: 500 }
};
