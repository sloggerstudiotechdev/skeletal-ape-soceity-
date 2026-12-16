/* FCFS free spots (first 500): tasks -> X handle + wallet -> Google Apps Script endpoint (stores into your Google Sheet) */
(function () {
  var C = window.SAS_CONFIG || {}, W = C.fcfs || {};
  var $ = function (id) { return document.getElementById(id); };
  var X = (W.xHandle || '').replace('@', '');
  $('t-follow').href = 'https://x.com/intent/follow?screen_name=' + encodeURIComponent(X);
  $('t-like').href = 'https://x.com/intent/like?tweet_id=' + encodeURIComponent(W.tweetId || '');
  $('t-rt').href = 'https://x.com/intent/retweet?tweet_id=' + encodeURIComponent(W.tweetId || '');
  var done = { follow: false, like: false, rt: false };
  ['follow', 'like', 'rt'].forEach(function (k) { $('t-' + k).addEventListener('click', function () { setTimeout(function () { done[k] = true; upd(); }, 1500); }); });
  var max = W.max || 500, closed = false;
  function upd() { $('wl-btn').disabled = closed || !(done.follow && done.like && done.rt); }
  function show(n) { $('wl-left').textContent = Math.max(0, max - n); }
  function msg(t, ok) { var m = $('wl-msg'); m.textContent = t; m.className = 'wl-msg ' + (ok ? 'ok' : 'err'); }
  if (!W.endpoint) { msg('FCFS opens soon.', false); closed = true; upd(); return; }
  fetch(W.endpoint + '?action=count').then(function (r) { return r.json(); }).then(function (d) { show(d.count || 0); if (d.open === false || (d.count||0) >= max) { closed = true; $('wl-sub').textContent = 'All 500 spots are taken. FCFS is closed.'; upd(); } }).catch(function () {});
  $('wl-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var x = $('f-x').value.trim().replace(/^@/, ''), w = $('f-w').value.trim();
    if (!/^[A-Za-z0-9_]{1,15}$/.test(x)) return msg('Enter a valid X username.', false);
    if (!/^0x[0-9a-fA-F]{40}$/.test(w)) return msg('Enter a valid wallet address (0x + 40 characters).', false);
    $('wl-btn').disabled = true; msg('Submitting...', true);
    // text/plain avoids the CORS preflight that Apps Script does not answer
    fetch(W.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ x: x, wallet: w }) })
      .then(function (r) { return r.text().then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error(/accounts\.google|sign in/i.test(t) ? 'script is not public (set access to Anyone)' : 'bad reply from script (HTTP ' + r.status + ')'); } }); })
      .then(function (d) {
        if (d.ok) { msg('You are in! Your wallet is saved on the FCFS list.', true); show(d.count); $('wl-form').reset(); }
        else { msg(d.error || 'Could not submit. Try again.', false); if (d.count != null) show(d.count); upd(); }
      }).catch(function (e) { msg('Error: ' + (e && e.message ? e.message : 'network') + '. Try again.', false); upd(); });
  });
})();
