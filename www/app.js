/* Do It — habit tracker. Original app code. */
(() => {
'use strict';

/* ---------- utils ---------- */
const KEY = 'doit-v2', OLD_KEY = 'doit-v1', $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const SW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">';
const SWF = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none">';
const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseD = k => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const todayK = () => dkey(new Date());
const addDays = (k, n) => { const d = parseD(k); d.setDate(d.getDate() + n); return dkey(d); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

const COLORS = [
  { key: 'lavender', name: 'Lavender', hex: '#8B7CF6', soft: 'rgba(139,124,246,.18)' },
  { key: 'sky', name: 'Sky', hex: '#4DA8F8', soft: 'rgba(77,168,248,.18)' },
  { key: 'mint', name: 'Mint', hex: '#3ECF8E', soft: 'rgba(62,207,142,.17)' },
  { key: 'amber', name: 'Amber', hex: '#F5B73F', soft: 'rgba(245,183,63,.18)' },
  { key: 'coral', name: 'Coral', hex: '#FF7A6B', soft: 'rgba(255,122,107,.18)' },
  { key: 'rose', name: 'Rose', hex: '#F472B6', soft: 'rgba(244,114,182,.18)' },
  { key: 'teal', name: 'Teal', hex: '#2DD4BF', soft: 'rgba(45,212,191,.17)' },
  { key: 'indigo', name: 'Indigo', hex: '#6C7BFF', soft: 'rgba(108,123,255,.18)' },
  { key: 'peach', name: 'Peach', hex: '#FF9F6B', soft: 'rgba(255,159,107,.18)' },
  { key: 'lime', name: 'Lime', hex: '#A3E635', soft: 'rgba(163,230,53,.16)' }
];
const ACCENTS = [
  { key: 'lavender', hex: '#8B7CF6' }, { key: 'mint', hex: '#3ECF8E' }, { key: 'coral', hex: '#FF7A6B' }, { key: 'amber', hex: '#F5B73F' },
  { key: 'sky', hex: '#4DA8F8' }, { key: 'rose', hex: '#F472B6' }, { key: 'teal', hex: '#2DD4BF' }, { key: 'mono', hex: '#E9E7E2' }
];
const UNITS = [['times', 'Times'], ['min', 'Minutes'], ['pages', 'Pages'], ['glasses', 'Glasses'], ['ml', 'ml'], ['steps', 'Steps'], ['hours', 'Hours']];
const UNIT_NAME = { times: '', min: 'min', pages: 'pages', glasses: 'glasses', ml: 'ml', steps: 'steps', hours: 'hours' };
const SECTIONS = [['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening'], ['anytime', 'Anytime']];
const SECTION_NAME = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', anytime: 'Anytime' };
const ICONS = ['⭐','💧','🧘','📖','🏃','🚶','🏋️','😴','🛌','✍️','📝','🎯','💊','🥗','🍎','🍬','📵','🧹','💰','💻','🎸','🎨','🌅','🦷','🧴','☀️','🌙','🚴','🏊','🧠','🙏','📚','🎧','🛒','🍳','🧺','🐶','🌱','⏰','☕','🚭','💪','🪥','🧊','🪴','📔','🚰','🧘‍♀️','🏅','🚫'];
const DOW1 = ['M', 'T', 'W', 'T', 'F', 'S', 'S']; // display order: Mon..Sun via day index [1,2,3,4,5,6,0]

const I = {
  plus: SW + '<path d="M12 5v14M5 12h14"/></svg>',
  check: SW + '<path d="M5 12.5l4.6 4.6L19 7.5"/></svg>',
  x: SW + '<path d="M6 6l12 12M18 6L6 18"/></svg>',
  gear: SW + '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  clock: SW + '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  cal: SW + '<rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  chart: SW + '<path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/></svg>',
  trophy: SW + '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5v1.5A3 3 0 0 0 8 10.5M16 6h3v1.5a3 3 0 0 1-3 3M12 13v3M8.5 20h7M10 16h4v4h-4z"/></svg>',
  timer: SW + '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.4 2M9.5 2.5h5M19 7l1.5-1.5"/></svg>',
  sun: SW + '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/></svg>',
  chevL: SW + '<path d="M14.5 5l-7 7 7 7"/></svg>',
  chevR: SW + '<path d="M9.5 5l7 7-7 7"/></svg>',
  trash: SW + '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/></svg>',
  dots: SWF + '<circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>',
  pencil: SW + '<path d="M4 20l4.2-1 10.4-10.4a2.2 2.2 0 0 0-3.1-3.1L5.1 15.9 4 20z"/><path d="M13.8 7.2l3.1 3.1"/></svg>',
  play: SWF + '<path d="M8 5.5v13l11-6.5z"/></svg>',
  pause: SWF + '<rect x="7" y="5" width="3.6" height="14" rx="1.3"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.3"/></svg>',
  reset: SW + '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 5v4h4"/></svg>',
  download: SW + '<path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M5 20h14"/></svg>',
  upload: SW + '<path d="M12 16V5M7.5 9L12 4.5 16.5 9M5 20h14"/></svg>',
  info: SW + '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.4"/></svg>'
};

function colorMeta(key) { return COLORS.find(c => c.key === key) || COLORS[0]; }
const colorOf = h => colorMeta(h.color).hex;
const colorSoftOf = h => colorMeta(h.color).soft;

function fmtDate(k) { return parseD(k).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); }
function fmtShort(k) { return parseD(k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); }
function fmtMonth(ym) { const p = ym.split('-').map(Number); return new Date(p[0], p[1] - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }); }
function timeAgo(ts) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60); if (m < 60) return m + 'm ago';
  const h = Math.round(m / 60); if (h < 24) return h + 'h ago';
  return Math.round(h / 24) + 'd ago';
}

