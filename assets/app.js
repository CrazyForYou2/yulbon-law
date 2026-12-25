/* =====================================================================
   법률사무소 율본 (律本) | Standalone Vanilla JS Engine (No Build Required)
   - Codrops TextCharacterAnimations-style every-scroll kinetic typography
   - Left/Right zigzag scroll centering + side gold hairline
   - Desktop Judge's Gavel SVG custom cursor + click shockwave ripple
   - Multi-layer parallax, glass header, toast notifications
   - Case studies filter + localStorage consultation booking/lookup/cancel
   ===================================================================== */
(function () {
  'use strict';

  var SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·-律本';
  var STORAGE_KEY = 'yulbon_static_reservations_v1';
  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
  var REGULAR_SLOTS = ['09:30', '10:30', '11:30', '13:30', '14:30', '15:30', '16:30', '17:30'];
  var AFTER_HOURS_SLOTS = ['18:30', '19:30', '20:30'];
  var WEEKEND_SLOTS = ['10:00', '11:00', '13:00', '14:00', '15:00'];

  /* ---------------- Toast Bar ---------------- */
  var toastEl = null;
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'yulbon-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    void toastEl.offsetWidth;
    toastEl.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  /* ---------------- Header Glassmorphism & Mobile Menu ---------------- */
  var header = document.getElementById('site-header');
  var mobileBtn = document.getElementById('mobile-menu-btn');
  var mobileDrawer = document.getElementById('mobile-drawer');

  function updateHeaderState() {
    if (!header) return;
    if (window.scrollY >= 40) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  }
  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', function () {
      var open = mobileDrawer.classList.toggle('is-open');
      header.classList.toggle('is-menu-open', open);
      mobileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    Array.prototype.forEach.call(mobileDrawer.querySelectorAll('a, button'), function (el) {
      el.addEventListener('click', function () {
        mobileDrawer.classList.remove('is-open');
        header.classList.remove('is-menu-open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- Smooth Scroll & Booking Navigation ---------------- */
  function navigateToBooking(tab, category) {
    if (tab && typeof switchBookingTab === 'function') switchBookingTab(tab);
    if (category && typeof selectBookingCategory === 'function') selectBookingCategory(category);
    var target = document.getElementById('booking');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-nav-booking]'), function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      navigateToBooking(el.getAttribute('data-nav-booking'), el.getAttribute('data-category') || null);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    if (a.hasAttribute('data-nav-booking')) return;
    a.addEventListener('click', function (e) {
      var href = a.getAttribute('href');
      if (!href || href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ---------------- Module 1: Codrops Kinetic Typography ---------------- */
  function seededUnit(seed) {
    var x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function splitElementBySyllables(el, useMask) {
    if (el.dataset.splitDone === '1') return el.querySelectorAll('.char').length;
    el.dataset.splitDone = '1';

    var charEls = [];
    var charIndex = 0;
    var frag = document.createDocumentFragment();
    var currentWord = null;
    var pendingSpace = false;
    var hasEmittedContent = false;

    function flushWord() {
      if (currentWord && currentWord.childNodes.length > 0) {
        frag.appendChild(currentWord);
      }
      currentWord = null;
    }

    function appendSpaceIfNeeded() {
      if (pendingSpace && hasEmittedContent) {
        var sp = document.createElement('span');
        sp.className = 'char-space';
        sp.textContent = ' ';
        frag.appendChild(sp);
      }
      pendingSpace = false;
    }

    function walk(node) {
      if (node.nodeType === 3) {
        var raw = (node.textContent || '').replace(/[\r\n\t]+/g, ' ');
        var chars = Array.from(raw);
        chars.forEach(function (ch) {
          if (ch === ' ' || ch === '\u00A0') {
            flushWord();
            if (hasEmittedContent) {
              pendingSpace = true;
            }
          } else {
            if (pendingSpace) {
              appendSpaceIfNeeded();
            }
            if (!currentWord) {
              currentWord = document.createElement('span');
              currentWord.className = 'char-word';
            }
            var inner = document.createElement('span');
            inner.className = 'char';
            inner.style.setProperty('--i', String(charIndex));
            inner.textContent = ch;
            charEls.push(inner);
            charIndex += 1;
            hasEmittedContent = true;

            if (useMask) {
              var mask = document.createElement('span');
              mask.className = 'char-mask';
              mask.appendChild(inner);
              currentWord.appendChild(mask);
            } else {
              currentWord.appendChild(inner);
            }
          }
        });
      } else if (node.nodeType === 1) {
        if (node.tagName === 'BR') {
          flushWord();
          pendingSpace = false;
          hasEmittedContent = false;
          frag.appendChild(document.createElement('br'));
        } else {
          Array.prototype.forEach.call(node.childNodes, walk);
        }
      }
    }

    Array.prototype.forEach.call(el.childNodes, walk);
    flushWord();

    var total = charEls.length;
    var center = (total - 1) / 2;
    var shuffled = [];
    for (var k = 0; k < total; k++) shuffled.push(k);
    shuffled.sort(function (a, b) { return seededUnit(a + 3) - seededUnit(b + 3); });

    charEls.forEach(function (span, idx) {
      span.style.setProperty('--dist', Math.abs(idx - center).toFixed(2));
      span.style.setProperty('--rand-i', String(shuffled[idx] !== undefined ? shuffled[idx] : idx));
      span.style.setProperty('--jitter-x', (seededUnit(idx * 2 + 7) * 2 - 1).toFixed(2));
      span.style.setProperty('--jitter-y', seededUnit(idx * 3 + 11) > 0.38 ? '1' : '-1');
    });

    el.innerHTML = '';
    el.appendChild(frag);
    return total;
  }

  function splitKineticLink(el) {
    if (el.dataset.kineticDone === '1') return;
    el.dataset.kineticDone = '1';
    var target = el.querySelector('.k-text') || el;
    if (target === el && el.querySelector('svg')) return;
    var text = (target.textContent || '').trim();
    if (!text) return;

    var frag = document.createDocumentFragment();
    Array.from(text).forEach(function (ch, idx) {
      if (ch === ' ') {
        var sp = document.createElement('span');
        sp.className = 'char-space';
        sp.innerHTML = '&nbsp;';
        frag.appendChild(sp);
        return;
      }
      var mask = document.createElement('span');
      mask.className = 'k-mask';
      mask.style.setProperty('--i', String(idx));
      var top = document.createElement('span');
      top.className = 'k-top';
      top.textContent = ch;
      var bot = document.createElement('span');
      bot.className = 'k-bot';
      bot.setAttribute('aria-hidden', 'true');
      bot.textContent = ch;
      mask.appendChild(top);
      mask.appendChild(bot);
      frag.appendChild(mask);
    });
    target.textContent = '';
    target.appendChild(frag);
  }

  function runScramble(el) {
    var original = el.dataset.scrambleTarget || el.textContent || '';
    el.dataset.scrambleTarget = original;
    var frame = 0;
    var totalFrames = Math.max(24, original.length * 2);
    var timer = window.setInterval(function () {
      frame += 1;
      var revealed = Math.floor((frame / totalFrames) * original.length);
      var out = '';
      for (var i = 0; i < original.length; i++) {
        var ch = original[i];
        if (ch === ' ' || ch === '·' || ch === '(' || ch === ')' || i < revealed) out += ch;
        else out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      el.textContent = out;
      if (frame >= totalFrames) {
        el.textContent = original;
        window.clearInterval(timer);
      }
    }, 28);
    return timer;
  }

  function triggerReveal(nodes) {
    nodes.forEach(function (n) { n.classList.remove('is-revealed'); });
    if (nodes.length > 0) void nodes[0].offsetWidth;
    nodes.forEach(function (n) { n.classList.add('is-revealed'); });
  }

  function resetReveal(nodes) {
    nodes.forEach(function (n) { n.classList.remove('is-revealed'); });
  }

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia('(pointer: fine)').matches;

  var heroTitles = Array.prototype.slice.call(document.querySelectorAll('.anim-hero-3d'));
  var titleEls = Array.prototype.slice.call(document.querySelectorAll(
    '[data-char-style="split-slide"], [data-char-style="center-ripple"], [data-char-style="flip-y"], [data-char-style="curtain-rise"], [data-char-style="wave-cascade"], [data-char-style="magnetic-drop"]'
  ));
  var subEls = Array.prototype.slice.call(document.querySelectorAll(
    '.anim-sub-comment, [data-char-style="caption-sweep"], [data-char-style="blur-chroma"], [data-char-style="type-fade"], [data-char-style="skew-glide"], [data-char-style="filament-glow"]'
  ));
  var scrambleEls = Array.prototype.slice.call(document.querySelectorAll('[data-scramble]'));
  var kineticLinks = Array.prototype.slice.call(document.querySelectorAll('.kinetic-link'));

  subEls.forEach(function (el) {
    var comp = window.getComputedStyle(el).color;
    if (comp) el.style.setProperty('--rest-color', comp);
  });

  heroTitles.forEach(function (el) { splitElementBySyllables(el, true); });
  titleEls.forEach(function (el) { splitElementBySyllables(el, true); });
  subEls.forEach(function (el) { splitElementBySyllables(el, false); });
  kineticLinks.forEach(splitKineticLink);

  scrambleEls.forEach(function (el) {
    el.dataset.scrambleTarget = el.textContent || '';
  });

  var typoPairs = Array.prototype.slice.call(document.querySelectorAll('[data-typo-pair]'));
  var pairMap = new Map();

  typoPairs.forEach(function (pair) {
    var pTitles = Array.prototype.slice.call(pair.querySelectorAll('.typo-title-travel, .anim-hero-3d, [data-char-style="split-slide"], [data-char-style="center-ripple"], [data-char-style="flip-y"], [data-char-style="curtain-rise"], [data-char-style="wave-cascade"], [data-char-style="magnetic-drop"]'));
    var pSubs = Array.prototype.slice.call(pair.querySelectorAll('.anim-sub-comment'));
    var pEyebrows = Array.prototype.slice.call(pair.querySelectorAll('.anim-eyebrow-chroma'));

    var maxChars = pTitles.reduce(function (m, t) { return Math.max(m, t.querySelectorAll('.char').length); }, 0);
    var subDelay = Math.min(0.62, Math.max(0.38, 0.28 + maxChars * 0.014)).toFixed(2);
    pSubs.forEach(function (s) { s.style.setProperty('--sub-delay', subDelay + 's'); });

    var all = Array.from(new Set(pEyebrows.concat(pTitles, pSubs)));
    pairMap.set(pair, all);
  });

  var scrambleTimers = [];
  var heroPair = document.querySelector('#top [data-typo-pair]');
  var heroNodes = heroPair ? (pairMap.get(heroPair) || []) : heroTitles;

  function replayHeroMotion() {
    if (reducedMotion) {
      heroNodes.forEach(function (n) { n.classList.add('is-revealed'); });
      return;
    }
    triggerReveal(heroNodes);
    scrambleTimers.forEach(function (id) { window.clearInterval(id); });
    scrambleTimers = [];
    scrambleEls.forEach(function (el) { scrambleTimers.push(runScramble(el)); });
  }

  var replayBtn = document.getElementById('replay-motion-btn');
  if (replayBtn) {
    replayBtn.addEventListener('click', function () {
      replayHeroMotion();
      showToast('히어로 타이포그래피 모션을 다시 재생합니다.');
    });
  }

  var revealState = new WeakMap();

  if (reducedMotion) {
    typoPairs.forEach(function (p) {
      (pairMap.get(p) || []).forEach(function (n) { n.classList.add('is-revealed'); });
    });
  } else {
    window.setTimeout(function () {
      if (!heroPair || !revealState.get(heroPair)) {
        if (heroPair) revealState.set(heroPair, true);
        replayHeroMotion();
      }
    }, 60);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var pair = entry.target;
        var nodes = pairMap.get(pair) || [pair];
        var was = !!revealState.get(pair);
        if (entry.isIntersecting && !was) {
          revealState.set(pair, true);
          if (pair === heroPair) replayHeroMotion();
          else triggerReveal(nodes);
        } else if (!entry.isIntersecting && entry.intersectionRatio === 0 && was) {
          revealState.set(pair, false);
          resetReveal(nodes);
        }
      });
    }, { threshold: [0, 0.14], rootMargin: '0px 0px -6% 0px' });

    typoPairs.forEach(function (p) { io.observe(p); });
  }

  /* ---------------- Module 2 & 4: Zigzag Scroll Centering + Parallax ---------------- */
  var zigzags = Array.prototype.slice.call(document.querySelectorAll('[data-zigzag]')).map(function (sec) {
    return {
      section: sec,
      stage: sec.querySelector('.zigzag-stage'),
      dir: sec.getAttribute('data-zigzag') === 'right' ? 1 : -1,
      currentX: 0,
      currentOpacity: 1,
      currentScale: 1
    };
  });

  var parallaxes = Array.prototype.slice.call(document.querySelectorAll('[data-parallax-speed]')).map(function (el) {
    return {
      el: el,
      speed: parseFloat(el.getAttribute('data-parallax-speed')) || 0.18,
      currentY: 0
    };
  });

  function smoothstep(t) {
    var c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  }

  function tickScrollPhysics() {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var enableZigzag = !reducedMotion && vw > 960;
    var enableParallax = !reducedMotion && vw > 768;
    var maxShift = Math.min(250, Math.max(125, vw * 0.155));

    zigzags.forEach(function (item) {
      if (!item.stage) return;
      if (!enableZigzag) {
        item.stage.style.transform = '';
        item.stage.style.opacity = '';
        item.section.classList.remove('is-centered');
        return;
      }
      var rect = item.section.getBoundingClientRect();
      var centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
      var deadZone = Math.min(vh * 0.28, Math.max(120, rect.height * 0.24));
      var absDist = Math.abs(centerOffset);
      var factor = absDist > deadZone ? smoothstep((absDist - deadZone) / (vh * 0.62)) : 0;

      var targetX = factor * maxShift * item.dir;
      var targetOpacity = 1 - factor * 0.38;
      var targetScale = 1 - factor * 0.028;

      item.currentX += (targetX - item.currentX) * 0.12;
      item.currentOpacity += (targetOpacity - item.currentOpacity) * 0.12;
      item.currentScale += (targetScale - item.currentScale) * 0.12;

      var sx = Math.abs(item.currentX) < 0.15 ? 0 : item.currentX;
      item.stage.style.transform = 'translate3d(' + sx.toFixed(2) + 'px,0,0) scale(' + item.currentScale.toFixed(4) + ')';
      item.stage.style.opacity = item.currentOpacity.toFixed(3);
      item.section.classList.toggle('is-centered', absDist <= deadZone + 60);
    });

    parallaxes.forEach(function (p) {
      if (!enableParallax) {
        p.el.style.transform = '';
        return;
      }
      var parent = p.el.parentElement;
      if (!parent) return;
      var rect = parent.getBoundingClientRect();
      var dist = rect.top + rect.height * 0.5 - vh * 0.5;
      var targetY = Math.max(-56, Math.min(56, dist * p.speed * -0.45));
      p.currentY += (targetY - p.currentY) * 0.12;
      p.el.style.transform = 'translate3d(0,' + p.currentY.toFixed(2) + 'px,0)';
    });

    window.requestAnimationFrame(tickScrollPhysics);
  }
  window.requestAnimationFrame(tickScrollPhysics);

  /* ---------------- Module 3: Custom SVG Gavel Cursor ---------------- */
  if (isFinePointer && !reducedMotion) {
    document.documentElement.classList.add('has-custom-cursor');
    var dot = document.createElement('div');
    dot.className = 'yulbon-cursor-dot';
    var ring = document.createElement('div');
    ring.className = 'yulbon-cursor-ring';
    var badge = document.createElement('div');
    badge.className = 'yulbon-cursor-badge';
    badge.innerHTML =
      '<svg class="yulbon-cursor-gavel" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="m14 13-7.5 7.5c-.83.83-2.17.83-3 0a2.12 2.12 0 0 1 0-3L11 10"/>' +
      '<path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>' +
      '</svg><span class="yulbon-cursor-label">VIEW</span>';
    var labelEl = badge.querySelector('.yulbon-cursor-label');

    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.body.appendChild(badge);

    var mx = -100, my = -100, rx = -100, ry = -100;
    function tickCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      var t = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      ring.style.transform = t;
      badge.style.transform = t;
      window.requestAnimationFrame(tickCursor);
    }
    window.requestAnimationFrame(tickCursor);

    window.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      var interactive = e.target && e.target.closest ? e.target.closest('[data-cursor], a, button, [role="button"]') : null;
      if (interactive) {
        document.documentElement.classList.add('cursor-hover');
        if (labelEl) labelEl.textContent = interactive.getAttribute('data-cursor') || (interactive.tagName === 'A' ? 'VIEW' : 'CLICK');
      } else {
        document.documentElement.classList.remove('cursor-hover');
      }
    }, { passive: true });

    window.addEventListener('mousedown', function (e) {
      if (document.documentElement.classList.contains('cursor-hover')) {
        document.documentElement.classList.remove('cursor-striking');
        void badge.offsetWidth;
        document.documentElement.classList.add('cursor-striking');
      }
      var ripple = document.createElement('div');
      ripple.className = 'yulbon-click-ripple';
      ripple.style.left = e.clientX + 'px';
      ripple.style.top = e.clientY + 'px';
      document.body.appendChild(ripple);
      window.setTimeout(function () { ripple.remove(); }, 620);
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      dot.style.opacity = '0'; ring.style.opacity = '0'; badge.style.opacity = '0';
    });
    document.addEventListener('mouseenter', function () {
      dot.style.opacity = ''; ring.style.opacity = ''; badge.style.opacity = '';
    });
  }

  /* ---------------- Case Studies Filter ---------------- */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var caseCards = Array.prototype.slice.call(document.querySelectorAll('.case-card'));

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      caseCards.forEach(function (card) {
        var match = filter === '전체' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ---------------- Copy Address ---------------- */
  var copyBtn = document.getElementById('copy-address-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var addr = '서울특별시 서초구 ○○로 00, ○○빌딩 8층 법률사무소 율본 (우 06644)';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(function () {
          showToast('주소가 클립보드에 복사되었습니다.');
        }).catch(function () {
          showToast(addr);
        });
      } else {
        showToast(addr);
      }
    });
  }

  /* ---------------- Standalone LocalStorage Booking & Lookup ---------------- */
  var bookingState = {
    category: '형사',
    method: '방문 상담',
    date: '',
    time: '',
    afterHours: false
  };

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function normalizePhone(v) { return String(v || '').replace(/\D/g, ''); }
  function formatPhone(v) {
    var d = normalizePhone(v).slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 7) return d.slice(0, 3) + '-' + d.slice(3);
    if (d.length <= 10) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
  }
  function loadRecords() {
    try { return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function saveRecords(list) {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
    catch (e) { /* ignore quota error */ }
  }

  var upcomingDates = [];
  var today = new Date();
  for (var i = 1; i <= 21; i++) {
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    var wd = d.getDay();
    upcomingDates.push({
      dateStr: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
      month: d.getMonth() + 1,
      day: d.getDate(),
      weekday: WEEKDAYS[wd],
      isWeekend: wd === 0 || wd === 6
    });
  }
  var firstWeekday = (upcomingDates.find(function (x) { return !x.isWeekend; }) || upcomingDates[0]).dateStr;
  bookingState.date = firstWeekday;

  function formatKoreanDate(str) {
    var parts = str.split('-');
    var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return parts[0] + '.' + parts[1] + '.' + parts[2] + ' (' + WEEKDAYS[dt.getDay()] + ')';
  }

  function isSlotTaken(dateStr, timeStr) {
    return loadRecords().some(function (r) {
      return r.status !== '취소' && r.date === dateStr && r.time === timeStr;
    });
  }

  var dateGridEl = document.getElementById('booking-date-grid');
  var slotGridEl = document.getElementById('booking-slot-grid');
  var afterHoursCb = document.getElementById('booking-after-hours');
  var sumCat = document.getElementById('sum-category');
  var sumMethod = document.getElementById('sum-method');
  var sumDatetime = document.getElementById('sum-datetime');
  var slotDateLabel = document.getElementById('slot-date-label');

  function updateSummary() {
    if (sumCat) sumCat.textContent = bookingState.category;
    if (sumMethod) sumMethod.textContent = bookingState.method;
    if (sumDatetime) sumDatetime.textContent = formatKoreanDate(bookingState.date) + (bookingState.time ? ' · ' + bookingState.time : ' · 시간 미선택');
    if (slotDateLabel) slotDateLabel.textContent = formatKoreanDate(bookingState.date) + ' 가능 시간';
  }

  function renderDates() {
    if (!dateGridEl) return;
    dateGridEl.innerHTML = '';
    upcomingDates.forEach(function (d) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'date-btn' + (bookingState.date === d.dateStr ? ' is-active' : '');
      btn.disabled = d.isWeekend && !bookingState.afterHours;
      btn.innerHTML = '<span class="wd">' + d.weekday + '</span><span class="md">' + d.month + '/' + d.day + '</span>';
      btn.addEventListener('click', function () {
        bookingState.date = d.dateStr;
        if (isSlotTaken(bookingState.date, bookingState.time)) bookingState.time = '';
        renderDates();
        renderSlots();
        updateSummary();
      });
      dateGridEl.appendChild(btn);
    });
  }

  function renderSlots() {
    if (!slotGridEl) return;
    var dtObj = upcomingDates.find(function (x) { return x.dateStr === bookingState.date; });
    var isWeekend = dtObj && dtObj.isWeekend;
    var slots = [];
    if (isWeekend) {
      if (bookingState.afterHours) slots = WEEKEND_SLOTS.map(function (t) { return { t: t, ah: true }; });
    } else {
      slots = REGULAR_SLOTS.map(function (t) { return { t: t, ah: false }; });
      if (bookingState.afterHours) slots = slots.concat(AFTER_HOURS_SLOTS.map(function (t) { return { t: t, ah: true }; }));
    }

    slotGridEl.innerHTML = '';
    if (slots.length === 0) {
      slotGridEl.innerHTML = '<p style="grid-column:1/-1;font-size:13px;color:#94A3B8;">주말 상담은 "야간·주말 상담 포함"을 체크해 주십시오.</p>';
      return;
    }

    slots.forEach(function (s) {
      var taken = isSlotTaken(bookingState.date, s.t);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn tabular-figures' + (bookingState.time === s.t && !taken ? ' is-active' : '');
      btn.disabled = taken;
      btn.innerHTML = s.t + (taken ? '<span class="slot-tag">마감</span>' : (s.ah ? '<span class="slot-tag">협의</span>' : ''));
      btn.addEventListener('click', function () {
        bookingState.time = s.t;
        renderSlots();
        updateSummary();
      });
      slotGridEl.appendChild(btn);
    });
  }

  function selectBookingCategory(cat) {
    bookingState.category = cat;
    Array.prototype.forEach.call(document.querySelectorAll('[data-choice-cat]'), function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-choice-cat') === cat);
    });
    updateSummary();
  }

  function switchBookingTab(tab) {
    var bookPanel = document.getElementById('booking-panel-book');
    var lookupPanel = document.getElementById('booking-panel-lookup');
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab-btn]'), function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-tab-btn') === tab);
    });
    if (bookPanel) bookPanel.classList.toggle('is-hidden', tab !== 'book');
    if (lookupPanel) lookupPanel.classList.toggle('is-hidden', tab !== 'lookup');
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-tab-btn]'), function (btn) {
    btn.addEventListener('click', function () { switchBookingTab(btn.getAttribute('data-tab-btn')); });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-choice-cat]'), function (btn) {
    btn.addEventListener('click', function () { selectBookingCategory(btn.getAttribute('data-choice-cat')); });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-choice-method]'), function (btn) {
    btn.addEventListener('click', function () {
      bookingState.method = btn.getAttribute('data-choice-method');
      Array.prototype.forEach.call(document.querySelectorAll('[data-choice-method]'), function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      updateSummary();
    });
  });

  if (afterHoursCb) {
    afterHoursCb.addEventListener('change', function () {
      bookingState.afterHours = afterHoursCb.checked;
      var cur = upcomingDates.find(function (x) { return x.dateStr === bookingState.date; });
      if (!bookingState.afterHours && cur && cur.isWeekend) bookingState.date = firstWeekday;
      bookingState.time = '';
      renderDates();
      renderSlots();
      updateSummary();
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-phone-input]'), function (inp) {
    inp.addEventListener('input', function () { inp.value = formatPhone(inp.value); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-pin-input]'), function (inp) {
    inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 4); });
  });

  var bookingForm = document.getElementById('booking-form');
  var bookingError = document.getElementById('booking-error');
  var bookingComplete = document.getElementById('booking-complete');

  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (bookingError) bookingError.classList.add('is-hidden');

      var name = (document.getElementById('b-name').value || '').trim();
      var phone = normalizePhone(document.getElementById('b-phone').value);
      var summary = (document.getElementById('b-summary').value || '').trim();
      var pin = (document.getElementById('b-pin').value || '').trim();
      var consent = document.getElementById('b-consent').checked;

      function fail(msg) {
        bookingError.textContent = msg;
        bookingError.classList.remove('is-hidden');
      }

      if (name.length < 2) return fail('성함을 2자 이상 정확히 입력해 주십시오.');
      if (phone.length < 9) return fail('연락처를 올바르게 입력해 주십시오.');
      if (!bookingState.date || !bookingState.time) return fail('희망 상담 날짜와 시간을 선택해 주십시오.');
      if (isSlotTaken(bookingState.date, bookingState.time)) {
        renderSlots();
        return fail('선택하신 시간은 이미 마감되었습니다. 다른 시간을 선택해 주십시오.');
      }
      if (summary.length < 5) return fail('상담 사안을 5자 이상 간략히 작성해 주십시오.');
      if (!/^\d{4}$/.test(pin)) return fail('조회용 비밀번호는 숫자 4자리로 입력해 주십시오.');
      if (!consent) return fail('개인정보 수집 및 이용에 동의해 주십시오.');

      var code = 'YB-' + bookingState.date.replace(/-/g, '').slice(2) + '-' + String(Math.floor(1000 + Math.random() * 9000));
      var record = {
        id: 'id_' + Date.now(),
        code: code,
        category: bookingState.category,
        method: bookingState.method,
        date: bookingState.date,
        time: bookingState.time,
        name: name,
        phone: formatPhone(phone),
        phoneDigits: phone,
        summary: summary,
        pin: pin,
        status: '접수 대기'
      };

      var list = loadRecords();
      list.unshift(record);
      saveRecords(list);

      document.getElementById('c-code').textContent = code;
      document.getElementById('c-name').textContent = name;
      document.getElementById('c-cat').textContent = record.category;
      document.getElementById('c-method').textContent = record.method;
      document.getElementById('c-datetime').textContent = formatKoreanDate(record.date) + ' ' + record.time;

      bookingForm.classList.add('is-hidden');
      bookingComplete.classList.remove('is-hidden');

      document.getElementById('l-name').value = name;
      document.getElementById('l-phone').value = record.phone;
      document.getElementById('l-pin').value = pin;

      renderSlots();
      showToast('체험 예약 완료 (' + code + ')');
    });
  }

  var resetBtn = document.getElementById('booking-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      bookingForm.reset();
      bookingState.time = '';
      bookingComplete.classList.add('is-hidden');
      bookingForm.classList.remove('is-hidden');
      renderSlots();
      updateSummary();
    });
  }

  var goLookupBtn = document.getElementById('booking-go-lookup-btn');
  if (goLookupBtn) {
    goLookupBtn.addEventListener('click', function () {
      bookingComplete.classList.add('is-hidden');
      bookingForm.classList.remove('is-hidden');
      switchBookingTab('lookup');
      runLookup();
    });
  }

  var lookupForm = document.getElementById('lookup-form');
  var lookupResults = document.getElementById('lookup-results');

  function runLookup() {
    var name = (document.getElementById('l-name').value || '').trim();
    var phone = normalizePhone(document.getElementById('l-phone').value);
    var pin = (document.getElementById('l-pin').value || '').trim();

    var matches = loadRecords().filter(function (r) {
      return r.name === name && r.phoneDigits === phone && r.pin === pin;
    });

    if (matches.length === 0) {
      lookupResults.innerHTML = '<div class="record-card" style="text-align:center;color:#94A3B8;">일치하는 예약 내역이 없습니다. 성함·연락처·비밀번호(4자리)를 다시 확인해 주십시오.</div>';
      return;
    }

    lookupResults.innerHTML = '';
    matches.forEach(function (r) {
      var card = document.createElement('div');
      card.className = 'record-card';
      var statusCls = r.status === '취소' ? 'record-status cancelled' : 'record-status';
      card.innerHTML =
        '<div class="record-head tabular-figures">' +
          '<div><span class="record-code">' + escapeHtml(r.code) + '</span> · <span class="' + statusCls + '">' + escapeHtml(r.status) + '</span> · <span style="color:#94A3B8">' + escapeHtml(r.method) + '</span></div>' +
          (r.status !== '취소' ? '<button type="button" class="btn-outline" data-cancel-id="' + escapeHtml(r.id) + '" style="color:#FCA5A5">예약 취소</button>' : '') +
        '</div>' +
        '<p style="font-size:14px;color:#F4F4F0;margin-bottom:6px">' + escapeHtml(r.category) + ' · ' + escapeHtml(formatKoreanDate(r.date)) + ' ' + escapeHtml(r.time) + '</p>' +
        '<p style="font-size:13px;color:#94A3B8;line-height:1.65">' + escapeHtml(r.summary) + '</p>';

      var cancelBtn = card.querySelector('[data-cancel-id]');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
          var list = loadRecords().map(function (item) {
            if (item.id === r.id) item.status = '취소';
            return item;
          });
          saveRecords(list);
          renderSlots();
          runLookup();
          showToast('예약이 정상적으로 취소되었습니다.');
        });
      }
      lookupResults.appendChild(card);
    });
  }

  if (lookupForm) {
    lookupForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runLookup();
    });
  }

  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderDates();
  renderSlots();
  updateSummary();
})();

