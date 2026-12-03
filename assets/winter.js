"use strict";
/* ==========================================================================
   ++VIBE · «Зимняя сказка»
   Снегопад (два слоя глубины), звёзды, сияние, гирлянда и Санта в санях.
   Слой декора всегда ПОД контентом и с pointer-events:none — тестам не мешает.
   Во время теста (экраны quiz/essay) снег тише, Санта не вылетает.
   Кнопка ❄ в шапке выключает снег и анимации; выбор запоминается в localStorage.
   ========================================================================== */
(function () {
  if (window.__vibeWinter) return;
  window.__vibeWinter = true;

  var LS_KEY = 'sessia.winter.v1';
  var root = document.documentElement;
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reducedNow = !!(reduceMQ && reduceMQ.matches);

  var store = {
    get: function () { try { return localStorage.getItem(LS_KEY); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(LS_KEY, v); } catch (e) {} }
  };

  var saved = store.get();
  var enabled = saved ? saved === 'on' : !reducedNow;

  /* ---------- какая сейчас страница/экран ---------- */
  var isApp = document.body.getAttribute('data-app') === '1';
  function screenName() {
    if (!isApp) return document.body.getAttribute('data-page') || 'home';
    var list = [['screen-quiz', 'quiz'], ['screen-essay', 'essay'], ['screen-result', 'result'], ['screen-home', 'home']];
    for (var i = 0; i < list.length; i++) {
      var el = document.getElementById(list[i][0]);
      if (el && !el.hidden) return list[i][1];
    }
    return 'home';
  }
  var mode = screenName();
  root.setAttribute('data-winter-mode', mode);

  /* ================= разметка декора ================= */
  var ICON_SNOW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M12 2.6v18.8M4 7.3l16 9.4M20 7.3 4 16.7"/>' +
    '<path d="m9.2 4.4 2.8 1.6 2.8-1.6M9.2 19.6l2.8-1.6 2.8 1.6M5.6 10.1l.9 2.8-2.2 2M18.4 10.1l-.9 2.8 2.2 2"/></svg>';

  var HILLS =
    '<svg class="wl-hills" viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs>' +
    '<linearGradient id="wlHillFar" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#dff2ff" stop-opacity=".10"/><stop offset="1" stop-color="#8fd8ff" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="wlHillNear" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#eaf6ff" stop-opacity=".20"/><stop offset="1" stop-color="#7fc2ff" stop-opacity=".02"/></linearGradient>' +
    '<linearGradient id="wlTree" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#dff2ff" stop-opacity=".34"/><stop offset="1" stop-color="#7fb6e6" stop-opacity=".10"/></linearGradient>' +
    '</defs>' +
    '<path d="M0 168c150-30 246 12 396-6s228-58 384-38 264 34 402 10 192-18 258-6v112H0Z" fill="url(#wlHillFar)"/>' +
    '<path d="M0 206c132-22 214 8 354-4s236-40 392-26 250 26 386 8 204-12 308-4v60H0Z" fill="url(#wlHillNear)"/>' +
    '<g fill="url(#wlTree)">' +
    '<path d="M96 196h8v18h-8zM80 200l20-46 20 46zM84 182l16-38 16 38z"/>' +
    '<path d="M232 200h7v16h-7zM219 204l17-40 17 40zM222 188l14-32 14 32z"/>' +
    '<path d="M1186 198h8v18h-8zM1170 202l20-46 20 46zM1174 184l16-38 16 38z"/>' +
    '<path d="M1300 202h7v16h-7zM1287 206l17-40 17 40zM1290 190l14-32 14 32z"/>' +
    '</g>' +
    '</svg>';

  var SANTA =
    '<svg viewBox="0 0 300 120" width="100%" aria-hidden="true">' +
    '<defs>' +
    '<linearGradient id="wlSleigh" x1="0" y1="0" x2="0.35" y2="1">' +
    '<stop offset="0" stop-color="#d92b3f"/><stop offset="1" stop-color="#7d1120"/></linearGradient>' +
    '<linearGradient id="wlRein" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#96633f"/><stop offset="1" stop-color="#4e3022"/></linearGradient>' +
    '</defs>' +
    /* искры позади */
    '<g fill="#eaf6ff"><circle cx="8" cy="88" r="1.8" opacity=".5"/><circle cx="24" cy="99" r="1.2" opacity=".34"/>' +
    '<circle cx="36" cy="88" r="1" opacity=".26"/><circle cx="14" cy="108" r="1.3" opacity=".2"/></g>' +
    /* ---- олень ---- */
    '<g>' +
    '<path d="M44 84 40 103M58 86l2 17M72 86l2 17M86 84l4 18" fill="none" stroke="#4e3022" stroke-width="4.4" stroke-linecap="round"/>' +
    '<ellipse cx="62" cy="72" rx="30" ry="14" fill="url(#wlRein)"/>' +
    '<path d="M84 64c12-4 16-10 18-17" fill="none" stroke="#6b4531" stroke-width="10" stroke-linecap="round"/>' +
    '<ellipse cx="105" cy="40" rx="11" ry="7" transform="rotate(-12 105 40)" fill="#7a4e36"/>' +
    '<path d="M114 36c3-1 5 0 6 2" fill="none" stroke="#7a4e36" stroke-width="2.8" stroke-linecap="round"/>' +
    '<path d="M101 32 95 19M101 32l7-11M97 24l-7-3M107 23l6-3M95 19l-3-5M113 20l5-3" fill="none" stroke="#e6cba4" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M33 66c-7 3-10 8-9 13" fill="none" stroke="#4e3022" stroke-width="2.4" stroke-linecap="round"/>' +
    '<circle cx="110" cy="38" r="1.6" fill="#ffd36e"/>' +
    '</g>' +
    /* упряжь */
    '<path d="M238 54C204 38 160 38 116 42" fill="none" stroke="#e8d5a6" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>' +
    '<path d="M96 48c6 5 13 7 20 6" fill="none" stroke="#c9a15c" stroke-width="2.4" stroke-linecap="round"/>' +
    /* ---- сани ---- */
    '<path d="M176 94h86c12 0 18-6 16-14" fill="none" stroke="#d8e6ff" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M192 94V83M250 94V83" fill="none" stroke="#a9c3e6" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M170 34c8-6 20-2 26 8l66 2c10 1 14 8 12 16l-6 20c-2 4-8 6-16 6H190c-12 0-18-6-20-14Z" fill="url(#wlSleigh)"/>' +
    '<path d="M172 41c8-7 18-1 24 7l64 3" fill="none" stroke="#ffd36e" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>' +
    /* мешок и подарок */
    '<ellipse cx="250" cy="45" rx="11" ry="10" fill="#c98f4e"/>' +
    '<path d="M244 36c4 3 8 3 12 0" fill="none" stroke="#8a5a2f" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M243 47c3 4 9 5 13 1" fill="none" stroke="#a06f35" stroke-width="1.6" opacity=".7"/>' +
    '<rect x="238" y="62" width="15" height="13" rx="2.5" fill="#8b5cf6"/>' +
    '<path d="M245.5 62v13M238 68.5h15" stroke="#ffd36e" stroke-width="1.6"/>' +
    /* Санта */
    '<path d="M204 62c-1-11 4-17 13-17s14 6 13 17Z" fill="#c1121f" stroke="#f7fbff" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M205 53h24" stroke="#f7fbff" stroke-width="2.8" stroke-linecap="round"/>' +
    '<path d="M231 49c4 1 6 4 5 7" fill="none" stroke="#c1121f" stroke-width="4.6" stroke-linecap="round"/>' +
    '<circle cx="217" cy="25" r="8.6" fill="#f6d3b4"/>' +
    '<path d="M208 28c2 8 13 10 17 0 1 7-4 12-8.5 12S207 35 208 28Z" fill="#f7fbff"/>' +
    '<path d="M207 20c4-6 16-6 19 1" fill="none" stroke="#f7fbff" stroke-width="4.6" stroke-linecap="round"/>' +
    '<path d="M208 19c3-10 12-13 18-8l-2 6Z" fill="#e23b4a"/>' +
    '<circle cx="227" cy="10" r="3.4" fill="#f7fbff"/>' +
    '<circle cx="220" cy="24" r="1.3" fill="#3b2b26"/>' +
    '</svg>';

  var HAT =
    '<svg class="wl-hat" viewBox="0 0 34 26" style="stroke:none" aria-hidden="true">' +
    '<path d="M3.5 20C6 10 15 3.6 24 5.2c3.6.6 5.8 2.4 5.8 2.4l-4.4 10C18 21.4 9 22.6 3.5 20Z" fill="#e23b4a"/>' +
    '<path d="M2.8 19.6c6.4 3.4 16.4 2.4 22.6-1.2" fill="none" stroke="#f7fbff" stroke-width="4.4" stroke-linecap="round"/>' +
    '<circle cx="29.6" cy="6.2" r="3.9" fill="#f7fbff"/>' +
    '</svg>';

  var layer = document.createElement('div');
  layer.className = 'winter-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<div class="wl-aurora"></div>' +
    '<div class="wl-stars"></div>' + HILLS +
    '<canvas class="wl-snow"></canvas>' +
    '<div class="wl-santa">' + SANTA + '</div>';
  document.body.appendChild(layer);

  var front = document.createElement('canvas');
  front.className = 'wl-snow-front';
  front.setAttribute('aria-hidden', 'true');
  document.body.appendChild(front);

  /* ---------- звёзды ---------- */
  (function stars() {
    var box = layer.querySelector('.wl-stars');
    var n = Math.max(26, Math.min(90, Math.round(window.innerWidth * window.innerHeight / 20000)));
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      var big = Math.random() < 0.16;
      var size = big ? 2.4 : 1.4;
      s.style.cssText =
        'left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 66).toFixed(2) + '%;' +
        'width:' + size + 'px;height:' + size + 'px;opacity:' + (0.35 + Math.random() * 0.55).toFixed(2) + ';' +
        '--t:' + (2.8 + Math.random() * 4.4).toFixed(1) + 's;--d:' + (Math.random() * 6).toFixed(1) + 's';
      frag.appendChild(s);
    }
    box.appendChild(frag);
  })();

  /* ================= снег ================= */
  function Snow(canvas, cfg) {
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return { start: function () {}, stop: function () {}, rebuild: function () {}, isRunning: function () { return false; } };
    var w = 0, h = 0, dpr = 1, flakes = [], raf = 0, prev = 0, time = 0;
    var running = false;

    function density() {
      if (cfg.front) return 1;
      if (mode === 'quiz') return 0.42;
      if (mode === 'essay') return 0.55;
      if (mode === 'result') return 0.85;
      return 1;
    }

    function make(seed) {
      var d = Math.random();
      if (cfg.front) {
        return {
          x: Math.random() * w, y: seed ? Math.random() * h : -20,
          r: 2.2 + Math.random() * 3.4, vy: 16 + Math.random() * 26, vx: 10 + Math.random() * 20,
          sway: 14 + Math.random() * 20, phase: Math.random() * 6.28,
          alpha: 0.10 + Math.random() * 0.14, star: false
        };
      }
      return {
        x: Math.random() * w, y: seed ? Math.random() * h : -12,
        r: d < 0.58 ? 0.7 + Math.random() * 1.0 : 1.3 + Math.random() * 1.8,
        vy: 9 + d * 26 + Math.random() * 16, vx: 5 + Math.random() * 15,
        sway: 6 + Math.random() * 14, phase: Math.random() * 6.28,
        alpha: 0.16 + d * 0.58, star: d > 0.78 && Math.random() < 0.45
      };
    }

    function build() {
      var base = Math.round(w * h / (cfg.front ? 105000 : 15000));
      var n = Math.max(cfg.front ? 8 : 22, Math.min(cfg.front ? 18 : 150, base));
      n = Math.round(n * density());
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push(make(true));
    }

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function drawFlake(f) {
      ctx.globalAlpha = f.alpha;
      if (f.star) {
        ctx.strokeStyle = '#f2fbff';
        ctx.lineWidth = Math.max(0.7, f.r * 0.34);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (var k = 0; k < 3; k++) {
          var a = (Math.PI / 3) * k + f.phase * 0.2;
          ctx.moveTo(f.x - Math.cos(a) * f.r, f.y - Math.sin(a) * f.r);
          ctx.lineTo(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = '#f4fbff';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
        ctx.fill();
      }
    }

    function step(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - prev) / 1000 || 0.016);
      prev = now; time += dt;
      var wind = Math.sin(time * 0.32) * 12 + 6;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt;
        f.x += (f.vx + wind + Math.sin(time * 0.8 + f.phase) * f.sway) * dt;
        if (f.y - f.r > h) { f.y = -f.r - 6; f.x = Math.random() * (w + 80) - 40; }
        if (f.x > w + 30) f.x = -20;
        if (f.x < -30) f.x = w + 20;
        drawFlake(f);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(step);
    }

    function start() {
      if (running) return;
      running = true; prev = performance.now();
      raf = requestAnimationFrame(step);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
    }
    resize();
    window.addEventListener('resize', function () {
      clearTimeout(canvas.__wlt);
      canvas.__wlt = setTimeout(resize, 180);
    });
    return { start: start, stop: stop, rebuild: function () { build(); }, isRunning: function () { return running; } };
  }

  var back = Snow(layer.querySelector('.wl-snow'), { front: false });
  var fore = Snow(front, { front: true });

  /* ================= Санта ================= */
  var santa = layer.querySelector('.wl-santa');
  var santaTimer = 0;

  function fly() {
    if (!enabled || mode !== 'home' || document.hidden) { schedule(14000); return; }
    santa.style.top = (6 + Math.random() * 16).toFixed(1) + 'vh';
    santa.style.animationDuration = (15 + Math.random() * 6).toFixed(1) + 's';
    santa.classList.remove('is-flying');
    void santa.offsetWidth;
    santa.classList.add('is-flying');
  }
  function schedule(ms) {
    clearTimeout(santaTimer);
    santaTimer = setTimeout(fly, ms);
  }
  santa.addEventListener('animationend', function () {
    santa.classList.remove('is-flying');
    schedule(20000 + Math.random() * 24000);
  });

  /* ================= гирлянда ================= */
  var garland = document.createElement('div');
  garland.className = 'wl-garland';
  garland.setAttribute('aria-hidden', 'true');
  document.body.appendChild(garland);
  var garlandW = 0;

  function buildGarland() {
    var width = window.innerWidth;
    if (Math.abs(width - garlandW) < 24 && garland.childElementCount) return;
    garlandW = width;
    var colors = ['#ffd36e', '#ff9db1', '#8fd8ff', '#a9ffe3', '#c9b8ff'];
    var spacing = width < 1100 ? 38 : 30;
    var count = Math.ceil(width / spacing);
    var pad = (width - (count - 1) * spacing) / 2;
    var html = '';
    for (var i = 0; i < count; i++) {
      var t = count > 1 ? i / (count - 1) : 0;
      var sag = Math.sin(Math.PI * t) * 7;
      var c = colors[i % colors.length];
      var size = i % 4 === 0 ? 6 : 5;
      html += '<i style="left:' + (pad + i * spacing).toFixed(1) + 'px;top:' + (2 + sag).toFixed(1) + 'px;' +
        'width:' + size + 'px;height:' + (size + 2) + 'px;--c:' + c + ';animation-delay:' + (i * 0.24).toFixed(2) + 's"></i>';
    }
    garland.innerHTML = html;
  }
  buildGarland();
  window.addEventListener('resize', function () {
    clearTimeout(garland.__wlt);
    garland.__wlt = setTimeout(buildGarland, 220);
  });

  /* ================= лента на главной ================= */
  (function ribbon() {
    var hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('.wl-ribbon')) return;
    var el = document.createElement('div');
    el.className = 'wl-ribbon';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = ICON_SNOW + '<span>Зимняя сказка</span>';
    hero.insertBefore(el, hero.firstChild);
  })();

  /* ================= кнопка в шапке ================= */
  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'winterToggle';
  toggle.className = 'icon-btn winter-toggle';
  toggle.innerHTML = ICON_SNOW;

  function paintToggle() {
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Зимняя сказка: снег и анимация включены — выключить' : 'Зимняя сказка: включить снег и анимацию';
    toggle.setAttribute('aria-label', enabled ? 'Выключить снег и анимацию' : 'Включить снег и анимацию');
  }

  function apply() {
    root.classList.toggle('winter-off', !enabled);
    paintToggle();
    if (enabled) {
      back.start(); fore.start();
      schedule(1500);
    } else {
      back.stop(); fore.stop();
      clearTimeout(santaTimer);
      santa.classList.remove('is-flying');
    }
  }

  toggle.addEventListener('click', function () {
    enabled = !enabled;
    store.set(enabled ? 'on' : 'off');
    apply();
  });

  (function hats() {
    var marks = document.querySelectorAll('.brand-mark');
    for (var i = 0; i < marks.length; i++) {
      if (!marks[i].querySelector('.wl-hat')) marks[i].insertAdjacentHTML('beforeend', HAT);
    }
  })();

  var navRight = document.querySelector('.nav-right');
  if (navRight) navRight.insertBefore(toggle, navRight.firstChild);

  /* ================= режим экрана (для SPA-версии) ================= */
  function refreshMode() {
    var next = screenName();
    if (next === mode) return;
    mode = next;
    root.setAttribute('data-winter-mode', mode);
    back.rebuild();
    if (mode !== 'home') santa.classList.remove('is-flying');
    else if (enabled) schedule(4000);
  }

  if (isApp) {
    var screens = ['screen-home', 'screen-quiz', 'screen-result', 'screen-essay'];
    var obs = new MutationObserver(function () { requestAnimationFrame(refreshMode); });
    screens.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) obs.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  /* ================= пауза во фриз-режимах ================= */
  document.addEventListener('visibilitychange', function () {
    if (!enabled) return;
    if (document.hidden) { back.stop(); fore.stop(); }
    else { back.start(); fore.start(); }
  });

  /* ================= старт ================= */
  apply();
  if (enabled && mode === 'home') schedule(3500);
})();
