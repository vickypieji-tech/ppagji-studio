/* 빡지 스튜디오 — 앱 로직 (localStorage: ppagji-studio-v1) */
'use strict';

const STORAGE_KEY = 'ppagji-studio-v1';

/* ---------------- 부서 정의 ---------------- */
const DEPTS = [
  { id: 'ceo', emoji: '👑', label: '대표실', sub: '전체 요약 · 12월 업로드 일정', color: '#E8943A',
    room: { x: 32.5, y: 5.5, w: 27.2, h: 38.5 }, badge: { x: 45.5, y: 16.5 } },
  { id: 'wedding', emoji: '💍', label: '웨딩 계정', sub: '@ginapie_wedding · 콘텐츠·릴스·시딩', color: '#3EA88A',
    room: { x: 3.0, y: 3.5, w: 30.6, h: 41.2 }, badge: { x: 18.5, y: 21.5 } },
  { id: 'baby', emoji: '👶', label: '베이비 계정', sub: '@ginapie_baby · 공구관리', color: '#4E9FE0',
    room: { x: 59.0, y: 48.0, w: 32.2, h: 45.5 }, badge: { x: 72.5, y: 56.5 } },
  { id: 'blog', emoji: '📝', label: '블로그', sub: '빡지의 나날들 · 체험단·후기 글감', color: '#E07B5A',
    room: { x: 3.2, y: 46.5, w: 30.0, h: 46.0 }, badge: { x: 18.5, y: 56.5 } },
  { id: 'collab', emoji: '🤝', label: '협업·광고', sub: '브랜드 협찬·광고·공동작업 진행표', color: '#B36BC9',
    room: { x: 57.0, y: 7.0, w: 32.2, h: 40.5 }, badge: { x: 72.5, y: 16.0 } },
  { id: 'care', emoji: '💐', label: '신랑·신부 케어', sub: '고객별 메모 · 체크리스트', color: '#8B79D8',
    room: { x: 31.5, y: 46.5, w: 29.7, h: 47.0 }, badge: { x: 45.0, y: 56.5 } },
  { id: 'finance', emoji: '💰', label: '순익·정산', sub: '월별 수입·지출·순익 대시보드', color: '#3F9D6B' },
  { id: 'journal', emoji: '📋', label: '일지', sub: '날짜별 작업 일지', color: '#7A8A99' },
];
const DEPT_MAP = Object.fromEntries(DEPTS.map(d => [d.id, d]));

const CONTENT_STATUS = ['예정', '제작중', '업로드완료', '보류'];
const GONGGU_STATUS = ['예정', '진행중', '마감', '정산완료'];
const BLOG_STATUS = ['소재', '작성중', '발행완료', '보류'];
const COLLAB_PAID = ['미정', '정산대기', '정산완료'];
const CARE_STAGE = ['상담', '진행중', '본식 D-day', '종료'];

const STATUS_CLASS = {
  '예정': 'st-todo', '제작중': 'st-doing', '업로드완료': 'st-done', '보류': 'st-hold',
  '진행중': 'st-doing', '마감': 'st-cancel', '정산완료': 'st-done',
  '소재': 'st-todo', '작성중': 'st-doing', '발행완료': 'st-done',
  '미정': 'st-todo', '정산대기': 'st-hold',
  '상담': 'st-todo', '본식 D-day': 'st-hold', '종료': 'st-cancel',
};

