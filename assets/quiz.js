"use strict";
/* ================= ТЕСТ (страница quiz.html) ================= */
const pending = getPending() || {subject:'all', source:'all', mode:'practice', count:20};
const state = {
  quiz: [], current: 0, answers: [], locked: false,
  timerId: null, startedAt: 0,
  mode: pending.mode === 'exam' ? 'exam' : 'practice',
  subject: (pending.subject === 'all' || SUBJECT_BY_ID[pending.subject]) ? pending.subject : 'all',
  source: ['all','base','ai'].includes(pending.source) ? pending.source : 'all',
  count: pending.count === 'all' ? 'all' : ([10,20,30].includes(+pending.count) ? +pending.count : 20),
  custom: Array.isArray(pending.custom) ? pending.custom : null
};

const SOURCE_SHORT = {all:'все источники', base:'из базы', ai:'ИИ'};

function loadScripts(files){
  return Promise.all(files.map(f => new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = f; s.onload = res; s.onerror = () => rej(new Error('Не загрузился файл ' + f));
    document.head.appendChild(s);
  })));
}
function dataFiles(){
  const subjects = state.subject === 'all' ? SUBJECTS.map(s=>s.id) : [state.subject];
  const srcs = state.source === 'all' ? ['base','ai'] : [state.source];
  const files = [];
  subjects.forEach(s => srcs.forEach(src => {
    const m = subjectStat(s);
    if ((src === 'base' ? m.base : m.ai) > 0) files.push(`data/bank.${s}.${src}.js`);
  }));
  return files;
}
function collectPool(){
  if (state.custom) return state.custom;
  const by = window.SESSIA_BANK || {};
  const subjects = state.subject === 'all' ? SUBJECTS.map(s=>s.id) : [state.subject];
  const srcs = state.source === 'all' ? ['base','ai'] : [state.source];
  let pool = [];
  subjects.forEach(s => srcs.forEach(src => { pool = pool.concat(by[`${s}:${src}`] || []); }));
  return pool;
}

function buildQuiz(questions){
  return shuffle(questions).map(q => {
    const order = shuffle([0,1,2,3]);
    return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) };
  });
}

function startQuiz(pool){
  const take = state.count === 'all' ? pool.length : Math.min(state.count, pool.length);
  state.quiz = buildQuiz(pool).slice(0, take);
  state.current = 0;
  state.answers = new Array(state.quiz.length).fill(null).map(()=>({chosen:null, correct:false}));
  state.locked = false;
  state.startedAt = Date.now();
  $('#loadingBox').hidden = true;
  $('#questionCard').hidden = false;
  $('#qTotal').textContent = state.quiz.length;
  $('#qSubject').textContent = state.custom ? 'Повтор ошибок' : (state.subject === 'all' ? 'Все предметы' : SUBJECT_BY_ID[state.subject].full);
  $('#qMode').textContent = state.mode === 'practice' ? 'Практика' : 'Экзамен';
  clearInterval(state.timerId);
  state.timerId = setInterval(() => { $('#quizTimer').textContent = fmtTime((Date.now()-state.startedAt)/1000); }, 1000);
  $('#quizTimer').textContent = '00:00';
  renderQuestion();
}

function renderQuestion(){
  const q = state.quiz[state.current];
  const total = state.quiz.length;
  state.locked = state.answers[state.current].chosen !== null;

  $('#qIndex').textContent = state.current + 1;
  $('#progressFill').style.width = ((state.current) / total * 100) + '%';
  $('#qTopic').textContent = q.topic;
  const srcEl = $('#qSource');
  srcEl.textContent = q.source === 'base' ? 'С базы' : 'ИИ';
  srcEl.dataset.s = q.source === 'base' ? 'base' : 'ai';
  const diffEl = $('#qDiff');
  diffEl.textContent = 'Сложность: ' + (DIFF_LABEL[q.difficulty] || 'средний');
  diffEl.dataset.d = q.difficulty || 2;
  $('#qText').innerHTML = richHTML(q.q);

  const box = $('#optionsBox');
  box.innerHTML = '';
  q.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'option';
    b.dataset.index = i;
    b.innerHTML = `<span class="opt-key">${OPT_KEYS[i]}</span><span class="opt-text">${richHTML(opt)}</span><span class="opt-mark"></span>`;
    b.addEventListener('click', () => chooseOption(i));
    box.appendChild(b);
  });

  const exp = $('#explanationBox');
  exp.hidden = true;
  const nextBtn = $('#nextBtn');
  if (state.mode === 'practice') {
    nextBtn.textContent = state.current === total-1 ? 'Завершить →' : 'Дальше →';
    nextBtn.disabled = !state.locked;
    if (state.locked) revealAnswer(false);
  } else {
    nextBtn.textContent = state.current === total-1 ? 'Завершить тест →' : 'Дальше →';
    nextBtn.disabled = false;
    const prev = state.answers[state.current].chosen;
    if (prev !== null) markSelected(prev);
  }
}

