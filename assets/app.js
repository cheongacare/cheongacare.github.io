/* 청아실버케어센터 — 공통 스크립트 (외부 의존 없음) */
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
})();
