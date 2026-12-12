SAS.ready(function () {
  var S = SAS, LBL = { done: 'Done', now: 'Live', next: 'Next', soon: 'Coming soon' };
  S.$$('.phase[data-phase]').forEach(function (n) {
    var s = (S.cfg.roadmap || {})[n.getAttribute('data-phase')] || 'next', c = S.$('.chip', n);
    n.classList.add(s); c.textContent = LBL[s] || 'Next'; c.className = 'pill chip ' + (s === 'done' || s === 'now' ? 'ok' : 'next');
  });
  S.paintEvolution(S.$('#evo-note'));
});
