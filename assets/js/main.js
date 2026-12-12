/* ==========================================================================
   Siddiqui Cloths — storefront interactions
   Header menus, search, bag, sidebar, hero slider, collection, product.
   Uses GSAP (+ ScrollTrigger) when present; everything works without it.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');

  var hasGsap = typeof window.gsap !== 'undefined';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = hasGsap && !reduce;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var isMobile = function () { return window.matchMedia('(max-width: 900px)').matches; };

  /* ------------------------------------------------------------------
     Toast
  ------------------------------------------------------------------ */
  var toastEl = $('.toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    $('span', toastEl).textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  }

  /* ------------------------------------------------------------------
     Scrim + overlay manager (search, bag, sidebar, sheet, modal)
  ------------------------------------------------------------------ */
  var scrim = $('.scrim');
  var current = null;   // { el, close }
  var lastFocus = null;

  function showScrim() {
    scrim.classList.add('is-on');
    if (anim) gsap.to(scrim, { opacity: 1, duration: 0.3, ease: 'power2.out' });
    else scrim.style.opacity = 1;
  }
  function hideScrim() {
    if (anim) gsap.to(scrim, { opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: function () { scrim.classList.remove('is-on'); } });
    else { scrim.style.opacity = 0; scrim.classList.remove('is-on'); }
  }

  // from: {x|y: '100%'} start transform for the panel
  function openOverlay(el, from, focusSel) {
    if (!el) return;
    if (current && current.el !== el) closeOverlay(true);
    closeMenus();
    lastFocus = document.activeElement;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    showScrim();
    var to = { x: 0, y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' };
    if (anim) gsap.fromTo(el, Object.assign({ x: 0, y: 0, opacity: 1 }, from), to);
    else { el.style.transform = 'none'; el.style.opacity = 1; }
    current = { el: el, from: from };
    var f = focusSel ? $(focusSel, el) : el.querySelector('button, a, input');
    if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 60);
  }
  function closeOverlay(instant) {
    if (!current) return;
    var el = current.el, from = current.from;
    current = null;
    el.setAttribute('aria-hidden', 'true');
    var done = function () { el.classList.remove('is-open'); };
    if (anim && !instant) gsap.to(el, Object.assign({ duration: 0.3, ease: 'power2.in', onComplete: done }, from));
    else { done(); if (from.x) el.style.transform = 'translateX(' + from.x + ')'; if (from.y) el.style.transform = 'translateY(' + from.y + ')'; }
    document.body.classList.remove('is-locked');
    hideScrim();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  if (scrim) scrim.addEventListener('click', function () { closeOverlay(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (current) closeOverlay(); closeMenus(); }
  });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeOverlay(); }); });

  /* ------------------------------------------------------------------
     Header: mega menus, list dropdowns, currency & account
  ------------------------------------------------------------------ */
  var header = $('.header');
  var dim = $('.nav-dim');
  var openMenuId = null;
  var hoverTimer;

  function closeMenus(except) {
    $$('.nav__link[aria-expanded="true"]').forEach(function (b) { if (b.dataset.menu !== except) b.setAttribute('aria-expanded', 'false'); });
    $$('.mega.is-open, .list-dd.is-open').forEach(function (p) { if (p.id !== 'menu-' + except) p.classList.remove('is-open'); });
    $$('.dd.is-open').forEach(function (p) { p.classList.remove('is-open'); });
    $$('[data-dd][aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (!except) { openMenuId = null; if (dim) dim.classList.remove('is-on'); }
  }
  function openMenu(id) {
    if (openMenuId === id) return;
    closeMenus(id);
    var btn = $('.nav__link[data-menu="' + id + '"]');
    var panel = $('#menu-' + id);
    if (!btn || !panel) return;
    btn.setAttribute('aria-expanded', 'true');
    panel.classList.add('is-open');
    openMenuId = id;
    if (panel.classList.contains('mega') && dim) dim.classList.add('is-on');
    else if (dim) dim.classList.remove('is-on');
    if (anim) {
      gsap.fromTo(panel, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' });
      gsap.fromTo($$('.mega__col a, .mega__feat, .list-dd a', panel), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.015, ease: 'power2.out', delay: 0.04 });
    }
  }
  $$('.nav__link[data-menu]').forEach(function (btn) {
    var id = btn.dataset.menu;
    btn.addEventListener('mouseenter', function () { clearTimeout(hoverTimer); hoverTimer = setTimeout(function () { openMenu(id); }, 80); });
    btn.addEventListener('click', function () { if (openMenuId === id) closeMenus(); else openMenu(id); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); openMenu(id); var f = $('#menu-' + id + ' a'); if (f) f.focus(); }
    });
  });
  $$('.nav__link:not([data-menu])').forEach(function (a) { a.addEventListener('mouseenter', function () { clearTimeout(hoverTimer); closeMenus(); }); });
  if (header) header.addEventListener('mouseleave', function () { clearTimeout(hoverTimer); if (openMenuId) closeMenus(); });

  // small dropdowns: currency, account
  $$('[data-dd]').forEach(function (btn) {
    var panel = document.getElementById(btn.dataset.dd);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = btn.getAttribute('aria-expanded') === 'true';
      closeMenus();
      if (!open) {
        btn.setAttribute('aria-expanded', 'true');
        panel.classList.add('is-open');
        if (anim) gsap.fromTo(panel, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' });
      }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.dd, [data-dd], .nav__item, .mega')) {
      $$('.dd.is-open').forEach(function (p) { p.classList.remove('is-open'); });
      $$('[data-dd][aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      if (openMenuId && !e.target.closest('.header')) closeMenus();
    }
  });
  // currency choice
  $$('#cur-dd [role="option"] button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#cur-dd [role="option"]').forEach(function (li) { li.setAttribute('aria-selected', 'false'); });
      b.parentNode.setAttribute('aria-selected', 'true');
      var code = b.dataset.cur;
      $$('.cur-code').forEach(function (s) { s.textContent = code; });
      $$('.cur-btn').forEach(function (c) { c.setAttribute('aria-label', 'Currency: ' + code); });
      closeMenus();
      toast('Prices will show in ' + code);
    });
  });

  // announcement rotator
  (function () {
    var box = $('.utility__text');
    if (!box) return;
    var msgs = JSON.parse(box.dataset.msgs || '[]');
    if (msgs.length < 2) return;
    var i = 0, timer;
    function show(n) {
      i = (n + msgs.length) % msgs.length;
      if (anim) gsap.to(box, { opacity: 0, y: -4, duration: 0.18, onComplete: function () { box.textContent = msgs[i]; gsap.fromTo(box, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.22 }); } });
      else box.textContent = msgs[i];
    }
    function auto() { clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 5000); }
    var p = $('[data-msg="prev"]'), n = $('[data-msg="next"]');
    if (p) p.addEventListener('click', function () { show(i - 1); auto(); });
    if (n) n.addEventListener('click', function () { show(i + 1); auto(); });
    auto();
  })();

  /* ------------------------------------------------------------------
     Search overlay with live suggestions
  ------------------------------------------------------------------ */
  var search = $('#search');
  if (search) {
    var input = $('#search-input');
    var PRODUCTS = window.SC_PRODUCTS || [];
    var TERMS = window.SC_TERMS || [];
    var suggBox = $('.sugg', search), grid = $('.search__grid', search), empty = $('.search__empty', search), countEl = $('[data-result-count]', search);
    var fmt = function (n) { return 'PKR ' + Number(n).toLocaleString('en-US'); };
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var mark = function (text, q) {
      if (!q) return esc(text);
      var i = text.toLowerCase().indexOf(q.toLowerCase());
      if (i < 0) return esc(text);
      return esc(text.slice(0, i)) + '<strong>' + esc(text.slice(i, i + q.length)) + '</strong>' + esc(text.slice(i + q.length));
    };
    var icoSearch = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
    function render(q) {
      q = (q || '').trim();
      var terms = TERMS.filter(function (t) { return !q || t[0].toLowerCase().indexOf(q.toLowerCase()) > -1; }).slice(0, 5);
      suggBox.innerHTML = terms.map(function (t) { return '<a href="collection.html"><span>' + icoSearch + '<span>' + mark(t[0], q) + '</span></span><small>' + esc(t[1]) + '</small></a>'; }).join('');
      var list = PRODUCTS.filter(function (p) { return !q || (p.name + ' ' + p.cat + ' ' + p.tags).toLowerCase().indexOf(q.toLowerCase()) > -1; });
      grid.innerHTML = list.slice(0, 4).map(function (p) { return '<a href="product.html"><img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy"><strong>' + mark(p.name, q) + '</strong><span>' + fmt(p.price) + '</span></a>'; }).join('');
      if (countEl) countEl.textContent = list.length;
      var none = q && !list.length;
      empty.style.display = none ? 'block' : 'none';
      if (none) $('[data-q]', empty).textContent = q;
      suggBox.parentNode.style.display = terms.length ? '' : 'none';
    }
    input.addEventListener('input', function () { render(input.value); });
    $('.search__clear', search).addEventListener('click', function () { input.value = ''; render(''); input.focus(); });
    $$('.chip, .recent a', search).forEach(function (c) { c.addEventListener('click', function (e) { e.preventDefault(); input.value = c.dataset.term || c.textContent.trim(); render(input.value); input.focus(); }); });
    $$('[data-try]', search).forEach(function (b) { b.addEventListener('click', function () { input.value = b.dataset.try; render(input.value); }); });
    function openSearch(seed) { input.value = seed || ''; render(input.value); openOverlay(search, { y: '-100%' }, '#search-input'); }
    $$('[data-open="search"]').forEach(function (t) {
      t.addEventListener('click', function (e) { e.preventDefault(); openSearch(t.value || ''); });
      if (t.tagName === 'INPUT') t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key.length === 1) { e.preventDefault(); openSearch(e.key.length === 1 ? e.key : ''); } });
    });
    render('');
  }

  /* ------------------------------------------------------------------
     Bag (cart) — localStorage
  ------------------------------------------------------------------ */
  var bag = $('#bag');
  var CART_KEY = 'sc-bag-v2';
  var FREE_AT = 5000;
  var fmt = function (n) { return 'PKR ' + Number(n).toLocaleString('en-US'); };
  var cart;
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)); } catch (e) { cart = null; }
  if (!Array.isArray(cart)) cart = [
    { id: 'kashmiri-panel', name: 'Kashmiri Panel Three-Piece', meta: 'Ivory / Kashmiri red · Size M', img: 'assets/img/kashmiri-panel.jpg', price: 12490, qty: 1 },
    { id: 'emerald-formal', name: 'Emerald Silk Formal', meta: 'Emerald · Size S', img: 'assets/img/emerald-formal.jpg', price: 22900, qty: 1, low: 'Only 2 left in this size' }
  ];
  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} }
  function cartCount() { return cart.reduce(function (n, i) { return n + i.qty; }, 0); }
  function renderCart() {
    var n = cartCount();
    $$('[data-bag-count]').forEach(function (b) { b.textContent = n; b.setAttribute('data-count', n); });
    $$('[data-bag-label]').forEach(function (b) { b.setAttribute('aria-label', 'Bag, ' + n + ' item' + (n === 1 ? '' : 's')); });
    if (!bag) return;
    $('.bag__title h2 span', bag).textContent = '(' + n + ')';
    bag.classList.toggle('is-empty', n === 0);
    var list = $('.bag__items', bag);
    list.innerHTML = cart.map(function (it, k) {
      return '<div class="bag-item"><img src="' + it.img + '" alt="' + it.name + '">' +
        '<div class="bag-item__info"><div class="bag-item__top"><a href="product.html">' + it.name + '</a><span>' + fmt(it.price * it.qty) + '</span></div>' +
        '<span class="bag-item__meta">' + it.meta + '</span>' + (it.low ? '<span class="bag-item__low">' + it.low + '</span>' : '') +
        '<div class="bag-item__row"><div class="qty"><button type="button" aria-label="Decrease quantity" data-q="-1" data-k="' + k + '"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><span aria-live="polite">' + it.qty + '</span>' +
        '<button type="button" aria-label="Increase quantity" data-q="1" data-k="' + k + '"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>' +
        '<button type="button" class="link-btn" data-rm="' + k + '"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/></svg>Remove</button></div></div></div>';
    }).join('');
    var sub = cart.reduce(function (t, i) { return t + i.price * i.qty; }, 0);
    var st = $('[data-subtotal]', bag); if (st) st.textContent = fmt(sub);
    var left = Math.max(0, FREE_AT - sub), msg = $('[data-free-msg]', bag);
    if (msg) msg.innerHTML = left > 0 ? 'You are <strong>' + fmt(left) + '</strong> away from free delivery' : 'You have unlocked <strong>free delivery</strong>';
    var bar = $('.progress > div', bag);
    if (bar) bar.style.width = Math.min(100, Math.round(sub / FREE_AT * 100)) + '%';
  }
  function addToCart(item) {
    var found = cart.filter(function (i) { return i.id === item.id && i.meta === item.meta; })[0];
    if (found) found.qty += item.qty || 1; else cart.push(Object.assign({ qty: 1 }, item));
    saveCart(); renderCart();
  }
  window.SC_addToCart = addToCart;
  if (bag) {
    bag.addEventListener('click', function (e) {
      var q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
      if (q) { var it = cart[+q.dataset.k]; it.qty = Math.max(1, it.qty + +q.dataset.q); saveCart(); renderCart(); }
      if (rm) { cart.splice(+rm.dataset.rm, 1); saveCart(); renderCart(); }
    });
    var up = $('[data-upsell]', bag);
    if (up) up.addEventListener('click', function () { addToCart({ id: 'floral-vine', name: 'Floral Vine Unstitched Set', meta: 'Unstitched · 3-Piece', img: 'assets/img/floral-vine-unstitched.jpg', price: 7990 }); toast('Added to bag'); });
    var gift = $('.gift-btn', bag);
    if (gift) gift.addEventListener('click', function () { var n = $('.gift-note', bag); n.classList.toggle('is-open'); gift.setAttribute('aria-expanded', n.classList.contains('is-open')); if (n.classList.contains('is-open')) $('textarea', n).focus(); });
  }
  $$('[data-open="bag"]').forEach(function (t) { t.addEventListener('click', function (e) { e.preventDefault(); openOverlay(bag, { x: '100%' }); }); });
  renderCart();

  /* ------------------------------------------------------------------
     Wishlist hearts
  ------------------------------------------------------------------ */
  var WISH_KEY = 'sc-wish-v1', wish;
  try { wish = JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (e) { wish = []; }
  function renderWish() {
    $$('[data-wish]').forEach(function (b) { b.setAttribute('aria-pressed', wish.indexOf(b.dataset.wish) > -1 ? 'true' : 'false'); });
    $$('[data-wish-count]').forEach(function (b) { b.textContent = wish.length; b.setAttribute('data-count', wish.length); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wish]');
    if (!b) return;
    e.preventDefault();
    var id = b.dataset.wish, i = wish.indexOf(id);
    if (i > -1) { wish.splice(i, 1); toast('Removed from wishlist'); } else { wish.push(id); toast('Saved to wishlist'); }
    try { localStorage.setItem(WISH_KEY, JSON.stringify(wish)); } catch (err) {}
    renderWish();
    if (anim) gsap.fromTo(b, { scale: 0.85 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
  });
  renderWish();

  /* ------------------------------------------------------------------
     Mobile sidebar with drill-down
  ------------------------------------------------------------------ */
  var sidebar = $('#sidebar');
  if (sidebar) {
    var rootView = $('[data-view="root"]', sidebar), subView = $('[data-view="sub"]', sidebar);
    var SUBS = window.SC_SUBMENUS || {};
    function showSub(id) {
      var d = SUBS[id]; if (!d) return;
      $('.sub-hero img', subView).src = d.img;
      $('.sub-hero span', subView).textContent = d.label;
      $('[data-sub-all]', subView).firstChild.textContent = 'Shop all ' + d.label;
      $('.sub-groups__list', subView).innerHTML = d.groups.map(function (g) {
        return '<div><h3>' + g.h + '</h3>' + g.links.map(function (l) { return '<a class="sub-link" href="collection.html">' + l + '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>'; }).join('') + '</div>';
      }).join('');
      rootView.hidden = true; subView.hidden = false; subView.scrollTop = 0;
      if (anim) gsap.fromTo(subView, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.32, ease: 'power3.out' });
      $('.sub-back', subView).focus({ preventScroll: true });
    }
    function showRoot() {
      subView.hidden = true; rootView.hidden = false;
      if (anim) gsap.fromTo(rootView, { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.32, ease: 'power3.out' });
    }
    $$('[data-sub]', sidebar).forEach(function (b) { b.addEventListener('click', function () { showSub(b.dataset.sub); }); });
    $('.sub-back', sidebar).addEventListener('click', showRoot);
    $$('[data-open="sidebar"]').forEach(function (t) { t.addEventListener('click', function (e) { e.preventDefault(); showRoot(); openOverlay(sidebar, { x: '-100%' }); }); });
  }

  /* ------------------------------------------------------------------
     Hero slider
  ------------------------------------------------------------------ */
  var hero = $('.hero');
  if (hero) {
    var SL = window.SC_SLIDES || [];
    var slides = $$('.hero__slide', hero), tabs = $$('.hero__tab', hero);
    var idx = 0, auto, DUR = 7;
    var copyEls = $$('[data-h]', hero);
    function setCopy(s) {
      copyEls.forEach(function (el) {
        var k = el.dataset.h;
        if (k === 'title') el.innerHTML = s.t1 + ' <em>' + s.em + '</em> ' + s.t2;
        else if (k === 'cta') el.firstChild.textContent = s.cta;
        else el.lastChild.textContent = s[k];
      });
    }
    function progress() {
      if (!anim) return;
      $$('.hero__bar i', hero).forEach(function (i) { gsap.killTweensOf(i); gsap.set(i, { scaleX: 0 }); });
      $$('.hero__tab[aria-selected="true"] .hero__bar i', hero).forEach(function (i) { gsap.to(i, { scaleX: 1, duration: DUR, ease: 'none' }); });
    }
    function go(n, user) {
      n = (n + slides.length) % slides.length;
      if (n === idx && !user) return;
      var prev = slides[idx], next = slides[n];
      idx = n;
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.i == n ? 'true' : 'false'); });
      if (anim && prev !== next) {
        next.classList.add('is-active');
        gsap.set(next, { zIndex: 2 }); gsap.set(prev, { zIndex: 1 });
        gsap.fromTo(next, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power2.out', onComplete: function () { prev.classList.remove('is-active'); gsap.set(prev, { opacity: 0 }); } });
        gsap.fromTo($('img', next), { scale: 1.06 }, { scale: 1, duration: 6, ease: 'power1.out' });
        var copy = $$('.hero__copy > *, .hero__mob > p, .hero__mob > a', hero);
        gsap.to(copy, { opacity: 0, y: 10, duration: 0.2, stagger: 0.03, onComplete: function () { setCopy(SL[n]); gsap.fromTo(copy, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: 'power3.out' }); } });
      } else {
        slides.forEach(function (s, k) { s.classList.toggle('is-active', k === n); s.style.opacity = k === n ? 1 : 0; });
        setCopy(SL[n]);
      }
      progress();
      restart();
    }
    function restart() { clearTimeout(auto); if (!reduce) auto = setTimeout(function () { go(idx + 1); }, DUR * 1000); }
    tabs.forEach(function (t) { t.addEventListener('click', function () { go(+t.dataset.i, true); }); });
    $$('[data-hero="prev"]', hero).forEach(function (b) { b.addEventListener('click', function () { go(idx - 1, true); }); });
    $$('[data-hero="next"]', hero).forEach(function (b) { b.addEventListener('click', function () { go(idx + 1, true); }); });
    hero.addEventListener('mouseenter', function () { clearTimeout(auto); });
    hero.addEventListener('mouseleave', restart);
    // swipe
    var sx = null;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1), true); sx = null; });
    slides.forEach(function (s, k) { s.style.opacity = k === 0 ? 1 : 0; });
    progress(); restart();
    if (anim) {
      gsap.from('.hero__copy > *', { opacity: 0, y: 24, duration: 0.9, stagger: 0.1, ease: 'power3.out', delay: 0.15 });
      gsap.from($('.hero__slide.is-active img', hero), { scale: 1.08, duration: 1.8, ease: 'power2.out' });
    }
  }

  /* ------------------------------------------------------------------
     Home: new-arrivals filter pills
  ------------------------------------------------------------------ */
  $$('[data-filter-group]').forEach(function (group) {
    var target = document.getElementById(group.dataset.filterGroup);
    $$('button', group).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', group).forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
        var f = b.dataset.f;
        var cards = $$('.card', target);
        cards.forEach(function (c) { c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f); });
        if (anim) gsap.fromTo(cards.filter(function (c) { return !c.classList.contains('is-hidden'); }), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' });
      });
    });
  });

  /* ------------------------------------------------------------------
     Newsletter
  ------------------------------------------------------------------ */
  $$('.news form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = $('input', f);
      if (!inp.checkValidity() || !inp.value) { inp.reportValidity(); return; }
      f.parentNode.classList.add('is-done');
    });
  });

  /* ------------------------------------------------------------------
     Collection: filters, sort, density, sheet
  ------------------------------------------------------------------ */
  var resultsGrid = $('.results__grid');
  if (resultsGrid) {
    // accordions
    $$('.fsec__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') === 'true';
        var body = document.getElementById(b.getAttribute('aria-controls'));
        b.setAttribute('aria-expanded', !open);
        body.hidden = open;
        if (!open && anim) gsap.fromTo(body, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.25 });
      });
    });
    // toggle buttons (size grid etc.)
    $$('.size-grid button, .tog button, .dots button').forEach(function (b) {
      b.addEventListener('click', function () {
        var single = b.closest('[data-single]');
        if (single) $$('button', single).forEach(function (x) { if (x !== b) x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
    // sort dropdown
    var sortBtn = $('.sort__btn'), sortDd = $('#sort-dd');
    var cards = $$('.card', resultsGrid);
    cards.forEach(function (c, k) { c.dataset.order = k; });
    function applySort(mode) {
      var list = cards.slice();
      if (mode === 'az') list.sort(function (a, b) { return a.dataset.name.localeCompare(b.dataset.name); });
      else if (mode === 'best') list.sort(function (a, b) { return (b.dataset.best || 0) - (a.dataset.best || 0) || a.dataset.order - b.dataset.order; });
      else list.sort(function (a, b) { return a.dataset.order - b.dataset.order; });
      if (mode === 'high') list.reverse();
      list.forEach(function (c) { resultsGrid.appendChild(c); });
      if (anim) gsap.fromTo(list, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.03 });
    }
    if (sortBtn) {
      sortBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = sortBtn.getAttribute('aria-expanded') === 'true';
        closeMenus();
        if (!open) { sortBtn.setAttribute('aria-expanded', 'true'); sortDd.classList.add('is-open'); if (anim) gsap.fromTo(sortDd, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.2 }); }
      });
      $$('button', sortDd).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('[role="option"]', sortDd).forEach(function (li) { li.setAttribute('aria-selected', 'false'); });
          b.parentNode.setAttribute('aria-selected', 'true');
          $('[data-sort-label]').textContent = b.dataset.label;
          sortDd.classList.remove('is-open'); sortBtn.setAttribute('aria-expanded', 'false');
          applySort(b.dataset.sort);
        });
      });
    }
    // density
    $$('.density button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.density button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        resultsGrid.classList.toggle('cols-2', b.dataset.cols === '2');
      });
    });
    // active chips
    $$('.active-chip button').forEach(function (b) { b.addEventListener('click', function () { var c = b.closest('.active-chip'); if (anim) gsap.to(c, { opacity: 0, scale: 0.9, duration: 0.2, onComplete: function () { c.remove(); } }); else c.remove(); }); });
    // load more
    var more = $('[data-load-more]');
    if (more) more.addEventListener('click', function (e) { e.preventDefault(); toast('That is everything in this edit for now'); });
    // mobile sheet
    var sheet = $('#filter-sheet');
    $$('[data-open="sheet"]').forEach(function (b) { b.addEventListener('click', function () { openOverlay(sheet, { y: '100%' }); }); });
    var apply = $('[data-apply]');
    if (apply) apply.addEventListener('click', function () { var r = $('input[name="msort"]:checked'); if (r) applySort(r.value); closeOverlay(); });
    var clear = $('[data-clear]');
    if (clear) clear.addEventListener('click', function () { $$('#filter-sheet [aria-pressed="true"]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); });
  }

  /* ------------------------------------------------------------------
     Product page
  ------------------------------------------------------------------ */
  var pdp = $('.pdp');
  if (pdp) {
    var mainImg = $('.gallery__main img');
    var VAR = window.SC_VARIANTS || {};
    function swapImg(src, alt) {
      if (anim) gsap.to(mainImg, { opacity: 0, duration: 0.15, onComplete: function () { mainImg.src = src; mainImg.alt = alt; gsap.to(mainImg, { opacity: 1, duration: 0.3 }); } });
      else { mainImg.src = src; mainImg.alt = alt; }
    }
    function bindThumbs() {
      $$('.thumbs button').forEach(function (b) {
        b.onclick = function () {
          $$('.thumbs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
          swapImg(b.dataset.src, b.dataset.alt);
        };
      });
    }
    bindThumbs();
    // colour variants
    $$('.variants button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.variants button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        var v = VAR[b.dataset.variant]; if (!v) return;
        $('[data-colour-label]').textContent = v.label;
        var th = $$('.thumbs button');
        v.imgs.forEach(function (im, k) { if (th[k]) { th[k].dataset.src = im[0]; th[k].dataset.alt = im[1]; $('img', th[k]).src = im[0]; } });
        th.forEach(function (x, k) { x.setAttribute('aria-pressed', k === 0); });
        swapImg(v.imgs[0][0], v.imgs[0][1]);
      });
    });
    // sizes
    $$('.sizes button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-disabled') === 'true') { toast(b.textContent + ' is sold out — tap Notify me'); return; }
        $$('.sizes button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        $('[data-size-label]').textContent = b.textContent;
      });
    });
    // qty
    var qn = $('[data-qty]'), qv = 1;
    $$('[data-qty-step]').forEach(function (b) { b.addEventListener('click', function () { qv = Math.max(1, qv + +b.dataset.qtyStep); qn.textContent = qv; }); });
    // add to bag
    var add = $('[data-add]');
    if (add) add.addEventListener('click', function () {
      var size = $('[data-size-label]').textContent, col = $('[data-colour-label]').textContent;
      addToCart({ id: 'kashmiri-panel', name: 'Kashmiri Panel Three-Piece', meta: col + ' · Size ' + size, img: mainImg.getAttribute('src'), price: 12490, qty: qv });
      openOverlay(bag, { x: '100%' });
    });
    // accordions
    $$('.acc__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') === 'true';
        $$('.acc__btn').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); document.getElementById(x.getAttribute('aria-controls')).hidden = true; });
        if (!open) {
          b.setAttribute('aria-expanded', 'true');
          var p = document.getElementById(b.getAttribute('aria-controls'));
          p.hidden = false;
          if (anim) gsap.fromTo(p, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.35, ease: 'power2.out' });
        }
      });
    });
    // size guide
    var modal = $('#size-guide');
    $$('[data-open="size-guide"]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openOverlay(modal, { opacity: 0, y: 20 }); }); });
    var notify = $('[data-notify]');
    if (notify) notify.addEventListener('click', function (e) { e.preventDefault(); toast('We will let you know when XL is back'); });
  }

  /* ------------------------------------------------------------------
     Scroll reveals
  ------------------------------------------------------------------ */
  var reveals = $$('[data-reveal]');
  if (anim && window.ScrollTrigger) {
    reveals.forEach(function (el) {
      var kids = el.hasAttribute('data-stagger') ? $$(':scope > *', el) : [el];
      if (kids !== el) gsap.set(el, { opacity: 1 });
      gsap.fromTo(kids, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    $$('[data-parallax]').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  } else {
    reveals.forEach(function (el) { el.style.opacity = 1; });
  }

  // initial overlay transforms (so GSAP-less fallback hides them)
  [['#bag', 'translateX(100%)'], ['#sidebar', 'translateX(-100%)'], ['#filter-sheet', 'translateY(100%)']].forEach(function (p) { var el = $(p[0]); if (el) el.style.transform = p[1]; });
})();
