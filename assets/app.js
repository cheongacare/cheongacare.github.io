/* 춘천알찬방문요양(ALCHAN CARE) — 공통 스크립트 (외부 의존 없음) */
(function () {
  'use strict';

  // 1) 글씨 크게 (큰글씨 모드) — 설정을 기억합니다.
  var KEY = 'tsc-large-text';
  var btn = document.getElementById('sizeBtn');
  var root = document.documentElement;

  function setLarge(on) {
    root.classList.toggle('large', on);
    if (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '글씨 기본' : '글씨 크게';
    }
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === '1') setLarge(true);

  if (btn) {
    btn.addEventListener('click', function () {
      setLarge(!root.classList.contains('large'));
    });
  }

  // 2) 개업 전 안내 — 번호가 아직 없을 때 눌림 안내
  var toast = document.getElementById('toast');
  var timer = null;
  function showToast(msg) {
    if (!toast) { window.alert(msg); return; }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 3000);
  }

  var soonItems = document.querySelectorAll('[data-soon]');
  for (var i = 0; i < soonItems.length; i++) {
    soonItems[i].addEventListener('click', function (e) {
      e.preventDefault();
      showToast(this.getAttribute('data-soon') || '개업 후 연락처가 안내됩니다.');
    });
  }

  // 3) 현재 연도 표시(있을 때만)
  var y = document.getElementById('thisYear');
  if (y) y.textContent = String(new Date().getFullYear());

  // 4) ☰ 사이드 메뉴 (오른쪽에서 열리는 드로어)
  var menuBtn = document.getElementById('menuBtn');
  var drawer = document.getElementById('sideMenu');
  var scrim = document.getElementById('drawerScrim');
  var closeBtn = document.getElementById('drawerClose');
  var lastFocus = null;

  function menuIsOpen() {
    return document.body.classList.contains('menu-open');
  }

  function openMenu() {
    if (!drawer || !menuBtn) return;
    lastFocus = document.activeElement;
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', '메뉴 닫기');
    drawer.setAttribute('aria-hidden', 'false');
    if ('inert' in drawer) drawer.inert = false;
    if (scrim) scrim.classList.add('is-on');
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu(restore) {
    if (!drawer || !menuBtn) return;
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', '메뉴 열기');
    drawer.setAttribute('aria-hidden', 'true');
    if ('inert' in drawer) drawer.inert = true;
    if (scrim) scrim.classList.remove('is-on');
    if (restore !== false) {
      var back = lastFocus && document.contains(lastFocus) ? lastFocus : menuBtn;
      if (back && back.focus) back.focus();
    }
  }

  // 닫힌 상태에서는 드로어 안 요소에 초점이 가지 않도록
  if (drawer && 'inert' in drawer) drawer.inert = true;

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      if (menuIsOpen()) closeMenu(); else openMenu();
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', function () { closeMenu(); });
  if (scrim) scrim.addEventListener('click', function () { closeMenu(); });

  document.addEventListener('keydown', function (e) {
    if (!menuIsOpen()) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      closeMenu();
      return;
    }
    if (e.key === 'Tab' && drawer) {
      var f = drawer.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });

  // 5) 지금 보고 있는 페이지 표시
  var file = window.location.pathname.split('/').pop();
  if (!file) file = 'index.html';
  var hash = window.location.hash || '';
  var links = drawer ? drawer.querySelectorAll('.drawer-link') : [];
  var matched = null;
  var j;
  for (j = 0; j < links.length; j++) {
    links[j].classList.remove('is-current');
    links[j].removeAttribute('aria-current');
  }
  for (j = 0; j < links.length; j++) {
    var lp = links[j].getAttribute('data-page');
    var lf = links[j].getAttribute('data-frag') || '';
    if (lp !== file) continue;
    if (lf && lf === hash) { matched = links[j]; break; }
    if (!lf && !matched) matched = links[j];
  }
  if (matched) {
    matched.classList.add('is-current');
    matched.setAttribute('aria-current', 'page');
  }

  // 메뉴에서 같은 페이지 안의 위치로 이동할 때는 메뉴를 닫습니다.
  for (j = 0; j < links.length; j++) {
    links[j].addEventListener('click', function () {
      var href = this.getAttribute('href') || '';
      var samePage = href.split('#')[0];
      if (samePage === '' || samePage === file) closeMenu(false);
    });
  }
})();
