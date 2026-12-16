/* Skeletal Ape Society website: shared code (config, utils, chain reads, collection, rewards, layout). */
(function () {
  'use strict';
  var DEF = {
    chain: 'robinhood', contract: '', maxSupply: 9999, firstTokenId: 1, rpcUrl: '',
    mintDate: '2027-01-01T00:00:00+05:30', openseaMintUrl: '', openseaCollectionUrl: '', openseaItemUrl: '',
    ipfsGateway: 'https://ipfs.io/ipfs/', showBeforeSoldOut: false,
    skullDraw: { contract: '' }, vault: { contract: '' }, selectedCollections: [],
    vaultMaxPerWinnerEth: 0.01, revealDate: '', roadmap: {}, links: {}
  };
  var cfg = Object.assign({}, DEF, window.SAS_CONFIG || {});
  cfg.skullDraw = Object.assign({}, DEF.skullDraw, cfg.skullDraw || {});
  cfg.vault = Object.assign({}, DEF.vault, cfg.vault || {});
  var S = window.SAS = { cfg: cfg };
  S.demo = !!cfg.demoPreview || /[?&]demo=1(&|$)/.test(location.search);

  /* ---------------- utils ---------------- */
  S.$ = function (s, r) { return (r || document).querySelector(s); };
  S.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  S.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  S.fmt = function (n) { return Number(n).toLocaleString('en-US'); };
  S.fmtEth = function (n) { n = Number(n); if (!isFinite(n)) return '-'; if (n === 0) return '0'; return (n >= 1 ? n.toFixed(3) : n.toFixed(4)).replace(/\.?0+$/, ''); };
  S.short = function (a) { return a ? a.slice(0, 6) + '…' + a.slice(-4) : '-'; };
  S.date = function (ts) { return new Date(ts * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  S.pad = function (n) { n = String(n); return n.length < 2 ? '0' + n : n; };
  S.split = function (sec) { sec = Math.max(0, Math.floor(sec)); return { d: Math.floor(sec / 86400), h: Math.floor(sec % 86400 / 3600), m: Math.floor(sec % 3600 / 60), s: sec % 60 }; };
  var domReady = function (fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); };
  var bootQ = [], booted = false;
  S.ready = function (fn) { if (booted) domReady(fn); else bootQ.push(fn); };
  S._boot = function () { booted = true; bootQ.forEach(domReady); bootQ = []; };
  S.toast = function (msg) {
    var box = S.$('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t); setTimeout(function () { t.remove(); }, 2800);
  };
  S.copy = function (t) {
    var ok = function () { S.toast('Address copied'); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, fb); else fb();
    function fb() { var x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); ok(); } catch (e) { } x.remove(); }
  };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-copy]'); if (b) S.copy(b.getAttribute('data-copy')); });
  S.countdown = function (host, target) {
    function tick() { var p = S.split(target - Date.now() / 1000); host.innerHTML = '<div><b>' + p.d + '</b><span>Days</span></div><div><b>' + S.pad(p.h) + '</b><span>Hours</span></div><div><b>' + S.pad(p.m) + '</b><span>Min</span></div><div><b>' + S.pad(p.s) + '</b><span>Sec</span></div>'; }
    tick(); return setInterval(tick, 1000);
  };

  /* ---------------- pixel icons (drawn on a grid: # = ink, o = highlight) ---------------- */
  var PX = {
    crown: ['..........', '.#..##..#.', '.##.##.##.', '.########.', '.#o####o#.', '.########.', '..######..', '.########.'],
    skull: ['..######..', '.########.', '##########', '#..####..#', '#..####..#', '##########', '.###..###.', '..#.##.#..', '..######..'],
    chest: ['.########.', '#oooooooo#', '##########', '#....##..#', '####o#####', '#...####.#', '#........#', '##########'],
    gem: ['..######..', '.#oo#..##.', '##########', '.#..##..#.', '..#.##.#..', '...####...', '....##....'],
    cube: ['....##....', '..##oo##..', '##oooooo##', '#.##oo##.#', '#...##...#', '#...##...#', '.##.##.##.', '...####...'],
    dna: ['##......##', '.##....##.', '..##oo##..', '...####...', '..##oo##..', '.##....##.', '##......##', '.##....##.'],
    dice: ['##########', '#........#', '#.##..##.#', '#........#', '#...##...#', '#........#', '#.##..##.#', '##########'],
    bone: ['##......##', '###....###', '.########.', '.########.', '###....###', '##......##'],
    info: ['..######..', '.#......#.', '#...##...#', '#........#', '#...##...#', '#...##...#', '.#......#.', '..######..'],
    shield: ['##########', '#oooo....#', '#oooo....#', '#oooo....#', '.#oo....#.', '..#....#..', '...#..#...', '....##....'],
    coin: ['..######..', '.#oooooo#.', '#oo#oo#oo#', '#oo####oo#', '#oo#oo#oo#', '.#oooooo#.', '..######..'],
    menu: ['########', '........', '########', '........', '########']
  };
  var ALIAS = { trophy: 'crown', vault: 'chest', layers: 'dna', ext: 'gem', calendar: 'dice' };
  S.icon = function (n) {
    var g = PX[ALIAS[n] || n] || PX.gem, w = g[0].length, h = g.length, d1 = '', d2 = '';
    g.forEach(function (row, y) { for (var x = 0; x < w; x++) { var c = row[x]; if (c === '#') d1 += 'M' + x + ' ' + y + 'h1v1h-1z'; else if (c === 'o') d2 += 'M' + x + ' ' + y + 'h1v1h-1z'; } });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges" aria-hidden="true" class="px-icon"><path fill="currentColor" d="' + d1 + '"/><path fill="currentColor" opacity=".45" d="' + d2 + '"/></svg>';
  };

  /* ---------------- chains + RPC ---------------- */
  S.CHAINS = {
    robinhood: { id: 4663, hex: '0x1237', name: 'Robinhood Chain', rpc: 'https://rpc.mainnet.chain.robinhood.com', scan: 'https://robinhoodchain.blockscout.com' },
    robinhoodTestnet: { id: 46630, hex: '0xb626', name: 'Robinhood Chain Testnet', rpc: 'https://rpc.testnet.chain.robinhood.com', scan: 'https://explorer.testnet.chain.robinhood.com' },
    local: { id: 31337, hex: '0x7a69', name: 'Local chain', rpc: 'http://127.0.0.1:8545', scan: '' }
  };
  S.chain = S.CHAINS[cfg.chain] || S.CHAINS.robinhood;
  S.scanAddr = function (a) { return S.chain.scan ? S.chain.scan + '/address/' + a : '#'; };
  var rid = 1;
  function post(body) { return fetch(cfg.rpcUrl || S.chain.rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error('RPC ' + r.status); return r.json(); }); }
  function rpc(m, p) { return post({ jsonrpc: '2.0', id: rid++, method: m, params: p }).then(function (j) { if (j.error) throw new Error(j.error.message); return j.result; }); }
  function batch(reqs) {
    var base = rid; rid += reqs.length;
    return post(reqs.map(function (q, i) { return { jsonrpc: '2.0', id: base + i, method: q[0], params: q[1] }; })).then(function (arr) {
      var by = {}; (Array.isArray(arr) ? arr : [arr]).forEach(function (x) { by[x.id] = x; });
      return reqs.map(function (q, i) { var x = by[base + i]; return x && !x.error ? x.result : null; });
    });
  }
  function call(to, data) { return rpc('eth_call', [{ to: to, data: data }, 'latest']); }
  function W(hex) { hex = (hex || '0x').slice(2); var o = []; for (var i = 0; i + 64 <= hex.length; i += 64) o.push(hex.slice(i, i + 64)); return o; }
  function big(w) { return BigInt('0x' + (w || '0')); }
  function num(w) { return Number(big(w)); }
  function adr(w) { return '0x' + w.slice(24); }
  function p32(x) { var h = BigInt(x).toString(16); while (h.length < 64) h = '0' + h; return h; }
  function wei(b) { return Number(b) / 1e18; }
  function str(hex) {   /* ABI-decoded string return value */
    var w = W(hex); if (w.length < 2) return ''; var off = num(w[0]) / 32, len = num(w[off]), h = w.slice(off + 1).join('').slice(0, len * 2);
    var u = new Uint8Array(len); for (var i = 0; i < len; i++) u[i] = parseInt(h.substr(i * 2, 2), 16); return new TextDecoder().decode(u);
  }
  S.rpc = { rpc: rpc, call: call, batch: batch, W: W, num: num, big: big, adr: adr, p32: p32, wei: wei };

  /* ---------------- on-chain site settings (SASSiteConfig.all): updated by the owner from the terminal ---------------- */
  function strArr(w, at) {
    var len = num(w[at]), base = at + 1, out = [];
    for (var i = 0; i < len; i++) {
      var o = base + num(w[base + i]) / 32, sl = num(w[o]), hx = w.slice(o + 1).join('').slice(0, sl * 2), u = new Uint8Array(sl);
      for (var k = 0; k < sl; k++) u[k] = parseInt(hx.substr(k * 2, 2), 16);
      out.push(new TextDecoder().decode(u));
    }
    return out;
  }
  var MAP = { mintUrl: 'openseaMintUrl', collectionUrl: 'openseaCollectionUrl', itemUrl: 'openseaItemUrl', nft: 'contract' };
  function loadSiteConfig() {
    if (!cfg.siteConfig) return Promise.resolve();
    var key = 'sas-site-' + cfg.siteConfig;
    try { var c = JSON.parse(sessionStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 30000) { apply(c.kv); return Promise.resolve(); } } catch (e) { }
    return Promise.race([call(cfg.siteConfig, '0x10c4e8b0').then(function (h) {
      var w = W(h), keys = strArr(w, num(w[0]) / 32), vals = strArr(w, num(w[1]) / 32), kv = {};
      keys.forEach(function (k, i) { kv[k] = vals[i]; });
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), kv: kv })); } catch (e) { }
      apply(kv);
    }), new Promise(function (r) { setTimeout(r, 6000); })]).catch(function () { });
  }
  function apply(kv) {
    Object.keys(kv).forEach(function (k) {
      var v = kv[k]; if (!v) return;
      if (k === 'skullDraw' || k === 'vault') cfg[k] = { contract: v };
      else if (k === 'x' || k === 'discord') { cfg.links = cfg.links || {}; cfg.links[k] = v; }
      else cfg[MAP[k] || k] = v;
    });
  }

  /* ---------------- collection (any ERC-721: OpenSea-deployed or our own contract) ---------------- */
  var SEL = { totalSupply: '0x18160ddd', maxSupply: '0xd5abeb01', tokenURI: '0xc87b56dd', ownerOf: '0x6352211e' };
  S.ipfs = function (u) { return u && u.indexOf('ipfs://') === 0 ? cfg.ipfsGateway + u.slice(7).replace(/^ipfs\//, '') : u; };
  function parseMeta(uri) {
    if (!uri) return Promise.resolve(null);
    if (uri.indexOf('data:') === 0) {
      var comma = uri.indexOf(','), head = uri.slice(0, comma), body = uri.slice(comma + 1);
      try { return Promise.resolve(JSON.parse(/;base64/.test(head) ? new TextDecoder().decode(Uint8Array.from(atob(body), function (c) { return c.charCodeAt(0); })) : decodeURIComponent(body))); }
      catch (e) { return Promise.resolve(null); }
    }
    return fetch(S.ipfs(uri)).then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  function norm(id, m) {
    var attrs = []; if (m && Array.isArray(m.attributes)) m.attributes.forEach(function (a) { if (a && a.trait_type != null) attrs.push([a.trait_type, String(a.value)]); });
    return { id: id, name: (m && m.name) || ('Skeletal Ape #' + id), image: S.ipfs(m && (m.image || m.image_url)) || '', attrs: attrs };
  }

  var cache = {};
  S.collection = {
    supply: function () {
      if (!cfg.contract) return Promise.resolve({ minted: 0, max: cfg.maxSupply, none: true });
      return Promise.all([call(cfg.contract, SEL.totalSupply), call(cfg.contract, SEL.maxSupply).catch(function () { return null; })]).then(function (r) {
        var mx = r[1] && r[1] !== '0x' ? num(W(r[1])[0]) : 0;
        return { minted: num(W(r[0])[0]), max: mx || cfg.maxSupply };
      });
    },

    /* metadata for a list of ids, read straight from the contract (tokenURI), cached */
    tokens: function (ids) {
      var need = ids.filter(function (id) { return !cache[id]; });
      var chunks = []; for (var i = 0; i < need.length; i += 12) chunks.push(need.slice(i, i + 12));
      return Promise.all(chunks.map(function (c) {
        return batch(c.map(function (id) { return ['eth_call', [{ to: cfg.contract, data: SEL.tokenURI + p32(id) }, 'latest']]; })).then(function (res) {
          return Promise.all(res.map(function (h, k) { return parseMeta(h ? str(h) : null).then(function (m) { cache[c[k]] = norm(c[k], m); }); }));
        });
      })).then(function () { return ids.map(function (id) { return cache[id]; }); });
    },
    ownerOf: function (id) {
      return call(cfg.contract, SEL.ownerOf + p32(id)).then(function (h) { return adr(W(h)[0]); }).catch(function () { return null; });
    }
  };
  S.itemUrl = function (id) {
    if (cfg.openseaItemUrl) return cfg.openseaItemUrl.replace('{id}', id).replace('{contract}', cfg.contract);
    return cfg.openseaCollectionUrl || '';
  };

  /* ---------------- rewards: Skull Draw + Bone Vault ---------------- */
  var RSEL = { getState: '0x1865c57d', getWinners: '0x28fd8fc4', getCollections: '0x46e63586', getVault: '0x8d928af8', owed: '0xdf18e047', claim: '0x4e71d92d' };
  var PH = ['off', 'run', 'ready', 'rolling', 'settle', 'cooldown', 'paused'];
  function decState(h) { var w = W(h); return { started: num(w[0]) === 1, paused: num(w[1]) === 1, chainPhase: PH[num(w[2])], round: num(w[3]), roundStart: num(w[4]), roundEnd: num(w[5]), roundLength: num(w[6]), cooldown: num(w[7]), lastAnnouncedAt: num(w[8]), winnerCount: num(w[9]), balance: wei(big(w[10])) }; }
  function decWinners(h, kind) {
    var w = W(h), len = num(w[1]), out = [];
    for (var i = 0; i < len; i++) {
      var b = 2 + i * 7;
      if (kind === 'draw') out.push({ winner: adr(w[b]), round: num(w[b + 1]), sasHeld: num(w[b + 2]), tokenId: num(w[b + 3]), collection: num(w[b + 4]), ts: num(w[b + 5]), paid: num(w[b + 6]) === 1 });
      else out.push({ winner: adr(w[b]), round: num(w[b + 1]), sasHeld: num(w[b + 2]), tokenId: num(w[b + 3]), amount: wei(big(w[b + 4])), ts: num(w[b + 5]), paid: num(w[b + 6]) === 1 });
    }
    return out;
  }
  function decCollections(h) {
    var w = W(h), a = num(w[0]) / 32, len = num(w[a]), head = a + 1, out = [];
    for (var i = 0; i < len; i++) {
      var t = head + num(w[head + i]) / 32, so = t + num(w[t + 4]) / 32, sl = num(w[so]), hx = w.slice(so + 1).join('').slice(0, sl * 2), u = new Uint8Array(sl);
      for (var k = 0; k < sl; k++) u[k] = parseInt(hx.substr(k * 2, 2), 16);
      out.push({ nft: adr(w[t]), active: num(w[t + 3]) === 1, label: new TextDecoder().decode(u) });
    }
    return out;
  }
  function demoRewards(kind) {
    var now = Math.floor(Date.now() / 1000), L = 30 * 86400, st = { demo: true, started: true, chainPhase: 'run', round: kind === 'draw' ? 5 : 4, winners: [] };
    st.roundStart = now - 17 * 86400; st.roundEnd = st.roundStart + L; st.cooldown = 3600;
    function a(seed) { var h = ''; for (var i = 0; i < 40; i++) h += '0123456789abcdef'[(seed * 31 + i * 17 + (seed >> (i % 7))) % 16]; return '0x' + h; }
    for (var r = st.round - 1; r >= 1; r--) {
      var ts = st.roundStart - (st.round - r) * (L + 3600);
      if (kind === 'draw') st.winners.push({ winner: a(r * 97), round: r, sasHeld: [3, 1, 0, 7][r % 4], ts: ts, paid: r < st.round - 1, collection: r === 2 ? 1 : 0 });
      else for (var k = 0; k < (r === 1 ? 6 : 10); k++) st.winners.push({ winner: a(r * 131 + k * 7), round: r, sasHeld: 1 + (k * 3 + r) % 9, amount: r === 1 ? 0.0052 : 0.01, ts: ts, paid: true });
    }
    if (kind === 'draw') st.collections = [{ label: 'Skeletal Ape Society', active: true, nft: a(901), count: 9999 }, { label: 'Selected Collection A', active: true, nft: a(902), count: 5000 }, { label: 'Selected Collection B', active: true, nft: a(903), count: 3333 }];
    else st.balance = 0.1734;
    return st;
  }
  S.rewards = {
    load: function (kind) {
      var addr = kind === 'draw' ? cfg.skullDraw.contract : cfg.vault.contract;
      if (!addr) return Promise.resolve(S.demo ? demoRewards(kind) : { pre: true, started: false, winners: [], collections: null, balance: 0 });
      return call(addr, RSEL.getState).then(function (h) {
        var st = decState(h); st.address = addr; var jobs = [];
        for (var s0 = 0; s0 < st.winnerCount; s0 += 200) jobs.push(call(addr, RSEL.getWinners + p32(s0) + p32(200)).then(function (x) { return decWinners(x, kind); }));
        var extra = kind === 'draw' ? call(addr, RSEL.getCollections).then(function (x) {
            st.collections = decCollections(x);
            return Promise.all(st.collections.map(function (c, i) { return call(addr, '0xd7b5ee8b' + p32(i)).then(function (h) { c.count = num(W(h)[0]); }).catch(function () { }); }));
          }).catch(function () { })
          : call(addr, '0x77043591').then(function (x) { st.nextWinners = num(W(x)[0]); }).catch(function () { });
        return Promise.all([Promise.all(jobs), extra]).then(function (p) { st.winners = [].concat.apply([], p[0]); return st; });
      });
    },
    /* simple status for visitors */
    status: function (st) {
      var now = Date.now() / 1000;
      if (!st.started) return { key: 'off', label: 'Starts after sell-out', target: null };
      if (st.chainPhase === 'paused') return { key: 'off', label: 'Paused', target: null };
      if (st.chainPhase === 'rolling' || st.chainPhase === 'settle' || (now >= st.roundEnd && now >= st.roundStart)) return { key: 'draw', label: 'Drawing winners', target: null };
      if (now < st.roundStart) return { key: 'next', label: 'Next round starts in', target: st.roundStart };
      return { key: 'run', label: 'Next draw in', target: st.roundEnd };
    },
  };
  S.addrCell = function (a) { return '<span class="addr">' + S.esc(a) + '</span><button class="copy" type="button" data-copy="' + S.esc(a) + '">Copy</button>'; };

  /* ---------------- layout ---------------- */
  var NAV = [['index.html', 'Home', 'home'], ['collection.html', 'Collection', 'collection'], ['mint.html', 'Mint', 'mint'], ['draw.html', 'Skull Draw', 'draw'], ['vault.html', 'Bone Vault', 'vault'], ['roadmap.html', 'Roadmap', 'roadmap'], ['whitelist.html', 'Whitelist', 'whitelist']];
  S.mintLink = function (el, label) {
    var orig = el.getAttribute('data-orig') || el.innerHTML; el.setAttribute('data-orig', orig);
    var d = new Date(cfg.mintDate), ds = d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
    function apply() {
      var open = cfg.openseaMintUrl && Date.now() >= Date.parse(cfg.mintDate);
      if (open) { el.href = cfg.openseaMintUrl; el.target = '_blank'; el.rel = 'noopener'; el.classList.remove('disabled'); el.removeAttribute('aria-disabled'); el.removeAttribute('title'); el.innerHTML = orig; return true; }
      el.removeAttribute('href'); el.classList.add('disabled'); el.setAttribute('aria-disabled', 'true'); el.innerHTML = 'Mint opens ' + ds; el.title = 'The mint button unlocks on ' + ds; return false;
    }
    if (!apply()) { var iv = setInterval(function () { if (apply()) clearInterval(iv); }, 1000); }
  };
  function shell() {
    var page = document.body.getAttribute('data-page');
    var h = document.createElement('header'); h.className = 'hdr';
    h.innerHTML = '<div class="wrap"><a class="brand" href="index.html"><img src="logo-outline-1x.svg" alt="">Skeletal Ape Society</a>' +
      '<nav class="nav" aria-label="Main">' + NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[2] === page ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('') + '</nav>' +
      '<a class="btn btn-primary btn-sm" id="hdr-mint">Mint on OpenSea</a>' +
      '<button class="menu-btn" aria-label="Menu" aria-expanded="false">' + S.icon('menu').replace('<svg', '<svg width="20" height="20"') + '</button></div>';
    var host = S.$('#site-header'); if (host) host.replaceWith(h); else document.body.prepend(h);
    var mb = S.$('.menu-btn', h), nav = S.$('.nav', h);
    mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    S.mintLink(S.$('#hdr-mint'), 'Mint soon');
    var L = cfg.links || {}, soc = '';
    if (L.x) soc += '<li><a href="' + S.esc(L.x) + '" target="_blank" rel="noopener">X (Twitter)</a></li>';
    if (L.discord) soc += '<li><a href="' + S.esc(L.discord) + '" target="_blank" rel="noopener">Discord</a></li>';
    if (cfg.openseaCollectionUrl) soc += '<li><a href="' + S.esc(cfg.openseaCollectionUrl) + '" target="_blank" rel="noopener">OpenSea</a></li>';
    if (cfg.contract) soc += '<li><a href="' + S.esc(S.scanAddr(cfg.contract)) + '" target="_blank" rel="noopener">Contract</a></li>';
    if (!soc) soc = '<li><span>Links announced at launch</span></li>';
    var f = document.createElement('footer'); f.className = 'ftr';
    f.innerHTML = '<div class="wrap"><div class="cols"><div><a class="brand" href="index.html"><img src="logo-outline-1x.svg" alt="">Skeletal Ape Society</a>' +
      '<p>9,999 pixel apes, fully on-chain on Robinhood Chain. For the community, for the society.</p></div>' +
      '<div><h4>Explore</h4><ul>' + NAV.map(function (n) { return '<li><a href="' + n[0] + '">' + n[1] + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h4>Community</h4><ul>' + soc + '</ul></div></div>' +
      '<div class="base"><span>© 2026 Skeletal Ape Society</span><span>Rewards depend on the collection\'s success and are not guaranteed. Not financial advice.</span></div></div>';
    var fh = S.$('#site-footer'); if (fh) fh.replaceWith(f); else document.body.appendChild(f);
    if (S.demo && (!cfg.skullDraw.contract || !cfg.vault.contract) && /draw|vault/.test(page)) { var b = document.createElement('div'); b.className = 'banner demo'; b.textContent = 'Preview: sample winners. Live winners appear here once the rewards start.'; document.body.prepend(b); }
    S.$$('[data-icon]').forEach(function (n) { n.innerHTML = S.icon(n.getAttribute('data-icon')); });
    S.$$('[data-mint]').forEach(function (a) { S.mintLink(a, a.getAttribute('data-mint') || 'Mint link coming soon'); });
    S.$$('[data-mint-date]').forEach(function (n) { n.textContent = new Date(cfg.mintDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); });
    S.$$('[data-chain]').forEach(function (n) { n.textContent = S.chain.name; });
  }
  loadSiteConfig().then(function () { S._boot(); });
  S.ready(shell);
})();

/* evolution status: read from the contract (stage moves only when the team runs the evolve command) */
(function () {
  var S = window.SAS, cfg = S.cfg, R = S.rpc;
  S.evolution = function () {
    if (!cfg.contract) return Promise.resolve({ revealed: false, stage: -1 });
    return Promise.all([R.call(cfg.contract, '0x51830227'), R.call(cfg.contract, '0xc040e6b8')]).then(function (r) {
      return { revealed: R.num(R.W(r[0])[0]) === 1, stage: R.num(R.W(r[1])[0]) };
    }).catch(function () { return { revealed: false, stage: -1 }; });
  };
  S.paintEvolution = function (note) {
    S.evolution().then(function (e) {
      S.$$('#evo [data-stage]').forEach(function (b) {
        var k = +b.getAttribute('data-stage'), d = S.$('[data-date]', b);
        var live = e.revealed && k === e.stage, done = e.revealed && k < e.stage;
        d.innerHTML = live ? '<span class="pill ok">Live now</span>' : done ? '<span class="pill next">Evolved</span>' : '<span class="pill wait">' + (k === 0 ? 'At the reveal' : 'Revealed by the team') + '</span>';
        if (live) b.classList.add('current');
      });
      if (note) note.textContent = e.revealed ? 'The collection is live. Each next evolution is revealed by the team.' : 'Evolution 1 arrives with the reveal. Each next evolution is revealed by the team.';
    });
  };
})();