/* 우클릭, 이미지 끌기, 개발자 도구 단축키 막기 (입력칸은 예외) */
(function(){function f(e){return e.target instanceof Element&&e.target.closest('input,textarea,select')}
addEventListener('contextmenu',function(e){if(!f(e))e.preventDefault()});addEventListener('dragstart',function(e){if(!f(e))e.preventDefault()});
addEventListener('keydown',function(e){var c=e.code,m=e.ctrlKey||e.metaKey;if(e.key==='F12'||(m&&(e.shiftKey||e.altKey)&&['KeyI','KeyJ','KeyC'].indexOf(c)>-1)||(m&&!e.shiftKey&&(c==='KeyU'||c==='KeyS'))){e.preventDefault();e.stopPropagation()}},true)})();

/* 방문자 수: 열 때마다 1씩 더함(중복 포함). 날짜는 한국 시간 기준. 실제 주소에서만 셈 */
(function(){var box=document.getElementById('visits');if(!box)return;if(location.hostname!=='crazyforyou2.github.io'){box.hidden=true;return}
var day=new Date(Date.now()+324e5).toISOString().slice(0,10);
function hit(k,c){return fetch('https://abacus.jasoncameron.dev/hit/yulbon-law-portfolio-b5812e5/'+k,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){if(!Number.isSafeInteger(d.value))throw 0;box.querySelector('[data-c='+c+']').textContent=d.value.toLocaleString('ko-KR')})}
Promise.allSettled([hit('day-'+day,'today'),hit('total','total')]).then(function(o){if(o.every(function(x){return x.status==='rejected'}))box.hidden=true})})();