/* ---------- state ---------- */
function defaultState() {
  return {
    v: 2, onboarded: false,
    profile: { name: '' },
    settings: { theme: 'dark', accent: 'lavender', haptics: true, anim: true },
    habits: [], logs: {}, notes: {}, challenges: [], reminderIds: []
  };
}
function normalize(s) {
  const d = defaultState();
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
  s = Object.assign(d, s);
  if (!s.settings || typeof s.settings !== 'object' || Array.isArray(s.settings)) s.settings = {};
  s.settings = Object.assign(defaultState().settings, s.settings);
  if (!s.profile || typeof s.profile !== 'object' || Array.isArray(s.profile)) s.profile = {};
  s.profile = Object.assign({ name: '' }, s.profile);
  s.profile.name = String(s.profile.name == null ? '' : s.profile.name).slice(0, 30);
  if (!Array.isArray(s.habits)) s.habits = [];
  s.habits = s.habits.filter(h => h && typeof h === 'object');
  if (!Array.isArray(s.challenges)) s.challenges = [];
  s.challenges = s.challenges.filter(c => c && typeof c === 'object');
  if (!Array.isArray(s.reminderIds)) s.reminderIds = [];
  if (!s.logs || typeof s.logs !== 'object' || Array.isArray(s.logs)) s.logs = {};
  if (!s.notes || typeof s.notes !== 'object' || Array.isArray(s.notes)) s.notes = {};
  Object.keys(s.logs).forEach(k => {
    const day = s.logs[k];
    if (!day || typeof day !== 'object' || Array.isArray(day)) { delete s.logs[k]; return; }
    Object.keys(day).forEach(id => {
      const l = day[id];
      if (!l || typeof l !== 'object') { delete day[id]; return; }
      l.v = Math.max(0, Math.round(Number(l.v) || 0));
      l.ts = Number(l.ts) || 0;
    });
  });
  if (!['dark', 'light', 'amoled'].includes(s.settings.theme)) s.settings.theme = 'dark';
  if (!ACCENTS.some(a => a.key === s.settings.accent)) s.settings.accent = 'lavender';
  s.settings.haptics = s.settings.haptics !== false;
  s.settings.anim = s.settings.anim !== false;
  s.habits.forEach((h, i) => {
    if (!h.id) h.id = uid();
    h.id = String(h.id);
    h.type = ['good', 'bad', 'task'].includes(h.type) ? h.type : 'good';
    h.name = String(h.name || 'Habit').slice(0, 40);
    h.icon = h.icon || '⭐';
    if (!COLORS.some(c => c.key === h.color)) h.color = COLORS[i % COLORS.length].key;
    const gnum = Number(h.goal);
    h.goal = clamp(Number.isFinite(gnum) ? Math.round(gnum) : (h.type === 'bad' ? 0 : 1), h.type === 'bad' ? 0 : 1, 9999);
    h.unit = UNIT_NAME.hasOwnProperty(h.unit) ? h.unit : 'times';
    if (!Array.isArray(h.days) || !h.days.length) h.days = [0, 1, 2, 3, 4, 5, 6];
    h.days = h.days.map(Number).filter(n => n >= 0 && n <= 6);
    if (!h.days.length) h.days = [0, 1, 2, 3, 4, 5, 6];
    h.section = SECTION_NAME[h.section] ? h.section : 'anytime';
    h.reminder = /^\d{2}:\d{2}$/.test(h.reminder || '') ? h.reminder : '';
    h.createdAt = /^\d{4}-\d{2}-\d{2}$/.test(h.createdAt || '') ? h.createdAt : todayK();
    h.archivedAt = /^\d{4}-\d{2}-\d{2}$/.test(h.archivedAt || '') ? h.archivedAt : null;
    if (typeof h.order !== 'number') h.order = i;
  });
  s.challenges.forEach((c, i) => {
    if (!c.id) c.id = uid();
    c.id = String(c.id);
    c.name = String(c.name || 'Challenge').slice(0, 40);
    c.badge = c.badge || '🏅';
    c.habitIds = Array.isArray(c.habitIds) ? c.habitIds.map(String) : [];
    c.target = clamp(parseInt(c.target, 10) || 7, 1, 3650);
    c.createdAt = /^\d{4}-\d{2}-\d{2}$/.test(c.createdAt || '') ? c.createdAt : todayK();
    c.earnedAt = /^\d{4}-\d{2}-\d{2}$/.test(c.earnedAt || '') ? c.earnedAt : null;
  });
  return s;
}
function migrateV1() {
  let old = null;
  try { old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null'); } catch (e) { old = null; }
  if (!old || !old.tasks || typeof old.tasks !== 'object') return null;
  const s = defaultState(); s.onboarded = true;
  const st = old.set || {};
  if (st.name) s.profile.name = String(st.name).slice(0, 30);
  if (['dark', 'light', 'amoled'].includes(st.theme)) s.settings.theme = st.theme;
  s.settings.haptics = st.vib !== false;
  const palMap = { lavender: 'lavender', crimson: 'coral', sunrise: 'amber', forest: 'mint', ocean: 'sky', rose: 'rose', mono: 'mono' };
  if (palMap[st.pal]) s.settings.accent = palMap[st.pal];
  const map = {}; let order = 0;
  Object.keys(old.tasks).sort().forEach(k => {
    const arr = old.tasks[k]; if (!Array.isArray(arr)) return;
    arr.forEach(t => {
      if (!t || typeof t.t !== 'string') return;
      const name = t.t.trim().slice(0, 40); if (!name) return;
      let h = map[name];
      if (!h) {
        h = { id: 't' + uid(), name, icon: '✅', color: COLORS[order % COLORS.length].key, type: 'task', goal: 1, unit: 'times',
          days: [0, 1, 2, 3, 4, 5, 6], reminder: '', section: 'anytime', createdAt: k, archivedAt: null, order: order++ };
        map[name] = h; s.habits.push(h);
      }
      if (h.createdAt > k) h.createdAt = k;
      if (t.s === 2) { s.logs[k] = s.logs[k] || {}; s.logs[k][h.id] = { v: 1, ts: Date.now() }; }
    });
  });
  return s;
}
function initState() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
  if (s && typeof s === 'object') return normalize(s);
  const mig = migrateV1();
  return normalize(mig || defaultState());
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
let state = initState();
save();
let tab = 'today';
let lastTab = null;
let calMonth = todayK().slice(0, 7);
let calSel = todayK();

/* ---------- theme / feedback ---------- */
function applyTheme() {
  const r = document.documentElement, s = state.settings;
  r.dataset.theme = s.theme;
  r.dataset.accent = s.accent;
  r.dataset.anim = s.anim ? 'on' : 'off';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) { const bg = getComputedStyle(r).getPropertyValue('--bg').trim(); if (bg) meta.content = bg; }
}
const hapticsPlugin = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics) || null;
const notifPlugin = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
function hap(kind) {
  if (!state.settings.haptics) return;
  try {
    const h = hapticsPlugin();
    if (h) {
      let p;
      if (kind === 'success') p = h.notification({ type: 'SUCCESS' });
      else if (kind === 'warning') p = h.notification({ type: 'WARNING' });
      else if (kind === 'error') p = h.notification({ type: 'ERROR' });
      else if (kind === 'selection') p = h.selectionChanged ? h.selectionChanged() : h.impact({ style: 'LIGHT' });
      else if (kind === 'medium') p = h.impact({ style: 'MEDIUM' });
      else if (kind === 'heavy') p = h.impact({ style: 'HEAVY' });
      else p = h.impact({ style: 'LIGHT' });
      if (p && p.catch) p.catch(() => {});
    } else if (navigator.vibrate) {
      navigator.vibrate(kind === 'success' ? [14, 40, 26] : kind === 'warning' ? [18, 40, 18] : 8);
    }
  } catch (e) {}
}
let audioCtx = null;
function unlockAudio() { try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) {} }
function chime(notes) {
  try {
    unlockAudio(); if (!audioCtx) return;
    const t0 = audioCtx.currentTime;
    (notes || [[880, 0, .32], [1174.66, .16, .4], [1318.5, .34, .6]]).forEach(n => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t0 + n[1]);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + n[1] + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + n[2]);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t0 + n[1]); o.stop(t0 + n[1] + n[2] + 0.05);
    });
  } catch (e) {}
}
let toastTimer = null;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.dataset.msg = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function burst(x, y, color) {
  if (!state.settings.anim) return;
  const col = color || getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#8B7CF6';
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('i'); el.className = 'burst-dot';
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.background = col;
    document.body.appendChild(el);
    const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.6;
    const dist = 26 + Math.random() * 40;
    const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 12;
    try {
      const a = el.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0)`, opacity: 0 }
      ], { duration: 480 + Math.random() * 220, easing: 'cubic-bezier(.16,.8,.3,1)' });
      a.onfinish = () => el.remove();
    } catch (e) { el.remove(); }
  }
}

/* ---------- data helpers ---------- */
const habitById = id => state.habits.find(h => h.id === id);
const byOrder = (a, b) => (a.order || 0) - (b.order || 0);
const getLog = (k, id) => (state.logs[k] && state.logs[k][id]) || null;

function scheduledOn(h, k) {
  if (!h || h.type === 'task') return false;
  if (h.createdAt > k) return false;
  if (h.archivedAt && k >= h.archivedAt) return false;
  return h.days.includes(parseD(k).getDay());
}
function isDone(h, log) {
  if (!log || !h) return false;
  if (h.type === 'good') return (log.v || 0) >= h.goal;
  if (h.type === 'bad') return (log.v || 0) <= h.goal;
  return (log.v || 0) >= 1;
}
function setLog(k, id, patch) {
  if (!state.logs[k] || typeof state.logs[k] !== 'object') state.logs[k] = {};
  const prev = state.logs[k][id] || { v: 0, ts: 0 };
  state.logs[k][id] = Object.assign({}, prev, patch, { ts: Date.now() });
}
function removeLog(k, id) {
  if (state.logs[k]) { delete state.logs[k][id]; if (!Object.keys(state.logs[k]).length) delete state.logs[k]; }
}
function getNote(k, id) { const n = state.notes[k + '|' + id]; return n && typeof n.text === 'string' ? n.text : ''; }
function setNote(k, id, text) {
  const key = k + '|' + id;
  if (!text || !String(text).trim()) { delete state.notes[key]; return; }
  state.notes[key] = { text: String(text).slice(0, 600), ts: Date.now() };
}
function toggleCheck(h, k) {
  const log = getLog(k, h.id);
  if (h.type === 'good') {
    if (!log || (log.v || 0) < h.goal) { setLog(k, h.id, { v: Math.min(h.goal, (log ? log.v || 0 : 0) + 1) }); return true; }
    removeLog(k, h.id); return false;
  }
  if (h.type === 'bad') {
    if (!log) { setLog(k, h.id, { v: 0 }); return true; }
    removeLog(k, h.id); return false;
  }
  if (!log || (log.v || 0) < 1) { setLog(k, h.id, { v: 1 }); return true; }
  removeLog(k, h.id); return false;
}
function getDayStats(k) {
  const hs = state.habits.filter(h => scheduledOn(h, k));
  let done = 0;
  hs.forEach(h => { if (isDone(h, getLog(k, h.id))) done++; });
  return { total: hs.length, done, pct: hs.length ? Math.round((done / hs.length) * 100) : null };
}
function taskDoneEver(h) {
  for (const d in state.logs) { const l = state.logs[d] && state.logs[d][h.id]; if (l && (l.v || 0) >= 1) return true; }
  return false;
}
function tasksForDay(k) {
  const tk = todayK();
  return state.habits.filter(h => {
    if (h.type !== 'task') return false;
    if (getLog(k, h.id)) return true;
    if (h.archivedAt) return false;
    return k === tk && !taskDoneEver(h);
  }).sort(byOrder);
}
function unitsTxt(h) { return UNIT_NAME[h.unit] || ''; }
function goalTxt(h) {
  if (h.type === 'bad') return 'limit ' + h.goal + '/day';
  const u = unitsTxt(h);
  const count = h.goal > 1 ? h.goal + ' ' + (u || 'times') : (u ? h.goal + ' ' + u : '1');
  return count;
}
function logTxt(h, log) {
  const v = log ? log.v || 0 : 0;
  if (h.type === 'good') return v + '/' + h.goal + (unitsTxt(h) && h.unit !== 'times' ? ' ' + unitsTxt(h) : '');
  if (h.type === 'bad') return v ? v + ' slip' + (v === 1 ? '' : 's') + ' · ' + goalTxt(h) : goalTxt(h);
  return isDone(h, log) ? 'Done' : 'To-do';
}
function scheduleTxt(h) {
  if (h.type === 'task') return 'One-time to-do';
  const d = h.days || [];
  if (d.length === 7) return 'Every day';
  if (d.length === 5 && [1, 2, 3, 4, 5].every(x => d.includes(x))) return 'Weekdays';
  if (d.length === 2 && d.includes(0) && d.includes(6)) return 'Weekends';
  return [1, 2, 3, 4, 5, 6, 0].filter(x => d.includes(x)).map(x => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x]).join(', ');
}

/* streaks */
function habitCurrentStreak(h) {
  if (!h || h.type === 'task') return 0;
  let k = todayK(), n = 0, guard = 0;
  if (scheduledOn(h, k) && !isDone(h, getLog(k, h.id))) k = addDays(k, -1);
  while (guard++ < 900 && k >= h.createdAt) {
    if (scheduledOn(h, k)) {
      if (isDone(h, getLog(k, h.id))) n++; else break;
    }
    k = addDays(k, -1);
  }
  return n;
}
function habitBestStreak(h) {
  if (!h || h.type === 'task') return 0;
  const tk = todayK();
  let end = h.archivedAt ? addDays(h.archivedAt, -1) : tk;
  if (end > tk) end = tk;
  if (end < h.createdAt) return 0;
  let k = h.createdAt, cur = 0, best = 0, guard = 0;
  while (k <= end && guard++ < 1600) {
    if (scheduledOn(h, k)) {
      if (isDone(h, getLog(k, h.id))) { cur++; if (cur > best) best = cur; } else cur = 0;
    }
    k = addDays(k, 1);
  }
  return best;
}
function habitSuccess(h, days) {
  let total = 0, done = 0; const end = todayK();
  for (let i = days - 1; i >= 0; i--) {
    const k = addDays(end, -i);
    if (!scheduledOn(h, k)) continue;
    total++; if (isDone(h, getLog(k, h.id))) done++;
  }
  return { total, done, pct: total ? Math.round((done / total) * 100) : null };
}
function earliestHabitDate() {
  let m = '';
  state.habits.forEach(h => { if (h.type !== 'task' && (!m || h.createdAt < m)) m = h.createdAt; });
  return m;
}
function dayStreak() {
  const start = earliestHabitDate(); if (!start) return 0;
  let k = todayK(), n = 0, guard = 0;
  const s0 = getDayStats(k);
  if (s0.total > 0 && s0.done < s0.total) k = addDays(k, -1);
  while (guard++ < 1600) {
    const s = getDayStats(k);
    if (s.total > 0) { if (s.done >= s.total) n++; else break; }
    if (k <= start) break;
    k = addDays(k, -1);
  }
  return n;
}
function bestDayStreak() {
  const start = earliestHabitDate(); if (!start) return 0;
  const end = todayK(); let k = start, cur = 0, best = 0, guard = 0;
  while (k <= end && guard++ < 2000) {
    const s = getDayStats(k);
    if (s.total > 0) { if (s.done >= s.total) { cur++; if (cur > best) best = cur; } else cur = 0; }
    k = addDays(k, 1);
  }
  return best;
}
function totalCompletions() {
  let n = 0;
  for (const k in state.logs) {
    const day = state.logs[k];
    for (const id in day) {
      const h = habitById(id); if (!h || h.type === 'task') continue;
      if (isDone(h, day[id])) n++;
    }
  }
  return n;
}
function aggregate(days) {
  let total = 0, done = 0, perfect = 0, active = 0;
  const end = todayK();
  for (let i = days - 1; i >= 0; i--) {
    const k = addDays(end, -i); const s = getDayStats(k);
    if (s.total) { total += s.total; done += s.done; active++; if (s.done >= s.total) perfect++; }
  }
  return { total, done, perfect, active, pct: total ? Math.round((done / total) * 100) : 0 };
}
function rangeDays(n, endK) {
  const end = endK || todayK(); const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(addDays(end, -i));
  return out;
}
function allNotes() {
  const out = [];
  for (const key in state.notes) {
    const parts = key.split('|'); const n = state.notes[key]; const id = parts[1] || '';
    if (!n || !n.text || !String(n.text).trim()) continue;
    const h = habitById(id);
    out.push({ k: parts[0], id, text: n.text, ts: n.ts || 0, name: h ? h.name : 'Habit', icon: h ? h.icon : '📝', color: h ? h.color : 'lavender' });
  }
  return out.sort((a, b) => (b.k.localeCompare(a.k)) || (b.ts - a.ts));
}

/* challenges */
function challengeData(c) {
  const hs = (c.habitIds || []).map(habitById).filter(h => h && h.type !== 'task');
  const dayOk = k => {
    if (k < c.createdAt) return null;
    const sched = hs.filter(h => scheduledOn(h, k));
    if (!sched.length) return null;
    return sched.every(h => isDone(h, getLog(k, h.id)));
  };
  let k = todayK(), n = 0, guard = 0;
  if (dayOk(k) !== true) k = addDays(k, -1);
  while (guard++ < 600 && k >= c.createdAt) {
    const r = dayOk(k);
    if (r === true) { n++; k = addDays(k, -1); }
    else if (r === false) break;
    else k = addDays(k, -1);
  }
  const earned = !!c.earnedAt || n >= c.target;
  return { streak: n, earned, pct: clamp(Math.round((n / c.target) * 100), 0, 100) };
}
function checkChallenges() {
  const won = [];
  state.challenges.forEach(c => {
    if (c.earnedAt) return;
    if (challengeData(c).streak >= c.target) { c.earnedAt = todayK(); won.push(c); }
  });
  if (won.length) {
    const c = won[0];
    setTimeout(() => { toast('Challenge complete! ' + (c.badge || '🏆') + ' Badge earned'); hap('success'); }, 420);
  }
  return won.length > 0;
}
function computeStats() {
  const completions = totalCompletions();
  const dStreak = dayStreak();
  const best = Math.max(bestDayStreak(), dStreak);
  const chEarned = state.challenges.filter(c => c.earnedAt).length;
  const habitCount = state.habits.length;
  const notesCount = Object.keys(state.notes).filter(k => state.notes[k] && state.notes[k].text && state.notes[k].text.trim()).length;
  let variety = 0; const end = todayK();
  for (let i = 0; i < 120; i++) {
    const k = addDays(end, -i); let c = 0;
    state.habits.forEach(h => { if (h.type !== 'task' && isDone(h, getLog(k, h.id))) c++; });
    if (c > variety) variety = c;
  }
  return { completions, dStreak, best, chEarned, habitCount, notesCount, variety };
}
function achievementsList() {
  const st = computeStats();
  const best = st.best;
  return [
    { id: 'first', emoji: '🌱', name: 'First Step', desc: 'Complete 1 habit', on: st.completions >= 1 },
    { id: 'ten', emoji: '⚡', name: 'Warming Up', desc: '10 completions', on: st.completions >= 10 },
    { id: 'fifty', emoji: '🌿', name: 'Half Century', desc: '50 completions', on: st.completions >= 50 },
    { id: 'hundred', emoji: '🏆', name: 'Centurion', desc: '100 completions', on: st.completions >= 100 },
    { id: 'roll', emoji: '🔥', name: 'On a Roll', desc: '3-day streak', on: best >= 3 },
    { id: 'week', emoji: '🥇', name: 'Week Warrior', desc: '7-day streak', on: best >= 7 },
    { id: 'two', emoji: '💎', name: 'Two Weeks', desc: '14-day streak', on: best >= 14 },
    { id: 'month', emoji: '👑', name: 'Unstoppable', desc: '30-day streak', on: best >= 30 },
    { id: 'ch', emoji: '🎖️', name: 'Challenger', desc: 'Earn a challenge badge', on: st.chEarned >= 1 },
    { id: 'var', emoji: '🌈', name: 'Well Rounded', desc: '3 habits in a day', on: st.variety >= 3 },
    { id: 'builder', emoji: '🛠️', name: 'Habit Builder', desc: 'Create 5 habits', on: st.habitCount >= 5 },
    { id: 'reflect', emoji: '📝', name: 'Reflective', desc: 'Write 3 notes', on: st.notesCount >= 3 }
  ];
}

/* reminders */
async function ensureNotifPermission() {
  const N = notifPlugin(); if (!N) return false;
  try {
    let p = await N.checkPermissions();
    if (p && p.display === 'granted') return true;
    p = await N.requestPermissions();
    return !!(p && p.display === 'granted');
  } catch (e) { return false; }
}
async function initNotifChannel() {
  const N = notifPlugin(); if (!N) return;
  try { await N.createChannel({ id: 'doit', name: 'Habit reminders', description: 'Gentle nudges for your habits', importance: 4, visibility: 1, vibration: true }); } catch (e) {}
}
function syncReminders() {
  const N = notifPlugin(); if (!N) return;
  (async () => {
    try {
      const ids = state.reminderIds || [];
      if (ids.length) { try { await N.cancel({ notifications: ids.map(id => ({ id })) }); } catch (e) {} }
      state.reminderIds = [];
      const now = Date.now(); const list = []; let base = 20000;
      state.habits.filter(h => !h.archivedAt && h.type !== 'task' && h.reminder).forEach(h => {
        const p = h.reminder.split(':').map(Number); if (isNaN(p[0]) || isNaN(p[1])) return;
        for (let d = 0; d < 7; d++) {
          const dt = new Date(); dt.setHours(p[0], p[1], 0, 0); dt.setDate(dt.getDate() + d);
          if (dt.getTime() <= now + 3000) continue;
          if (!h.days.includes(dt.getDay())) continue;
          const id = base + d;
          list.push({ id, title: 'Do It', body: (h.icon || '') + ' ' + h.name + ' — time to check in', channelId: 'doit', smallIcon: 'ic_stat_doit', schedule: { at: dt, allowWhileIdle: true } });
        }
        base = Math.ceil((base + 8) / 10) * 10;
      });
      if (list.length) { await N.schedule({ notifications: list }); state.reminderIds = list.map(n => n.id); }
      save();
    } catch (e) {}
  })();
}

function afterLogChange() {
  checkChallenges();
  save();
}

/* ---------- rendering ---------- */
const viewEl = $('#view'), topEl = $('#topbar'), fabEl = $('#fab'), tabbarEl = $('#tabbar');

const STARTERS = [
  { key: 'water', name: 'Drink water', icon: '💧', color: 'sky', type: 'good', goal: 8, unit: 'glasses', section: 'morning' },
  { key: 'meditate', name: 'Meditate', icon: '🧘', color: 'lavender', type: 'good', goal: 10, unit: 'min', section: 'morning' },
  { key: 'read', name: 'Read', icon: '📖', color: 'amber', type: 'good', goal: 10, unit: 'pages', section: 'evening' },
  { key: 'move', name: 'Move your body', icon: '🏃', color: 'coral', type: 'good', goal: 30, unit: 'min', section: 'anytime' },
  { key: 'journal', name: 'Write in journal', icon: '✍️', color: 'mint', type: 'good', goal: 1, unit: 'times', section: 'evening' },
  { key: 'sleep', name: 'Sleep by 11', icon: '😴', color: 'indigo', type: 'good', goal: 1, unit: 'times', section: 'evening' },
  { key: 'nosugar', name: 'No sugar', icon: '🍬', color: 'rose', type: 'bad', goal: 0, unit: 'times', section: 'anytime' },
  { key: 'nophone', name: 'No phone in bed', icon: '📵', color: 'teal', type: 'bad', goal: 0, unit: 'times', section: 'evening' }
];

const TABS = [
  ['today', 'Today', I.sun], ['calendar', 'Calendar', I.cal], ['stats', 'Stats', I.chart], ['goals', 'Goals', I.trophy], ['timer', 'Timer', I.timer]
];

function renderTabbar() {
  if (!tabbarEl.children.length) {
    tabbarEl.innerHTML = TABS.map(t => `<button class="tab" data-act="tab" data-tab="${t[0]}">${t[2]}<span>${t[1]}</span></button>`).join('');
  }
  [...tabbarEl.children].forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
}
function greeting() {
  const h = new Date().getHours();
  const base = h < 5 ? 'Hello' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night';
  const n = (state.profile.name || '').trim();
  return n ? base + ', ' + n : base;
}
function renderTopbar() {
  let eb, ti;
  if (tab === 'today') {
    eb = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    ti = greeting();
  } else if (tab === 'calendar') { eb = 'Your journey'; ti = 'Calendar'; }
  else if (tab === 'stats') { eb = 'Your progress'; ti = 'Statistics'; }
  else if (tab === 'goals') { eb = 'Challenges & badges'; ti = 'Goals'; }
  else { eb = 'Deep work'; ti = 'Focus timer'; }
  topEl.innerHTML = `<div><div class="tb-date">${esc(eb)}</div><div class="tb-title">${esc(ti)}</div></div>
    <button class="icon-btn" data-act="settings" aria-label="Settings">${I.gear}</button>`;
}
function render(opts) {
  opts = opts || {};
  const same = tab === lastTab;
  const prevScroll = viewEl.scrollTop;
  renderTopbar();
  let html = '';
  if (tab === 'today') html = viewToday();
  else if (tab === 'calendar') html = viewCalendar();
  else if (tab === 'stats') html = viewStats();
  else if (tab === 'goals') html = viewGoals();
  else html = viewTimer();
  viewEl.innerHTML = html;
  fabEl.classList.toggle('hide', tab !== 'today');
  renderTabbar();
  if (!same) {
    viewEl.scrollTop = 0;
    if (lastTab) { try { viewEl.animate([{ opacity: .3, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' }); } catch (e) {} }
  } else if (opts.keepScroll === false || opts.toTop) {
    viewEl.scrollTop = 0;
  } else {
    viewEl.scrollTop = prevScroll;
  }
  lastTab = tab;
  if (tab === 'timer') updateTimerUI();
  if (opts.popId) {
    const cards = viewEl.querySelectorAll('.hcard');
    for (let i = 0; i < cards.length; i++) if (cards[i].dataset.id === opts.popId) { const c = cards[i].querySelector('.check'); if (c) c.classList.add('pop'); break; }
  }
  if (opts.scrollToId) { try { const el = viewEl.querySelector('[data-scroll="' + opts.scrollToId + '"]'); if (el) el.scrollIntoView({ block: 'center' }); } catch (e) {} }
}

/* ---------- today ---------- */
function habitCard(h, k) {
  const log = getLog(k, h.id);
  const done = isDone(h, log);
  const v = log ? (log.v || 0) : 0;
  let meta = '', bar = '', extra = '';
  if (h.type === 'good') {
    const st = habitCurrentStreak(h);
    const u = unitsTxt(h);
    meta = (st > 0 ? `<span class="flame">🔥 ${st}</span><span class="sep">·</span>` : '') +
      `<span>${Math.min(v, h.goal)}/${h.goal}${u && h.unit !== 'times' ? ' ' + u : ''}</span>`;
    if (h.goal > 1) { const p = clamp(Math.round((v / h.goal) * 100), 0, 100); bar = `<div class="hc-bar"><i style="width:${p}%"></i></div>`; }
  } else if (h.type === 'bad') {
    const st = habitCurrentStreak(h);
    meta = (st > 0 ? `<span class="flame">🔥 ${st}</span><span class="sep">·</span>` : '') +
      (v > 0 ? `<span class="${done ? '' : 'over'}">${v} slip${v === 1 ? '' : 's'}</span><span class="sep">·</span>` : '') +
      `<span>${goalTxt(h)}</span>`;
    extra = `<button class="slip-btn" data-act="slip" data-id="${h.id}">Slipped +1</button>`;
  } else {
    meta = '<span>One-time to-do</span>';
  }
  const partial = h.type === 'good' && v > 0 && !done;
  const swTxt = h.type === 'bad' ? 'On track' : h.type === 'task' ? 'Done' : 'Complete';
  return `<div class="swipe-wrap" data-id="${h.id}" style="--hc:${colorOf(h)};--hcs:${colorSoftOf(h)}">
    <div class="swipe-bg right">${I.check}<span>${swTxt}</span></div>
    <div class="swipe-bg left">${I.reset}<span>Undo</span></div>
    <article class="hcard card ${done ? 'done' : ''} ${h.type === 'bad' && log && !done ? 'failed' : ''}" data-id="${h.id}">
      <div class="hc-main">
        <div class="hc-icon" aria-hidden="true">${h.icon || '⭐'}</div>
        <div class="hc-body">
          <div class="hc-name">${esc(h.name)}</div>
          <div class="hc-meta">${meta}</div>
        </div>
        <button class="check ${done ? 'on' : ''} ${partial ? 'partial' : ''}" data-act="toggle" data-id="${h.id}" aria-label="${done ? 'Undo' : 'Complete'} ${esc(h.name)}">${I.check}</button>
      </div>
      <div class="hc-bottom">
        ${bar || '<div class="hc-bar" style="visibility:hidden"></div>'}
        ${extra}
        <button class="hc-more" data-act="detail" data-id="${h.id}" aria-label="Details for ${esc(h.name)}">${I.dots}</button>
      </div>
    </article>
  </div>`;
}
function emptyToday() {
  return `<div class="empty fade-up">
    <div class="empty-orb">🌱</div>
    <h2>Start with one small habit</h2>
    <p>Big change is just a few tiny days repeated. Pick something easy and let the streak do the rest.</p>
    <button class="btn primary" data-act="add">${I.plus} Create a habit</button>
    <div class="suggest">
      <div class="suggest-h">Or start with a favourite</div>
      <div class="sug-wrap">${STARTERS.slice(0, 5).map(s => `<button class="sug-chip" data-act="suggest" data-key="${s.key}"><span>${s.icon}</span>${esc(s.name)}</button>`).join('')}</div>
    </div>
  </div>`;
}
function viewToday() {
  const tk = todayK();
  const active = state.habits.filter(h => !h.archivedAt);
  if (!active.length) return emptyToday();
  const sched = active.filter(h => scheduledOn(h, tk)).sort(byOrder);
  const tasks = tasksForDay(tk);
  const total = sched.length;
  const done = sched.filter(h => isDone(h, getLog(tk, h.id))).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const streak = dayStreak();
  const wk = rangeDays(7).map(k => {
    const s = getDayStats(k);
    let cls = 'none', ic = '';
    if (s.total > 0) { if (s.done >= s.total) { cls = 'perfect'; ic = I.check; } else if (s.done > 0) cls = 'part'; else cls = 'miss'; }
    return `<div class="ws-cell ${k === tk ? 'today' : ''}"><div class="ws-dot ${cls}">${ic}</div><span class="ws-lbl">${parseD(k).toLocaleDateString(undefined, { weekday: 'narrow' })}</span></div>`;
  }).join('');
  let html = `<section class="hero card fade-up">
    <div class="hero-top">
      <div class="hero-ring" style="--p:${pct}"><div class="hero-ring-in">${total ? pct + '%' : (tasks.length ? tasks.length + ' ✓' : '☀️')}</div></div>
      <div class="hero-info">
        <div class="hero-title">${total ? (done >= total ? 'All done for today' : (done === 0 ? 'Today’s habits' : done + ' of ' + total + ' done')) : (tasks.length ? 'To-dos for today' : 'Rest day')}</div>
        <div class="hero-sub">${total ? (done >= total ? 'Beautiful work. You showed up today.' : 'Keep going — small steps add up.') : (tasks.length ? 'A few one-time things waiting for you.' : 'No habits scheduled today. Enjoy the pause.')}</div>
        <div class="hero-streak">🔥 <b>${streak}</b> day streak</div>
      </div>
    </div>
    <div class="week-strip">${wk}</div>
  </section>`;
  if (sched.length) {
    html += `<div class="sec-h"><h2>Today’s habits</h2><span>${done}/${total}</span></div>`;
    const groups = SECTIONS.map(s => ({ key: s[0], label: s[1], hs: sched.filter(h => h.section === s[0]) })).filter(g => g.hs.length);
    const multi = groups.length > 1;
    groups.forEach(g => { html += `<div class="grp">${multi ? `<div class="grp-h">${g.label}</div>` : ''}${g.hs.map(h => habitCard(h, tk)).join('')}</div>`; });
  }
  if (tasks.length) {
    html += `<div class="sec-h"><h2>To-dos</h2><span>${tasks.filter(h => isDone(h, getLog(tk, h.id))).length}/${tasks.length}</span></div>${tasks.map(h => habitCard(h, tk)).join('')}`;
  }
  if (sched.length || tasks.length) html += `<p class="hint">Swipe a habit card left or right to log progress. Tap ⋯ for notes, history and stats.</p>`;
  return html;
}

/* ---------- calendar ---------- */
function viewCalendar() {
  const tk = todayK();
  const p = calMonth.split('-').map(Number);
  const startOff = (new Date(p[0], p[1] - 1, 1).getDay() + 6) % 7;
  const dim = new Date(p[0], p[1], 0).getDate();
  let cells = '';
  for (let i = 0; i < startOff; i++) cells += '<span></span>';
  for (let d = 1; d <= dim; d++) {
    const k = calMonth + '-' + pad(d);
    const future = k > tk;
    const s = getDayStats(k);
    const pct = (!future && s.total > 0) ? s.pct : null;
    cells += `<button class="cal-day ${pct !== null ? 'has' : ''} ${pct === 100 ? 'full' : ''} ${k === tk ? 'today' : ''} ${k === calSel ? 'sel' : ''} ${future ? 'future' : ''}" data-act="calsel" data-k="${k}" ${future ? 'disabled' : ''} style="--p:${pct || 0}" aria-label="${fmtDate(k)}"><span class="cd-ring"><span class="cd-num">${d}</span></span></button>`;
  }
  const selK = calSel;
  const selFuture = selK > tk;
  const hs = state.habits.filter(h => scheduledOn(h, selK)).sort(byOrder);
  const tks = tasksForDay(selK);
  const s = getDayStats(selK);
  let rows = '';
  hs.forEach(h => {
    const log = getLog(selK, h.id), done = isDone(h, log), note = getNote(selK, h.id);
    rows += `<button class="dp-row ${done ? 'done' : ''}" ${selFuture ? 'disabled' : ''} data-act="caltoggle" data-id="${h.id}" data-k="${selK}" style="--hc:${colorOf(h)};--hcs:${colorSoftOf(h)}">
      <span class="dp-icon">${h.icon || '⭐'}</span>
      <span class="dp-name">${esc(h.name)}<small>${esc(logTxt(h, log))}</small>${note ? `<small class="note-txt">“${esc(note)}”</small>` : ''}</span>
      <span class="dp-state">${I.check}</span>
    </button>`;
  });
  tks.forEach(h => {
    const log = getLog(selK, h.id), done = isDone(h, log), note = getNote(selK, h.id);
    rows += `<button class="dp-row ${done ? 'done' : ''}" data-act="caltoggle" data-id="${h.id}" data-k="${selK}" style="--hc:${colorOf(h)};--hcs:${colorSoftOf(h)}">
      <span class="dp-icon">${h.icon || '✅'}</span>
      <span class="dp-name">${esc(h.name)}<small>${done ? 'Done' : 'To-do'}</small>${note ? `<small class="note-txt">“${esc(note)}”</small>` : ''}</span>
      <span class="dp-state">${I.check}</span>
    </button>`;
  });
  let subTxt = 'Nothing scheduled';
  if (selFuture) subTxt = 'A future day';
  else if (s.total) subTxt = s.done + ' of ' + s.total + ' habits done';
  else if (tks.length) subTxt = tks.length + ' to-do' + (tks.length === 1 ? '' : 's');
  const title = selK === tk ? 'Today' : fmtDate(selK);
  return `<div class="cal-top fade-up">
      <div class="cal-month">${fmtMonth(calMonth)}</div>
      <div class="cal-nav">
        ${calMonth !== tk.slice(0, 7) ? '<button class="chip-btn" data-act="caltoday">Today</button>' : ''}
        <button class="icon-btn" data-act="calprev" aria-label="Previous month">${I.chevL}</button>
        <button class="icon-btn" data-act="calnext" aria-label="Next month">${I.chevR}</button>
      </div>
    </div>
    <div class="card cal-card fade-up"><div class="cal-grid">
      ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => `<div class="cal-wd">${w}</div>`).join('')}${cells}
    </div></div>
    <div class="day-panel">
      <div class="dp-head">
        <div><div class="dp-date">${esc(title)}</div><div class="dp-sub">${esc(subTxt)}</div></div>
        ${(!selFuture && s.total) ? `<div class="dp-ring" style="--p:${s.pct}"><span>${s.pct}%</span></div>` : ''}
      </div>
      ${selFuture ? '<p class="hint" style="margin:4px 0 0">Future days can’t be logged yet. Come back when the day arrives.</p>' : (rows || '<p class="hint" style="margin:20px 0 0">No habits were scheduled for this day.</p>')}
    </div>`;
}

/* ---------- statistics ---------- */
function lineChart(days) {
  const W = 320, H = 134, padL = 28, padR = 8, padT = 10, padB = 20;
  const pts = days.map((k, i) => {
    const s = getDayStats(k);
    if (s.total === 0) return null;
    const v = s.pct;
    return { x: padL + (i * (W - padL - padR)) / (days.length - 1), y: padT + (1 - v / 100) * (H - padT - padB), v };
  });
  const valid = pts.filter(Boolean);
  if (!valid.length) return '<div class="chart-empty">Complete a habit to start your trend.</div>';
  let grid = [0, 50, 100].map(v => { const y = padT + (1 - v / 100) * (H - padT - padB); return `<line x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}" class="ch-grid"/><text x="${padL - 6}" y="${y + 3.5}" text-anchor="end" class="ch-txt">${v}</text>`; }).join('');
  let d = '', area = '', seg = [];
  const flush = () => {
    if (!seg.length) return;
    const line = seg.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ');
    d += line + ' ';
    if (seg.length > 1) area += 'M' + seg[0].x.toFixed(1) + ',' + (H - padB) + ' ' + seg.map(p => 'L' + p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ') + ' L' + seg[seg.length - 1].x.toFixed(1) + ',' + (H - padB) + ' Z ';
    seg = [];
  };
  pts.forEach(p => { if (!p) flush(); else seg.push(p); }); flush();
  const last = valid[valid.length - 1];
  const dots = valid.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p === last ? 3.6 : 1.9}" class="ch-dot"/>`).join('');
  const xl = [0, Math.floor(days.length / 2), days.length - 1].map((i, idx) => {
    const x = (padL + (i * (W - padL - padR)) / (days.length - 1)).toFixed(1);
    return `<text x="${x}" y="${H - 4}" text-anchor="${idx === 0 ? 'start' : idx === 2 ? 'end' : 'middle'}" class="ch-txt">${fmtShort(days[i])}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart"><defs><linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".26"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#areaG)"/><path d="${d.trim()}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${dots}${xl}</svg>`;
}
function weekdayAverages() {
  const agg = [0, 1, 2, 3, 4, 5, 6].map(() => ({ done: 0, total: 0 }));
  rangeDays(56).forEach(k => {
    const s = getDayStats(k); if (!s.total) return;
    const d = parseD(k).getDay(); agg[d].done += s.done; agg[d].total += s.total;
  });
  return agg.map(a => a.total ? Math.round((a.done / a.total) * 100) : null);
}
function viewStats() {
  const active = state.habits.filter(h => !h.archivedAt);
  if (!active.length) return `<div class="empty fade-up"><div class="empty-orb">📊</div><h2>No data yet</h2><p>Add your first habit and start checking in. Your streaks, trends and best days will show up here.</p><button class="btn primary" data-act="add">${I.plus} Create a habit</button></div>`;
  const agg = aggregate(30);
  const tk = todayK();
  const best = Math.max(bestDayStreak(), dayStreak());
  let html = `<section class="stat-hero card fade-up">
      <div class="stat-ring" style="--p:${agg.pct}"><div class="stat-ring-in"><b>${agg.pct}%</b><small>30 days</small></div></div>
      <div class="stat-hero-r"><h3>Consistency</h3><p>${agg.done} of ${agg.total} habit check-ins completed in the last 30 days.</p></div>
    </section>
    <div class="stat-grid">
      <div class="stat-cell"><b>${totalCompletions()}</b><small>Check-ins all time</small></div>
      <div class="stat-cell"><b>${agg.perfect}</b><small>Perfect days · 30d</small></div>
      <div class="stat-cell"><b>${best}</b><small>Best day streak</small></div>
      <div class="stat-cell"><b>${active.filter(h => h.type !== 'task').length}</b><small>Active habits</small></div>
    </div>`;
  const wk = rangeDays(7).map(k => { const s = getDayStats(k); return { k, pct: s.total ? s.pct : null, isToday: k === tk }; });
  html += `<section class="chart-card card"><div class="chart-head"><h3>This week</h3><span>Daily completion</span></div><div class="bars">${wk.map(d => `<div class="bar-col ${d.isToday ? 'today' : ''}"><span class="bar-val">${d.pct === null ? '' : d.pct + '%'}</span><div class="bar-track"><div class="bar-fill" style="height:${d.pct === null ? 0 : Math.max(5, d.pct)}%"></div></div><span class="bar-lbl">${parseD(d.k).toLocaleDateString(undefined, { weekday: 'narrow' })}</span></div>`).join('')}</div></section>`;
  html += `<section class="chart-card card"><div class="chart-head"><h3>30-day trend</h3><span>All habits</span></div>${lineChart(rangeDays(30))}</section>`;
  const wd = weekdayAverages(); const order = [1, 2, 3, 4, 5, 6, 0];
  html += `<section class="chart-card card"><div class="chart-head"><h3>Best days</h3><span>Last 8 weeks</span></div>${order.map(d => `<div class="wd-row"><span class="wd-lbl">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]}</span><div class="wd-track"><div class="wd-fill" style="width:${wd[d] === null ? 0 : wd[d]}%"></div></div><span class="wd-val">${wd[d] === null ? '—' : wd[d] + '%'}</span></div>`).join('')}</section>`;
  const perf = active.filter(h => h.type !== 'task').sort(byOrder).map(h => {
    const s30 = habitSuccess(h, 30);
    return `<button class="stat-row" data-act="detail" data-id="${h.id}" style="--hc:${colorOf(h)};--hcs:${colorSoftOf(h)}">
      <span class="sr-icon">${h.icon || '⭐'}</span>
      <span class="sr-body">
        <span class="sr-top"><b>${esc(h.name)}</b><span>${s30.pct === null ? '—' : s30.pct + '%'}</span></span>
        <span class="sr-bar"><i style="width:${s30.pct || 0}%;background:${colorOf(h)}"></i></span>
        <span class="sr-meta">🔥 ${habitCurrentStreak(h)} now · best ${habitBestStreak(h)} · ${s30.done}/${s30.total} in 30 days</span>
      </span>
    </button>`;
  }).join('');
  if (perf) html += `<div class="sec-h"><h2>Habit performance</h2><span>Last 30 days</span></div>${perf}`;
  return html;
}

