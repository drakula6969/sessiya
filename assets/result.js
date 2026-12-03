"use strict";
/* ================= РЕЗУЛЬТАТ (страница result.html) ================= */
let lastResult = null;
try { lastResult = JSON.parse(localStorage.getItem(LS_RESULT) || 'null'); } catch { lastResult = null; }
if (!lastResult || typeof lastResult !== 'object') { location.replace('index.html'); } else {

const pct = lastResult.pct | 0;
const passed = pct >= 60;
$('#resultPct').textContent = pct + '%';
const verdict = $('#resultVerdict');
verdict.textContent = passed ? 'Зачёт' : 'Незачёт';
verdict.className = 'result-verdict ' + (passed ? 'ok' : 'fail');
$('#resultTitle').textContent = passed ? 'Отличная работа!' : 'Стоит повторить';
$('#resultSub').textContent = `Верных ответов: ${lastResult.correct} из ${lastResult.total}. Время: ${fmtTime(lastResult.elapsedSec||0)}. ${passed ? 'Так держать — рубеж 60% пройден.' : 'Разберите ошибки ниже и попробуйте снова.'}`;
$('#resultChips').innerHTML = [
  `<span class="r-chip">Тема: <b>${esc(lastResult.subjectName||'Все предметы')}</b></span>`,
  `<span class="r-chip">Режим: <b>${esc(lastResult.modeName||'')}</b></span>`,
  `<span class="r-chip">Источник: <b>${esc(lastResult.sourceChip||'—')}</b></span>`,
  `<span class="r-chip">Точность: <b>${pct}%</b></span>`
].join('');

const C = 2 * Math.PI * 66;
const ring = $('#ringFg');
ring.style.strokeDasharray = C;
ring.style.strokeDashoffset = C;
ring.style.stroke = passed ? '#34d399' : '#fb7185';
requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.strokeDashoffset = C * (1 - pct / 100); }));

const rows = [...(lastResult.byTopic||[])].sort((a,b) => (a.ok/a.n) - (b.ok/b.n));
$('#topicBars').innerHTML = rows.map(t => {
  const p = Math.round(100 * t.ok / t.n);
  const cls = p < 50 ? ' low' : (p < 80 ? ' mid' : '');
  return `<div class="topic-row"><span class="topic-name" title="${esc(t.topic)}">${esc(t.topic)}</span>
    <span class="topic-val">${t.ok}/${t.n} · ${p}%</span>
    <div class="topic-track"><div class="topic-fill${cls}" style="width:${p}%"></div></div></div>`;
}).join('');

const wrong = lastResult.wrong || [];
$('#mistakeCount').textContent = wrong.length ? `· ${wrong.length}` : '';
const mBox = $('#mistakeList');
if (!wrong.length) {
  mBox.innerHTML = '<div class="all-good">🎉 Ни одной ошибки!<br>Идеальный результат — материал усвоен.</div>';
} else {
  mBox.innerHTML = wrong.map(w => `
    <div class="mistake">
      <div class="m-q">${richHTML(w.q)} <span class="tag tag-src" data-s="${w.source==='base'?'base':'ai'}" style="margin-left:6px">${w.source==='base'?'С базы':'ИИ'}</span></div>
      <div class="m-line"><span class="m-you">Ваш ответ:</span> ${w.given == null ? '— (без ответа)' : richHTML(w.options[w.given])}</div>
      <div class="m-line"><b>Правильно:</b> ${richHTML(w.options[w.answer])}</div>
      <div class="m-exp">${richHTML(w.explanation)}</div>
    </div>`).join('');
}
$('#retryWrongBtn').disabled = wrong.length === 0;
$('#retryWrongBtn').addEventListener('click', () => {
  if (!wrong.length) return;
  const custom = wrong.map(w => ({subject:w.subject, topic:w.topic, q:w.q, options:w.options, answer:w.answer,
    explanation:w.explanation, difficulty:w.difficulty, source:w.source}));
  setPending({subject:'all', source:'all', mode: lastResult.mode || 'practice', count:'all', custom});
  location.href = 'quiz.html';
});
$('#retryAllBtn').addEventListener('click', () => {
  setPending({subject: lastResult.subject || 'all', source: lastResult.source || 'all',
    mode: lastResult.mode || 'practice', count: lastResult.count || 20});
  location.href = 'quiz.html';
});
$('#backHomeBtn').addEventListener('click', () => { location.href = 'index.html'; });
}
