"use strict";
/* ================= ИТОГОВЫЙ КОНТРОЛЬ (страница essay.html) ================= */
const params = new URLSearchParams(location.search);
const listId = params.get('list');
const manifestEntry = (MANIFEST.essays || []).find(e => e.id === listId) || null;

const essay = { id: null, idx: 0, order: [], list: null };

function loadScript(f){
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = f; s.onload = res; s.onerror = () => rej(new Error('Не загрузился файл ' + f));
    document.head.appendChild(s);
  });
}
const essayMarks = id => loadEssayMarks()[id] || {};
const marksCount = m => Object.keys(m).length;
const marksKnown = m => Object.values(m).filter(v => v === 'known').length;

function renderPicker(){
  $('#essayLoading').hidden = true;
  $('#essayPicker').innerHTML = MANIFEST.essays.map(e => {
    const marks = essayMarks(e.id);
    const done = marksCount(marks);
    return `<a class="essay-card" href="essay.html?list=${esc(e.id)}">
      <div class="essay-top">
        <span class="essay-icon"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg></span>
        <span><span class="essay-full">${esc(e.name)}</span><span class="essay-src">${esc(e.file)}</span></span>
      </div>
      <div class="essay-note">${e.n} открытых вопросов · отмечено ${done}</div>
    </a>`;
  }).join('');
  $('#essayPicker').hidden = false;
}

function renderQuestion(){
  const list = essay.list;
  const total = list.questions.length;
  const qIdx = essay.order[essay.idx];
  const marks = essayMarks(list.id);
  const mark = marks[qIdx];
  $('#essayCard').hidden = false;
  $('#essaySummary').hidden = true;
  $('#essayText').textContent = list.questions[qIdx];
  $('#essayIndex').textContent = essay.idx + 1;
  $('#essayProgress').style.width = (essay.idx / total * 100) + '%';
  $('#essayPrevBtn').disabled = essay.idx === 0;
  $('#essayNextBtn').textContent = essay.idx === total - 1 ? 'Завершить →' : 'Дальше →';
  $('#essayKnownBtn').classList.toggle('picked', mark === 'known');
  $('#essayUnknownBtn').classList.toggle('picked', mark === 'unknown');
  $('#essayMarkedInfo').textContent = (mark ? `Ваша отметка: «${mark === 'known' ? 'знал' : 'не знал'}» · ` : '') + `отмечено ${marksCount(marks)} из ${total}`;
}

function markEssay(known){
  const list = essay.list;
  const qIdx = essay.order[essay.idx];
  const m = loadEssayMarks();
  m[list.id] = m[list.id] || {};
  m[list.id][qIdx] = known ? 'known' : 'unknown';
  saveEssayMarks(m);
  if (essay.idx < list.questions.length - 1) { essay.idx++; renderQuestion(); }
  else finishEssay();
}

function finishEssay(){
  const list = essay.list;
  const marks = essayMarks(list.id);
  const done = marksCount(marks), known = marksKnown(marks);
  $('#essayCard').hidden = true;
  $('#essaySummary').hidden = false;
  $('#essayProgress').style.width = '100%';
  $('#essaySummaryPct').textContent = done ? Math.round(100 * known / done) + '%' : '0%';
  $('#essaySummaryText').textContent = `Размечено ${done} из ${list.questions.length} вопросов · «знал»: ${known}, «не знал»: ${done - known}. Ответы в официальном файле не приведены — сверяйтесь с лекциями и конспектами.`;
}

$('#essayQuitBtn').addEventListener('click', () => { location.href = 'index.html'; });
$('#essayHomeBtn').addEventListener('click', () => { location.href = 'index.html'; });
$('#essayPrevBtn').addEventListener('click', () => { if (essay.idx > 0) { essay.idx--; renderQuestion(); } });
$('#essayNextBtn').addEventListener('click', () => {
  const t = essay.list.questions.length;
  if (essay.idx < t - 1) { essay.idx++; renderQuestion(); } else finishEssay();
});
$('#essayKnownBtn').addEventListener('click', () => markEssay(true));
$('#essayUnknownBtn').addEventListener('click', () => markEssay(false));
$('#essayRestartBtn').addEventListener('click', () => {
  essay.idx = 0; essay.order = shuffle([...Array(essay.list.questions.length).keys()]);
  $('#essaySummary').hidden = true; $('#essayCard').hidden = false;
  renderQuestion();
});
$('#essayResetBtn').addEventListener('click', () => {
  const m = loadEssayMarks(); delete m[essay.id]; saveEssayMarks(m);
  essay.idx = 0; renderQuestion();
});
document.addEventListener('keydown', e => {
  if ($('#essayShell').hidden) return;
  if (e.key === 'ArrowLeft') $('#essayPrevBtn').click();
  else if (e.key === 'ArrowRight') $('#essayNextBtn').click();
  else if (e.key === '1') markEssay(false);
  else if (e.key === '2') markEssay(true);
  else if (e.key === 'Escape') location.href = 'index.html';
});

(async function init(){
  if (!manifestEntry) { renderPicker(); return; }
  try {
    await loadScript('data/essays.' + manifestEntry.id + '.js');
    const data = (window.SESSIA_ESSAY || {})[manifestEntry.id];
    if (!data) throw new Error('Список не найден в данных');
    essay.id = data.id; essay.list = data;
    essay.order = shuffle([...Array(data.questions.length).keys()]);
    $('#essaySubject').textContent = data.name;
    $('#essayTotal').textContent = data.questions.length;
    $('#essayLoading').hidden = true;
    $('#essayShell').hidden = false;
    renderQuestion();
  } catch (err) {
    $('#essayLoading').hidden = true;
    $('#essayErrorText').textContent = String(err.message || err);
    $('#essayError').hidden = false;
  }
})();