/* ---------- goals ---------- */
function viewGoals() {
  const tk = todayK();
  const ds = dayStreak();
  const today = getDayStats(tk);
  const best = Math.max(bestDayStreak(), ds);
  const ach = achievementsList();
  const unlocked = ach.filter(a => a.on).length;
  const notes = allNotes();
  let html = `<section class="streak-hero card fade-up">
    <div class="flame-orb">🔥</div>
    <div class="streak-num">${ds}</div>
    <div class="streak-lab">day streak</div>
    <div class="streak-copy">${ds > 0 ? 'You’ve completed every scheduled habit ' + ds + ' day' + (ds === 1 ? '' : 's') + ' in a row. Keep the chain alive.' : (today.total ? 'Finish all ' + today.total + ' habit' + (today.total === 1 ? '' : 's') + ' scheduled today to start your streak.' : 'Add a habit and complete it on its scheduled days to start a streak.')}</div>
    <div class="streak-pills"><span class="pill">Today <b>${today.done}/${today.total}</b></span><span class="pill">Best <b>${best}</b></span><span class="pill">Badges <b>${unlocked}/${ach.length}</b></span></div>
  </section>`;
  html += `<div class="sec-h"><h2>Challenges</h2><button class="link-btn" data-act="newchallenge">+ New challenge</button></div>`;
  if (!state.challenges.length) {
    html += `<div class="card" style="padding:20px 16px;text-align:center">
      <div style="font-size:32px;margin-bottom:6px">🎯</div>
      <div style="font-size:15px;font-weight:800">Start a streak challenge</div>
      <p style="font-size:12.5px;color:var(--muted);line-height:1.5;margin:6px auto 14px;max-width:280px">Pick a few habits and a number of days. Complete them on every scheduled day to earn a badge — then keep going for an even longer streak.</p>
      <button class="btn primary sm" data-act="newchallenge">Start a challenge</button>
    </div>`;
  } else {
    state.challenges.forEach(c => {
      const d = challengeData(c);
      const hs = (c.habitIds || []).map(habitById).filter(Boolean);
      const names = hs.slice(0, 3).map(h => h.name).join(' · ') + (hs.length > 3 ? ' +' + (hs.length - 3) : '');
      html += `<div class="ch-card card ${d.earned ? 'earned' : ''}">
        <div class="ch-badge">${c.badge || '🏅'}</div>
        <div class="ch-body">
          <div class="ch-name">${esc(c.name)}</div>
          <div class="ch-habits">${esc(names || 'No habits')}</div>
          <div class="ch-bar"><i style="width:${d.pct}%"></i></div>
          <div class="ch-meta">${d.earned ? 'Badge earned · current streak ' + d.streak : 'Day ' + d.streak + ' of ' + c.target + ' · ' + Math.max(0, c.target - d.streak) + ' to go'}</div>
        </div>
        <button class="ch-del" data-act="delchallenge" data-id="${c.id}" aria-label="Delete challenge">${I.trash}</button>
      </div>`;
    });
  }
  html += `<div class="sec-h"><h2>Badges</h2><span>${unlocked} of ${ach.length} unlocked</span></div>
    <div class="ach-grid">${ach.map(a => `<div class="ach ${a.on ? 'unlocked' : ''}"><div class="ach-emoji">${a.emoji}</div><div class="ach-name">${a.name}</div><div class="ach-desc">${a.desc}</div>${a.on ? '' : '<div class="ach-lock">🔒</div>'}</div>`).join('')}</div>`;
  html += `<div class="sec-h"><h2>Reflections</h2><span>${notes.length ? 'From your habit notes' : ''}</span></div>`;
  if (!notes.length) html += `<p class="hint" style="margin:2px 8px 0;text-align:left">Add a note while logging a habit — it will appear here as a little diary of your progress.</p>`;
  else notes.slice(0, 8).forEach(n => {
    html += `<div class="refl-row" style="--hcs:${colorMeta(n.color).soft}"><div class="refl-icon">${n.icon || '📝'}</div><div><div class="refl-text">${esc(n.text)}</div><div class="refl-date">${esc(n.name)} · ${fmtShort(n.k)}</div></div></div>`;
  });
  return html;
}

