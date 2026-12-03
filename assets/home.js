"use strict";
/* ================= ГЛАВНАЯ СТРАНИЦА ================= */
const state = { subject:'all', source:'all', mode:'practice', count:20 };
const SOURCE_SHORT = {all:'все источники', base:'из базы', ai:'ИИ'};

function poolSize(){
  if (state.subject === 'all') {
    if (state.source === 'all') return MANIFEST.totals.questions;
    return MANIFEST.totals[state.source];
  }
  const s = subjectStat(state.subject);
  if (state.source === 'all') return s.total;
  return s[state.source];
}

function renderChips(){
  const counts = Object.fromEntries(MANIFEST.subjects.map(s=>[s.id, s.total]));
  $('#subjectChips').innerHTML =
    `<button class="chip${state.subject==='all'?' active':''}" data-subject="all">Все предметы <span class="cnt">${MANIFEST.totals.questions}</span></button>` +
    SUBJECTS.map(s =>
      `<button class="chip${state.subject===s.id?' active':''}" data-subject="${s.id}">${esc(s.name)} <span class="cnt">${counts[s.id]||0}</span></button>`
    ).join('');
}

function renderSourceChips(){
  const t = MANIFEST.totals;
  const counts = {all:t.questions, base:t.base, ai:t.ai};
  $('#sourceSeg').innerHTML = ['all','base','ai'].map(k =>
    `<button class="chip${state.source===k?' active':''}" data-source="${k}" title="${k==='all'?'Все вопросы':(k==='base'?'Только с официальной базы':'Только составленные ИИ')}">${k==='all'?'Все вопросы':(k==='base'?'Из базы':'ИИ-генерация')} <span class="cnt">${counts[k]}</span></button>`
  ).join('');
}

function renderSubjectGrid(){
  const st = loadStats();
  $('#subjectGrid').innerHTML = SUBJECTS.map(s => {
    const m = subjectStat(s.id);
    const best = st.best[s.id];
    const pct = best==null ? 0 : best;
    return `<button class="subject-card" data-subject="${s.id}" style="--sc:${s.color}" aria-label="Тренировать предмет: ${esc(s.full)}">
      <span class="sc-go"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      <div class="sc-top">
        <span class="sc-icon"><svg viewBox="0 0 24 24">${s.icon}</svg></span>
        <span><span class="sc-name">${esc(s.name)}</span><span class="sc-count"><b>${m.total}</b> вопросов в тренажёре</span></span>
      </div>
      <div class="sc-src">Из базы: <b>${m.base}</b> · ИИ: <b>${m.ai}</b></div>
      <div class="sc-bar"><div class="sc-bar-fill" style="width:${pct}%"></div></div>
      <div class="sc-best"><span>Лучший результат</span><b>${best==null ? 'ещё не сдан' : best+'%'}</b></div>
    </button>`;
  }).join('');
}

function renderEssayGrid(){
  const marksAll = loadEssayMarks();
  $('#essayGrid').innerHTML = MANIFEST.essays.map(e => {
    const marks = marksAll[e.id] || {};
    const done = Object.keys(marks).length;
    const known = Object.values(marks).filter(v => v==='known').length;
    const pct = e.n ? Math.round(100*done/e.n) : 0;
    return `<a class="essay-card" href="essay.html?list=${esc(e.id)}" aria-label="Открыть: ${esc(e.name)}">
      <div class="essay-top">
        <span class="essay-icon"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg></span>
        <span><span class="essay-full">${esc(e.name)}</span><span class="essay-src">${esc(e.file)}${e.sign ? ' · ' + esc(e.sign) : ''}</span></span>
      </div>
      <div class="essay-note">${e.n} открытых вопросов для итогового контроля. Ответов в файле нет — проверяйте себя сами перед экзаменом.</div>
      <div class="essay-bar"><div class="essay-bar-fill" style="width:${pct}%"></div></div>
      <div class="essay-meta"><span>Отмечено: <b>${done}</b> из ${e.n}</span><span>«Знал»: <b>${known}</b></span></div>
    </a>`;
  }).join('');
}

function renderStartMeta(){
  const pool = poolSize();
  const n = state.count === 'all' ? pool : Math.min(state.count, pool);
  const subj = state.subject === 'all' ? 'Все предметы' : SUBJECT_BY_ID[state.subject].name;
  const mode = state.mode === 'practice' ? 'Практика' : 'Экзамен';
  const src = SOURCE_SHORT[state.source];
  $('#startMeta').textContent = n
    ? `${n} вопрос${n%10===1&&n%100!==11?'':'ов'} · ${mode} · ${subj} · ${src}`
    : `В комбинации «${subj} · ${src}» вопросов нет — смените предмет или источник`;
  $('#startBtn').disabled = n === 0;
  $('#startBtn').textContent = state.mode === 'practice' ? 'Начать тренировку →' : 'Начать экзамен →';
}

function selectSubject(id, scroll){
  state.subject = id;
  renderChips(); renderStartMeta();
  $$('.subject-card').forEach(c => c.classList.toggle('picked', c.dataset.subject === id));
  if (scroll) $('.panel').scrollIntoView({block:'center'});
}

/* события */
$('#subjectChips').addEventListener('click', e => { const b = e.target.closest('[data-subject]'); if (b) selectSubject(b.dataset.subject, false); });
$('#subjectGrid').addEventListener('click', e => { const c = e.target.closest('.subject-card'); if (c) selectSubject(c.dataset.subject, true); });
$('#modeSeg').addEventListener('click', e => {
  const b = e.target.closest('[data-mode]'); if (!b) return;
  state.mode = b.dataset.mode;
  $$('#modeSeg button').forEach(x => x.classList.toggle('active', x === b));
  renderStartMeta();
});
$('#countGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-count]'); if (!b) return;
  state.count = b.dataset.count === 'all' ? 'all' : +b.dataset.count;
  $$('#countGrid button').forEach(x => x.classList.toggle('active', x === b));
  renderStartMeta();
});
$('#sourceSeg').addEventListener('click', e => {
  const b = e.target.closest('[data-source]'); if (!b) return;
  state.source = b.dataset.source;
  renderSourceChips(); renderStartMeta();
});
$('#startBtn').addEventListener('click', () => {
  if ($('#startBtn').disabled) return;
  setPending({subject: state.subject, source: state.source, mode: state.mode, count: state.count});
  location.href = 'quiz.html';
});
document.addEventListener('sessia:stats-reset', () => { renderSubjectGrid(); });

/* init */
$('#kickerStats').textContent = `${SUBJECTS.length} предметов · ${MANIFEST.totals.questions} вопросов · Итоговый контроль: ${MANIFEST.totals.essay} откр.`;
renderChips();
renderSubjectGrid();
renderStartMeta();
renderSourceChips();
renderEssayGrid();
