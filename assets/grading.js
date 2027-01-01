/* 춘천알찬방문요양(ALCHAN CARE) — 장기요양 예상 등급 간단 자가진단
   외부 라이브러리 없이 동작합니다. 2027년 1월 기준
   재가급여 월 한도액: 보건복지부고시 제2026-310호(2027. 1. 1. 시행) 제13조① */
(function () {
  'use strict';

  var GRADES = {
    g1: {
      headline: '1등급 범위',
      state: '전적으로 도움 필요 (등급판정 점수 95점 이상)',
      desc: '일상생활 대부분에서 전적으로 도움이 필요한 상태로 보입니다. 1등급은 재가급여를 가장 넓게 이용할 수 있습니다.',
      limit: 2891400,
      extra: '1~5등급은 방문요양을 이용할 수 있습니다.'
    },
    g2: {
      headline: '2등급 범위',
      state: '상당 부분 도움 필요 (75~95점)',
      desc: '일상생활의 상당 부분에서 도움이 필요한 상태로 보입니다.',
      limit: 2682300,
      extra: '1~5등급은 방문요양을 이용할 수 있습니다.'
    },
    g3: {
      headline: '3등급 범위',
      state: '부분적으로 도움 필요 (60~75점)',
      desc: '일상생활의 여러 부분에서 부분적으로 도움이 필요한 상태로 보입니다.',
      limit: 1586300,
      extra: '1~5등급은 방문요양을 이용할 수 있습니다.'
    },
    g4: {
      headline: '4등급 범위',
      state: '일정 부분 도움 필요 (51~60점)',
      desc: '일상생활의 일정 부분에서 도움이 필요한 상태로 보입니다.',
      limit: 1462000,
      extra: '1~5등급은 방문요양을 이용할 수 있습니다.'
    },
    g5: {
      headline: '5등급 범위',
      state: '치매 환자 (45~51점)',
      desc: '치매 증상이 있으면서 일상생활에 일부 도움이 필요한 상태로 보입니다. 5등급은 치매 환자에게 주어지는 등급입니다.',
      limit: 1254900,
      extra: '5등급도 방문요양(1~5등급)을 이용할 수 있습니다.'
    },
    gi: {
      headline: '인지지원등급 범위',
      state: '치매 환자 (45점 미만)',
      desc: '치매 증상이 있지만 신체적인 도움 필요는 비교적 적은 상태로 보입니다. 인지지원등급은 치매 환자에게 주어지는 등급입니다.',
      limit: 700200,
      extra: '인지지원등급은 방문요양은 이용할 수 없고, 주·야간보호(치매전담실 포함)·가족휴가제 단기보호·종일방문요양·복지용구 등을 이용합니다.'
    },
    none: {
      headline: '등급 외 가능성',
      state: '장기요양등급 대상이 아닐 수 있음',
      desc: '일상생활을 대부분 혼자 하실 수 있는 상태로 보여, 지금은 장기요양등급 대상이 아닐 가능성이 있습니다. 다만 실제 판정은 방문조사 결과에 따라 달라질 수 있습니다.',
      limit: null,
      extra: '등급이 나오지 않아도 노인맞춤돌봄서비스(무료), 응급안전안심서비스, 춘천시 치매안심센터 무료 검사(033-250-4004) 등을 신청할 수 있습니다. 점수가 낮아도 걱정된다면 공단(1577-1000)에 무료 신청을 해 보세요.'
    }
  };

  var TOTAL_Q = 8;
  var MAX_SCORE = 24;
  var WARN_TEXT = '본 결과는 참고용 간이 자가진단이며, 실제 등급은 국민건강보험공단 방문조사 및 등급판정위원회 심사로 확정됩니다.';

  var form = document.getElementById('quizForm');
  var result = document.getElementById('result');
  if (!form || !result) return;

  var fieldsets = form.querySelectorAll('fieldset.quiz-q');
  var progressText = document.getElementById('progressText');
  var progressBar = document.getElementById('progressBar');
  var resetBtn = document.getElementById('resetBtn');
  var resultSec = document.getElementById('result-sec');
  var initialHTML = result.innerHTML;
  var wasComplete = false;

  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function readAnswers() {
    var answered = 0, total = 0, cog = 0;
    for (var i = 0; i < fieldsets.length; i++) {
      var fs = fieldsets[i];
      var checked = fs.querySelector('input[type="radio"]:checked');
      if (checked) {
        answered++;
        var v = parseInt(checked.value, 10) || 0;
        total += v;
        if (fs.getAttribute('data-cog') === '1') cog = v;
      }
    }
    return { answered: answered, total: total, cog: cog };
  }

  function gradeFor(total, cog) {
    if (total >= 20) return 'g1';
    if (total >= 15) return 'g2';
    if (total >= 10) return 'g3';
    if (total >= 6) return 'g4';
    if (total >= 3) return cog >= 2 ? 'g5' : 'none';
    return cog >= 2 ? 'gi' : 'none';
  }

  function renderComplete(a) {
    var g = GRADES[gradeFor(a.total, a.cog)];
    var html = '';
    html += '<span class="r-state">자가진단 결과 · 8문항 답변 완료</span>';
    html += '<p class="r-grade"><small>예상 등급</small>' + g.headline + '</p>';
    html += '<p class="r-desc"><strong>' + g.state + '</strong><br>' + g.desc + '</p>';

    if (g.limit) {
      var p15 = Math.round(g.limit * 0.15);
      var p9 = Math.round(g.limit * 0.09);
      var p6 = Math.round(g.limit * 0.06);
      html += '<div class="result-grid">';
      html += '<div class="result-item"><span class="label">2027년 재가 월 한도액</span><span class="value">' + fmt(g.limit) + '<small>원</small></span></div>';
      html += '<div class="result-item"><span class="label">일반 본인부담 15% · 한도 전액 사용 시 최대 참고 금액</span><span class="value">' + fmt(p15) + '<small>원</small></span></div>';
      html += '<div class="result-item wide"><span class="label">감경 시 참고 (한도 전액 사용 기준)</span><span class="value v-sub">9% ' + fmt(p9) + '원 · 6% ' + fmt(p6) + '원</span></div>';
      html += '</div>';
      html += '<p class="r-sub">실제 본인부담금은 실제로 이용한 급여비용의 15%(40% 감경 9% · 60% 감경 6%)이며, 의료급여 수급자는 면제입니다. 예: 2027년 방문요양 60분 1회 26,280원 → 본인부담 15% 3,942원.</p>';
      html += '<p class="r-note">' + g.extra + '</p>';
    } else {
      html += '<div class="result-grid"><div class="result-item wide"><span class="label">2027년 재가 월 한도액</span><span class="value">해당 없음</span></div></div>';
      html += '<p class="r-note">' + g.extra + '</p>';
    }

    html += '<p class="r-sub">8문항 합산 ' + a.total + '점 / ' + MAX_SCORE + '점(항목별 0~3점) 기준의 간이 추정이며, 공단 인정조사표(52개 항목) 점수와는 다릅니다. 어르신 상태에 따라 실제 등급은 달라질 수 있습니다.</p>';
    html += '<p class="r-warn">' + WARN_TEXT + '</p>';
    html += '<div class="r-actions"><a class="btn btn-primary" href="insurance.html#apply">등급 신청 방법 보기</a><button type="button" class="btn btn-ghost" id="resultReset">다시 하기</button></div>';

    result.innerHTML = html;
    result.classList.remove('is-empty');

    var rr = document.getElementById('resultReset');
    if (rr) rr.addEventListener('click', resetAll);
  }

  function update() {
    var opts = form.querySelectorAll('.opt');
    for (var i = 0; i < opts.length; i++) {
      var inp = opts[i].querySelector('input');
      if (inp) opts[i].classList.toggle('on', inp.checked);
    }

    var a = readAnswers();
    var pct = Math.round(a.answered / TOTAL_Q * 100);
    if (progressText) progressText.textContent = '답한 문항 ' + a.answered + ' / ' + TOTAL_Q;
    if (progressBar) progressBar.style.width = pct + '%';

    var rp = document.getElementById('resultProgress');
    if (rp) rp.textContent = '답한 문항 ' + a.answered + ' / ' + TOTAL_Q;

    if (a.answered === TOTAL_Q) {
      renderComplete(a);
      if (!wasComplete) {
        wasComplete = true;
        try { result.focus({ preventScroll: true }); } catch (e) { try { result.focus(); } catch (e2) {} }
        if (resultSec && resultSec.scrollIntoView) {
          var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          resultSec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
      }
    }
  }

  function resetAll() {
    form.reset();
    wasComplete = false;
    result.innerHTML = initialHTML;
    result.classList.add('is-empty');
    update();
    var quiz = document.getElementById('quiz');
    if (quiz && quiz.scrollIntoView) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      quiz.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }

  form.addEventListener('change', update);
  if (resetBtn) resetBtn.addEventListener('click', resetAll);

  update();
})();