/* ---------- timer ---------- */
const TIMER_PRESETS = [5, 10, 15, 25, 45, 60];
const timer = { minutes: 25, total: 25 * 60000, remaining: 25 * 60000, endAt: 0, running: false, habitId: '', done: false };
function fmtTimer(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
function viewTimer() {
  const habits = state.habits.filter(h => !h.archivedAt && h.type === 'good').sort(byOrder);
  const selId = habits.some(h => h.id === timer.habitId) ? timer.habitId : '';
  timer.habitId = selId;
  const C = (2 * Math.PI * 104).toFixed(2);
  return `<section class="timer-card card fade-up">
    <div class="timer-ring ${timer.done ? 'done' : ''}" id="timerRing">
      <svg viewBox="0 0 240 240"><circle class="timer-track" cx="120" cy="120" r="104"/><circle class="timer-prog" id="timerProg" cx="120" cy="120" r="104" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - timer.remaining / timer.total)}"/></svg>
      <div class="timer-center"><div class="timer-time" id="timerTime">${fmtTimer(timer.remaining)}</div><div class="timer-sub" id="timerSub">Focus time</div></div>
    </div>
    <div class="preset-row">${TIMER_PRESETS.map(m => `<button class="preset ${timer.minutes === m ? 'on' : ''}" data-act="tpreset" data-min="${m}">${m} min</button>`).join('')}</div>
    <div class="sel-wrap"><select class="sel" id="timerHabit" aria-label="Log time to habit">
      <option value="">No habit — just focus</option>
      ${habits.map(h => `<option value="${h.id}" ${h.id === selId ? 'selected' : ''}>${h.icon || '⭐'} ${esc(h.name)}</option>`).join('')}
    </select></div>
    <div class="timer-btns">
      <button class="btn primary" data-act="tstart">${timer.running ? I.pause + ' Pause' : I.play + ' Start'}</button>
      <button class="btn ghost" data-act="treset">${I.reset} Reset</button>
    </div>
    <p class="timer-tip">When the timer ends, the minutes are added to the selected habit’s progress for today. Great for reading, meditating, studying or anything measured in minutes.</p>
  </section>`;
}
function updateTimerUI() {
  if (tab !== 'timer') return;
  const timeEl = $('#timerTime'), prog = $('#timerProg'), sub = $('#timerSub'), ring = $('#timerRing');
  const btn = viewEl.querySelector('[data-act="tstart"]');
  if (!timeEl || !prog) return;
  const C = 2 * Math.PI * 104;
  const frac = timer.total ? clamp(timer.remaining / timer.total, 0, 1) : 0;
  prog.setAttribute('stroke-dashoffset', String(C * (1 - frac)));
  timeEl.textContent = fmtTimer(timer.remaining);
  if (ring) ring.classList.toggle('done', timer.done);
  if (sub) {
    const h = timer.habitId ? habitById(timer.habitId) : null;
    sub.textContent = timer.done ? 'Complete' : timer.running ? (h ? h.name : 'Focusing') : (timer.remaining < timer.total ? 'Paused' : (h ? h.name : 'Focus time'));
  }
  if (btn) btn.innerHTML = timer.running ? I.pause + ' Pause' : I.play + ' Start';
}
function tickTimer() {
  if (!timer.running) return;
  const rem = timer.endAt - Date.now();
  if (rem <= 0) {
    timer.running = false; timer.remaining = 0; timer.done = true;
    finishTimer();
    return;
  }
  timer.remaining = rem;
  updateTimerUI();
}
function finishTimer() {
  const mins = timer.minutes;
  const h = timer.habitId ? habitById(timer.habitId) : null;
  if (h && h.type === 'good' && !h.archivedAt) {
    const tk = todayK(); const log = getLog(tk, h.id);
    setLog(tk, h.id, { v: (log ? log.v || 0 : 0) + mins });
    afterLogChange();
    toast('Logged ' + mins + ' min to ' + h.name);
    hap('success');
  } else {
    toast('Focus session complete — nice work.');
    hap('success');
  }
  chime();
  render({ keepScroll: true });
  updateTimerUI();
  setTimeout(() => {
    if (!timer.running && timer.done) {
      timer.done = false; timer.remaining = timer.total;
      if (tab === 'timer') { updateTimerUI(); }
    }
  }, 1800);
}
function startTimer() {
  unlockAudio();
  if (timer.running) return;
  if (timer.done || timer.remaining <= 0) { timer.remaining = timer.total; timer.done = false; }
  timer.endAt = Date.now() + timer.remaining; timer.running = true;
  hap('medium');
  updateTimerUI();
}
function pauseTimer() {
  if (!timer.running) return;
  timer.remaining = Math.max(0, timer.endAt - Date.now());
  timer.running = false;
  hap('light');
  updateTimerUI();
}
function resetTimer() {
  timer.running = false; timer.done = false;
  timer.total = timer.minutes * 60000; timer.remaining = timer.total;
  hap('light');
  if (tab === 'timer') render({ keepScroll: true });
}

/* ---------- sheets ---------- */
const sheetEl = $('#sheet'), scrimEl = $('#scrim'), sheetBody = $('#sheetBody');
let sheetCloseTimer = null;
function openSheet(html, after) {
  clearTimeout(sheetCloseTimer);
  sheetEl.classList.remove('dragging');
  sheetEl.style.transform = '';
  sheetBody.innerHTML = html;
  sheetBody.scrollTop = 0;
  sheetEl.classList.add('open');
  scrimEl.classList.add('open');
  if (after) { try { after(); } catch (e) { console.error(e); } }
}
function closeSheet() {
  sheetEl.classList.remove('open', 'dragging');
  sheetEl.style.transform = '';
  scrimEl.classList.remove('open');
  clearTimeout(sheetCloseTimer);
  sheetCloseTimer = setTimeout(() => { if (!sheetEl.classList.contains('open')) sheetBody.innerHTML = ''; }, 500);
}
function sheetHead(title) {
  return `<div class="sheet-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-sheet-close aria-label="Close">${I.x}</button></div>`;
}

/* ---------- habit editor ---------- */
function draftFromStarter(st) {
  return {
    id: uid(), name: st.name, icon: st.icon, color: st.color, type: st.type, goal: st.goal, unit: st.unit,
    days: [0, 1, 2, 3, 4, 5, 6], reminder: '', section: st.section || 'anytime'
  };
}
function previewSub(d) {
  if (d.type === 'task') return 'One-time to-do · appears in Today until done';
  const sched = d.days.length === 7 ? 'Every day' : scheduleTxt({ type: 'good', days: d.days });
  if (d.type === 'bad') return 'Quit habit · ' + goalTxt(d) + ' · ' + sched;
  return 'Build habit · ' + goalTxt(d) + ' · ' + sched;
}
function editorHTML(d, isEdit) {
  return `${sheetHead(isEdit ? 'Edit habit' : 'New habit')}
  <div class="pv" id="edPreview" style="--hc:${colorOf(d)};--hcs:${colorSoftOf(d)}">
    <div class="pv-icon" id="edPvIcon">${d.icon || '⭐'}</div>
    <div class="pv-body"><div class="pv-name" id="edPvName">${esc(d.name) || 'Habit name'}</div><div class="pv-sub" id="edPvSub"></div></div>
    <div class="pv-check">${I.check}</div>
  </div>
  <div class="field"><label for="edName">Name</label><input id="edName" class="inp" maxlength="40" placeholder="e.g. Drink more water" value="${esc(d.name)}" autocomplete="off"></div>
  <div class="field"><label>Icon</label><div class="icon-grid" id="edIcons">${ICONS.map(ic => `<button type="button" class="ic-opt ${d.icon === ic ? 'on' : ''}" data-icon="${ic}" aria-label="Icon ${ic}">${ic}</button>`).join('')}</div></div>
  <div class="field"><label>Colour</label><div class="color-row" id="edColors">${COLORS.map(c => `<button type="button" class="col-opt ${d.color === c.key ? 'on' : ''}" data-color="${c.key}" style="background:${c.hex}" aria-label="${c.name}"></button>`).join('')}</div></div>
  <div class="field"><label>Type</label><div class="seg" id="edType">
    ${[['good', 'Build a habit'], ['bad', 'Quit a habit'], ['task', 'To-do']].map(t => `<button type="button" data-type="${t[0]}" class="${d.type === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}
  </div><div class="field-hint" id="edTypeHint"></div></div>
  <div class="field" id="edGoalWrap">
    <div class="goal-head"><label id="edGoalLabel">Daily goal</label>
      <select id="edUnit" class="unit-sel" aria-label="Goal unit">${UNITS.map(u => `<option value="${u[0]}" ${d.unit === u[0] ? 'selected' : ''}>${u[1]}</option>`).join('')}</select>
    </div>
    <div class="stepper">
      <button type="button" class="step-btn" id="edGoalMinus" aria-label="Decrease goal">−</button>
      <input id="edGoal" class="step-val" type="number" inputmode="numeric" min="0" max="9999" value="${d.goal}">
      <button type="button" class="step-btn" id="edGoalPlus" aria-label="Increase goal">+</button>
    </div>
    <div class="field-hint" id="edGoalHint"></div>
  </div>
  <div class="field" id="edDaysWrap">
    <label>Repeat on</label>
    <div class="dayrow" id="edDays">${[1, 2, 3, 4, 5, 6, 0].map((day, i) => `<button type="button" class="daychip ${d.days.includes(day) ? 'on' : ''}" data-day="${day}">${DOW1[i]}</button>`).join('')}</div>
    <div class="quick-days"><button type="button" data-quick="all">Every day</button><button type="button" data-quick="weekdays">Weekdays</button><button type="button" data-quick="weekends">Weekends</button></div>
  </div>
  <div class="field" id="edSectionWrap"><label>Time of day</label><div class="chips" id="edSection">${SECTIONS.map(s => `<button type="button" class="chip ${d.section === s[0] ? 'on' : ''}" data-section="${s[0]}">${s[1]}</button>`).join('')}</div></div>
  <div class="field" id="edRemWrap">
    <div class="set-row" style="padding:4px 0;border:0"><span><b>Reminder</b><small>Gentle notification on scheduled days</small></span><input type="checkbox" id="edRemOn" class="sw" ${d.reminder ? 'checked' : ''} aria-label="Reminder"></div>
    <div id="edRemTimeWrap" ${d.reminder ? '' : 'hidden'} style="margin-top:8px"><input type="time" id="edRemTime" class="inp" value="${d.reminder || '09:00'}" aria-label="Reminder time"></div>
  </div>
  <div class="sheet-foot"><button type="button" class="btn primary block" id="edSave">${isEdit ? 'Save changes' : 'Create habit'}</button></div>`;
}
function openHabitEditor(habitId, presetKey) {
  const editingHabit = habitId ? habitById(habitId) : null;
  const isEdit = !!editingHabit;
  let d;
  if (editingHabit) d = JSON.parse(JSON.stringify(editingHabit));
  else if (presetKey) { const st = STARTERS.find(s => s.key === presetKey); d = st ? draftFromStarter(st) : null; }
  if (!d) d = { id: uid(), name: '', icon: '⭐', color: COLORS[state.habits.length % COLORS.length].key, type: 'good', goal: 1, unit: 'times', days: [0, 1, 2, 3, 4, 5, 6], reminder: '', section: 'anytime' };
  d.reminder = d.reminder || '';
  openSheet(editorHTML(d, isEdit), () => {
    const b = sheetBody, q = s => b.querySelector(s);
    const redraw = () => {
      const pv = q('#edPreview');
      pv.style.setProperty('--hc', colorOf(d)); pv.style.setProperty('--hcs', colorSoftOf(d));
      q('#edPvIcon').textContent = d.icon || '⭐';
      q('#edPvName').textContent = d.name || 'Habit name';
      q('#edPvSub').textContent = previewSub(d);
      q('#edGoalWrap').hidden = d.type === 'task';
      q('#edDaysWrap').hidden = d.type === 'task';
      q('#edSectionWrap').hidden = d.type === 'task';
      q('#edRemWrap').hidden = d.type === 'task';
      const gi = q('#edGoal');
      if (d.type === 'bad') {
        q('#edGoalLabel').textContent = 'Allowed slips per day';
        q('#edUnit').style.display = 'none';
        gi.min = '0';
        q('#edGoalHint').textContent = 'A day counts as on-track as long as slips stay at or under this limit.';
      } else {
        q('#edGoalLabel').textContent = 'Daily goal';
        q('#edUnit').style.display = '';
        gi.min = '1';
        q('#edGoalHint').textContent = 'Tap the circle once per step, or swipe the habit card to log progress fast.';
      }
      q('#edTypeHint').textContent = d.type === 'bad'
        ? 'Quit habits succeed when you stay under your limit — great for cutting back.'
        : d.type === 'task' ? 'A one-time to-do. It stays in Today until you complete it.'
        : 'Build habits succeed when you reach the daily goal.';
    };
    const setGoal = v => {
      d.goal = clamp(v, d.type === 'bad' ? 0 : 1, 9999);
      q('#edGoal').value = d.goal;
      redraw();
    };
    redraw();
    q('#edName').addEventListener('input', e => { d.name = e.target.value; redraw(); });
    q('#edIcons').addEventListener('click', e => {
      const c = e.target.closest('[data-icon]'); if (!c) return;
      d.icon = c.dataset.icon;
      b.querySelectorAll('#edIcons .ic-opt').forEach(x => x.classList.toggle('on', x === c));
      hap('selection'); redraw();
    });
    q('#edColors').addEventListener('click', e => {
      const c = e.target.closest('[data-color]'); if (!c) return;
      d.color = c.dataset.color;
      b.querySelectorAll('#edColors .col-opt').forEach(x => x.classList.toggle('on', x === c));
      hap('selection'); redraw();
    });
    q('#edType').addEventListener('click', e => {
      const c = e.target.closest('[data-type]'); if (!c) return;
      d.type = c.dataset.type;
      b.querySelectorAll('#edType button').forEach(x => x.classList.toggle('on', x === c));
      if (d.type === 'bad') { d.goal = 0; d.unit = 'times'; }
      else if (d.type === 'good' && d.goal < 1) d.goal = 1;
      q('#edGoal').value = d.goal; q('#edUnit').value = d.unit;
      hap('selection'); redraw();
    });
    q('#edGoalMinus').addEventListener('click', () => { hap('selection'); setGoal((parseInt(d.goal, 10) || 0) - 1); });
    q('#edGoalPlus').addEventListener('click', () => { hap('selection'); setGoal((parseInt(d.goal, 10) || 0) + 1); });
    q('#edGoal').addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      if (!isNaN(v)) { d.goal = clamp(v, d.type === 'bad' ? 0 : 1, 9999); redraw(); }
    });
    q('#edGoal').addEventListener('blur', e => { e.target.value = d.goal; });
    q('#edUnit').addEventListener('change', e => { d.unit = e.target.value; redraw(); });
    q('#edDays').addEventListener('click', e => {
      const c = e.target.closest('[data-day]'); if (!c) return;
      const day = +c.dataset.day;
      if (d.days.includes(day)) {
        if (d.days.length === 1) { toast('Keep at least one day selected'); hap('warning'); return; }
        d.days = d.days.filter(x => x !== day); c.classList.remove('on');
      } else { d.days.push(day); d.days.sort((a, b2) => a - b2); c.classList.add('on'); }
      hap('selection'); redraw();
    });
    q('#edDaysWrap').addEventListener('click', e => {
      const c = e.target.closest('[data-quick]'); if (!c) return;
      const mode = c.dataset.quick;
      d.days = mode === 'all' ? [0, 1, 2, 3, 4, 5, 6] : mode === 'weekdays' ? [1, 2, 3, 4, 5] : [0, 6];
      b.querySelectorAll('#edDays .daychip').forEach(x => x.classList.toggle('on', d.days.includes(+x.dataset.day)));
      hap('selection'); redraw();
    });
    q('#edSection').addEventListener('click', e => {
      const c = e.target.closest('[data-section]'); if (!c) return;
      d.section = c.dataset.section;
      b.querySelectorAll('#edSection .chip').forEach(x => x.classList.toggle('on', x === c));
      hap('selection'); redraw();
    });
    q('#edRemOn').addEventListener('change', e => {
      if (e.target.checked) {
        d.reminder = q('#edRemTime').value || '09:00';
        q('#edRemTimeWrap').hidden = false;
      } else {
        d.reminder = '';
        q('#edRemTimeWrap').hidden = true;
      }
    });
    q('#edRemTime').addEventListener('input', e => { if (q('#edRemOn').checked) d.reminder = e.target.value || '09:00'; });
    q('#edSave').addEventListener('click', () => {
      const name = (d.name || '').trim();
      if (!name) { toast('Give your habit a name'); q('#edName').focus(); hap('warning'); return; }
      if (d.type !== 'task' && !d.days.length) { toast('Pick at least one day'); hap('warning'); return; }
      d.name = name.slice(0, 40);
      d.goal = clamp(parseInt(d.goal, 10) || 0, d.type === 'bad' ? 0 : 1, 9999);
      if (isEdit) {
        const cur = habitById(d.id);
        if (cur) Object.assign(cur, {
          name: d.name, icon: d.icon, color: d.color, type: d.type, goal: d.goal, unit: d.unit,
          days: d.days.slice(), reminder: d.type === 'task' ? '' : (d.reminder || ''),
          section: d.type === 'task' ? 'anytime' : d.section
        });
      } else {
        state.habits.push({
          id: d.id, name: d.name, icon: d.icon, color: d.color, type: d.type, goal: d.goal, unit: d.unit,
          days: d.type === 'task' ? [0, 1, 2, 3, 4, 5, 6] : d.days.slice(), reminder: d.type === 'task' ? '' : (d.reminder || ''),
          section: d.type === 'task' ? 'anytime' : d.section, createdAt: todayK(), archivedAt: null,
          order: Math.max(0, ...state.habits.map(x => x.order || 0)) + 1
        });
      }
      save(); closeSheet(); render({ keepScroll: true }); hap('success');
      toast(isEdit ? 'Habit updated' : 'Habit created');
      if (notifPlugin()) {
        if (d.reminder && d.type !== 'task') ensureNotifPermission().then(() => syncReminders()).catch(() => {});
        else syncReminders();
      } else if (d.reminder && d.type !== 'task') toast('Reminder saved — notifications work in the Android app');
    });
  });
}

/* ---------- habit detail ---------- */
function deleteHabit(id) {
  state.habits = state.habits.filter(h => h.id !== id);
  for (const k in state.logs) { if (state.logs[k]) { delete state.logs[k][id]; if (!Object.keys(state.logs[k]).length) delete state.logs[k]; } }
  for (const key in state.notes) { if (key.split('|')[1] === id) delete state.notes[key]; }
  state.challenges.forEach(c => { c.habitIds = (c.habitIds || []).filter(x => x !== id); });
  state.challenges = state.challenges.filter(c => (c.habitIds || []).length);
  save(); syncReminders();
}
function openHabitDetail(id) {
  const h = habitById(id); if (!h) return;
  const renderDetail = () => {
    const tk = todayK(), log = getLog(tk, h.id), done = isDone(h, log), v = log ? (log.v || 0) : 0, note = getNote(tk, h.id);
    let todayBlock = '';
    if (h.type === 'good') {
      todayBlock = `<div class="today-card">
        <div class="goal-head"><label>Today’s progress</label><b>${Math.min(v, h.goal)} / ${h.goal}${unitsTxt(h) && h.unit !== 'times' ? ' ' + unitsTxt(h) : ''}</b></div>
        <div class="stepper"><button type="button" class="step-btn" id="dtMinus" aria-label="Decrease">−</button><input class="step-val" id="dtVal" type="number" inputmode="numeric" value="${Math.min(v, h.goal)}" min="0" max="${h.goal}" aria-label="Progress today"><button type="button" class="step-btn" id="dtPlus" aria-label="Increase">+</button></div>
        <div class="field-hint">${done ? 'Goal reached for today. Lovely work.' : 'Tap + each time you make progress.'}</div></div>`;
    } else if (h.type === 'bad') {
      todayBlock = `<div class="today-card">
        <div class="goal-head"><label>Today’s slips</label><b>${v} / ${h.goal} allowed</b></div>
        <div class="stepper"><button type="button" class="step-btn" id="dtMinus" aria-label="Remove a slip">−</button><input class="step-val" id="dtVal" type="number" inputmode="numeric" value="${v}" min="0" max="999" aria-label="Slips today"><button type="button" class="step-btn" id="dtPlus" aria-label="Add a slip">+</button></div>
        <div class="field-hint">${log ? (done ? 'On track — within your limit today.' : 'Over the limit today. Tomorrow is a fresh page.') : 'No check-in yet. Log any slips, or tap the circle on Today to mark a clean day.'}</div></div>`;
    } else {
      todayBlock = `<div class="today-card"><div class="goal-head"><label>Status</label><b>${done ? 'Completed' : 'Open'}</b></div><button type="button" class="btn ${done ? 'ghost' : 'primary'} block" id="dtToggle">${done ? 'Mark as not done' : 'Mark as done'}</button></div>`;
    }
    const dots = rangeDays(14).map(k => {
      let cls = 'off';
      if (scheduledOn(h, k)) cls = isDone(h, getLog(k, h.id)) ? 'done' : 'missed';
      if (k === tk) cls += ' today';
      return `<div class="d14 ${cls}"><i></i><span>${parseD(k).getDate()}</span></div>`;
    }).join('');
    const cur = habitCurrentStreak(h), best = habitBestStreak(h), s30 = habitSuccess(h, 30);
    return `${sheetHead('Habit details')}
      <div class="detail-top"><div class="dt-icon" style="--hcs:${colorSoftOf(h)}">${h.icon || '⭐'}</div>
        <div style="min-width:0"><div class="dt-name">${esc(h.name)}</div><div class="dt-chips">
          <span class="dt-chip" style="color:${colorOf(h)}">${h.type === 'good' ? 'Build habit' : h.type === 'bad' ? 'Quit habit' : 'To-do'}</span>
          ${h.type !== 'task' ? `<span class="dt-chip">${esc(goalTxt(h))}</span><span class="dt-chip">${esc(scheduleTxt(h))}</span><span class="dt-chip">${esc(SECTION_NAME[h.section] || 'Anytime')}</span>` : ''}
          ${h.reminder ? `<span class="dt-chip">⏰ ${esc(h.reminder)}</span>` : ''}
        </div></div></div>
      ${todayBlock}
      <div class="field"><label for="dtNote">Note for today</label><textarea id="dtNote" class="inp" maxlength="600" placeholder="How did it go? What helped or got in the way?">${esc(note)}</textarea><div class="field-hint">Saved automatically. Notes show up in Reflections.</div></div>
      ${h.type !== 'task' ? `<div class="mini-stats"><div class="ms-cell"><b>${cur}</b><small>Streak</small></div><div class="ms-cell"><b>${best}</b><small>Best</small></div><div class="ms-cell"><b>${s30.pct === null ? '—' : s30.pct + '%'}</b><small>30 days</small></div></div>
      <div class="field"><label>Last 14 days</label><div class="dots14">${dots}</div></div>` : ''}
      <div class="detail-actions">
        ${h.type === 'good' ? `<button type="button" class="btn ghost" id="dtTimer">${I.timer} Start timer</button>` : ''}
        <button type="button" class="btn ghost" id="dtEdit">${I.pencil} Edit</button>
      </div>
      <div class="detail-links"><button type="button" id="dtArchive">${h.archivedAt ? 'Restore habit' : 'Archive habit'}</button><button type="button" class="red" id="dtDelete">Delete habit</button></div>`;
  };
  let wire = null;
  const paint = keep => {
    const sc = keep ? sheetBody.scrollTop : 0;
    sheetBody.innerHTML = renderDetail();
    wire();
    sheetBody.scrollTop = sc;
  };
  wire = () => {
    const b = sheetBody, q = s => b.querySelector(s), tk = todayK();
    const after = () => { afterLogChange(); paint(true); };
    const setV = nv => {
      if (h.type === 'good') {
        nv = clamp(nv, 0, h.goal);
        if (nv <= 0) removeLog(tk, h.id); else setLog(tk, h.id, { v: nv });
      } else if (h.type === 'bad') {
        nv = clamp(nv, 0, 999); setLog(tk, h.id, { v: nv });
      }
      hap('selection'); after();
    };
    if (q('#dtPlus')) {
      q('#dtMinus').addEventListener('click', () => {
        const log = getLog(tk, h.id), v = log ? (log.v || 0) : 0;
        if (!log) return;
        if (h.type === 'bad' && v <= 1) { removeLog(tk, h.id); hap('selection'); after(); return; }
        if (h.type === 'good' && v <= 0) return;
        setV(v - 1);
      });
      q('#dtPlus').addEventListener('click', () => {
        const log = getLog(tk, h.id), v = log ? (log.v || 0) : 0;
        const before = isDone(h, log);
        if (h.type === 'good') setV(Math.min(h.goal, v + 1));
        else setV(v + 1);
        const afterDone = isDone(h, getLog(tk, h.id));
        if (!before && afterDone && h.type === 'good') { hap('success'); const r = q('#dtPlus').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, colorOf(h)); }
      });
      q('#dtVal').addEventListener('change', e => {
        let v = parseInt(e.target.value, 10); if (isNaN(v)) v = 0;
        if (h.type === 'bad' && v <= 0 && !getLog(tk, h.id)) return;
        setV(v);
      });
    }
    const tg = q('#dtToggle');
    if (tg) tg.addEventListener('click', () => {
      const before = isDone(h, getLog(tk, h.id));
      toggleCheck(h, tk);
      const nowDone = isDone(h, getLog(tk, h.id));
      if (!before && nowDone) hap('success'); else hap('light');
      after();
    });
    q('#dtNote').addEventListener('input', e => { setNote(tk, h.id, e.target.value); save(); });
    const tim = q('#dtTimer');
    if (tim) tim.addEventListener('click', () => {
      timer.habitId = h.id; closeSheet(); tab = 'timer'; render({ toTop: true }); hap('selection');
    });
    q('#dtEdit').addEventListener('click', () => { openHabitEditor(h.id); hap('light'); });
    q('#dtArchive').addEventListener('click', () => {
      const wasArchived = !!h.archivedAt;
      h.archivedAt = wasArchived ? null : todayK();
      save(); syncReminders(); closeSheet(); render({ keepScroll: true }); hap('medium');
      toast(wasArchived ? 'Habit restored' : 'Habit archived — find it in Settings');
    });
    q('#dtDelete').addEventListener('click', () => {
      openConfirm({
        emoji: '🗑️', title: 'Delete this habit?', msg: '“' + h.name + '” and all of its history, notes and challenge entries will be removed. This cannot be undone.',
        yes: 'Delete', danger: true, onYes: () => { deleteHabit(h.id); closeSheet(); render({ keepScroll: true }); hap('warning'); toast('Habit deleted'); }
      });
    });
  };
  openSheet(renderDetail(), wire);
}

/* ---------- confirm dialog ---------- */
function openConfirm(opt) {
  openSheet(`<div class="confirm"><div class="confirm-emoji">${opt.emoji || '🤔'}</div><h3>${esc(opt.title)}</h3><p>${esc(opt.msg || '')}</p>
    <div class="confirm-btns"><button type="button" class="btn ghost" id="cfNo">Cancel</button><button type="button" class="btn ${opt.danger ? 'danger' : 'primary'}" id="cfYes">${esc(opt.yes || 'Confirm')}</button></div></div>`, () => {
    sheetBody.querySelector('#cfNo').addEventListener('click', () => { closeSheet(); hap('light'); });
    sheetBody.querySelector('#cfYes').addEventListener('click', () => { closeSheet(); if (opt.onYes) opt.onYes(); });
  });
}

/* ---------- settings ---------- */
const ACC_CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg>';
function swatchHex(a, theme) { return a.key === 'mono' ? (theme === 'light' ? '#1E1C19' : '#E9E7E2') : a.hex; }
function swatchInk(a, theme) { return a.key === 'mono' ? (theme === 'light' ? '#FFFFFF' : '#111111') : '#0B0B0B'; }

function settingsHTML() {
  const s = state.settings;
  const arch = state.habits.filter(h => h.archivedAt).sort(byOrder);
  return `${sheetHead('Settings')}
  <div class="field" style="margin-top:2px"><label for="setName">Your name</label><input id="setName" class="inp" maxlength="30" placeholder="Used in your greeting" value="${esc(state.profile.name || '')}" autocomplete="off"></div>
  <div class="field"><label>Theme</label><div class="seg" id="setTheme">${[['dark', 'Dark'], ['light', 'Light'], ['amoled', 'AMOLED']].map(t => `<button type="button" data-settheme="${t[0]}" class="${s.theme === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div></div>
  <div class="field"><label>Accent colour</label><div class="acc-row" id="setAccent">${ACCENTS.map(a => `<button type="button" class="acc-opt ${s.accent === a.key ? 'on' : ''}" data-setacc="${a.key}" style="background:${swatchHex(a, s.theme)};color:${swatchInk(a, s.theme)}" aria-label="${a.key}">${ACC_CHECK}</button>`).join('')}</div></div>
  <div class="field"><label>Feel</label><div class="set-group">
    <label class="set-row" for="setAnim"><span><b>Animations</b><small>Springy motion and celebration effects</small></span><input type="checkbox" class="sw" id="setAnim" ${s.anim ? 'checked' : ''}></label>
    <label class="set-row" for="setHap"><span><b>Haptics</b><small>Gentle vibration on taps and wins</small></span><input type="checkbox" class="sw" id="setHap" ${s.haptics ? 'checked' : ''}></label>
  </div></div>
  <div class="field"><label>Reminders</label><div class="set-group" style="padding:14px 16px">
    <div style="font-size:13px;line-height:1.5;color:var(--muted)">Habit reminders are scheduled on this device for the next 7 days. <b style="color:var(--text);font-weight:700">Open the app every few days</b> to keep them rolling.</div>
    <div class="set-actions" style="margin-top:12px"><button type="button" class="btn ghost" id="setNotif" style="width:100%">${I.clock} Enable / refresh reminders</button></div>
  </div></div>
  <div class="field"><label>Data</label><div class="set-actions" style="margin-top:0">
    <button type="button" class="btn ghost" id="setExport">${I.download} Export backup</button>
    <button type="button" class="btn ghost" id="setImport">${I.upload} Import backup</button>
  </div><div class="set-note">Backups are plain JSON files that you keep wherever you like. Nothing leaves your device unless you share it.</div></div>
  ${arch.length ? `<div class="field"><label>Archived habits</label><div class="set-group" style="padding:4px 14px">${arch.map(h => `<div class="arch-row" style="--hcs:${colorSoftOf(h)}"><span class="arch-ic">${h.icon || '⭐'}</span><span class="arch-name">${esc(h.name)}</span><button type="button" class="mini-btn" data-archrestore="${h.id}">Restore</button><button type="button" class="mini-btn red" data-archdelete="${h.id}">Delete</button></div>`).join('')}</div></div>` : ''}
  <div class="field"><label>About</label><div class="set-group" style="padding:14px 16px"><div style="display:flex;align-items:center;gap:9px;font-size:14px;font-weight:800">Do It <span style="font-size:11px;font-weight:700;color:var(--muted);background:var(--fill);padding:3px 8px;border-radius:999px">v2.0</span></div><div class="set-note" style="margin:6px 0 0">A calm habit tracker for the things that matter. All data stays on this device.</div></div></div>
  <div style="margin-top:14px"><button type="button" class="btn danger block" id="setReset">${I.trash} Reset everything</button></div>`;
}

function downloadText(name, text) {
  try {
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  } catch (e) { return false; }
}

function openExportSheet() {
  let data = '{}';
  try { const copy = Object.assign({}, state); delete copy.reminderIds; data = JSON.stringify(copy, null, 2); } catch (e) {}
  const fname = 'do-it-backup-' + todayK() + '.json';
  openSheet(`${sheetHead('Export backup')}
    <p class="sheet-sub">This file contains all of your habits, history, notes, challenges and settings. Keep it somewhere safe, or copy the text below.</p>
    <textarea class="inp" id="expText" readonly style="min-height:200px;font-size:11.5px;line-height:1.5;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre;overflow:auto">${esc(data)}</textarea>
    <div class="sheet-foot"><div style="display:flex;gap:9px"><button type="button" class="btn ghost" id="expCopy" style="flex:1">Copy text</button><button type="button" class="btn primary" id="expFile" style="flex:1">${I.download} Save file</button></div></div>`, () => {
    const q = s => sheetBody.querySelector(s);
    q('#expCopy').addEventListener('click', () => {
      hap('selection');
      const ta = q('#expText');
      const fallback = () => { try { ta.focus(); ta.select(); document.execCommand('copy'); toast('Backup copied'); } catch (e) { toast('Select the text above and copy it'); } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(data).then(() => toast('Backup copied')).catch(fallback);
      else fallback();
    });
    q('#expFile').addEventListener('click', () => {
      hap('selection');
      if (downloadText(fname, data)) toast('Backup file saved'); else toast('Download unavailable — use Copy text instead');
    });
  });
}

function resetAll() {
  const oldIds = state.reminderIds || [];
  const N = notifPlugin();
  if (N && oldIds.length) {
    try { const p = N.cancel({ notifications: oldIds.map(id => ({ id })) }); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  }
  try { localStorage.removeItem(KEY); } catch (e) {}
  state = normalize(defaultState());
  save(); applyTheme();
  tab = 'today'; calMonth = todayK().slice(0, 7); calSel = todayK(); lastTab = null;
  timer.running = false; timer.done = false; timer.total = timer.minutes * 60000; timer.remaining = timer.total;
  closeSheet();
  render();
  hap('success');
  showOnboarding();
}

function wireSettings(paint) {
  const b = sheetBody, q = s => b.querySelector(s);
  const nameInp = q('#setName');
  if (nameInp) nameInp.addEventListener('input', e => {
    state.profile.name = e.target.value.slice(0, 30); save();
    if (tab === 'today') renderTopbar();
  });
  b.querySelectorAll('[data-settheme]').forEach(btn => btn.addEventListener('click', () => {
    state.settings.theme = btn.dataset.settheme; applyTheme(); save(); hap('selection'); paint(true);
  }));
  b.querySelectorAll('[data-setacc]').forEach(btn => btn.addEventListener('click', () => {
    state.settings.accent = btn.dataset.setacc; applyTheme(); save(); hap('selection'); paint(true);
  }));
  const an = q('#setAnim');
  if (an) an.addEventListener('change', () => { state.settings.anim = an.checked; applyTheme(); save(); hap('selection'); });
  const hp = q('#setHap');
  if (hp) hp.addEventListener('change', () => { state.settings.haptics = hp.checked; save(); hap('selection'); });
  const nf = q('#setNotif');
  if (nf) nf.addEventListener('click', () => {
    hap('selection');
    if (!notifPlugin()) { toast('Reminders work in the Android app — notifications aren’t available here'); return; }
    initNotifChannel().then(() => ensureNotifPermission()).then(ok => {
      syncReminders();
      hap(ok ? 'success' : 'warning');
      toast(ok ? 'Reminders are on for the next 7 days' : 'Notifications are blocked in system settings');
    }).catch(() => {});
  });
  const ex = q('#setExport');
  if (ex) ex.addEventListener('click', openExportSheet);
  const im = q('#setImport');
  if (im) im.addEventListener('click', () => { const f = $('#importFile'); if (f) f.click(); });
  b.querySelectorAll('[data-archrestore]').forEach(btn => btn.addEventListener('click', () => {
    const h = habitById(btn.dataset.archrestore); if (!h) return;
    h.archivedAt = null; save(); syncReminders(); hap('success'); paint(true); render({ keepScroll: true }); toast('Habit restored');
  }));
  b.querySelectorAll('[data-archdelete]').forEach(btn => btn.addEventListener('click', () => {
    const h = habitById(btn.dataset.archdelete); if (!h) return;
    openConfirm({
      emoji: '🗑️', title: 'Delete this habit?', msg: '“' + h.name + '” and all of its history and notes will be removed forever.',
      yes: 'Delete', danger: true,
      onYes: () => { deleteHabit(h.id); render({ keepScroll: true }); hap('warning'); toast('Habit deleted'); openSettings(); }
    });
  }));
  const rs = q('#setReset');
  if (rs) rs.addEventListener('click', () => {
    openConfirm({
      emoji: '⚠️', title: 'Reset everything?', msg: 'This clears all habits, history, challenges, notes and settings from this device. It cannot be undone.',
      yes: 'Reset all', danger: true, onYes: resetAll
    });
  });
}

function openSettings() {
  const paint = keep => {
    const sc = keep ? sheetBody.scrollTop : 0;
    sheetBody.innerHTML = settingsHTML();
    wireSettings(paint);
    sheetBody.scrollTop = sc;
  };
  openSheet(settingsHTML(), () => wireSettings(paint));
}

/* ---------- challenge creator ---------- */
const CH_BADGES = ['🏅', '🔥', '🌟', '💪', '🧠', '🏆', '🎯', '🥇', '🌈', '⚡'];
function openChallengeCreator() {
  const habits = state.habits.filter(h => !h.archivedAt && h.type !== 'task').sort(byOrder);
  const presets = [3, 7, 14, 21, 30, 60];
  const d = { name: '', target: 7, picks: {}, badge: '🏅' };
  const html = `${sheetHead('New challenge')}
    <p class="sheet-sub">Complete all of your chosen habits on every scheduled day to build the streak. Reach the target to earn your badge — then keep the streak going.</p>
    <div class="field" style="margin-top:4px"><label for="chName">Challenge name</label><input id="chName" class="inp" maxlength="40" placeholder="e.g. A calmer week" autocomplete="off"></div>
    <div class="field"><div class="goal-head"><label>Target</label><b id="chTargetTxt" style="font-size:13px;font-weight:800">${d.target} days</b></div>
      <div class="chips" id="chPresets">${presets.map(p => `<button type="button" class="chip ${p === d.target ? 'on' : ''}" data-target="${p}">${p} days</button>`).join('')}</div>
    </div>
    <div class="field"><label>Habits</label>${habits.length
      ? `<div class="chips" id="chHabits">${habits.map(h => `<button type="button" class="chip" data-hid="${h.id}">${h.icon || '⭐'} ${esc(h.name)}</button>`).join('')}</div><div class="field-hint">Pick one or several. A day counts when every selected habit scheduled that day is done.</div>`
      : '<p class="field-hint" style="margin-top:0">You need at least one active habit (not a to-do) to start a challenge. Create a habit first, then come back here.</p>'}</div>
    <div class="field"><label>Badge</label><div class="chips" id="chBadges">${CH_BADGES.map(b => `<button type="button" class="chip ${b === d.badge ? 'on' : ''}" data-badge="${b}" style="font-size:19px;padding:7px 12px" aria-label="Badge ${b}">${b}</button>`).join('')}</div></div>
    <div class="sheet-foot"><button type="button" class="btn primary block" id="chCreate" ${habits.length ? '' : 'disabled'}>Start challenge</button></div>`;
  openSheet(html, () => {
    const b = sheetBody, q = s => b.querySelector(s);
    q('#chName').addEventListener('input', e => { d.name = e.target.value; });
    q('#chPresets').addEventListener('click', e => {
      const c = e.target.closest('[data-target]'); if (!c) return;
      d.target = +c.dataset.target;
      b.querySelectorAll('#chPresets .chip').forEach(x => x.classList.toggle('on', x === c));
      q('#chTargetTxt').textContent = d.target + ' days';
      hap('selection');
    });
    const hb = q('#chHabits');
    if (hb) hb.addEventListener('click', e => {
      const c = e.target.closest('[data-hid]'); if (!c) return;
      const id = c.dataset.hid;
      if (d.picks[id]) { d.picks[id] = false; c.classList.remove('on'); } else { d.picks[id] = true; c.classList.add('on'); }
      hap('selection');
    });
    q('#chBadges').addEventListener('click', e => {
      const c = e.target.closest('[data-badge]'); if (!c) return;
      d.badge = c.dataset.badge;
      b.querySelectorAll('#chBadges .chip').forEach(x => x.classList.toggle('on', x === c));
      hap('selection');
    });
    q('#chCreate').addEventListener('click', () => {
      const ids = Object.keys(d.picks).filter(k => d.picks[k]);
      if (!ids.length) { toast('Pick at least one habit'); hap('warning'); return; }
      state.challenges.push({
        id: uid(), name: (d.name || '').trim().slice(0, 40) || d.target + '-day challenge', badge: d.badge,
        habitIds: ids, target: d.target, createdAt: todayK(), earnedAt: null
      });
      save(); closeSheet(); render({ keepScroll: true }); hap('success'); toast('Challenge started — good luck');
    });
  });
}

/* ---------- onboarding ---------- */
const onboardEl = $('#onboard');
let ob = null;
function showOnboarding() {
  ob = { step: 0, name: '', picks: {}, theme: state.settings.theme, accent: state.settings.accent };
  onboardEl.hidden = false;
  paintOnboard();
}
function paintOnboard() {
  const i = ob.step;
  let body = '';
  if (i === 0) {
    body = `<img class="ob-logo" src="Logo.png" alt="Do It">
      <div class="ob-title">Small habits.<br>Real momentum.</div>
      <div class="ob-sub">Welcome to Do It — a calm, beautiful place for your habits, routines and goals. Let’s set things up in a few seconds.</div>
      <div class="ob-name"><label class="field-label" for="obName">Your name (optional)</label><input id="obName" class="inp" maxlength="30" placeholder="e.g. Alex" value="${esc(ob.name)}" autocomplete="off"></div>`;
  } else if (i === 1) {
    body = `<div class="ob-emoji">🌱</div>
      <div class="ob-title">Pick a few habits to start</div>
      <div class="ob-sub">Choose any that feel right. You can add your own or change these later.</div>
      <div class="ob-grid">${STARTERS.map(s => `<button type="button" class="ob-card ${ob.picks[s.key] ? 'on' : ''}" data-obpick="${s.key}" style="--hcs:${colorMeta(s.color).soft}"><span class="ob-ic">${s.icon}</span><span><b>${esc(s.name)}</b><small>${s.type === 'bad' ? 'Quit · ' + esc(goalTxt(s)) : 'Build · ' + esc(s.goal > 1 ? goalTxt(s) : 'daily')}</small></span></button>`).join('')}</div>`;
  } else {
    body = `<div class="ob-emoji">🎨</div>
      <div class="ob-title">Make it yours</div>
      <div class="ob-sub">Pick a mood. You can fine-tune theme, accent and more from Settings later.</div>
      <div class="field"><label>Theme</label><div class="seg">${[['dark', 'Dark'], ['light', 'Light'], ['amoled', 'AMOLED']].map(t => `<button type="button" data-obtheme="${t[0]}" class="${ob.theme === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div></div>
      <div class="field"><label>Accent</label><div class="acc-row">${ACCENTS.map(a => `<button type="button" class="acc-opt ${ob.accent === a.key ? 'on' : ''}" data-obacc="${a.key}" style="background:${swatchHex(a, ob.theme)};color:${swatchInk(a, ob.theme)}" aria-label="${a.key}">${ACC_CHECK}</button>`).join('')}</div></div>`;
  }
  const pickCount = Object.keys(ob.picks).filter(k => ob.picks[k]).length;
  const nextLabel = i === 0 ? 'Continue' : i === 1 ? (pickCount ? 'Continue with ' + pickCount : 'Continue') : 'Start using Do It';
  onboardEl.innerHTML = `<div class="ob">
    <button type="button" class="ob-skip" data-obskip>Skip</button>
    <div class="ob-body">${body}</div>
    <div class="ob-foot">
      <div class="ob-dots">${[0, 1, 2].map(d => `<span class="ob-dot ${d === i ? 'on' : ''}"></span>`).join('')}</div>
      <div style="display:flex;gap:9px">
        ${i > 0 ? '<button type="button" class="btn ghost" id="obBack" style="flex:0 0 88px">Back</button>' : ''}
        <button type="button" class="btn primary" id="obNext" style="flex:1">${nextLabel}</button>
      </div>
    </div>
  </div>`;
  wireOnboard();
}
function wireOnboard() {
  const q = s => onboardEl.querySelector(s);
  const paintAccents = () => {
    onboardEl.querySelectorAll('[data-obacc]').forEach(x => {
      const a = ACCENTS.find(z => z.key === x.dataset.obacc); if (!a) return;
      x.classList.toggle('on', a.key === ob.accent);
      x.style.background = swatchHex(a, ob.theme);
      x.style.color = swatchInk(a, ob.theme);
    });
  };
  const skip = q('[data-obskip]');
  if (skip) skip.addEventListener('click', () => { hap('light'); finishOnboarding(false); });
  const name = q('#obName');
  if (name) name.addEventListener('input', e => { ob.name = e.target.value; });
  onboardEl.querySelectorAll('[data-obpick]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.obpick; ob.picks[k] = !ob.picks[k];
    b.classList.toggle('on', !!ob.picks[k]);
    hap('selection');
    const n = Object.keys(ob.picks).filter(x => ob.picks[x]).length;
    const nx = q('#obNext');
    if (nx && ob.step === 1) nx.textContent = n ? 'Continue with ' + n : 'Continue';
  }));
  onboardEl.querySelectorAll('[data-obtheme]').forEach(b => b.addEventListener('click', () => {
    ob.theme = b.dataset.obtheme; state.settings.theme = ob.theme; applyTheme();
    onboardEl.querySelectorAll('[data-obtheme]').forEach(x => x.classList.toggle('on', x === b));
    paintAccents();
    hap('selection');
  }));
  onboardEl.querySelectorAll('[data-obacc]').forEach(b => b.addEventListener('click', () => {
    ob.accent = b.dataset.obacc; state.settings.accent = ob.accent; applyTheme();
    paintAccents();
    hap('selection');
  }));
  const back = q('#obBack');
  if (back) back.addEventListener('click', () => { if (ob.step > 0) { ob.step--; hap('light'); paintOnboard(); } });
  const next = q('#obNext');
  if (next) next.addEventListener('click', () => {
    if (ob.step === 0) {
      const n = q('#obName'); if (n) ob.name = n.value;
      ob.step = 1; hap('selection'); paintOnboard();
    } else if (ob.step === 1) {
      ob.step = 2; hap('selection'); paintOnboard();
    } else {
      finishOnboarding(true);
    }
  });
}
function finishOnboarding(withPicks) {
  state.profile.name = String(ob.name || '').trim().slice(0, 30);
  state.settings.theme = ob.theme;
  state.settings.accent = ob.accent;
  if (withPicks) {
    let order = Math.max(-1, ...state.habits.map(h => h.order || 0));
    Object.keys(ob.picks).forEach(k => {
      if (!ob.picks[k]) return;
      const st = STARTERS.find(s => s.key === k); if (!st) return;
      const base = draftFromStarter(st);
      state.habits.push({
        id: base.id, name: base.name, icon: base.icon, color: base.color, type: base.type, goal: base.goal, unit: base.unit,
        days: base.days, reminder: '', section: base.section, createdAt: todayK(), archivedAt: null, order: ++order
      });
    });
  }
  state.onboarded = true;
  ob = null;
  onboardEl.hidden = true;
  onboardEl.innerHTML = '';
  save(); applyTheme(); hap('success'); render();
  if (notifPlugin()) { initNotifChannel(); syncReminders(); }
}

/* ---------- swipe on habit cards ---------- */
let sw = null;
let suppressClickUntil = 0;

function commitSwipe(id, dir) {
  const h = habitById(id);
  if (!h) { render({ keepScroll: true }); return; }
  const tk = todayK();
  if (dir < 0) {
    removeLog(tk, id); afterLogChange(); hap('light'); render({ keepScroll: true });
    return;
  }
  const log = getLog(tk, id);
  let changed = false;
  if (h.type === 'good') {
    if (!isDone(h, log)) { setLog(tk, id, { v: h.goal }); changed = true; }
  } else if (h.type === 'bad') {
    if (!log) { setLog(tk, id, { v: 0 }); changed = true; }
  } else {
    if (!isDone(h, log)) { setLog(tk, id, { v: 1 }); changed = true; }
  }
  if (changed) {
    afterLogChange(); hap('success');
    render({ keepScroll: true, popId: id });
  } else {
    hap('light');
    render({ keepScroll: true });
  }
}
function finishSwipe(e) {
  if (!sw || (e && e.pointerId !== undefined && e.pointerId !== sw.pid)) return;
  const s = sw; sw = null;
  if (!s.active) return;
  suppressClickUntil = Date.now() + 320;
  const cancelled = !!(e && e.type === 'pointercancel');
  const dir = cancelled ? 0 : (s.dx >= 64 ? 1 : s.dx <= -64 ? -1 : 0);
  s.card.classList.remove('swiping');
  if (dir === 0) {
    s.card.style.transition = 'transform .34s cubic-bezier(.34,1.56,.64,1)';
    s.card.style.transform = 'translateX(0px)';
    if (s.bgR) s.bgR.style.opacity = 0;
    if (s.bgL) s.bgL.style.opacity = 0;
    setTimeout(() => { s.card.style.transition = ''; s.card.style.transform = ''; }, 360);
    return;
  }
  s.card.style.transition = 'transform .2s cubic-bezier(.22,1,.36,1)';
  s.card.style.transform = 'translateX(' + (dir > 0 ? 560 : -560) + 'px)';
  if (s.bgR) s.bgR.style.opacity = dir > 0 ? 1 : 0;
  if (s.bgL) s.bgL.style.opacity = dir < 0 ? 1 : 0;
  const sid = s.id, sdir = dir;
  setTimeout(() => { commitSwipe(sid, sdir); }, 170);
}
function wireSwipe() {
  viewEl.addEventListener('pointerdown', e => {
    if (e.isPrimary === false || e.button > 0) return;
    const wrap = e.target.closest('.swipe-wrap'); if (!wrap) return;
    if (e.target.closest('button')) return;
    const card = wrap.querySelector('.hcard'); if (!card) return;
    sw = {
      id: wrap.dataset.id, wrap, card,
      bgR: wrap.querySelector('.swipe-bg.right'), bgL: wrap.querySelector('.swipe-bg.left'),
      x0: e.clientX, y0: e.clientY, dx: 0, active: false, pid: e.pointerId
    };
  });
  window.addEventListener('pointermove', e => {
    if (!sw || e.pointerId !== sw.pid) return;
    const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0;
    if (!sw.active) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { sw = null; return; }
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy)) return;
      sw.active = true;
      sw.card.classList.add('swiping');
      hap('selection');
    }
    if (e.cancelable) e.preventDefault();
    const d = clamp(dx, -150, 150);
    sw.dx = d;
    sw.card.style.transform = 'translateX(' + d + 'px)';
    if (sw.bgR) sw.bgR.style.opacity = d > 0 ? Math.min(1, d / 70) : 0;
    if (sw.bgL) sw.bgL.style.opacity = d < 0 ? Math.min(1, -d / 70) : 0;
  }, { passive: false });
  window.addEventListener('pointerup', finishSwipe);
  window.addEventListener('pointercancel', finishSwipe);
}

/* ---------- global actions ---------- */
function onGlobalClick(e) {
  const closeBtn = e.target.closest('[data-sheet-close]');
  if (closeBtn) { closeSheet(); hap('light'); return; }
  const actEl = e.target.closest('[data-act]');
  if (!actEl) {
    const card = e.target.closest('.hcard');
    if (card && Date.now() >= suppressClickUntil) { hap('light'); openHabitDetail(card.dataset.id); }
    return;
  }
  const act = actEl.dataset.act;
  const id = actEl.dataset.id;

  if (act === 'tab') {
    const t = actEl.dataset.tab;
    if (t === tab) {
      try { viewEl.scrollTo({ top: 0, behavior: state.settings.anim ? 'smooth' : 'auto' }); } catch (err) { viewEl.scrollTop = 0; }
      return;
    }
    tab = t; hap('selection'); render(); return;
  }
  if (act === 'settings') { hap('light'); openSettings(); return; }
  if (act === 'add') { hap('light'); openHabitEditor(null); return; }
  if (act === 'suggest') { hap('light'); openHabitEditor(null, actEl.dataset.key); return; }

  if (act === 'toggle') {
    const h = habitById(id); if (!h) return;
    const tk = todayK();
    const rect = actEl.getBoundingClientRect();
    toggleCheck(h, tk);
    const nowDone = isDone(h, getLog(tk, h.id));
    afterLogChange();
    if (nowDone) { hap('success'); burst(rect.left + rect.width / 2, rect.top + rect.height / 2, colorOf(h)); }
    else hap('light');
    render({ keepScroll: true, popId: nowDone ? id : undefined });
    return;
  }

  if (act === 'slip') {
    const h = habitById(id); if (!h) return;
    const tk = todayK();
    const cur = getLog(tk, id);
    const nv = (cur ? cur.v || 0 : 0) + 1;
    setLog(tk, id, { v: nv });
    afterLogChange();
    hap(nv > h.goal ? 'warning' : 'light');
    render({ keepScroll: true });
    if (nv === h.goal + 1) toast('That’s over today’s limit — tomorrow is a fresh page');
    return;
  }

  if (act === 'detail') { hap('light'); openHabitDetail(id); return; }

  if (act === 'calsel') {
    if (actEl.disabled) return;
    calSel = actEl.dataset.k; hap('selection'); render(); return;
  }
  if (act === 'caltoday') {
    calSel = todayK(); calMonth = calSel.slice(0, 7); hap('selection'); render(); return;
  }
  if (act === 'calprev' || act === 'calnext') {
    const p = calMonth.split('-').map(Number);
    const dt = new Date(p[0], p[1] - 1 + (act === 'calnext' ? 1 : -1), 1);
    calMonth = dt.getFullYear() + '-' + pad(dt.getMonth() + 1);
    const tk = todayK();
    calSel = calMonth === tk.slice(0, 7) ? tk : calMonth + '-01';
    hap('selection'); render(); return;
  }
  if (act === 'caltoggle') {
    const h = habitById(id); if (!h) return;
    const k = actEl.dataset.k || calSel;
    if (k > todayK()) return;
    const before = isDone(h, getLog(k, id));
    if (before) removeLog(k, id);
    else setLog(k, id, { v: h.type === 'bad' ? 0 : h.type === 'task' ? 1 : h.goal });
    const nowDone = isDone(h, getLog(k, id));
    afterLogChange();
    if (!before && nowDone) { hap('success'); } else hap('light');
    render({ keepScroll: true });
    return;
  }

  if (act === 'newchallenge') { hap('light'); openChallengeCreator(); return; }
  if (act === 'delchallenge') {
    const c = state.challenges.find(x => x.id === id); if (!c) return;
    openConfirm({
      emoji: '🎯', title: 'Remove challenge?', msg: '“' + c.name + '” will be removed from your goals.',
      yes: 'Remove', danger: true,
      onYes: () => {
        state.challenges = state.challenges.filter(x => x.id !== id);
        save(); hap('warning'); render({ keepScroll: true }); toast('Challenge removed');
      }
    });
    return;
  }

  if (act === 'tpreset') {
    if (timer.running) { toast('Pause or reset the timer first'); hap('warning'); return; }
    timer.minutes = clamp(parseInt(actEl.dataset.min, 10) || 25, 1, 180);
    timer.total = timer.minutes * 60000; timer.remaining = timer.total; timer.done = false;
    hap('selection'); render({ keepScroll: true }); return;
  }
  if (act === 'tstart') { if (timer.running) pauseTimer(); else startTimer(); return; }
  if (act === 'treset') { resetTimer(); return; }
}

/* ---------- init ---------- */
function init() {
  fabEl.innerHTML = I.plus;
  applyTheme();
  renderTabbar();
  render();
  document.addEventListener('click', onGlobalClick);
  wireSwipe();

  scrimEl.addEventListener('click', () => {
    if (sheetEl.classList.contains('open')) { closeSheet(); hap('light'); }
  });

  /* sheet drag-to-dismiss */
  const grip = $('#sheetGrip');
  let drag = null;
  if (grip) {
    grip.addEventListener('pointerdown', e => {
      if (!sheetEl.classList.contains('open')) return;
      drag = { y0: e.clientY, dy: 0, pid: e.pointerId, t0: performance.now() };
      sheetEl.classList.add('dragging');
      try { grip.setPointerCapture(e.pointerId); } catch (err) {}
    });
    grip.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.pid) return;
      drag.dy = Math.max(0, e.clientY - drag.y0);
      sheetEl.style.transform = 'translateY(' + drag.dy + 'px)';
    });
    const endDrag = () => {
      if (!drag) return;
      const d = drag; drag = null;
      sheetEl.classList.remove('dragging');
      const fast = (performance.now() - d.t0) < 320 && d.dy > 26;
      sheetEl.style.transform = '';
      if (d.dy > 110 || fast) { closeSheet(); hap('light'); }
    };
    grip.addEventListener('pointerup', endDrag);
    grip.addEventListener('pointercancel', endDrag);
  }

  /* timer habit picker */
  viewEl.addEventListener('change', e => {
    if (e.target && e.target.id === 'timerHabit') {
      timer.habitId = e.target.value;
      updateTimerUI();
      hap('selection');
    }
  });

  /* backup import */
  const importFile = $('#importFile');
  if (importFile) importFile.addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const parsed = JSON.parse(String(rd.result || ''));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.habits)) throw new Error('bad');
        state = normalize(parsed);
        state.onboarded = true;
        save(); applyTheme();
        closeSheet();
        render({ keepScroll: false });
        syncReminders();
        hap('success'); toast('Backup restored');
      } catch (err) {
        hap('warning'); toast('That file isn’t a Do It backup');
      }
    };
    rd.onerror = () => { hap('warning'); toast('Could not read that file'); };
    rd.readAsText(f);
  });

  /* clock */
  setInterval(() => { if (timer.running) tickTimer(); }, 250);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (timer.running) tickTimer();
    if (state.onboarded && notifPlugin()) syncReminders();
  });

  if (!state.onboarded) showOnboarding();
  else if (notifPlugin()) { initNotifChannel(); syncReminders(); }
}

init();
})();
