SAS.ready(function () {
  var S = SAS;
  S.countdown(S.$('#hero-count'), Date.parse(S.cfg.mintDate) / 1000);
  S.paintEvolution();
});