/* ---------------- 유틸 ---------------- */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function uid(prefix) {
  return (prefix || 'i') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function pad(n) { return String(n).padStart(2, '0'); }
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function currentMonthKey() { return todayISO().slice(0, 7); }
function parseISO(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
function dateLabel(iso) {
  if (!iso) return '';
  const d = parseISO(iso);
  if (isNaN(d.getTime())) return iso;
  const wd = '일월화수목금토'[d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()} (${wd})`;
}
function ddayLabel(iso) {
  const t = parseISO(todayISO());
  const d = parseISO(iso);
  const diff = Math.round((d - t) / 86400000);
  if (diff === 0) return '오늘';
  if (diff > 0) return `D-${diff}`;
  return `D+${-diff}`;
}
function num(n) { const v = Number(n); return isNaN(v) ? 0 : v; }
function won(n) { return num(n).toLocaleString('ko-KR'); }
function monthLabel(m) { const [y, mm] = String(m).split('-'); return `${y}년 ${Number(mm)}월`; }
function monthShort(m) { const [, mm] = String(m).split('-'); return `${Number(mm)}월`; }

function hexToRgb(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }
function deptVars(d) {
  return `--c:${d.color};--c2:${mixHex(d.color, '#ffffff', 0.28)};--c-soft:${rgba(d.color, 0.10)};--c-line:${rgba(d.color, 0.35)};--c-dark:${mixHex(d.color, '#000000', 0.28)};--c-shadow:${rgba(d.color, 0.35)};`;
}
function paletteOf(d) {
  return { color: d.color, color2: mixHex(d.color, '#ffffff', 0.28), shadow: rgba(d.color, 0.35) };
}
function safeUrl(u) {
  const s = String(u || '').trim();
  return /^https?:\/\//i.test(s) ? s : '';
}
function statusClass(v) { return STATUS_CLASS[v] || 'st-todo'; }

/* ---------------- 12월 수익 시드 (기존 기록 보존 + 1회 자동 병합) ---------------- */
const FINANCE_CATEGORIES = ['대표실', '웨딩 계정', '베이비 계정', '블로그', '협업·광고', '신랑·신부 케어', '기타'];
/* 시드 묶음(배치)마다 마커가 따로 있다. 새 묶음은 기존 묶음이 이미 적용된 저장 데이터에도
   한 번만 추가되고, 이미 적용된 묶음은 다시 건드리지 않는다. */
const FINANCE_SEED_BATCHES = [
  { marker: '2026-12-income-v1', seeds: [
    { id: 'seed-202612-sweding', type: 'income', date: '2026-12-04', title: '에스웨딩 시상금', amount: 150000, category: '웨딩 계정', memo: '' },
    { id: 'seed-202612-thermometer', type: 'income', date: '2026-12-09', title: '체온계 광고비', amount: 200000, category: '협업·광고', memo: '베이비 계정 체온계 릴스' },
    { id: 'seed-202612-ini', type: 'income', date: '2026-12-10', title: '아이니 월급', amount: 2901000, category: '대표실', memo: '' },
  ] },
  { marker: '2026-12-income-v2', seeds: [
    { id: 'seed-202612-sweding-salary', type: 'income', date: '2026-12-10', title: '에스웨딩 월급', amount: 5134912, category: '대표실', memo: '' },
  ] },
];
const FINANCE_SEEDS = FINANCE_SEED_BATCHES.flatMap(b => b.seeds);
const FINANCE_SEED_MARKERS = FINANCE_SEED_BATCHES.map(b => b.marker);
/* 아직 이 시드 묶음이 반영되지 않은 저장 데이터에만 1회 병합한다.
   appliedSeeds 마커는 사용자가 시드 항목을 지워도 남아 있어 다시 살아나지 않는다. */
function applyFinanceSeeds(s) {
  if (!s) return false;
  if (!Array.isArray(s.appliedSeeds)) s.appliedSeeds = [];
  if (!Array.isArray(s.finance)) s.finance = [];
  let changed = false;
  FINANCE_SEED_BATCHES.forEach(batch => {
    if (s.appliedSeeds.includes(batch.marker)) return;
    batch.seeds.forEach(seed => {
      const already = s.finance.some(f => f && (f.id === seed.id || (f.date === seed.date && f.title === seed.title && num(f.amount) === seed.amount)));
      if (!already) s.finance.push({ ...seed });
    });
    s.appliedSeeds.push(batch.marker);
    changed = true;
  });
  return changed;
}

/* ---------------- 초기 데이터 ---------------- */
function initialData() {
  const U = (date, channel, title, memo) => ({ id: uid('u'), date, channel, title, memo: memo || '', done: false });
  const C = (title, type, status, date, memo) => ({ id: uid('c'), title, type: type || '릴스', status: status || '예정', date: date || '', memo: memo || '' });
  return {
    activeTab: 'ceo',
    uploads: [
      U('2026-12-16', 'baby', '이유식 어플 소개', ''),
      U('2026-12-17', 'wedding', '에클리젠', ''),
      U('2026-12-18', 'baby', '이유식 준비물 일괄', '에디슨 식기·턱받이, 배마마 큐브·추빨대, 아이주가운, 하이체어 수납/케이스, 실리콘 턱받이, 아기숟가락'),
      U('2026-12-19', 'wedding', '루클라비 평택 웨딩홀 리뷰', ''),
      U('2026-12-20', 'baby', '공구템 1·2 소개', '에디슨 식기&턱받이 / 아이주가운'),
      U('2026-12-21', 'wedding', '스마트웨딩 어플', ''),
      U('2026-12-22', 'baby', '캐리부 아이템 소개 릴스', ''),
      U('2026-12-23', 'wedding', '어바이드 릴스', ''),
      U('2026-12-24', 'baby', '아기여권 만들러 가는 vlog', '아기 여권 사진 찍다 현타 온 썰 · 야간민원실 꿀팁'),
      U('2026-12-25', 'wedding', '촬영꿀팁 릴스', ''),
      U('2026-12-26', 'baby', '테무 장난감', ''),
      U('2026-12-27', 'baby', '헬로오드리 임산부할인', ''),
      U('2026-12-27', 'wedding', '상견례 신문 + 청첩장', '추가본 있을 때 업로드'),
      U('2026-12-28', 'baby', '임신준비세트 나눔', ''),
      U('2026-12-29', 'wedding', '신년사주', ''),
      U('2026-12-30', 'baby', '임신기록', ''),
      U('2026-12-31', 'wedding', '뽐빼 2차 영상', '12월 업로드 가능 여부 문의 필요'),
      U('2026-12-31', 'wedding', '미정 건 1건 (노래 부르는 거 / 집청소)', ''),
    ],
    wedding: [
      C('에클리젠', '릴스', '예정', '2026-12-17', '12월 업로드 일정'),
      C('루클라비 평택 웨딩홀 리뷰', '시딩', '예정', '2026-12-19', '웨딩홀 리뷰'),
      C('스마트웨딩 어플', '릴스', '예정', '2026-12-21', ''),
      C('어바이드 릴스', '릴스', '예정', '2026-12-23', ''),
      C('촬영꿀팁 릴스', '릴스', '예정', '2026-12-25', ''),
      C('상견례 신문 + 청첩장', '피드', '예정', '2026-12-27', '추가본 있을 때 업로드'),
      C('신년사주', '릴스', '예정', '2026-12-29', ''),
      C('뽐빼 2차 영상', '릴스', '보류', '', '12월 업로드 가능 여부 문의 필요'),
      C('노래 부르는 거 (미정)', '릴스', '보류', '', '12/31 미정 건'),
      C('집청소 (미정)', '릴스', '보류', '', '12/31 미정 건'),
    ],
    baby: [
      C('이유식 어플 소개', '릴스', '예정', '2026-12-16', ''),
      C('이유식 준비물 일괄', '릴스', '예정', '2026-12-18', '에디슨 식기·턱받이 / 배마마 큐브·추빨대 / 아이주가운 / 하이체어 수납·케이스 / 실리콘 턱받이 / 아기숟가락'),
      C('공구템 1·2 소개', '공구', '예정', '2026-12-20', '에디슨 식기&턱받이 / 아이주가운'),
      C('캐리부 아이템 소개 릴스', '릴스', '예정', '2026-12-22', ''),
      C('아기여권 만들러 가는 vlog', '릴스', '예정', '2026-12-24', '아기 여권 사진 찍다 현타 온 썰 · 야간민원실 꿀팁'),
      C('테무 장난감', '릴스', '예정', '2026-12-26', ''),
      C('헬로오드리 임산부할인', '릴스', '예정', '2026-12-27', ''),
      C('임신준비세트 나눔', '이벤트', '예정', '2026-12-28', ''),
      C('임신기록', '릴스', '예정', '2026-12-30', ''),
    ],
    gonggu: [
      { id: uid('g'), name: '에디슨 식기&턱받이', date: '2026-12-20', status: '예정', fee: '', link: '', memo: '공구템 소개 12/20' },
      { id: uid('g'), name: '아이주가운', date: '2026-12-20', status: '예정', fee: '', link: '', memo: '공구템 소개 12/20' },
      { id: uid('g'), name: '캐리부', date: '2026-12-22', status: '예정', fee: '', link: '', memo: '캐리부 아이템 소개 릴스 12/22' },
    ],
    blog: [
      { id: uid('b'), title: '복부지흡 1~7일차 솔직 후기', deadline: '', status: '발행완료', memo: '11/6 발행 · 블로그 인기글 1위' },
      { id: uid('b'), title: '올림픽공원 리코브 사우나 후기', deadline: '', status: '작성중', memo: '12/16 릴스 콘티 완성' },
      { id: uid('b'), title: '스킨부스터 3종 비교 (에클리젠 · 리투오 · 레디어스)', deadline: '', status: '소재', memo: '' },
    ],
    collab: [],
    care: [
      { id: uid('p'), name: '동생 박성훈 님', stage: '진행중', memo: '친동생 · 결혼 준비',
        checklist: [{ id: uid('k'), text: '12/20 스튜디오 촬영', done: false }] },
      { id: uid('p'), name: '유서현님', stage: '진행중', memo: '메종 보넬리 잔여타임 체크 (12/13 13시 알림)',
        checklist: [{ id: uid('k'), text: '메종 보넬리 잔여타임 체크', done: false }] },
      { id: uid('p'), name: '박소은님', stage: '종료', memo: '11월 본식 · 드레스 가봉 컴플레인 응대 후 11/19 통화 완료',
        checklist: [{ id: uid('k'), text: '샵 홀딩 드레스 안내 여부 체크', done: false }] },
      { id: uid('p'), name: '이가현님', stage: '진행중', memo: '드투헤메 룰루 전화 (12/18 10시 알림)',
        checklist: [{ id: uid('k'), text: '드투헤메 룰루 전화', done: false }] },
    ],
    finance: FINANCE_SEEDS.map(s => ({ ...s })),
    appliedSeeds: FINANCE_SEED_MARKERS.slice(),
    journal: [
      { id: uid('j'), date: '2026-12-19', text: '빡지 스튜디오 오픈 🎉 6개 부서 대시보드 세팅 완료' },
    ],
  };
}

function mergeState(parsed) {
  const base = initialData();
  const out = { activeTab: (parsed && DEPT_MAP[parsed.activeTab]) ? parsed.activeTab : 'ceo' };
  ['uploads', 'wedding', 'baby', 'gonggu', 'blog', 'collab', 'care', 'finance', 'journal'].forEach(k => {
    out[k] = Array.isArray(parsed && parsed[k]) ? parsed[k] : base[k];
  });
  out.care = out.care.map(c => ({ ...c, checklist: Array.isArray(c.checklist) ? c.checklist : [] }));
  out.appliedSeeds = Array.isArray(parsed && parsed.appliedSeeds) ? parsed.appliedSeeds.slice() : [];
  return out;
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialData();
    const s = mergeState(JSON.parse(raw));
    if (applyFinanceSeeds(s)) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e2) { /* storage full or blocked */ }
    }
    return s;
  } catch (e) {
    return initialData();
  }
}
let state = null;
let finMonthSel = null;
let modalCfg = null;
let modalFlatFields = [];

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
}
function commit(msg) {
  saveState();
  renderPanel();
  if (msg) toast(msg);
}

/* ---------------- 토스트 ---------------- */
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------------- 맵 · 탭 ---------------- */
function buildMap() {
  const wrap = document.getElementById('mapWrap');
  DEPTS.filter(d => d.room).forEach(d => {
    const box = document.createElement('div');
    box.className = 'room-box';
    box.dataset.dept = d.id;
    box.style.cssText = `left:${d.room.x}%;top:${d.room.y}%;width:${d.room.w}%;height:${d.room.h}%;${deptVars(d)}`;
    const hit = document.createElement('button');
    hit.type = 'button';
    hit.className = 'room-hit';
    hit.dataset.dept = d.id;
    hit.setAttribute('aria-label', `${d.label} 열기`);
    hit.style.cssText = `left:${d.room.x}%;top:${d.room.y}%;width:${d.room.w}%;height:${d.room.h}%;${deptVars(d)}`;
    const badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'room-badge';
    badge.dataset.dept = d.id;
    badge.style.cssText = `left:${d.badge.x}%;top:${d.badge.y}%;${deptVars(d)}`;
    badge.innerHTML = `<span class="b-emoji" aria-hidden="true">${d.emoji}</span><span>${esc(d.label)}</span>`;
    badge.setAttribute('aria-label', `${d.label} 탭 열기`);
    wrap.appendChild(box);
    wrap.appendChild(hit);
    wrap.appendChild(badge);
  });
  wrap.addEventListener('click', (e) => {
    const t = e.target.closest('[data-dept]');
    if (!t) return;
    selectTab(t.dataset.dept, { scroll: true });
  });
}

function buildTabs() {
  const nav = document.getElementById('tabs');
  DEPTS.forEach(d => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab';
    b.dataset.tab = d.id;
    b.style.cssText = deptVars(d);
    b.innerHTML = `<span aria-hidden="true">${d.emoji}</span><span>${esc(d.label)}</span>`;
    nav.appendChild(b);
  });
  nav.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (!t) return;
    selectTab(t.dataset.tab);
  });
}

function updateMap() {
  document.querySelectorAll('#mapWrap .room-badge, #mapWrap .room-box').forEach(el => {
    el.classList.toggle('active', el.dataset.dept === state.activeTab);
  });
  document.querySelectorAll('#mapWrap .room-badge').forEach(el => {
    el.setAttribute('aria-pressed', el.classList.contains('active') ? 'true' : 'false');
  });
}
function updateTabs() {
  document.querySelectorAll('#tabs .tab').forEach(el => {
    const on = el.dataset.tab === state.activeTab;
    el.classList.toggle('active', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function selectTab(id, opts) {
  if (!DEPT_MAP[id]) return;
  state.activeTab = id;
  saveState();
  updateMap();
  updateTabs();
  renderPanel();
  if (opts && opts.scroll) {
    const target = document.getElementById('tabs');
    try { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { target.scrollIntoView(); }
  }
}

/* ---------------- 공통 조각 ---------------- */
function statusSelect(kind, id, value, options) {
  return `<select class="status-select ${statusClass(value)}" data-kind="${kind}" data-id="${esc(id)}" aria-label="상태 변경">${
    options.map(o => `<option value="${esc(o)}"${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')
  }</select>`;
}
function panelHead(d, rightHtml) {
  return `<div class="panel-head">
    <div>
      <h2 class="panel-title"><span class="t-emoji" aria-hidden="true">${d.emoji}</span>${esc(d.label)}</h2>
      <p class="panel-sub">${esc(d.sub || '')}</p>
    </div>
    ${rightHtml || ''}
  </div>`;
}
function editDel(kind, id) {
  return `<div class="i-actions">
    <button type="button" class="icon-btn" data-action="edit-${kind}" data-id="${esc(id)}" aria-label="수정">✏️</button>
    <button type="button" class="icon-btn del" data-action="del-${kind}" data-id="${esc(id)}" aria-label="삭제">🗑️</button>
  </div>`;
}
function contentItem(kind, it) {
  return `<div class="item">
    <div class="item-main">
      <div class="i-title">${esc(it.title)}</div>
      <div class="i-meta">
        <span class="chip chip-soft">${esc(it.type || '릴스')}</span>
        ${it.date ? `<span>📅 ${dateLabel(it.date)}</span>` : '<span>📅 날짜 미정</span>'}
        ${statusSelect(kind, it.id, it.status || '예정', CONTENT_STATUS)}
      </div>
      ${it.memo ? `<div class="i-memo">${esc(it.memo)}</div>` : ''}
    </div>
    ${editDel(kind, it.id)}
  </div>`;
}
function sortByDate(list) {
  return [...list].sort((a, b) => (a.date || '9999-99-99').localeCompare(b.date || '9999-99-99'));
}

/* ---------------- 대표실 ---------------- */
function activeCounts() {
  const w = state.wedding.filter(i => !['업로드완료', '보류'].includes(i.status)).length;
  const b = state.baby.filter(i => !['업로드완료', '보류'].includes(i.status)).length;
  const g = state.gonggu.filter(i => ['예정', '진행중'].includes(i.status)).length;
  const c = state.collab.filter(i => i.paid !== '정산완료').length;
  return { w, b, g, c, total: w + b + g + c };
}
function financeOfMonth(m) { return state.finance.filter(f => String(f.date || '').slice(0, 7) === m); }
function summarize(list) {
  let inc = 0, exp = 0;
  list.forEach(f => { const n = num(f.amount); if (f.type === 'income') inc += n; else exp += n; });
  return { inc, exp, net: inc - exp };
}
function upcomingUploads(n) {
  const today = todayISO();
  return sortByDate(state.uploads.filter(u => !u.done && u.date && u.date >= today)).slice(0, n);
}

function renderCeo() {
  const d = DEPT_MAP.ceo;
  const today = todayISO();
  const cm = activeCounts();
  const fm = currentMonthKey();
  const fin = summarize(financeOfMonth(fm));
  const upNext = upcomingUploads(3);
  const doneCount = state.uploads.filter(u => u.done).length;
  const totalUploads = state.uploads.length;
  const pct = totalUploads ? Math.round(doneCount / totalUploads * 100) : 0;

  const groups = new Map();
  sortByDate(state.uploads).forEach(u => {
    const key = u.date || '미정';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(u);
  });

  let groupsHtml = '';
  for (const [date, items] of groups) {
    const cls = date === today ? 'today' : (date < today ? 'past' : '');
    groupsHtml += `<div class="day-group">
      <div class="day-head ${cls}">
        <span class="d-date">${date === '미정' ? '날짜 미정' : dateLabel(date)}</span>
        ${date === today ? '<span class="d-today-badge">오늘</span>' : ''}
        <span class="count">${items.length}건</span>
      </div>
      ${items.map(u => `<div class="item ${u.done ? 'done' : ''}">
        <button type="button" class="check-btn ${u.done ? 'checked' : ''}" data-action="toggle-upload" data-id="${esc(u.id)}" aria-label="${u.done ? '완료 취소' : '완료 표시'}" aria-pressed="${u.done ? 'true' : 'false'}">✓</button>
        <div class="item-main">
          <div class="i-title">${esc(u.title)}</div>
          <div class="i-meta">
            <span class="chip chip-${u.channel === 'wedding' ? 'wedding' : 'baby'}">${u.channel === 'wedding' ? '💍 wedding' : '👶 baby'}</span>
          </div>
          ${u.memo ? `<div class="i-memo">${esc(u.memo)}</div>` : ''}
        </div>
        ${editDel('upload', u.id)}
      </div>`).join('')}
    </div>`;
  }

  const upcomingHtml = upNext.length ? `<ul class="upcoming-list">${upNext.map(u => `<li class="upcoming-item">
      <span class="u-date">${dateLabel(u.date)}</span>
      <span class="u-title">${esc(u.title)}</span>
      <span class="u-tag ${u.channel === 'wedding' ? 'tag-wedding' : 'tag-baby'}">${u.channel === 'wedding' ? 'wedding' : 'baby'}</span>
      <span class="u-tag tag-dday">${ddayLabel(u.date)}</span>
    </li>`).join('')}</ul>` : `<div class="empty">다가오는 일정이 없어요 ✨</div>`;

  return `${panelHead(d, `<span class="pill-count">업로드 ${doneCount}/${totalUploads}</span>`)}
    <div class="section-title">전체 요약</div>
    <div class="stats-row">
      <div class="stat">
        <div class="s-label">⏳ 진행중 업무</div>
        <div class="s-value">${cm.total}<small>건</small></div>
        <div class="s-sub">웨딩 ${cm.w} · 베이비 ${cm.b} · 공구 ${cm.g} · 협업 ${cm.c}</div>
      </div>
      <div class="stat">
        <div class="s-label">💰 ${Number(fm.slice(5, 7))}월 순익</div>
        <div class="s-value">${won(fin.net)}<small>원</small></div>
        <div class="s-sub">수입 ${won(fin.inc)} · 지출 ${won(fin.exp)}</div>
      </div>
      <div class="stat wide">
        <div class="s-label">📅 다가오는 일정</div>
        <div style="height:8px"></div>
        ${upcomingHtml}
      </div>
    </div>

    <div class="section-title">12월 업로드 일정 <span style="flex:1"></span><span class="count">${doneCount}/${totalUploads} 완료</span></div>
    <div class="progress-line" aria-hidden="true"><i style="width:${pct}%"></i></div>
    ${groupsHtml || `<div class="empty"><span class="e-emoji">🗓️</span>등록된 업로드 일정이 없어요</div>`}
    <button type="button" class="add-btn" data-action="add-upload">＋ 업로드 일정 추가</button>`;
}

/* ---------------- 웨딩 계정 ---------------- */
function renderWedding() {
  const d = DEPT_MAP.wedding;
  const list = sortByDate(state.wedding);
  const count = list.filter(i => i.status === '업로드완료').length;
  return `${panelHead(d, `<span class="pill-count">${list.length}건</span>`)}
    <div class="link-row">
      <a class="link-btn" href="https://vickypieji-tech.github.io/duty-checklist/" target="_blank" rel="noopener">
        <span>🛡️ S웨딩 당직 체크리스트 <small>vickypieji-tech.github.io/duty-checklist</small></span>
        <span class="l-arrow" aria-hidden="true">↗</span>
      </a>
    </div>
    <div class="section-title">콘텐츠 · 릴스 · 시딩 <span class="count">완료 ${count}/${list.length}</span></div>
    ${list.length ? list.map(it => contentItem('wedding', it)).join('') : `<div class="empty"><span class="e-emoji">💍</span>등록된 콘텐츠가 없어요</div>`}
    <button type="button" class="add-btn" data-action="add-wedding">＋ 웨딩 콘텐츠 추가</button>`;
}

/* ---------------- 베이비 계정 ---------------- */
function renderBaby() {
  const d = DEPT_MAP.baby;
  const list = sortByDate(state.baby);
  const gg = sortByDate(state.gonggu);
  const count = list.filter(i => i.status === '업로드완료').length;

  const gongguHtml = gg.length ? gg.map(g => {
    const url = safeUrl(g.link);
    return `<div class="item">
      <div class="item-main">
        <div class="i-title">${esc(g.name)}</div>
        <div class="i-meta">
          ${statusSelect('gonggu', g.id, g.status || '예정', GONGGU_STATUS)}
          ${g.date ? `<span>📅 ${dateLabel(g.date)}</span>` : '<span>📅 일정 미정</span>'}
          ${g.fee ? `<span>💸 수수료 ${esc(g.fee)}%</span>` : ''}
          ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" style="font-weight:800;color:var(--c-dark);text-decoration:underline">🔗 링크 ↗</a>` : ''}
        </div>
        ${g.memo ? `<div class="i-memo">${esc(g.memo)}</div>` : ''}
      </div>
      ${editDel('gonggu', g.id)}
    </div>`;
  }).join('') : `<div class="empty"><span class="e-emoji">📦</span>등록된 공구가 없어요</div>`;

  return `${panelHead(d, `<span class="pill-count">${list.length}건</span>`)}
    <div class="link-row">
      <a class="link-btn" href="https://vickypieji-tech.github.io/weaning-guide/" target="_blank" rel="noopener">
        <span>🥣 시윤이의 이유식 <small>vickypieji-tech.github.io/weaning-guide</small></span>
        <span class="l-arrow" aria-hidden="true">↗</span>
      </a>
    </div>
    <div class="section-title">콘텐츠 <span class="count">완료 ${count}/${list.length}</span></div>
    ${list.length ? list.map(it => contentItem('baby', it)).join('') : `<div class="empty"><span class="e-emoji">👶</span>등록된 콘텐츠가 없어요</div>`}
    <button type="button" class="add-btn" data-action="add-baby">＋ 베이비 콘텐츠 추가</button>

    <div class="section-title">공구 관리 <span class="count">${gg.length}건</span></div>
    ${gongguHtml}
    <button type="button" class="add-btn" data-action="add-gonggu">＋ 공구 추가</button>`;
}

/* ---------------- 블로그 ---------------- */
function renderBlog() {
  const d = DEPT_MAP.blog;
  const list = [...state.blog].sort((a, b) => (a.deadline || '9999-99-99').localeCompare(b.deadline || '9999-99-99'));
  const html = list.length ? list.map(b => `<div class="item">
      <div class="item-main">
        <div class="i-title">${esc(b.title)}</div>
        <div class="i-meta">
          ${statusSelect('blog', b.id, b.status || '소재', BLOG_STATUS)}
          ${b.deadline ? `<span>🗓️ 마감 ${dateLabel(b.deadline)} ${ddayLabel(b.deadline)}</span>` : '<span>🗓️ 마감 미정</span>'}
        </div>
        ${b.memo ? `<div class="i-memo">${esc(b.memo)}</div>` : ''}
      </div>
      ${editDel('blog', b.id)}
    </div>`).join('') : `<div class="empty"><span class="e-emoji">📝</span>등록된 글감이 없어요</div>`;

  return `${panelHead(d, `<span class="pill-count">${list.length}개</span>`)}
    <div class="link-row">
      <a class="link-btn" href="https://blog.naver.com/ginapie" target="_blank" rel="noopener">
        <span>📝 빡지의 나날들 <small>blog.naver.com/ginapie</small></span>
        <span class="l-arrow" aria-hidden="true">↗</span>
      </a>
    </div>
    <div class="section-title">체험단 · 후기 글감</div>
    ${html}
    <button type="button" class="add-btn" data-action="add-blog">＋ 글감 추가</button>`;
}

/* ---------------- 협업·광고 ---------------- */
function renderCollab() {
  const d = DEPT_MAP.collab;
  const list = [...state.collab].sort((a, b) => (a.deadline || '9999-99-99').localeCompare(b.deadline || '9999-99-99'));
  const unpaid = list.filter(c => c.paid !== '정산완료').length;
  const html = list.length ? list.map(c => `<div class="item">
      <div class="item-main">
        <div class="i-title">${esc(c.brand)}</div>
        <div class="i-meta">
          ${statusSelect('collab', c.id, c.paid || '미정', COLLAB_PAID)}
          ${c.channel ? `<span class="chip chip-soft">${esc(c.channel)}</span>` : ''}
          ${c.amount ? `<span>💰 ${won(c.amount)}원</span>` : '<span>💰 단가 미정</span>'}
          ${c.deadline ? `<span>🗓️ 마감 ${dateLabel(c.deadline)}</span>` : ''}
        </div>
        ${c.memo ? `<div class="i-memo">${esc(c.memo)}</div>` : ''}
      </div>
      ${editDel('collab', c.id)}
    </div>`).join('') : `<div class="empty"><span class="e-emoji">🤝</span>아직 등록된 협업이 없어요.<br>브랜드 협찬·광고가 들어오면 여기에 정리해 두세요.</div>`;

  return `${panelHead(d, `<span class="pill-count">${list.length}건 · 정산전 ${unpaid}</span>`)}
    <div class="section-title">브랜드 협찬 · 광고 진행표</div>
    ${html}
    <button type="button" class="add-btn" data-action="add-collab">＋ 협업 추가</button>`;
}

/* ---------------- 신랑·신부 케어 ---------------- */
function renderCare() {
  const d = DEPT_MAP.care;
  const list = state.care;
  const html = list.length ? list.map(c => {
    const checks = (c.checklist || []);
    const checksHtml = checks.map(k => `<li class="care-check-item ${k.done ? 'done' : ''}">
        <button type="button" class="check-btn ${k.done ? 'checked' : ''}" data-action="toggle-care-check" data-id="${esc(c.id)}" data-cid="${esc(k.id)}" aria-label="${k.done ? '완료 취소' : '완료 표시'}" aria-pressed="${k.done ? 'true' : 'false'}">✓</button>
        <span class="c-text">${esc(k.text)}</span>
        <button type="button" class="icon-btn" data-action="del-care-check" data-id="${esc(c.id)}" data-cid="${esc(k.id)}" aria-label="체크 항목 삭제" style="width:26px;height:26px;font-size:11px">✕</button>
      </li>`).join('');
    return `<div class="care-card">
      <div class="care-head">
        <span class="care-name">${esc(c.name)}</span>
        ${statusSelect('care', c.id, c.stage || '진행중', CARE_STAGE)}
        <span style="flex:1"></span>
        <button type="button" class="icon-btn" data-action="edit-care" data-id="${esc(c.id)}" aria-label="고객 수정">✏️</button>
        <button type="button" class="icon-btn del" data-action="del-care" data-id="${esc(c.id)}" aria-label="고객 삭제">🗑️</button>
      </div>
      ${c.memo ? `<div class="care-memo">${esc(c.memo)}</div>` : ''}
      ${checks.length ? `<ul class="care-check-list">${checksHtml}</ul>` : ''}
      <button type="button" class="care-add-check" data-action="add-care-check" data-id="${esc(c.id)}">＋ 체크리스트 항목 추가</button>
    </div>`;
  }).join('') : `<div class="empty"><span class="e-emoji">💐</span>등록된 고객이 없어요</div>`;

  return `${panelHead(d, `<span class="pill-count">${list.length}명</span>`)}
    <div class="section-title">고객별 메모 · 체크리스트</div>
    ${html}
    <button type="button" class="add-btn" data-action="add-care">＋ 고객 추가</button>`;
}

/* ---------------- 순익·정산 ---------------- */
function financeMonths() {
  const set = new Set([currentMonthKey()]);
  state.finance.forEach(f => { const m = String(f.date || '').slice(0, 7); if (m) set.add(m); });
  return [...set].sort().reverse();
}
function renderFinance() {
  const d = DEPT_MAP.finance;
  const months = financeMonths();
  if (!finMonthSel || !months.includes(finMonthSel)) finMonthSel = months[0];

  const rows = financeOfMonth(finMonthSel).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.id).localeCompare(String(a.id)));
  const t = summarize(rows);

  const rowsHtml = rows.length ? rows.map(f => `<div class="fin-row">
      <span class="f-type ${f.type === 'income' ? 'income' : 'expense'}">${f.type === 'income' ? '수입' : '지출'}</span>
      <div class="f-main">
        <div class="f-title">${esc(f.title)}${f.category ? ` <span class="chip chip-soft">${esc(f.category)}</span>` : ''}</div>
        <div class="f-sub">${f.date ? dateLabel(f.date) : ''}${f.memo ? ' · ' + esc(f.memo) : ''}</div>
      </div>
      <span class="f-amount ${f.type === 'income' ? 'income' : 'expense'}">${f.type === 'income' ? '+' : '-'}${won(f.amount)}원</span>
      <div class="fin-actions">
        <button type="button" class="icon-btn" data-action="edit-finance" data-id="${esc(f.id)}" aria-label="수정" style="width:28px;height:28px;font-size:12px">✏️</button>
        <button type="button" class="icon-btn del" data-action="del-finance" data-id="${esc(f.id)}" aria-label="삭제" style="width:28px;height:28px;font-size:12px">🗑️</button>
      </div>
    </div>`).join('') : `<div class="empty"><span class="e-emoji">🧾</span>${monthShort(finMonthSel)} 내역이 없어요.<br>아래 버튼으로 수입·지출을 추가해 보세요.</div>`;

  const monthOptions = months.map(m => `<option value="${m}"${m === finMonthSel ? ' selected' : ''}>${monthLabel(m)}</option>`).join('');
  const allMonthsWithData = months.filter(m => financeOfMonth(m).length > 0);
  const totalAll = summarize(state.finance);
  const summaryHtml = `<div class="month-summary">
      <div class="month-summary-row head"><span>월별 요약</span><span>수입</span><span>지출</span><span>순익</span></div>
      ${allMonthsWithData.map(m => { const s = summarize(financeOfMonth(m)); return `<div class="month-summary-row"><span>${monthLabel(m)}</span><span>${won(s.inc)}</span><span>${won(s.exp)}</span><span>${won(s.net)}</span></div>`; }).join('')}
      ${allMonthsWithData.length > 1 ? `<div class="month-summary-row" style="font-weight:800;border-top:1.3px solid var(--line2);border-radius:0"><span>전체 합계</span><span>${won(totalAll.inc)}</span><span>${won(totalAll.exp)}</span><span>${won(totalAll.net)}</span></div>` : ''}
    </div>`;

  return `${panelHead(d, `<span class="pill-count">${rows.length}건</span>`)}
    <div class="fin-top">
      <select class="month-select" id="finMonth" aria-label="월 선택">${monthOptions}</select>
      <button type="button" class="add-btn" data-action="add-finance" style="width:auto;margin-top:0;padding:10px 14px">＋ 내역 추가</button>
    </div>
    <div class="fin-stats">
      <div class="fin-stat income"><div class="f-label">수입</div><div class="f-value">${won(t.inc)}</div></div>
      <div class="fin-stat expense"><div class="f-label">지출</div><div class="f-value">${won(t.exp)}</div></div>
      <div class="fin-stat net ${t.net < 0 ? 'neg' : ''}"><div class="f-label">순익</div><div class="f-value">${won(t.net)}</div></div>
    </div>
    ${rowsHtml}
    ${summaryHtml}`;
}

/* ---------------- 일지 ---------------- */
function renderJournal() {
  const d = DEPT_MAP.journal;
  const list = [...state.journal].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.id).localeCompare(String(a.id)));
  const html = list.length ? list.map(j => {
    const dt = j.date ? parseISO(j.date) : null;
    return `<div class="j-row">
      <div class="j-date">
        <div class="j-m">${dt ? `${dt.getMonth() + 1}월` : ''}</div>
        <div class="j-d">${dt ? dt.getDate() : '-'}</div>
      </div>
      <div class="j-text">${esc(j.text)}</div>
      ${editDel('journal', j.id)}
    </div>`;
  }).join('') : `<div class="empty"><span class="e-emoji">📋</span>아직 작성된 일지가 없어요.<br>오늘 한 일을 한 줄로 남겨 보세요.</div>`;

  return `${panelHead(d, `<span class="pill-count">${list.length}건</span>`)}
    <div class="section-title">날짜별 작업 일지</div>
    ${html}
    <button type="button" class="add-btn" data-action="add-journal">＋ 오늘 일지 쓰기</button>`;
}

function renderPanel() {
  const el = document.getElementById('panel');
  const d = DEPT_MAP[state.activeTab] || DEPT_MAP.ceo;
  el.style.cssText = deptVars(d);
  let html = '';
  switch (state.activeTab) {
    case 'ceo': html = renderCeo(); break;
    case 'wedding': html = renderWedding(); break;
    case 'baby': html = renderBaby(); break;
    case 'blog': html = renderBlog(); break;
    case 'collab': html = renderCollab(); break;
    case 'care': html = renderCare(); break;
    case 'finance': html = renderFinance(); break;
    case 'journal': html = renderJournal(); break;
    default: html = renderCeo();
  }
  el.innerHTML = html;
}

/* ---------------- 모달 ---------------- */
function fieldValue(f) { return f.value === undefined || f.value === null ? '' : f.value; }
function normOpts(options) { return (options || []).map(o => (typeof o === 'string' ? { value: o, label: o } : o)); }
function renderField(f) {
  const id = 'fld_' + f.key;
  const v = fieldValue(f);
  let input = '';
  if (f.type === 'select') {
    input = `<select id="${id}" name="${esc(f.key)}">${normOpts(f.options).map(o => `<option value="${esc(o.value)}"${String(v) === String(o.value) ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
  } else if (f.type === 'textarea') {
    input = `<textarea id="${id}" name="${esc(f.key)}" placeholder="${esc(f.placeholder || '')}">${esc(v)}</textarea>`;
  } else {
    const t = f.type === 'number' ? 'number' : (f.type === 'date' ? 'date' : 'text');
    const extra = t === 'number' ? ' inputmode="numeric" step="1" min="0"' : '';
    input = `<input id="${id}" name="${esc(f.key)}" type="${t}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}"${extra} />`;
  }
  return `<div class="field"><label for="${id}">${esc(f.label)}${f.required ? ' *' : ''}</label>${input}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}</div>`;
}
function renderFields(fields) {
  const flat = [];
  let html = '';
  for (const f of fields) {
    if (f.type === 'row') {
      const inner = f.fields.map(c => { flat.push(c); return renderField(c); }).join('');
      html += `<div class="field-row">${inner}</div>`;
    } else {
      flat.push(f);
      html += renderField(f);
    }
  }
  modalFlatFields = flat;
  return html;
}
function openModal(cfg) {
  modalCfg = cfg;
  const backdrop = document.getElementById('modalBackdrop');
  const form = document.getElementById('modalForm');
  document.getElementById('modalTitle').textContent = cfg.title || '';
  const pal = cfg.palette || paletteOf(DEPT_MAP.ceo);
  form.style.setProperty('--c', pal.color);
  form.style.setProperty('--c2', pal.color2);
  form.style.setProperty('--c-shadow', pal.shadow);
  if (cfg.html) {
    modalFlatFields = [];
    form.innerHTML = cfg.html;
  } else {
    form.innerHTML = renderFields(cfg.fields || []) +
      `<div class="modal-actions"><button type="button" class="cancel" data-modal-close>취소</button><button type="submit">${esc(cfg.submitLabel || '저장')}</button></div>`;
  }
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  form.scrollTop = 0;
}
function closeModal() {
  document.getElementById('modalBackdrop').hidden = true;
  document.body.style.overflow = '';
  modalCfg = null;
}

/* ---------------- 추가/수정 폼들 ---------------- */
function openUploadModal(item) {
  openModal({
    title: item ? '업로드 일정 수정' : '업로드 일정 추가',
    palette: paletteOf(DEPT_MAP.ceo),
    fields: [
      { type: 'row', fields: [
        { key: 'date', label: '날짜', type: 'date', required: true, value: item ? item.date : todayISO() },
        { key: 'channel', label: '채널', type: 'select', options: [{ value: 'wedding', label: '💍 웨딩 계정' }, { value: 'baby', label: '👶 베이비 계정' }], value: item ? item.channel : 'baby' },
      ] },
      { key: 'title', label: '제목', type: 'text', required: true, placeholder: '예: 아기여권 만들러 가는 vlog', value: item ? item.title : '' },
      { key: 'memo', label: '메모', type: 'textarea', placeholder: '촬영·편집 포인트 등', value: item ? item.memo : '' },
    ],
    onSubmit(data) {
      if (item) { Object.assign(item, data); commit('일정을 수정했어요'); }
      else { state.uploads.push({ id: uid('u'), done: false, ...data }); commit('업로드 일정을 추가했어요'); }
    },
  });
}

function openContentModal(kind, item) {
  const d = DEPT_MAP[kind];
  const isW = kind === 'wedding';
  const types = isW ? ['릴스', '피드', '스토리', '시딩', '기타'] : ['릴스', '피드', '스토리', '공구', '이벤트', '기타'];
  openModal({
    title: (item ? '수정 · ' : '추가 · ') + d.label,
    palette: paletteOf(d),
    fields: [
      { key: 'title', label: '제목', type: 'text', required: true, placeholder: isW ? '예: 루클라비 평택 웨딩홀 리뷰' : '예: 캐리부 아이템 소개 릴스', value: item ? item.title : '' },
      { type: 'row', fields: [
        { key: 'type', label: '유형', type: 'select', options: types, value: item ? item.type : '릴스' },
        { key: 'status', label: '상태', type: 'select', options: CONTENT_STATUS, value: item ? item.status : '예정' },
      ] },
      { key: 'date', label: '날짜', type: 'date', value: item ? item.date : '' },
      { key: 'memo', label: '메모', type: 'textarea', placeholder: '후킹 포인트·콘티·링크 등', value: item ? item.memo : '' },
    ],
    onSubmit(data) {
      if (item) { Object.assign(item, data); commit('수정했어요'); }
      else { state[kind].push({ id: uid(kind[0]), ...data }); commit(d.label + '에 추가했어요'); }
    },
  });
}

function openGongguModal(item) {
  const d = DEPT_MAP.baby;
  openModal({
    title: item ? '공구 수정' : '공구 추가',
    palette: paletteOf(d),
    fields: [
      { key: 'name', label: '공구 이름', type: 'text', required: true, placeholder: '예: 에디슨 식기&턱받이', value: item ? item.name : '' },
      { type: 'row', fields: [
        { key: 'date', label: '공구 일정', type: 'date', value: item ? item.date : '' },
        { key: 'status', label: '진행상태', type: 'select', options: GONGGU_STATUS, value: item ? item.status : '예정' },
      ] },
      { type: 'row', fields: [
        { key: 'fee', label: '수수료 (%)', type: 'text', placeholder: '예: 10', value: item ? item.fee : '' },
        { key: 'link', label: '링크', type: 'text', placeholder: 'https://...', value: item ? item.link : '' },
      ] },
      { key: 'memo', label: '메모', type: 'textarea', placeholder: '업체·정산 조건 등', value: item ? item.memo : '' },
    ],
    onSubmit(data) {
      if (data.link && !/^https?:\/\//i.test(data.link)) data.link = 'https://' + data.link;
      if (item) { Object.assign(item, data); commit('공구를 수정했어요'); }
      else { state.gonggu.push({ id: uid('g'), ...data }); commit('공구를 추가했어요'); }
    },
  });
}

function openBlogModal(item) {
  const d = DEPT_MAP.blog;
  openModal({
    title: item ? '글감 수정' : '글감 추가',
    palette: paletteOf(d),
    fields: [
      { key: 'title', label: '제목', type: 'text', required: true, placeholder: '예: 올림픽공원 리코브 사우나 후기', value: item ? item.title : '' },
      { type: 'row', fields: [
        { key: 'status', label: '상태', type: 'select', options: BLOG_STATUS, value: item ? item.status : '소재' },
        { key: 'deadline', label: '마감일', type: 'date', value: item ? item.deadline : '' },
      ] },
      { key: 'memo', label: '메모', type: 'textarea', placeholder: '체험단 조건·키워드 등', value: item ? item.memo : '' },
    ],
    onSubmit(data) {
      if (item) { Object.assign(item, data); commit('글감을 수정했어요'); }
      else { state.blog.push({ id: uid('b'), ...data }); commit('글감을 추가했어요'); }
    },
  });
}

function openCollabModal(item) {
  const d = DEPT_MAP.collab;
  openModal({
    title: item ? '협업 수정' : '협업 추가',
    palette: paletteOf(d),
    fields: [
      { key: 'brand', label: '브랜드명', type: 'text', required: true, placeholder: '예: 브랜드명 또는 업체명', value: item ? item.brand : '' },
      { type: 'row', fields: [
        { key: 'channel', label: '채널', type: 'text', placeholder: '예: 웨딩 계정', value: item ? item.channel : '' },
        { key: 'amount', label: '단가 (원)', type: 'number', placeholder: '0', value: item ? item.amount : '' },
      ] },
      { type: 'row', fields: [
        { key: 'paid', label: '정산여부', type: 'select', options: COLLAB_PAID, value: item ? item.paid : '미정' },
        { key: 'deadline', label: '마감일', type: 'date', value: item ? item.deadline : '' },
      ] },
      { key: 'memo', label: '메모', type: 'textarea', placeholder: '작업 범위·조건 등', value: item ? item.memo : '' },
    ],
    onSubmit(data) {
      if (item) { Object.assign(item, data); commit('협업을 수정했어요'); }
      else { state.collab.push({ id: uid('k'), ...data }); commit('협업을 추가했어요'); }
    },
  });
}

function openCareModal(item) {
  const d = DEPT_MAP.care;
  openModal({
    title: item ? '고객 수정' : '고객 추가',
    palette: paletteOf(d),
    fields: [
      { type: 'row', fields: [
        { key: 'name', label: '이름', type: 'text', required: true, placeholder: '예: 김신부님', value: item ? item.name : '' },
        { key: 'stage', label: '진행단계', type: 'select', options: CARE_STAGE, value: item ? item.stage : '진행중' },
      ] },
      { key: 'memo', label: '메모', type: 'textarea', placeholder: '상담 내용·주의사항 등', value: item ? item.memo : '' },
    ],
    onSubmit(data) {
      if (item) { Object.assign(item, data); commit('고객 정보를 수정했어요'); }
      else { state.care.push({ id: uid('p'), checklist: [], ...data }); commit('고객을 추가했어요'); }
    },
  });
}

function openCareCheckModal(care, item) {
  const d = DEPT_MAP.care;
  openModal({
    title: item ? '체크 항목 수정' : '체크 항목 추가',
    palette: paletteOf(d),
    submitLabel: '추가',
    fields: [{ key: 'text', label: `${care.name} 체크리스트`, type: 'text', required: true, placeholder: '예: 12/20 스튜디오 촬영', value: item ? item.text : '' }],
    onSubmit(data) {
      if (!care.checklist) care.checklist = [];
      care.checklist.push({ id: uid('k'), text: data.text, done: false });
      commit('체크 항목을 추가했어요');
    },
  });
}

function openFinanceModal(item) {
  const d = DEPT_MAP.finance;
  const defaultDate = finMonthSel && finMonthSel !== currentMonthKey() ? finMonthSel + '-01' : todayISO();
  openModal({
    title: item ? '내역 수정' : '수입·지출 내역 추가',
    palette: paletteOf(d),
    fields: [
      { type: 'row', fields: [
        { key: 'type', label: '구분', type: 'select', options: [{ value: 'income', label: '수입' }, { value: 'expense', label: '지출' }], value: item ? item.type : 'income' },
        { key: 'date', label: '날짜', type: 'date', required: true, value: item ? item.date : defaultDate },
      ] },
      { key: 'title', label: '항목', type: 'text', required: true, placeholder: '예: 광고 협찬금 / 소품 구입', value: item ? item.title : '' },
      { type: 'row', fields: [
        { key: 'category', label: '카테고리 · 부서', type: 'select', options: [{ value: '', label: '선택 없음' }, ...FINANCE_CATEGORIES], value: item ? (item.category || '') : '' },
        { key: 'amount', label: '금액 (원)', type: 'number', required: true, placeholder: '0', value: item ? item.amount : '' },
      ] },
      { key: 'memo', label: '메모', type: 'textarea', placeholder: '거래처·결제수단 등', value: item ? item.memo : '' },
    ],
    onSubmit(data) {
      if (item) { Object.assign(item, data); }
      else { state.finance.push({ id: uid('f'), ...data }); }
      if (data.date) finMonthSel = String(data.date).slice(0, 7);
      commit(item ? '내역을 수정했어요' : '내역을 추가했어요');
    },
  });
}

function openJournalModal(item) {
  const d = DEPT_MAP.journal;
  openModal({
    title: item ? '일지 수정' : '오늘 일지 쓰기',
    palette: paletteOf(d),
    fields: [
      { key: 'date', label: '날짜', type: 'date', required: true, value: item ? item.date : todayISO() },
      { key: 'text', label: '오늘 한 일', type: 'textarea', required: true, placeholder: '예: 루클라비 평택 리뷰 업로드 완료!', value: item ? item.text : '' },
    ],
    onSubmit(data) {
      if (item) { Object.assign(item, data); commit('일지를 수정했어요'); }
      else { state.journal.push({ id: uid('j'), ...data }); commit('일지를 남겼어요'); }
    },
  });
}

/* ---------------- 꺼벙이에게 요청 모달 ---------------- */
const REQUEST_IDEAS = [
  '🎬 오늘 올릴 릴스 콘티랑 캡션 써줘',
  '📅 이번 주 업로드 일정 정리해줘',
  '💌 신부님께 보낼 답장 초안 써줘',
  '📝 이 웨딩홀 리뷰 블로그 글 써줘',
  '🎵 입장곡 음원 편집해줘',
  '🔍 이 가격 비교해줘',
];
function openRequestModal() {
  openModal({
    title: '꺼벙이에게 요청',
    palette: paletteOf(DEPT_MAP.ceo),
    html: `<p class="req-intro">여기 스튜디오에 없는 일도 <b>꺼벙이(비서)</b>에게 채팅으로 말만 걸면 척척 해줘요.<br>아래 문구를 눌러 복사한 뒤, 채팅에 붙여 보내세요!</p>
      <div class="req-list">${REQUEST_IDEAS.map(t => `<button type="button" class="req-item" data-copy="${esc(t)}"><span>${esc(t)}</span><span class="copy">복사</span></button>`).join('')}</div>
      <div class="req-note">💡 <b>기록 저장 안내</b> — 이 스튜디오의 기록은 지금 보고 있는 이 브라우저에만 저장돼요.<br>사파리 · 홈 화면 아이콘 · 채팅 링크는 각각 저장 공간이 달라서 서로 안 보일 수 있어요. 기기를 바꾸기 전엔 아래 <b>백업(JSON)</b>을 받아 두세요.</div>
      <div class="modal-actions"><button type="button" class="cancel" data-modal-close style="flex:1">닫기</button></div>`,
  });
}

function copyText(text) {
  const done = () => toast('복사됐어요! 채팅에 붙여 보내세요');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else fallbackCopy(text, done);
}
function fallbackCopy(text, cb) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    cb();
  } catch (e) { toast('복사가 안 됐어요. 문구를 직접 적어 보내 주세요'); }
}

/* ---------------- 패널 이벤트 ---------------- */
function findById(kind, id) {
  const key = { upload: 'uploads', wedding: 'wedding', baby: 'baby', gonggu: 'gonggu', blog: 'blog', collab: 'collab', care: 'care', finance: 'finance', journal: 'journal' }[kind];
  return (state[key] || []).find(x => x.id === id);
}
function deleteById(kind, id) {
  const key = { upload: 'uploads', wedding: 'wedding', baby: 'baby', gonggu: 'gonggu', blog: 'blog', collab: 'collab', care: 'care', finance: 'finance', journal: 'journal' }[kind];
  const arr = state[key] || [];
  const i = arr.findIndex(x => x.id === id);
  if (i >= 0) arr.splice(i, 1);
}

const DELETE_LABEL = { upload: '업로드 일정', wedding: '웨딩 콘텐츠', baby: '베이비 콘텐츠', gonggu: '공구', blog: '글감', collab: '협업', care: '고객', finance: '내역', journal: '일지' };

function handlePanelClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const a = btn.dataset.action;
  const id = btn.dataset.id;
  const cid = btn.dataset.cid;

  if (a === 'add-upload') return openUploadModal(null);
  if (a === 'add-wedding') return openContentModal('wedding', null);
  if (a === 'add-baby') return openContentModal('baby', null);
  if (a === 'add-gonggu') return openGongguModal(null);
  if (a === 'add-blog') return openBlogModal(null);
  if (a === 'add-collab') return openCollabModal(null);
  if (a === 'add-care') return openCareModal(null);
  if (a === 'add-finance') return openFinanceModal(null);
  if (a === 'add-journal') return openJournalModal(null);

  if (a === 'toggle-upload') {
    const it = findById('upload', id);
    if (it) { it.done = !it.done; commit(it.done ? '완료! ✔' : '완료 취소했어요'); }
    return;
  }
  if (a === 'toggle-care-check') {
    const care = findById('care', id);
    const k = care && care.checklist.find(x => x.id === cid);
    if (k) { k.done = !k.done; commit(k.done ? '체크 완료! ✔' : '체크 취소했어요'); }
    return;
  }
  if (a === 'add-care-check') {
    const care = findById('care', id);
    if (care) openCareCheckModal(care);
    return;
  }
  if (a === 'del-care-check') {
    const care = findById('care', id);
    if (care) { care.checklist = care.checklist.filter(x => x.id !== cid); commit('체크 항목을 삭제했어요'); }
    return;
  }

  if (a.startsWith('edit-')) {
    const kind = a.slice(5);
    const item = findById(kind, id);
    if (!item) return;
    if (kind === 'upload') return openUploadModal(item);
    if (kind === 'wedding' || kind === 'baby') return openContentModal(kind, item);
    if (kind === 'gonggu') return openGongguModal(item);
    if (kind === 'blog') return openBlogModal(item);
    if (kind === 'collab') return openCollabModal(item);
    if (kind === 'care') return openCareModal(item);
    if (kind === 'finance') return openFinanceModal(item);
    if (kind === 'journal') return openJournalModal(item);
    return;
  }
  if (a.startsWith('del-')) {
    const kind = a.slice(4);
    const item = findById(kind, id);
    if (!item) return;
    const name = item.title || item.name || item.brand || '';
    if (!window.confirm(`${DELETE_LABEL[kind] || '항목'}${name ? ` '${name}'` : ''}을(를) 삭제할까요?`)) return;
    deleteById(kind, id);
    commit('삭제했어요');
  }
}

function handlePanelChange(e) {
  const sel = e.target.closest('.status-select');
  if (sel) {
    const kind = sel.dataset.kind;
    const item = findById(kind, sel.dataset.id);
    if (!item) return;
    if (kind === 'care') item.stage = sel.value;
    else if (kind === 'collab') item.paid = sel.value;
    else item.status = sel.value;
    commit('상태를 변경했어요');
    return;
  }
  if (e.target.id === 'finMonth') {
    finMonthSel = e.target.value;
    renderPanel();
  }
}

/* ---------------- 백업 · 초기화 ---------------- */
function exportBackup() {
  try {
    const data = JSON.stringify(state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ppagji-studio-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('백업 파일을 내려받았어요');
  } catch (e) { toast('백업을 만들지 못했어요'); }
}
function importBackupFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('bad');
      const keys = ['uploads', 'wedding', 'baby', 'gonggu', 'blog', 'collab', 'care', 'finance', 'journal'];
      if (!keys.some(k => Array.isArray(parsed[k]))) throw new Error('bad');
      if (!window.confirm('지금 기록을 백업 파일 내용으로 덮어쓸까요?')) return;
      state = mergeState(parsed);
      applyFinanceSeeds(state);
      finMonthSel = null;
      saveState();
      updateMap(); updateTabs(); renderPanel();
      toast('백업을 불러왔어요');
    } catch (e) { toast('백업 파일을 읽지 못했어요'); }
  };
  reader.readAsText(file);
}
function resetAll() {
  if (!window.confirm('모든 기록을 처음 상태로 되돌릴까요?\n(지금까지 추가·수정한 내용은 사라져요)')) return;
  state = initialData();
  finMonthSel = null;
  saveState();
  updateMap(); updateTabs(); renderPanel();
  toast('처음 상태로 되돌렸어요');
}

/* ---------------- 초기화 ---------------- */
function init() {
  state = loadState();
  buildMap();
  buildTabs();
  updateMap();
  updateTabs();
  renderPanel();

  document.getElementById('btnFinance').addEventListener('click', () => selectTab('finance', { scroll: true }));
  document.getElementById('btnRequest').addEventListener('click', openRequestModal);
  document.getElementById('panel').addEventListener('click', handlePanelClick);
  document.getElementById('panel').addEventListener('change', handlePanelChange);

  const modalForm = document.getElementById('modalForm');
  modalForm.addEventListener('submit', (e) => {
    if (!modalCfg || modalCfg.html) { e.preventDefault(); return; }
    e.preventDefault();
    const fd = new FormData(modalForm);
    const data = {};
    for (const f of modalFlatFields) data[f.key] = String(fd.get(f.key) ?? '').trim();
    const missing = modalFlatFields.find(f => f.required && !data[f.key]);
    if (missing) {
      toast(`'${missing.label}'을(를) 입력해 주세요`);
      const el = modalForm.querySelector(`[name="${missing.key}"]`);
      if (el) el.focus();
      return;
    }
    const cfg = modalCfg;
    cfg.onSubmit(data);
    if (modalCfg) closeModal();
  });
  modalForm.addEventListener('click', (e) => {
    if (e.target.closest('[data-modal-close]')) { closeModal(); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) copyText(cp.dataset.copy);
  });
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.getElementById('modalBackdrop').hidden) closeModal();
  });

  document.getElementById('btnBackup').addEventListener('click', exportBackup);
  document.getElementById('btnImport').addEventListener('click', () => document.getElementById('fileImport').click());
  document.getElementById('fileImport').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (f) importBackupFile(f);
  });
  document.getElementById('btnReset').addEventListener('click', resetAll);
}

document.addEventListener('DOMContentLoaded', init);
