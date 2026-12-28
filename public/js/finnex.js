// OrangeFINNEX diagrams: the marketplace dial, the module stack and the lender-routing illustration.
// No tracking; nothing the visitor chooses is sent or saved.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function each(list, fn) { [].forEach.call(list, fn); }

  // Visitors who prefer less motion see the diagrams standing still.
  if (reduce) each(document.querySelectorAll('.net svg'), function (s) { if (s.pauseAnimations) { s.setCurrentTime(1); s.pauseAnimations(); } });

  // Moves through choices by itself until the visitor picks one; waits while out of view.
  function cycle(el, n, ms, show, onStop) {
    var cur = 0, timer = null, done = reduce;
    function tick() { cur = (cur + 1) % n; show(cur); }
    function pause() { clearInterval(timer); timer = null; }
    if (!done && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !timer && !done) timer = setInterval(tick, ms);
          if (!e.isIntersecting) pause();
        });
      }, { threshold: 0.3 }).observe(el);
    }
    if (done && onStop) onStop();
    return function (i) { done = true; pause(); cur = i; if (onStop) onStop(); show(i); };
  }

  // ---------- Marketplace dial (home page): apply, match, choose ----------
  var tiles = document.querySelector('.sol-tiles'), net = document.querySelector('.net');
  if (tiles && net) {
    var sols = tiles.querySelectorAll('.sol'), say = net.querySelector('.net-say');
    var words = ['Application received', 'Matching lenders', 'Offers returned'];
    var showStage = function (i) {
      net.setAttribute('data-stage', i);
      say.textContent = words[i];
      each(sols, function (s, k) { s.setAttribute('aria-pressed', String(k === i)); });
    };
    showStage(0);
    var pickStage = cycle(net, 3, 4500, showStage, function () { tiles.classList.add('stopped'); });
    each(sols, function (s, k) { s.addEventListener('click', function () { pickStage(k); }); });
  }

  // ---------- Module stack ----------
  var stk = document.getElementById('stk');
  if (stk) {
    var btns = stk.querySelectorAll('.stk-list button'), plates = stk.querySelectorAll('.plate');
    var showMod = function (i) {
      each(btns, function (b) { b.setAttribute('aria-pressed', String(+b.dataset.i === i)); });
      each(plates, function (p) { p.classList.toggle('on', +p.dataset.i === i); });
    };
    var pickMod = cycle(stk, btns.length, 3200, showMod);
    each(btns, function (b) { b.addEventListener('click', function () { pickMod(+b.dataset.i); }); });
    each(plates, function (p) { p.addEventListener('click', function () { pickMod(+p.dataset.i); }); });
  }

  // ---------- Lender routing illustration ----------
  var lm = document.getElementById('lm');
  if (lm) {
    var amounts = [10000, 25000, 50000, 100000, 200000, 500000, 1000000, 1500000, 2500000, 4000000, 5000000];
    var range = document.getElementById('lm-amt'), out = document.getElementById('lm-out');
    var consent = document.getElementById('lm-consent'), sum = document.getElementById('lm-sum');
    var rows = lm.querySelectorAll('.lm-list li');
    var update = function () {
      var amt = amounts[+range.value], text = '₹' + amt.toLocaleString('en-IN');
      var type = lm.querySelector('input[name="lm-type"]:checked').value, count = 0;
      out.textContent = text;
      range.setAttribute('aria-valuetext', text);
      lm.classList.toggle('no-consent', !consent.checked);
      each(rows, function (li) {
        var fits = li.dataset.types.split(' ').indexOf(type) >= 0 && amt >= +li.dataset.min && amt <= +li.dataset.max;
        var on = fits && consent.checked;
        if (on) count++;
        li.classList.toggle('on', on);
        li.querySelector('.lm-st').textContent = on ? 'Receives it' : consent.checked ? 'Outside policy' : 'Not shared';
      });
      sum.textContent = !consent.checked ? 'No consent, so no lender receives anything.'
        : count === 0 ? 'No example lender covers this. In practice, more lenders on the network means more matches.'
        : count + ' of ' + rows.length + (count === 1 ? ' lenders receives' : ' lenders receive') + ' this application.';
    };
    lm.addEventListener('input', update);
    lm.addEventListener('change', update);
    update();
  }
})();
