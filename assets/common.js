"use strict";
/* ================= ОБЩЕЕ: утилиты, предметы, хранилище ================= */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const shuffle = arr => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const richHTML = s => String(s).split('```').map((part, i) => i % 2
  ? '<span class="matrix-block">' + esc(part.replace(/^\n+|\n+$/g, '')) + '</span>'
  : esc(part).replace(/\n/g, '<br>')
).join('');
const fmtTime = s => String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
const DIFF_LABEL = {1:'лёгкий',2:'средний',3:'сложный'};
const OPT_KEYS = ['А','Б','В','Г'];
const MANIFEST = window.SESSIA_MANIFEST || {totals:{questions:0,base:0,ai:0,essay:0},subjects:[],essays:[]};

const SUBJECTS = [
 {id:'metrologiya', name:'Метрология', full:'Метрология, стандартизация и сертификация', color:'#f59e0b',
  icon:'<path d="M3 17 17 3l4 4L7 21l-4-4Z"/><path d="m8.5 11.5 2 2M11.5 8.5l2 2M14.5 5.5l2 2"/>'},
 {id:'signaly', name:'Обработка сигналов', full:'Обработка сигналов и изображений', color:'#22d3ee',
  icon:'<path d="M2 12h3l2.5-7 3 13 3-17 3.5 13L19 12h3"/>'},
 {id:'organizaciya', name:'Организация компьютера', full:'Организация компьютера', color:'#a78bfa',
  icon:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>'},
 {id:'sety', name:'Сетевые протоколы', full:'Сетевые протоколы', color:'#34d399',
  icon:'<circle cx="5" cy="12" r="2.4"/><circle cx="19" cy="6" r="2.4"/><circle cx="19" cy="18" r="2.4"/><path d="M7.3 10.9l9.4-4M7.3 13.1l9.4 4"/>'},
 {id:'processory', name:'Современные процессоры', full:'Современные процессоры', color:'#fb7185',
  icon:'<path d="M13 2 4.5 13.5H11L9.5 22 18 10.5h-6.5L13 2Z"/>'},
 {id:'vstraivaemye', name:'Встраиваемые системы', full:'Встраиваемые системы', color:'#4ade80',
  icon:'<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 1.5v2.5M15 1.5v2.5M9 20v2.5M15 20v2.5M1.5 9H4M1.5 15H4M20 9h2.5M20 15h2.5"/>'}
];
const SUBJECT_BY_ID = Object.fromEntries(SUBJECTS.map(s=>[s.id,s]));
const subjectStat = id => (MANIFEST.subjects.find(s=>s.id===id)) || {total:0,base:0,ai:0};

/* ---------- статистика (localStorage) ---------- */
const LS_STATS='sessia.v1', LS_ESSAY='sessia.essay.v1', LS_PENDING='sessia.quiz.pending', LS_RESULT='sessia.quiz.result';
function loadStats(){
  try { return Object.assign({solved:0, correct:0, best:{}}, JSON.parse(localStorage.getItem(LS_STATS)||'{}')); }
  catch { return {solved:0, correct:0, best:{}}; }
}
function saveStats(st){ try { localStorage.setItem(LS_STATS, JSON.stringify(st)); } catch(e){} }
function renderNavStats(){
  const st = loadStats();
  const a = $('#statSolved'), b = $('#statAccuracy');
  if (a) a.textContent = st.solved;
  if (b) b.textContent = st.solved ? Math.round(100*st.correct/st.solved)+'%' : '—';
}
function loadEssayMarks(){ try { return JSON.parse(localStorage.getItem(LS_ESSAY)||'{}'); } catch { return {}; } }
function saveEssayMarks(m){ try { localStorage.setItem(LS_ESSAY, JSON.stringify(m)); } catch(e){} }

/* ---------- передача данных между страницами ---------- */
function setPending(p){ try { localStorage.setItem(LS_PENDING, JSON.stringify(p)); } catch(e){} }
function getPending(){
  try { const p = JSON.parse(localStorage.getItem(LS_PENDING)||'null'); return (p && typeof p==='object') ? p : null; }
  catch { return null; }
}

/* ---------- общие события ---------- */
function wireCommon(){
  renderNavStats();
  $$('[data-home]').forEach(b => b.addEventListener('click', () => {
    if (/index\.html$|\/$/.test(location.pathname)) window.scrollTo(0,0);
    else location.href = 'index.html';
  }));
  const reset = $('#resetStats');
  if (reset) reset.addEventListener('click', () => {
    try { localStorage.removeItem(LS_STATS); } catch(e){}
    renderNavStats();
    document.dispatchEvent(new CustomEvent('sessia:stats-reset'));
  });
}
document.addEventListener('DOMContentLoaded', wireCommon);
