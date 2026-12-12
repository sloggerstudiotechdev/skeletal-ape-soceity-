SAS.ready(function () {
  var S = SAS, cfg = S.cfg, start = Date.parse(cfg.mintDate) / 1000;
  S.countdown(S.$('#m-count'), start);
  if (cfg.contract) S.$('#m-contract').innerHTML = '<a href="' + S.esc(S.scanAddr(cfg.contract)) + '" target="_blank" rel="noopener">' + S.short(cfg.contract) + '</a>';
  function status(sup) {
    var st = S.$('#m-status'), now = Date.now() / 1000;
    if (sup && sup.minted >= sup.max && sup.max) { st.className = 'status'; st.innerHTML = '<i></i>Sold out'; return; }
    if (now >= start && cfg.openseaMintUrl) { st.className = 'status live'; st.innerHTML = '<i></i>Mint live'; return; }
    st.className = 'status wait'; st.innerHTML = '<i></i>Upcoming';
  }
  function load() {
    S.collection.supply().then(function (s) {
      if (!s.none) { S.$('#m-supply').hidden = false; S.$('#m-minted').textContent = S.fmt(s.minted); S.$('#m-max').textContent = S.fmt(s.max); S.$('#m-bar').style.setProperty('--p', (s.minted / s.max * 100) + '%'); }
      status(s);
    }).catch(function () { status(null); });
  }
  load(); if (cfg.contract) setInterval(load, 20000);
});
