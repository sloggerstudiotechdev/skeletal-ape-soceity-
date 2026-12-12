/* Collection: every minted ape appears here, live from the contract. No sample data. */
SAS.ready(function () {
  var S = SAS, cfg = S.cfg, root = S.$('#col-root'), PAGE = 48;
  var minted = 0, max = cfg.maxSupply, shown = 0, order = 'desc', built = false;

  function empty(title, text) {
    root.innerHTML = '<div class="card locked-state"><div class="peek"><img src="assets/evo/baby.svg" alt=""><img src="assets/evo/teen.svg" alt=""><img src="assets/evo/skeletal.svg" alt=""></div>' +
      '<h2>' + title + '</h2><p class="lead" style="margin:12px auto 0">' + text + '</p>' +
      '<div class="cta" style="justify-content:center;margin-top:24px"><a class="btn btn-dark" id="lk-mint">Mint on OpenSea</a></div></div>';
    S.mintLink(S.$('#lk-mint'), 'Mint link coming soon');
  }
  function build() {
    built = true;
    root.innerHTML = '<div class="toolbar"><span class="live-tag"><i></i>Live</span>' +
      '<input id="q" type="search" inputmode="numeric" placeholder="Search by number" aria-label="Search by number">' +
      '<select id="sort" aria-label="Sort"><option value="desc">Newest first</option><option value="asc">Number: low to high</option></select>' +
      (cfg.openseaCollectionUrl ? '<a class="btn btn-ghost btn-sm" href="' + S.esc(cfg.openseaCollectionUrl) + '" target="_blank" rel="noopener">View on OpenSea</a>' : '') +
      '<span class="count-label" id="cnt"></span></div><div class="progress" style="margin-top:0"><i id="bar"></i></div>' +
      '<div class="nft-grid" id="grid" style="margin-top:22px"></div>' +
      '<div class="center" style="margin-top:32px"><button class="btn btn-ghost" id="more" type="button">Load more</button></div>';
    S.$('#sort').addEventListener('change', function (e) { order = e.target.value; reset(); });
    var t; S.$('#q').addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { search(e.target.value.trim()); }, 250); });
    S.$('#more').addEventListener('click', more);
    new IntersectionObserver(function (en) { if (en[0].isIntersecting && !S.$('#q').value) more(); }, { rootMargin: '600px' }).observe(S.$('#more'));
    counts(); reset();
  }
  function counts() {
    S.$('#cnt').textContent = S.fmt(minted) + ' of ' + S.fmt(max) + ' minted';
    S.$('#bar').style.setProperty('--p', (minted / max * 100) + '%');
  }
  function idAt(i) { return order === 'asc' ? i + 1 : minted - i; }
  function card(id, isNew) {
    var b = document.createElement('button'); b.className = 'nft' + (isNew ? ' new' : ''); b.type = 'button'; b.setAttribute('data-id', id);
    b.innerHTML = '<div class="img skel"></div><div class="meta"><b>Skeletal Ape #' + id + '</b><span>Loading</span></div>';
    b.addEventListener('click', function () { open(id); }); return b;
  }
  function fill(list) {
    S.collection.tokens(list).then(function (toks) {
      toks.forEach(function (t) {
        S.$$('.nft[data-id="' + t.id + '"]').forEach(function (b) {
          var im = S.$('.img', b); im.classList.remove('skel'); im.innerHTML = t.image ? '<img loading="lazy" src="' + S.esc(t.image) + '" alt="' + S.esc(t.name) + '">' : '';
          var stage = (t.attrs.filter(function (a) { return a[0] === 'Stage'; })[0] || [])[1];
          S.$('.meta', b).innerHTML = '<b>' + S.esc(t.name) + '</b><span>' + S.esc(stage || 'On-chain') + '</span>';
        });
      });
    });
  }
  function more() {
    var g = S.$('#grid'), ids = []; if (!g) return;
    for (var i = shown; i < Math.min(minted, shown + PAGE); i++) { var id = idAt(i); ids.push(id); g.appendChild(card(id)); }
    shown += ids.length; S.$('#more').hidden = shown >= minted; if (ids.length) fill(ids);
  }
  function reset() { S.$('#grid').innerHTML = ''; shown = 0; more(); }
  function search(q) {
    if (!q) return reset();
    var id = parseInt(q, 10), g = S.$('#grid'); g.innerHTML = ''; S.$('#more').hidden = true;
    if (!(id >= 1 && id <= minted)) { g.innerHTML = '<p class="muted">' + (id > minted && id <= max ? 'Skeletal Ape #' + id + ' is not minted yet.' : 'No ape with that number.') + '</p>'; return; }
    g.appendChild(card(id)); fill([id]);
  }
  /* new mints: newest-first view gets them on top as they happen */
  function grow(prev) {
    counts();
    if (S.$('#q').value) return;
    if (order === 'desc') {
      var g = S.$('#grid'), ids = [];
      for (var id = minted; id > prev; id--) ids.push(id);
      ids.reverse().forEach(function (id) { g.insertBefore(card(id, true), g.firstChild); });
      shown += ids.length; fill(ids);
    } else S.$('#more').hidden = shown >= minted;
  }
  function open(id) {
    S.collection.tokens([id]).then(function (t) {
      t = t[0]; var m = document.createElement('div'); m.className = 'modal'; var link = S.itemUrl(id);
      m.innerHTML = '<div class="modal-box"><button class="x" aria-label="Close">×</button><div class="art"><img src="' + S.esc(t.image) + '" alt="' + S.esc(t.name) + '"></div><div class="info">' +
        '<span class="eyebrow">Skeletal Ape Society</span><h2>' + S.esc(t.name) + '</h2>' +
        '<dl class="kv"><dt>Owner</dt><dd id="own">Loading…</dd><dt>Network</dt><dd>' + S.esc(S.chain.name) + '</dd></dl>' +
        (t.attrs.length ? '<div class="traits">' + t.attrs.map(function (a) { return '<div><small>' + S.esc(a[0]) + '</small><b>' + S.esc(a[1]) + '</b></div>'; }).join('') + '</div>' : '') +
        (link ? '<div class="actions" style="margin-top:22px"><a class="btn btn-dark btn-sm" href="' + S.esc(link) + '" target="_blank" rel="noopener">View on OpenSea</a></div>' : '') + '</div></div>';
      document.body.appendChild(m);
      function close() { m.remove(); document.removeEventListener('keydown', esc); }
      function esc(e) { if (e.key === 'Escape') close(); }
      S.$('.x', m).addEventListener('click', close); m.addEventListener('click', function (e) { if (e.target === m) close(); }); document.addEventListener('keydown', esc);
      S.collection.ownerOf(id).then(function (o) { S.$('#own', m).innerHTML = o ? '<span class="addr">' + S.short(o) + '</span>' : '-'; });
    });
  }
  function load() {
    return S.collection.supply().then(function (s) {
      max = s.max || max;
      if (s.none) return empty('The collection appears here when the mint starts', 'Mint opens ' + new Date(cfg.mintDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + ' on OpenSea. Every ape shows up here the moment it is minted.');
      if (!s.minted) { minted = 0; return empty('No apes minted yet', 'As soon as the first ape is minted it appears here, live from the contract.'); }
      var prev = minted; minted = s.minted;
      if (!built) build(); else if (minted > prev) grow(prev);
    }).catch(function () { if (!built) root.innerHTML = '<div class="card locked-state"><h2>Could not reach the network</h2><p class="lead" style="margin:12px auto 0">Please try again in a moment.</p></div>'; });
  }
  load();
  if (cfg.contract) setInterval(load, 15000);
});