function markSelected(i){
  $$('.option', $('#optionsBox')).forEach((b, j) => b.classList.toggle('selected', j === i));
}
function chooseOption(i){
  const q = state.quiz[state.current];
  if (state.mode === 'practice') {
    if (state.locked) return;
    state.locked = true;
    state.answers[state.current] = {chosen: i, correct: i === q.answer};
    revealAnswer(true);
    $('#nextBtn').disabled = false;
  } else {
    state.answers[state.current] = {chosen: i, correct: i === q.answer};
    markSelected(i);
    $('#nextBtn').disabled = false;
  }
}
function revealAnswer(){
  const q = state.quiz[state.current];
  const rec = state.answers[state.current];
  $$('.option', $('#optionsBox')).forEach((b, j) => {
    b.disabled = true;
    if (j === q.answer) { b.classList.add('correct'); b.querySelector('.opt-mark').textContent = '✓'; }
    else if (j === rec.chosen) { b.classList.add('wrong'); b.querySelector('.opt-mark').textContent = '✕'; }
  });
  const exp = $('#explanationBox');
  exp.hidden = false;
  exp.classList.toggle('bad', !rec.correct);
  $('#expHead').textContent = rec.correct ? 'Верно!' : 'Неверно';
  $('#expText').innerHTML = richHTML(q.explanation);
}
function nextQuestion(){
  const total = state.quiz.length;
  if (state.current < total - 1) {
    state.current++;
    renderQuestion();
    window.scrollTo(0, 0);
  } else {
    finishQuiz();
  }
}

function finishQuiz(){
  clearInterval(state.timerId);
  const total = state.quiz.length;
  const correct = state.answers.filter(a => a.correct).length;
  const pct = Math.round(100 * correct / total);
  const elapsed = (Date.now() - state.startedAt) / 1000;

  const st = loadStats();
  st.solved += total;
  st.correct += correct;
  if (state.subject !== 'all') {
    const prev = st.best[state.subject];
    if (prev == null || pct > prev) st.best[state.subject] = pct;
  }
  saveStats(st);

  const byTopic = new Map();
  state.quiz.forEach((q, i) => {
    const t = byTopic.get(q.topic) || {ok:0, n:0};
    t.n++; if (state.answers[i].correct) t.ok++;
    byTopic.set(q.topic, t);
  });
  const srcCount = {base:0, ai:0};
  state.quiz.forEach(q => srcCount[q.source] = (srcCount[q.source]||0)+1);
  const sourceChip = srcCount.base && srcCount.ai
    ? `Смешанные (база ${srcCount.base} · ИИ ${srcCount.ai})`
    : (srcCount.base ? 'Из базы' : 'ИИ-генерация');
  const wrongItems = [];
  state.quiz.forEach((q, i) => {
    if (!state.answers[i].correct) {
      wrongItems.push({ subject:q.subject, topic:q.topic, q:q.q, options:q.options, answer:q.answer,
        explanation:q.explanation, difficulty:q.difficulty, source:q.source, given: state.answers[i].chosen });
    }
  });

  const lastResult = {
    pct, correct, total, elapsedSec: Math.round(elapsed),
    subject: state.subject, mode: state.mode, count: state.count,
    subjectName: state.custom ? 'Повтор ошибок' : (state.subject === 'all' ? 'Все предметы' : SUBJECT_BY_ID[state.subject].name),
    modeName: state.mode === 'practice' ? 'Практика' : 'Экзамен',
    sourceChip, source: state.source,
    byTopic: [...byTopic.entries()].map(([topic, t]) => ({topic, ok:t.ok, n:t.n})),
    wrong: wrongItems
  };
  try { localStorage.setItem(LS_RESULT, JSON.stringify(lastResult)); } catch(e){}
  location.href = 'result.html';
}
/* события */
$('#quitBtn').addEventListener('click', () => { clearInterval(state.timerId); location.href = 'index.html'; });
$('#nextBtn').addEventListener('click', nextQuestion);
document.addEventListener('keydown', e => {
  if ($('#questionCard').hidden) return;
  if (['1','2','3','4'].includes(e.key)) { chooseOption(+e.key - 1); }
  else if (e.key === 'Enter' && !$('#nextBtn').disabled) { e.preventDefault(); nextQuestion(); }
});

/* init: загрузить данные и стартовать */
(async function init(){
  try {
    let pool;
    if (state.custom) {
      pool = state.custom;
    } else {
      await loadScripts(dataFiles());
      pool = collectPool();
    }
    if (!pool.length) throw new Error('В выбранной комбинации нет вопросов');
    startQuiz(pool);
  } catch (err) {
    $('#loadingBox').hidden = true;
    $('#errorText').textContent = String(err.message || err);
    $('#errorBox').hidden = false;
  }
})();
