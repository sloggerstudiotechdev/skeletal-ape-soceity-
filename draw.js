SAS.ready(function () {
  var S = SAS, cfg = S.cfg, st = null, timer = null;
  function paint() {
    var s = S.rewards.status(st), el = S.$('#d-status');
    el.className = 'status' + (s.key === 'run' || s.key === 'draw' ? ' live' : s.key === 'off' ? ' wait' : '');
    el.innerHTML = '<i></i>' + (s.key === 'off' ? 'Not started' : s.key === 'draw' ? 'Drawing' : 'Active');
    S.$('#d-label').textContent = s.key === 'off' ? 'Starts once the collection sells out' : s.label;
    clearInterval(timer); var c = S.$('#d-count');
    if (s.target) { c.hidden = false; timer = S.countdown(c, s.target); } else c.hidden = true;
    S.$('#d-round').textContent = st.started ? st.round : '-';
    S.$('#d-wins').textContent = st.winners.length || '-';
  }
  function link(a) { return a ? S.addrCell(a) + (S.chain.scan ? ' <a class="copy" href="' + S.esc(S.scanAddr(a)) + '" target="_blank" rel="noopener">View</a>' : '') : '<span class="muted">Added at launch</span>'; }
  function cols() {
    var list = st.collections;
    if (!list) list = [{ label: 'Skeletal Ape Society', nft: cfg.contract || '', active: true, count: null }].concat((cfg.selectedCollections || []).map(function (c) { return { label: c.name, nft: c.contract || '', active: true, count: null }; }));
    var act = list.filter(function (c) { return c.active; });
    S.$('#d-ncol').textContent = act.length;
    S.$('#d-cols').innerHTML = list.map(function (c, i) {
      return '<tr><td><span class="col-name">' + S.icon(i === 0 ? 'skull' : 'gem') + S.esc(c.label) + '</span></td><td>' + link(c.nft) + '</td><td>' + (c.count != null ? S.fmt(c.count) : '-') + '</td><td>' +
        (c.active ? '<span class="pill ok">' + (i === 0 ? 'Always in' : 'Active') + '</span>' : '<span class="pill wait">Paused</span>') + '</td></tr>';
    }).join('') + (list.length < 2 ? '<tr class="empty"><td colspan="4">More collections will be added by the team.</td></tr>' : '');
  }
  function table() {
    var rows = st.winners.slice().sort(function (a, b) { return b.round - a.round; });
    S.$('#d-body').innerHTML = rows.length ? rows.map(function (w) {
      return '<tr><td>Month ' + w.round + '</td><td>' + S.date(w.ts) + '</td><td>' + S.addrCell(w.winner) + '</td><td>' + w.sasHeld + '</td><td>' + (w.paid ? '<span class="pill ok">Sent</span>' : '<span class="pill wait">Pending</span>') + '</td></tr>';
    }).join('') : '<tr class="empty"><td colspan="5">No winners yet. The first draw happens after the collection sells out.</td></tr>';
  }
  function load() { S.rewards.load('draw').then(function (s) { st = s; paint(); cols(); table(); }).catch(function () { S.$('#d-label').textContent = 'Could not reach the network'; }); }
  load(); setInterval(load, 30000);
});
