SAS.ready(function () {
  var S = SAS, cfg = S.cfg, st = null, timer = null;
  S.$$('[data-cap]').forEach(function (n) { n.textContent = cfg.vaultMaxPerWinnerEth; });
  function paint() {
    var s = S.rewards.status(st), el = S.$('#v-status');
    el.className = 'status' + (s.key === 'run' || s.key === 'draw' ? ' live' : s.key === 'off' ? ' wait' : '');
    el.innerHTML = '<i></i>' + (s.key === 'off' ? 'Not started' : s.key === 'draw' ? 'Paying out' : 'Active');
    S.$('#v-label').textContent = s.key === 'off' ? 'Starts once the collection sells out' : s.key === 'run' ? 'Next payout in' : s.label;
    clearInterval(timer); var c = S.$('#v-count');
    if (s.target) { c.hidden = false; timer = S.countdown(c, s.target); } else c.hidden = true;
    S.$('#v-bal').textContent = st.pre ? '-' : S.fmtEth(st.balance || 0) + ' ETH';
    S.$('#v-round').textContent = st.started ? st.round : '-';
    if (st.nextWinners) S.$('#v-n').textContent = st.nextWinners;
    var paid = st.winners.reduce(function (a, w) { return a + w.amount; }, 0); S.$('#v-paid').textContent = paid ? S.fmtEth(paid) + ' ETH' : '-';
  }
  function table() {
    var rows = st.winners.slice().sort(function (a, b) { return b.round - a.round; }), last = null;
    S.$('#v-body').innerHTML = rows.length ? rows.map(function (w) {
      var first = w.round !== last; last = w.round;
      return '<tr' + (first ? ' class="group"' : '') + '><td>' + (first ? 'Month ' + w.round : '') + '</td><td>' + (first ? S.date(w.ts) : '') + '</td><td>' + S.addrCell(w.winner) + '</td><td>' + w.sasHeld + '</td><td>' + S.fmtEth(w.amount) + ' ETH</td><td><span class="pill ok">Paid</span></td></tr>';
    }).join('') : '<tr class="empty"><td colspan="6">No winners yet. The first payout happens after the collection sells out.</td></tr>';
  }
  function load() { S.rewards.load('vault').then(function (s) { st = s; paint(); table(); }).catch(function () { S.$('#v-label').textContent = 'Could not reach the network'; }); }
  load(); setInterval(load, 30000);
});
