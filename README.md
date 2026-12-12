# Skeletal Ape Society website

Static site: no build step, no server. Edit only `js/config.js`:
- `openseaMintUrl`, `openseaCollectionUrl`: paste after deploy
- `contract`: NFT contract address. The Collection page reads it and shows every ape live as soon as it is minted (no sample data).
- `skullDraw.contract`, `vault.contract`: reward contracts
Preview sample winners on Skull Draw / Bone Vault: add `?demo=1` to the URL (the Collection page never shows samples).

## Free hosting
- Vercel:  `npx vercel --prod` in this folder  ->  https://<project-name>.vercel.app
- Netlify: drag this folder onto app.netlify.com/drop  ->  https://<name>.netlify.app
- GitHub Pages: push to a repo, Settings > Pages  ->  https://<user>.github.io/<repo>
- Cloudflare Pages: upload the folder  ->  https://<name>.pages.dev
- IPFS (decentralised): upload the folder to 4EVERLAND / Pinata / Fleek  ->  https://<cid>.ipfs.dweb.link or a *.4everland.app subdomain
