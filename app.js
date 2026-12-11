'use strict';
/* Lesson Lens: local-first lesson observation prototype.
   Everything (lesson data and video) is stored in this browser's IndexedDB on the device. Nothing is uploaded. */

// ---------- Categories ----------
const DEFAULT_CATS = [
  { id: 'entry', name: 'Entry routine / Do Now', short: 'Do Now', icon: 'clipboard', kind: 'timed', talk: false, work: true,
    desc: 'A task is waiting as students arrive. An established routine: students start without you teaching.' },
  { id: 'explain', name: 'Explanation & questioning', short: 'Explain & ask', icon: 'board', kind: 'timed', talk: true,
    desc: 'You are leading the whole class: explaining, questioning or discussing. Students are listening or answering, not working on their own.' },
  { id: 'model', name: 'Modelling / worked example', short: 'Modelling', icon: 'pencil', kind: 'timed', talk: true,
    desc: 'You are showing how: thinking aloud, a worked example or a live demonstration.' },
  { id: 'scan', name: 'Independent work: scanning the room', short: 'Scanning room', icon: 'eye', kind: 'timed', talk: false, work: true,
    desc: 'The task is set. You have stepped back and are watching the whole room: who is on task, learning and engaged, and what to do next.' },
  { id: 'tables', name: 'Independent work: at tables', short: 'At tables', icon: 'desk', kind: 'timed', talk: false, work: true,
    desc: 'Students are working and you are at individual tables, helping or intervening.' },
  { id: 'group', name: 'Pair / group work', short: 'Pairs/groups', icon: 'users', kind: 'timed', talk: false, work: true,
    desc: 'Students are working together in pairs or groups.' },
  { id: 'transition', name: 'Transitions & admin', short: 'Transition', icon: 'swap', kind: 'timed', talk: false,
    desc: 'Moving between activities, handing out resources, settling, packing away.' },
  { id: 'cfu', name: 'Check for understanding', short: 'CFU', icon: 'check', kind: 'count', desc: 'Any check for understanding. Tap now; choose which kind (hinge question, cold call, whiteboards…) afterwards.' },
  { id: 'feedback', name: 'Individual feedback', short: 'Feedback', icon: 'feedback', kind: 'count', desc: 'Feedback to one student on their work.' },
  { id: 'behaviour', name: 'Behaviour correction', short: 'Behaviour', icon: 'hand', kind: 'count', desc: 'Each time you correct or redirect behaviour.' },
];
// ---------- Icons ----------
// One line-icon set (24px grid, 2px rounded strokes, currentColor) used everywhere instead of emoji.
const ICONS = {
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
  board: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v3.5M8 20h8"/><path d="M7 8.5h6M7 11.5h9"/>',
  pencil: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/><path d="M14 20h6"/>',
  question: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/><path d="M10 8.5a2 2 0 1 1 2.9 1.8c-.6.3-.9.7-.9 1.3"/><path d="M12 13.6v.1"/>',
  eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  desk: '<circle cx="9" cy="5.5" r="2.5"/><path d="M4.5 20v-5.5A4.5 4.5 0 0 1 9 10a4.5 4.5 0 0 1 4.3 3.2"/><path d="M11 15h10M19 15v5M13 15v5"/>',
  users: '<circle cx="8.5" cy="8" r="3"/><path d="M2.5 20a6 6 0 0 1 12 0"/><circle cx="16.5" cy="9" r="2.5"/><path d="M15 14.2A5 5 0 0 1 21.5 19"/>',
  swap: '<path d="M4 8h14l-3.5-3.5"/><path d="M20 16H6l3.5 3.5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>',
  feedback: '<circle cx="8" cy="7" r="3"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0"/><path d="M14 4h7v5.5h-3.5L15 12V9.5h-1z"/>',
  hand: '<path d="M8 12.5V6a1.5 1.5 0 0 1 3 0v5"/><path d="M11 10.5V4.5a1.5 1.5 0 0 1 3 0v6"/><path d="M14 10.5V6a1.5 1.5 0 0 1 3 0v7.5c0 4-2.6 7-6.3 7-2.8 0-4.4-1.4-5.8-3.8l-1.6-2.8a1.5 1.5 0 0 1 2.6-1.5L8 14"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4.5h11l-2 4 2 4H5"/>',
  bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  bulb: '<path d="M9 17.5h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.4.3.6.8.6 1.3v1h6v-1c0-.5.2-1 .6-1.3A6 6 0 0 0 12 3z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
  chat: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  person: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20.5a7 7 0 0 1 14 0"/>',
  folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2.5h8.4A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  megaphone: '<path d="M3.5 10v4h3l8 4.5v-13l-8 4.5z"/><path d="M6.5 14l1.2 5h2.6l-1-4.3"/><path d="M18 9a4 4 0 0 1 0 6"/>',
  tag: '<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8.5" cy="8.5" r="1.5"/>',
  hourglass: '<path d="M6.5 3h11M6.5 21h11"/><path d="M7.5 3c0 5 9 5 9 9s-9 4-9 9M16.5 3c0 5-9 5-9 9s9 4 9 9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.3 3 14.7 0 18M12 3c-3 3.3-3 14.7 0 18"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z"/>',
  dot: '<circle cx="12" cy="12" r="4.5"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
  printer: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  report: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8h5"/><path d="M9 17v-3M12 17v-6M15 17v-4"/>',
  edit: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/>',
};
// Older lessons stored emoji; map them to the new icons.
const EMOJI_ICON = { '📋': 'clipboard', '📢': 'board', '✏️': 'pencil', '✏': 'pencil', '💬': 'question', '👀': 'eye', '🧑‍🏫': 'desk', '👥': 'users', '🔄': 'swap',
  '✅': 'check', '🎯': 'target', '🪧': 'board', '🗣️': 'feedback', '🗣': 'feedback', '✋': 'hand', '⭐': 'star', '➕': 'plus', '👏': 'star', '🏆': 'star', '📖': 'book', '💡': 'bulb', '⏱': 'timer', '⏱️': 'timer' };
const ICON_CHOICES = ['clipboard', 'board', 'pencil', 'question', 'eye', 'desk', 'users', 'swap', 'check', 'feedback', 'hand', 'star', 'flag', 'bolt', 'book', 'bulb', 'target', 'timer', 'chat', 'megaphone', 'tag', 'person'];
const svgIcon = (key, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key] || ICONS.dot}</svg>`;
const iconKeyOf = c => {
  if (!c) return 'dot';
  if (ICONS[c.icon]) return c.icon;
  if (EMOJI_ICON[c.icon]) return EMOJI_ICON[c.icon];
  const d = (typeof DEFAULT_CATS !== 'undefined') && DEFAULT_CATS.find(x => x.id === c.id);
  return d ? d.icon : (c.kind === 'count' ? 'plus' : 'tag');
};
const catIco = (c, cls) => svgIcon(iconKeyOf(c), cls);

// CFU strategies, chosen after the lesson. reach: students the teacher hears from (a number), or 'class'.
// quality: how clear a picture each reached student gives (0–1), taken from the CFU Classroom Simulation.
const CFU_TIERS = [
  { key: 'strong', label: 'Whole class, strong', color: 'var(--s3)' },
  { key: 'coop', label: 'Cooperative', color: 'var(--s8)' },
  { key: 'targeted', label: 'Targeted (1–3 students)', color: 'var(--s2)' },
  { key: 'weak', label: 'Partial, biased or ineffective', color: 'var(--s4)' },
];
const CFU_STRATEGIES = [
  { id: 'hinge_question', tier: 'strong', name: 'Hinge question', reach: 'class', q: .84, desc: 'One pivotal question built around misconceptions. Shows who understands across the whole class.' },
  { id: 'abcd_cards', tier: 'strong', name: 'ABCD cards', reach: 'class', q: .78, desc: 'Everyone holds up A/B/C/D at once.' },
  { id: 'whiteboards', tier: 'strong', name: 'Mini whiteboards', reach: 'class', q: .72, desc: 'Everyone writes and shows at once. Very quiet students may hide their board.' },
  { id: 'online_quiz', tier: 'strong', name: 'Online quiz', reach: 'class', q: .84, desc: 'Digital quiz: anonymous, instant, no opt-out.' },
  { id: 'exit_ticket', tier: 'strong', name: 'Exit ticket', reach: 'class', q: .76, desc: 'Written response from everyone before leaving.' },
  { id: 'three_wrong', tier: 'strong', name: '3 wrong, 1 right', reach: 'class', q: .69, desc: 'Spot the right answer among three distractors; wrong picks show misconceptions.' },
  { id: 'slowly_increasing_difficulty', tier: 'strong', name: 'Slowly increasing difficulty', reach: 'class', q: .78, desc: 'Students start on the hardest question they think they can do; entry points map understanding.' },
  { id: 'socratic', tier: 'strong', name: 'Socratic questioning', reach: 'class', q: .8, desc: 'A sequence of probing questions the whole class thinks about.' },
  { id: 'eyes_closed', tier: 'strong', name: 'Eyes closed, hands up', reach: 'class', q: .75, desc: 'No audience, so responses are honest and the whole class shows at once.' },
  { id: 'numbered_heads', tier: 'coop', name: 'Numbered heads together', reach: 'class', q: .48, desc: 'Everyone prepares; one number per group answers.' },
  { id: 'circulate', tier: 'targeted', name: 'Circulate & look', reach: 2, q: .75, desc: 'Look at student work while walking round: deep on 1–2 students.' },
  { id: 'cold_call', tier: 'targeted', name: 'Cold call', reach: 1, q: .8, desc: 'You pick one student to answer.' },
  { id: 'directed_questions', tier: 'targeted', name: 'Directed questions', reach: 3, q: .72, desc: 'Ask 2–3 named students in turn.' },
  { id: 'wheel_of_names', tier: 'targeted', name: 'Wheel of names', reach: 1, q: .8, desc: 'A random name is picked. Good for engagement, but tells you about one student.' },
  { id: 'think_pair_share', tier: 'weak', name: 'Think-pair-share', reach: 'class', q: .35, desc: 'Confident students dominate; quiet students stay invisible.' },
  { id: 'write_on_board', tier: 'weak', name: 'Volunteer to board', reach: 'class', q: .25, desc: 'Only confident students come forward.' },
  { id: 'thumbs', tier: 'weak', name: 'Thumbs up / down', reach: 'class', q: .22, desc: 'Public self-report; students avoid showing thumbs down.' },
  { id: 'fist_to_five', tier: 'weak', name: 'Fist to five', reach: 'class', q: .2, desc: 'Self-rated confidence; students tend to overestimate.' },
  { id: 'does_everyone', tier: 'weak', name: '"Does everyone get it?"', reach: 'class', q: .06, desc: 'Students nod regardless; almost no information.' },
];
const stratOf = id => CFU_STRATEGIES.find(x => x.id === id);
const tierOf = key => CFU_TIERS.find(x => x.key === key);
const DEFAULT_CLASS_SIZE = 28;
const classSizeOf = l => Math.max(1, +l.classSize || DEFAULT_CLASS_SIZE);
// Visibility of one check: the share of the class the teacher got a clear picture of (0–100).
function cfuVisibility(strat, n) {
  const reached = strat.reach === 'class' ? n : Math.min(n, strat.reach);
  return { reached, vis: 100 * (reached / n) * strat.q };
}
function cfuStats(lesson) {
  const n = classSizeOf(lesson), D = lesson.duration || 0;
  const all = lesson.marks.filter(m => m.cat === 'cfu');
  const classified = all.filter(m => stratOf(m.strategy));
  const byStrat = {}, byTier = {};
  let visSum = 0, reachedSum = 0;
  for (const m of classified) {
    const st = stratOf(m.strategy), v = cfuVisibility(st, n);
    byStrat[st.id] = (byStrat[st.id] || 0) + 1; byTier[st.tier] = (byTier[st.tier] || 0) + 1;
    visSum += v.vis; reachedSum += v.reached * st.q; // weighted by how clear the evidence is
  }
  const times = all.filter(m => m.t != null).map(m => m.t).sort((a, b) => a - b);
  let gap = null;
  if (D) { const pts = [0, ...times, D]; gap = 0; for (let i = 1; i < pts.length; i++) gap = Math.max(gap, pts[i] - pts[i - 1]); }
  return { n, total: all.length, classified: classified.length, unclassified: all.length - classified.length, byStrat, byTier,
    visibility: classified.length ? visSum / classified.length : null, checksPerStudent: classified.length ? reachedSum / n : null,
    strongShare: classified.length ? (byTier.strong || 0) / classified.length : null, longestGap: gap };
}
function strategySelectHTML(value, attrs) {
  return `<select class="strat-select" ${attrs} aria-label="Which kind of check?"><option value="">Choose which kind…</option>${CFU_TIERS.map(t =>
    `<optgroup label="${esc(t.label)}">${CFU_STRATEGIES.filter(x => x.tier === t.key).map(x => `<option value="${x.id}" ${x.id === value ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select>`;
}

const MAX_TIMED = 8; // one colour slot each, never cycled
const MAX_COUNT = 8;

function loadCats() {
  try { // one-off: praise was removed from the buttons (Dec 2026)
    if (!localStorage.getItem('obs.migr.nopraise')) {
      const c = JSON.parse(localStorage.getItem('obs.cats'));
      if (Array.isArray(c)) localStorage.setItem('obs.cats', JSON.stringify(c.filter(x => x.id !== 'praise')));
      localStorage.setItem('obs.migr.nopraise', '1');
    }
  } catch (e) {}
  try { // one-off: the button set was redesigned with Greg (Dec 2026), so saved buttons move to the new set
    if (!localStorage.getItem('obs.migr.buttons2')) { localStorage.removeItem('obs.cats'); localStorage.setItem('obs.migr.buttons2', '1'); }
  } catch (e) {}
  try { // one-off (Dec 2026): Explanation and Questioning became one teacher-led button
    if (!localStorage.getItem('obs.migr.merge1')) {
      const c = JSON.parse(localStorage.getItem('obs.cats'));
      if (Array.isArray(c)) {
        const out = c.filter(x => x.id !== 'question');
        const ex = out.find(x => x.id === 'explain'); const d = DEFAULT_CATS.find(x => x.id === 'explain');
        if (ex && /^Whole-class explanation$/i.test(ex.name)) Object.assign(ex, { name: d.name, short: d.short, desc: d.desc });
        localStorage.setItem('obs.cats', JSON.stringify(out));
      }
      const ps = JSON.parse(localStorage.getItem('obs.plans') || '[]');
      if (Array.isArray(ps) && ps.length) { for (const pl of ps) { for (const ph of pl.phases || []) if (ph.cat === 'question') ph.cat = 'explain'; if (pl.cats) pl.cats = pl.cats.filter(x => x.id !== 'question'); } localStorage.setItem('obs.plans', JSON.stringify(ps)); }
      localStorage.setItem('obs.migr.merge1', '1');
    }
  } catch (e) {}
  try { // one-off: cold call and whiteboards became CFU strategies chosen after the lesson (Dec 2026)
    if (!localStorage.getItem('obs.migr.cfu1')) {
      const c = JSON.parse(localStorage.getItem('obs.cats'));
      if (Array.isArray(c)) localStorage.setItem('obs.cats', JSON.stringify(c.filter(x => x.id !== 'coldcall' && x.id !== 'mwb')));
      localStorage.setItem('obs.migr.cfu1', '1');
    }
  } catch (e) {}
  try { const c = JSON.parse(localStorage.getItem('obs.cats')); if (Array.isArray(c) && c.length) return withSlots(c); } catch (e) {}
  return withSlots(DEFAULT_CATS.map(c => ({ ...c })));
}
function saveCats(cats) { localStorage.setItem('obs.cats', JSON.stringify(withSlots(cats))); }
function withSlots(cats) {
  // Keep a fixed colour slot per timed category (by order), so a colour always follows the same activity.
  // Built-in activities always keep their own colour (questioning's old slot stays free after the merge); others fill free slots.
  const FIXED = { entry: 1, explain: 2, model: 3, question: 4, scan: 5, tables: 6, group: 7, transition: 8 };
  const used = new Set(), out = cats.map(c => ({ ...c, slot: undefined }));
  for (const c of out) if (c.kind === 'timed' && FIXED[c.id] && !used.has(FIXED[c.id])) { c.slot = FIXED[c.id]; used.add(c.slot); }
  for (const c of out) if (c.kind === 'timed' && !c.slot) { let k = 1; while (used.has(k) && k <= 8) k++; c.slot = k <= 8 ? k : ((used.size % 8) + 1); used.add(c.slot); }
  return out;
}
const colorOf = c => c && c.slot ? `var(--s${c.slot})` : 'var(--text-2)';

// ---------- Storage (IndexedDB) ----------
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('lesson-observer', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('lessons', { keyPath: 'id' });
        const c = d.createObjectStore('chunks', { keyPath: ['lessonId', 'seq'] });
        c.createIndex('lesson', 'lessonId');
      };
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  tx(store, mode, fn) {
    return new Promise((res, rej) => {
      const t = this.db.transaction(store, mode);
      const req = fn(t.objectStore(store));
      let out;
      if (req) req.onsuccess = () => { out = req.result; };
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error('Storage transaction aborted'));
    });
  },
  getLesson(id) { return this.tx('lessons', 'readonly', s => s.get(id)); },
  allLessons() { return this.tx('lessons', 'readonly', s => s.getAll()); },
  putLesson(l) { l.updatedAt = Date.now(); return this.tx('lessons', 'readwrite', s => s.put(l)); },
  putChunk(lessonId, seq, blob) { return this.tx('chunks', 'readwrite', s => s.put({ lessonId, seq, blob })); },
  async getVideo(lesson) {
    const rows = await this.tx('chunks', 'readonly', s => s.index('lesson').getAll(lesson.id));
    if (!rows || !rows.length) return null;
    rows.sort((a, b) => a.seq - b.seq);
    return new Blob(rows.map(r => r.blob), { type: lesson.mime || rows[0].blob.type || 'video/webm' });
  },
  deleteVideo(id) { return this.tx('chunks', 'readwrite', s => s.delete(IDBKeyRange.bound([id, -Infinity], [id, Infinity]))); },
  async deleteLesson(id) { await this.tx('lessons', 'readwrite', s => s.delete(id)); await this.deleteVideo(id); },
};

// ---------- Helpers ----------
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const app = () => $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad2 = n => String(n).padStart(2, '0');
function fmtClock(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  return h ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}
function fmtDur(sec) {
  sec = Math.round(sec || 0);
  if (sec < 60) return `${sec}s`;
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
  return h ? `${h}h ${pad2(m)}m` : `${m}m ${pad2(s)}s`;
}
const pct = x => `${Math.round(x * 100)}%`;
const fmtRate = x => (x >= 10 ? x.toFixed(0) : x.toFixed(1));
const fmtDate = ts => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
function toast(msg, ms = 1800) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), ms); }
const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };
function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const safeName = s => (s || 'lesson').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'lesson';

// Insert a timed segment, trimming anything it overlaps (one activity at a time).
function applySegment(segs, seg) {
  const out = [];
  for (const s of segs) {
    const e = s.end ?? Infinity;
    if (e <= seg.start || s.start >= seg.end) { out.push(s); continue; }
    if (s.start < seg.start) out.push({ ...s, end: seg.start });
    if (e > seg.end) out.push({ ...s, start: seg.end });
  }
  if (seg.end - seg.start >= 0.5) out.push(seg);
  return out.sort((a, b) => a.start - b.start);
}

// ---------- Metrics ----------
function metrics(lesson) {
  const D = lesson.duration || 0;
  const by = {};
  for (const c of lesson.cats) by[c.id] = { sec: 0, count: 0 };
  let talk = 0, coded = 0, work = 0;
  for (const s of lesson.segments) {
    const cat = lesson.cats.find(c => c.id === s.cat);
    const end = Math.min(s.end ?? D, D);
    const d = Math.max(0, end - s.start);
    (by[s.cat] ||= { sec: 0, count: 0 }).sec += d;
    coded += d;
    if (cat && cat.talk) talk += d;
    if (cat && cat.work) work += d;
  }
  for (const m of lesson.marks) (by[m.cat] ||= { sec: 0, count: 0 }).count++;
  const hours = D / 3600;
  for (const k in by) { by[k].pct = D ? by[k].sec / D : 0; by[k].perHour = hours ? by[k].count / hours : 0; }
  const scan = by.scan?.sec || 0, tables = by.tables?.sec || 0;
  // Longest unbroken stretch of independent work (back-to-back independent activities join up).
  let runBest = 0, runStart = null, runEnd = null, bestFrom = 0;
  for (const s of [...lesson.segments].sort((a, b) => a.start - b.start)) {
    const w = lesson.cats.find(c => c.id === s.cat)?.work; const e = Math.min(s.end ?? D, D);
    if (w && runEnd != null && s.start - runEnd <= 5) runEnd = Math.max(runEnd, e);
    else if (w) { runStart = s.start; runEnd = e; }
    else { runStart = runEnd = null; }
    if (runStart != null && runEnd - runStart > runBest) { runBest = runEnd - runStart; bestFrom = runStart; }
  }
  return { D, by, workRun: runBest, workRunFrom: bestFrom, talkSec: talk, talkPct: D ? talk / D : 0, workSec: work, workPct: D ? work / D : 0,
    hasWork: lesson.cats.some(c => c.work), scanShare: scan + tables ? scan / (scan + tables) : null, uncoded: Math.max(0, D - coded), uncodedPct: D ? Math.max(0, D - coded) / D : 0 };
}

// ---------- Tooltip (hover on desktop, tap on touch) ----------
(function tooltips() {
  const tip = $('#tip');
  const show = (el, x, y) => {
    tip.textContent = el.getAttribute('data-tip'); tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - r.width - 8, Math.max(8, x + 12)) + 'px';
    tip.style.top = Math.max(8, y - r.height - 12) + 'px';
  };
  document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) show(el, e.clientX, e.clientY); else tip.hidden = true; });
  document.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) show(el, e.clientX, e.clientY); else tip.hidden = true; });
  document.addEventListener('scroll', () => (tip.hidden = true), true);
})();

// ---------- Router ----------
let teardown = null;
let leaveGuard = null;
async function route() {
  try { await DB.ready; } catch (e) { return; } // a hash change can arrive before storage has opened
  if (leaveGuard && !leaveGuard()) { history.replaceState(null, '', route.last); return; }
  if (teardown) { try { await teardown(); } catch (e) { console.error(e); } }
  teardown = null; leaveGuard = null;
  route.last = location.hash || '#/';
  $('#tip').hidden = true;
  const [path, query] = (location.hash.slice(1) || '/').split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query || '');
  window.scrollTo(0, 0);
  const view = parts[0] || 'home';
  document.body.dataset.view = view;
  $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === view || (a.dataset.nav === 'home' && ['lesson', 'compare', 'report'].includes(view)) || (a.dataset.nav === 'plans' && view === 'plan')));
  try {
    if (!parts.length) return await viewHome();
    if (parts[0] === 'new') return viewNew();
    if (parts[0] === 'live') return await viewLive(parts[1]);
    if (parts[0] === 'code') return await viewCode(parts[1]);
    if (parts[0] === 'lesson') return await viewLesson(parts[1]);
    if (parts[0] === 'compare') return await viewCompare((params.get('ids') || '').split(',').filter(Boolean));
    if (parts[0] === 'settings') return viewSettings();
    if (parts[0] === 'plans') return viewPlans();
    if (parts[0] === 'report') return await viewReport(parts[1]);
    if (parts[0] === 'plan') return viewPlan(parts[1]);
    app().innerHTML = `<p>Page not found. <a href="#/">Go home</a></p>`;
  } catch (e) {
    console.error(e);
    app().innerHTML = `<div class="card"><h2>Something went wrong</h2><p class="muted">${esc(e.message || e)}</p><a class="btn" href="#/">Back to lessons</a></div>`;
  }
}
window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', e => { if (leaveGuard && !leaveGuard(true)) { e.preventDefault(); e.returnValue = ''; } });

// ---------- Home ----------
// A thin bar of a lesson's activity blocks, for the lesson list.
function miniBarHTML(l) {
  const D = l.duration || 0; if (!D || !l.segments.length) return '<div class="minibar empty"></div>';
  return `<div class="minibar" aria-hidden="true">${l.segments.map(s => { const c = l.cats.find(k => k.id === s.cat); const e = Math.min(s.end ?? D, D);
    return `<i style="left:${(s.start / D * 100).toFixed(2)}%;width:${((e - s.start) / D * 100).toFixed(2)}%;background:${colorOf(c)}"></i>`; }).join('')}</div>`;
}
async function viewHome() {
  const lessons = (await DB.allLessons()).sort((a, b) => b.createdAt - a.createdAt);
  const selected = new Set();
  const cards = lessons.map(l => {
    const m = metrics(l);
    const cfu = l.cats.find(c => c.id === 'cfu') || l.cats.find(c => c.kind === 'count');
    const status = l.status === 'live' ? '<span class="chip warn">Unfinished</span>' : '';
    const md = modeOf(l);
    const chip = `<span class="chip">${svgIcon(md.icon)} ${l.hasVideo ? (isAudio(l) ? 'Audio' : 'Video') : md.value === 'self' ? 'Self-tagged' : 'Tags only'}</span>`;
    const meta = [fmtDate(l.createdAt), l.teacher, l.group, l.subject].filter(Boolean).map(esc).join(' · ');
    return `<article class="lesson-card" data-card="${l.id}">
      <a class="lc-main" href="#/lesson/${l.id}">
        <div class="lc-head"><h3>${esc(l.title)}</h3></div>
        <div class="lc-meta">${meta}</div>
        <div class="lc-chips">${chip}${status}</div>
        ${miniBarHTML(l)}
        <div class="lc-bal"><span><i class="bk talk"></i>Talk <b>${pct(m.talkPct)}</b></span>${balanceHTML(m.talkPct, m.hasWork ? m.workPct : 0, { compact: true })}<span><b>${m.hasWork ? pct(m.workPct) : '–'}</b> Independent<i class="bk work"></i></span></div>
        <div class="lc-stats">
          <div><span>Length</span><b>${fmtDur(m.D)}</b></div>
          <div><span>Longest stretch</span><b>${m.hasWork && m.workRun ? fmtDur(m.workRun) : '–'}</b></div>
          ${cfu ? `<div><span>${esc(cfu.short)}/hour</span><b>${fmtRate(m.by[cfu.id]?.perHour || 0)}</b></div>` : ''}
        </div>
      </a>
      <label class="pick" title="Select to compare"><input type="checkbox" data-id="${l.id}" aria-label="Select ${esc(l.title)} to compare"><span>Compare</span></label>
    </article>`;
  }).join('');
  const withVid = lessons.filter(l => l.hasVideo).length;
  app().innerHTML = `
    <section class="page-head">
      <div><h1>Observations</h1><p class="sub">${lessons.length ? `${lessons.length} lesson${lessons.length === 1 ? '' : 's'}${withVid ? ` · ${withVid} with a recording` : ''} · stored on this device` : 'Everything stays on this device'}</p></div>
      <a class="btn primary big hide-phone" href="#/new"><span class="plus">＋</span> New observation</a>
    </section>
    ${lessons.length ? `<div class="lesson-grid">${cards}</div>
      <p class="hint">Tick <b>Compare</b> on two or more lessons to see them side by side.</p>
      <div class="compare-bar" id="compareBar" hidden><span id="compareCount"></span><button class="btn primary" id="compareBtn">Compare</button></div>`
    : `<div class="empty-state">
        <img src="logo-mark.svg" alt="" width="96" height="96">
        <h2>Start your first observation</h2>
        <p>Record a lesson, or just tag it live, and tap what the teacher is doing. You'll get teacher talk %, checks for understanding per hour, and side-by-side comparisons.</p>
        <div class="row center"><a class="btn primary big" href="#/new"><span class="plus">＋</span> New observation</a><button class="btn big" id="demoBtn">Try sample lessons</button></div>
      </div>`}`;
  $$('input[type=checkbox][data-id]').forEach(cb => cb.addEventListener('change', () => {
    cb.checked ? selected.add(cb.dataset.id) : selected.delete(cb.dataset.id);
    cb.closest('.lesson-card').classList.toggle('picked', cb.checked);
    $('#compareBar').hidden = selected.size < 1;
    $('#compareCount').textContent = selected.size < 2 ? 'Pick one more lesson' : `${selected.size} lessons selected`;
    $('#compareBtn').disabled = selected.size < 2;
  }));
  const cb = $('#compareBtn'); if (cb) cb.onclick = () => (location.hash = `#/compare?ids=${[...selected].join(',')}`);
  const demo = $('#demoBtn'); if (demo) demo.onclick = async () => { await addDemoLessons(); route(); };
}

// ---------- Observation modes ----------
const MODES = [
  { value: 'record', icon: 'video', title: 'Record video and tap live', desc: "Films with this device's camera while you tap. Add or fix taps on playback later.",
    best: 'Coaching, ECT development, sharing good practice, a teacher reviewing their own lesson.',
    pros: ['Richest evidence', 'Tag after the lesson as well as live', 'See how pupils respond'],
    cons: ['Consent and GDPR for pupils', 'Large files', 'Can feel high-stakes, so teachers may perform'] },
  { value: 'audio', icon: 'mic', title: 'Record audio only and tap live', desc: 'Records sound, not pictures. Replay it later to add or fix taps.',
    best: 'Teacher talk %, questioning and checking for understanding.',
    pros: ['Much less intrusive', 'No faces, so consent is easier', 'Small files', 'Could later be analysed automatically for talk time'],
    cons: ['Misses modelling on the board, movement and pupil work', 'Classroom noise can blur who is speaking'] },
  { value: 'self', icon: 'person', title: 'Teacher tags their own lesson', desc: 'No recording. Big buttons to tap while you teach, with a timer.',
    best: 'A teacher building their own habits, e.g. "did I check for understanding enough?"',
    pros: ['No privacy issues, nothing recorded', 'Low threat', 'Can be used every day'],
    cons: ['Hard to tag while teaching, so it tends to under-count', 'Fix counts and add reflections right after the lesson'] },
  { value: 'colleague', icon: 'eye', title: 'Colleague tags live', desc: 'No recording. An observer in the room taps what happens.',
    best: 'Peer observation, coaching cycles, learning walks.',
    pros: ['Accurate timing', 'No recording needed', 'Fits how schools already observe'],
    cons: ['Needs a free colleague', "One person's judgement, with nothing to replay"] },
  { value: 'file', icon: 'folder', title: 'Code a video or audio file you already have', desc: 'Pick a file from this device and tap while it plays.',
    best: 'Lessons filmed on another device or camera.',
    pros: ['Use any existing recording', 'Pause and rewind while you tag'],
    cons: ['Takes as long as the lesson to code', 'Large files use device storage'] },
];
const modeOf = l => MODES.find(m => m.value === (l.mode === 'live' ? 'colleague' : l.mode)) || MODES[3];
const isAudio = l => l.media === 'audio' || (l.mime || '').startsWith('audio');
const modeInfoHTML = m => `<div class="mode-info"><p><b>Best for:</b> ${esc(m.best)}</p>
  <div class="pc"><div><b>Pros</b><ul>${m.pros.map(x => `<li>✓ ${esc(x)}</li>`).join('')}</ul></div>
  <div><b>Cons</b><ul>${m.cons.map(x => `<li>✗ ${esc(x)}</li>`).join('')}</ul></div></div></div>`;

// ---------- New observation ----------
function viewNew() {
  const fromPlan = getPlan(new URLSearchParams(location.hash.split('?')[1] || '').get('plan'));
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  app().innerHTML = `
    <section class="page-head"><div><h1>New observation</h1><p class="sub">${fromPlan ? `From your plan <b>${esc(fromPlan.title)}</b>. Results will show plan against what happened.` : "Add a few details, then choose how you'll observe."}</p></div></section>
    <form id="newForm">
     <div class="card">
      <h2 class="card-title">Lesson details</h2>
      <div class="grid2">
        <div class="field"><label for="title">Lesson name</label><input type="text" id="title" value="${fromPlan ? esc(fromPlan.title) : `Lesson, ${esc(today)}`}" required></div>
        <div class="field"><label for="teacher">Teacher</label><input type="text" id="teacher" placeholder="Optional"></div>
        <div class="field"><label for="group">Class / year group</label><input type="text" id="group" placeholder="e.g. 9X2" value="${esc(fromPlan?.group || '')}"></div>
        <div class="field"><label for="subject">Subject</label><input type="text" id="subject" placeholder="e.g. Maths" value="${esc(fromPlan?.subject || '')}"></div>
        <div class="field"><label for="classSize">Students in class</label><input type="number" id="classSize" min="1" max="60" inputmode="numeric" value="${fromPlan ? classSizeOf(fromPlan) : (+localStorage.getItem('obs.classSize') || DEFAULT_CLASS_SIZE)}"></div>
      </div>
     </div>
     <div class="card">
      <h2 class="card-title">How are you observing?</h2>
      <p class="card-sub">Tap ⓘ to see what each option is best for.</p>
      ${MODES.map(m => { const needs = m.value === 'record' || m.value === 'audio'; const ok = !needs || canRecord;
        return `<div class="choice mode" data-mode="${m.value}">
        <label><input type="radio" name="mode" value="${m.value}" ${ok ? '' : 'disabled'}>
        <span class="mode-ico" aria-hidden="true">${svgIcon(m.icon)}</span>
        <span class="mode-txt"><b>${esc(m.title)}</b><span>${esc(m.desc)}${ok ? '' : ' Not supported in this browser.'}</span></span></label>
        <button type="button" class="info-btn" aria-label="Pros and cons of ${esc(m.title)}" aria-expanded="false">ⓘ</button>
        ${modeInfoHTML(m)}</div>`; }).join('')}
      <div class="field" id="observerField"><label for="observer">Observer</label><input type="text" id="observer" placeholder="Who is tagging? (optional)"></div>
      <div class="field" id="camField"><label for="cam">Camera</label>
        <select id="cam"><option value="environment">Back camera</option><option value="user">Front camera</option></select></div>
      <div class="field" id="fileField" hidden><label for="file">Video or audio file</label><input type="file" id="file" accept="video/*,audio/*"></div>
      <p class="privacy">${svgIcon('lock')} Recordings stay on this device. Make sure you have consent from the teacher, and follow your school's policy on recording pupils.</p>
     </div>
      <div class="form-actions"><a class="btn big" href="#/">Cancel</a><button class="btn primary big" type="submit">Continue →</button></div>
    </form>`;
  const first = $(`input[name=mode][value=${canRecord ? 'record' : 'colleague'}]`); first.checked = true;
  const sync = () => {
    const mode = $('input[name=mode]:checked').value;
    $('#camField').hidden = mode !== 'record'; $('#fileField').hidden = mode !== 'file'; $('#observerField').hidden = mode === 'self';
    $$('.choice.mode').forEach(c => { const sel = c.dataset.mode === mode; c.classList.toggle('selected', sel); if (sel) setOpen(c, true); });
  };
  const setOpen = (c, open) => { c.classList.toggle('open', open); $('.info-btn', c).setAttribute('aria-expanded', open); };
  $$('.info-btn').forEach(b => b.onclick = e => { e.preventDefault(); const c = b.closest('.choice'); setOpen(c, !c.classList.contains('open')); });
  $$('input[name=mode]').forEach(r => r.addEventListener('change', sync)); sync();
  $$('.choice.mode').forEach(c => { // a mouse hover shows pros and cons; touch screens use the ⓘ button
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') c.classList.add('hovering'); });
    c.addEventListener('pointerleave', () => c.classList.remove('hovering'));
  });
  $('#newForm').onsubmit = async e => {
    e.preventDefault();
    const mode = $('input[name=mode]:checked').value;
    const file = $('#file').files[0];
    if (mode === 'file' && !file) { toast('Choose a file first'); return; }
    const lesson = {
      id: uid(), createdAt: Date.now(), title: $('#title').value.trim() || 'Lesson',
      teacher: $('#teacher').value.trim(), group: $('#group').value.trim(), subject: $('#subject').value.trim(),
      classSize: Math.max(1, +$('#classSize').value || DEFAULT_CLASS_SIZE),
      mode, facing: $('#cam').value, observer: mode === 'self' ? $('#teacher').value.trim() : $('#observer').value.trim(), media: mode === 'record' ? 'video' : mode === 'audio' ? 'audio' : null, duration: 0, segments: [], marks: [], cats: loadCats(),
      hasVideo: false, status: mode === 'file' ? 'done' : 'draft',
    };
    if (fromPlan) { lesson.plan = JSON.parse(JSON.stringify({ title: fromPlan.title, classSize: fromPlan.classSize, cats: fromPlan.cats, phases: fromPlan.phases })); lesson.planId = fromPlan.id; }
    if (mode === 'file') {
      toast('Saving video to this device…', 4000);
      await DB.putChunk(lesson.id, 0, file);
      lesson.hasVideo = true; lesson.mime = file.type || 'video/mp4'; lesson.media = lesson.mime.startsWith('audio') ? 'audio' : 'video';
    }
    localStorage.setItem('obs.classSize', lesson.classSize);
    await DB.putLesson(lesson);
    location.hash = mode === 'file' ? `#/code/${lesson.id}` : `#/live/${lesson.id}`;
  };
}

// ---------- Time-stamped comments ----------
// lesson.comments = [{ t: seconds or null, text }]. The time is taken when the box opens, so typing never shifts it.
const commentsOf = l => (l.comments || []);
function parseClock(str) { // "12:34", "1:02:03" or "12" (minutes) -> seconds; '' -> null
  const v = String(str || '').trim(); if (!v) return null;
  const p = v.split(':').map(Number); if (p.some(x => !isFinite(x) || x < 0)) return NaN;
  return p.length === 1 ? p[0] * 60 : p.reduce((a, x) => a * 60 + x, 0);
}
function commentBoxHTML() {
  return `<div class="cbox" id="cbox" hidden role="dialog" aria-label="Add a comment">
    <div class="cbox-head">${svgIcon('chat')} Comment at <b id="cboxT">00:00</b></div>
    <textarea id="cboxText" rows="3" placeholder="What did you notice?"></textarea>
    <div class="cbox-actions"><button type="button" class="btn" id="cboxCancel">Cancel</button><button type="button" class="btn primary" id="cboxSave">Save comment</button></div></div>`;
}
// Wires the box. getTime() gives the moment to stamp; onSave(t, text) stores it.
function wireCommentBox(openBtn, getTime, onSave, onOpen) {
  let t = 0;
  const box = $('#cbox'), txt = $('#cboxText');
  const close = () => { box.hidden = true; txt.value = ''; openBtn && openBtn.setAttribute('aria-expanded', false); };
  const open = () => { t = getTime(); $('#cboxT').textContent = fmtClock(t); box.hidden = false; openBtn && openBtn.setAttribute('aria-expanded', true); onOpen && onOpen(); setTimeout(() => txt.focus(), 30); };
  if (openBtn) openBtn.onclick = () => (box.hidden ? open() : close());
  $('#cboxCancel').onclick = close;
  $('#cboxSave').onclick = () => { const v = txt.value.trim(); if (!v) { txt.focus(); return; } onSave(t, v); toast(`Comment saved at ${fmtClock(t)}`); close(); };
  txt.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('#cboxSave').click(); if (e.key === 'Escape') close(); });
  return { open, close };
}

// ---------- Shared tap pad ----------
// One-line guide for a button (older lessons may not carry one, so fall back to the defaults).
const descOf = c => c.desc || (DEFAULT_CATS.find(d => d.id === c.id) || {}).desc || '';
function padHTML(cats) {
  const timed = cats.filter(c => c.kind === 'timed'), counts = cats.filter(c => c.kind === 'count');
  const guide = c => descOf(c) ? `<span class="guide">${esc(descOf(c))}</span>` : '';
  return `
    <div class="section-label"><span>Activities</span><small>One at a time · tap again to stop</small>
      <button type="button" class="guide-btn" aria-pressed="false" title="Show what each button means">?</button></div>
    <div class="pad pad-timed">${timed.map(c => `<button class="tap timed" data-cat="${c.id}" style="--c:${colorOf(c)}" title="${esc(c.name)}: ${esc(descOf(c))}">
      <span class="ico">${catIco(c)}</span><span class="lbl">${esc(c.short || c.name)}</span>${guide(c)}<span class="sub" data-sub="${c.id}">0:00</span></button>`).join('')}</div>
    <div class="section-label"><span>Count</span><small>Tap each time it happens</small></div>
    <div class="pad pad-count">${counts.map(c => `<button class="tap count" data-cat="${c.id}" title="${esc(c.name)}: ${esc(descOf(c))}">
      <span class="ico">${catIco(c)}</span><span class="lbl">${esc(c.short || c.name)}</span>${guide(c)}<span class="num" data-num="${c.id}">0</span><span class="pop" aria-hidden="true">+1</span></button>`).join('')}</div>`;
}
// Recording screen: round buttons down the edges of a full-screen camera view.
// Up to 8 activities on the left (the Settings maximum) and up to 5 counts on the right; any further counts go behind a More button.
const RAIL_COUNT_MAX = 5;
function railBtn(c) {
  const timed = c.kind === 'timed';
  return `<button class="tap ${timed ? 'timed' : 'count'} ov" data-cat="${c.id}" ${timed ? `style="--c:${colorOf(c)}"` : ''} title="${esc(c.name)}: ${esc(descOf(c))}">
    <span class="ring">${catIco(c)}${timed ? '' : `<span class="num" data-num="${c.id}">0</span><span class="pop" aria-hidden="true">+1</span>`}</span>
    <span class="lbl">${esc(c.short || c.name)}${timed ? ` <span class="sub" data-sub="${c.id}">0:00</span>` : ''}</span></button>`;
}
function stageHTML(lesson) {
  const timed = lesson.cats.filter(c => c.kind === 'timed'), counts = lesson.cats.filter(c => c.kind === 'count');
  const shown = counts.length > RAIL_COUNT_MAX ? counts.slice(0, RAIL_COUNT_MAX - 1) : counts, extra = counts.slice(shown.length);
  return `
    <div class="observe live stage">
      <video id="preview" autoplay muted playsinline></video>
      <div class="stage-top">
        <div class="st-title"><a class="st-back" href="#/" aria-label="Back to lessons">←</a><h1>${esc(lesson.title)}</h1></div>
        <div class="st-clock"><span id="recDot" hidden class="rec-pill"><i></i>REC</span><span class="time" id="clock">00:00</span></div>
        <div class="now" id="nowDoing">Not started</div>
        <div class="st-ctl">
          <button class="btn ghost" id="undoBtn" disabled>↶ Undo</button>
          <button class="btn ghost" id="commentBtn" disabled aria-expanded="false">${svgIcon('chat')} Comment</button>
          <button class="btn primary start" id="startBtn"><i class="dot"></i> Start recording</button>
          <button class="btn finish" id="finishBtn" hidden>■ Finish</button>
        </div>
      </div>
      <div class="rail rail-l" aria-label="Activities">${timed.map(railBtn).join('')}</div>
      <div class="rail rail-r" aria-label="Counts">${shown.map(railBtn).join('')}${extra.length ? `
        <div class="more-wrap"><button type="button" class="tap more ov" id="moreBtn" aria-expanded="false"><span class="ring">${svgIcon('plus')}</span><span class="lbl">More</span></button>
        <div class="more-tray" id="moreTray" hidden>${extra.map(railBtn).join('')}</div></div>` : ''}</div>
      ${commentBoxHTML()}
      <p class="note-line stage-note" id="liveNote">Point the camera at the class, then start. Keep the app open while recording.</p>
    </div>`;
}

// The ? button shows or hides the guides on the buttons; the choice is remembered.
document.addEventListener('click', e => {
  const b = e.target.closest('.guide-btn'); if (!b) return;
  const on = !document.body.classList.contains('show-guides');
  document.body.classList.toggle('show-guides', on); localStorage.setItem('obs.guides', on ? '1' : '');
  $$('.guide-btn').forEach(x => x.setAttribute('aria-pressed', on));
});
if (localStorage.getItem('obs.guides')) document.body.classList.add('show-guides');
function refreshPad(lesson, now, active, activeNow = now) {
  const by = {};
  for (const s of lesson.segments) by[s.cat] = (by[s.cat] || 0) + Math.max(0, Math.min(s.end ?? now, now) - s.start);
  if (active) by[active.cat] = (by[active.cat] || 0) + Math.max(0, activeNow - active.start);
  const activeCat = active ? active.cat : (lesson.segments.find(s => s.end == null) || {}).cat;
  $$('.tap.timed').forEach(b => {
    b.classList.toggle('on', b.dataset.cat === activeCat);
    b.setAttribute('aria-pressed', b.dataset.cat === activeCat);
    $(`[data-sub="${b.dataset.cat}"]`).textContent = fmtClock(by[b.dataset.cat] || 0);
  });
  $$('.tap.count').forEach(b => { $(`[data-num="${b.dataset.cat}"]`).textContent = lesson.marks.filter(m => m.cat === b.dataset.cat).length; });
  const cat = lesson.cats.find(c => c.id === activeCat);
  const nowEl = $('#nowDoing'); if (nowEl) nowEl.innerHTML = cat ? `${catIco(cat)} ${esc(cat.name)}` : 'No activity selected';
}
function flash(btn) { btn.classList.remove('flash'); void btn.offsetWidth; btn.classList.add('flash'); buzz(); }

// ---------- Live observation ----------
function pickAudioMime() {
  const types = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
  return types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
}
function pickMime() {
  const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return types.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
}
async function viewLive(id) {
  const lesson = await DB.getLesson(id);
  if (!lesson) throw new Error('Lesson not found');
  if (lesson.status === 'done' || lesson.status === 'live') { location.replace(`#/lesson/${id}`); return; } // 'live' here means the app was closed mid-lesson
  const withVideo = lesson.mode === 'record', withAudio = lesson.mode === 'audio', recording = withVideo || withAudio;
  const self = lesson.mode === 'self';
  if (withVideo) app().innerHTML = stageHTML(lesson); else app().innerHTML = `
    <div class="observe live ${withVideo ? 'withvideo' : 'novideo'}">
      <div class="viewer">
        <div class="obs-title"><h1>${esc(lesson.title)}</h1><span class="chip">${svgIcon(modeOf(lesson).icon)} ${esc(modeOf(lesson).title)}</span></div>
        ${withVideo ? `<video id="preview" autoplay muted playsinline></video>` : ''}
        <div class="console">
          <div class="console-top"><span id="recDot" hidden class="rec-pill"><i></i>${recording ? 'REC' : 'LIVE'}</span><span class="time" id="clock">00:00</span></div>
          <div class="now" id="nowDoing">Not started</div>
          <div class="controls">
            <button class="btn primary big start" id="startBtn">${recording ? '<i class="dot"></i> Start recording' : `${svgIcon('play')} Start timer`}</button>
            <button class="btn big ghost" id="undoBtn" disabled>↶ Undo</button>
            <button class="btn big ghost" id="commentBtn" disabled aria-expanded="false">${svgIcon('chat')} Comment</button>
            <button class="btn big finish" id="finishBtn" hidden>■ Finish</button>
          </div>
        </div>
        ${withVideo ? '' : commentBoxHTML()}
        <p class="note-line" id="liveNote">${withVideo ? 'Point the camera at the teacher, then start. Keep the app open while recording.' : withAudio ? 'Put the device near the teacher, then start. Keep the app open while recording.' : self ? 'Start the timer as the lesson begins. Tap when you can; you can fix counts and add reflections straight after.' : 'Start the timer when the lesson begins.'}</p>
      </div>
      <div class="padwrap ${self ? 'self-pad' : ''}">${padHTML(lesson.cats)}</div>
    </div>`;

  let stream = null, recorder = null, seq = 0, chunkChain = Promise.resolve(), t0 = null, timer = null, saveTimer = null, wakeLock = null;
  const history = []; // for undo
  const elapsed = () => (t0 == null ? 0 : (performance.now() - t0) / 1000 + (lesson.duration0 || 0));
  const save = () => DB.putLesson(lesson).catch(e => toast('Could not save: ' + e.message));

  if (withVideo) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: lesson.facing || 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 } },
        audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true },
      });
      $('#preview').srcObject = stream;
    } catch (e) {
      $('#liveNote').innerHTML = `<span class="notice">Camera not available (${esc(e.message || e.name)}). You can still tap live; nothing will be recorded.</span>`;
      $('#preview').remove();
    }
  } else if (withAudio) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
    } catch (e) {
      $('#liveNote').innerHTML = `<span class="notice">Microphone not available (${esc(e.message || e.name)}). You can still tap live; nothing will be recorded.</span>`;
    }
  }
  $$('.tap:not(.more)').forEach(b => (b.disabled = true));
  const more = $('#moreBtn');
  if (more) more.onclick = () => { const t = $('#moreTray'); t.hidden = !t.hidden; more.setAttribute('aria-expanded', !t.hidden); };

  const tick = () => { const t = elapsed(); $('#clock').textContent = fmtClock(t); refreshPad(lesson, t); };
  const start = async () => {
    if (stream) {
      const mime = withAudio ? pickAudioMime() : pickMime();
      try {
        recorder = new MediaRecorder(stream, withAudio ? { mimeType: mime || undefined, audioBitsPerSecond: 64_000 } : { mimeType: mime || undefined, videoBitsPerSecond: 1_500_000, audioBitsPerSecond: 96_000 });
      } catch (e) { recorder = new MediaRecorder(stream); }
      lesson.mime = recorder.mimeType || mime || (withAudio ? 'audio/webm' : 'video/webm');
      recorder.ondataavailable = ev => {
        if (!ev.data || !ev.data.size) return;
        const n = seq++;
        chunkChain = chunkChain.then(() => DB.putChunk(lesson.id, n, ev.data)).catch(err => toast('Video save failed: ' + err.message, 5000));
      };
      recorder.start(5000); // write to storage every 5 seconds so a crash loses little
      lesson.hasVideo = true;
          }
    $('#recDot').hidden = false;
    try { wakeLock = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch (e) {}
    t0 = performance.now();
    lesson.status = 'live'; lesson.startedAt = Date.now();
    await save();
    $('#startBtn').hidden = true; $('#finishBtn').hidden = false;
    $$('.tap').forEach(b => (b.disabled = false)); $('#commentBtn').disabled = false;
    timer = setInterval(() => { tick(); }, 250);
    // keep the duration saved in case the app is closed mid-lesson
    saveTimer = setInterval(() => { lesson.duration = elapsed(); save(); }, 10000);
    $('#liveNote').hidden = true;
  };
  const stopMedia = async () => {
    clearInterval(timer); clearInterval(saveTimer);
    if (recorder && recorder.state !== 'inactive') {
      await new Promise(res => { recorder.addEventListener('stop', res, { once: true }); recorder.stop(); });
    }
    await chunkChain;
    if (stream) stream.getTracks().forEach(t => t.stop());
    try { wakeLock && wakeLock.release(); } catch (e) {}
  };
  const finish = async () => {
    if (!confirm('Finish this lesson and see the results?')) return;
    const t = elapsed();
    for (const s of lesson.segments) if (s.end == null) s.end = t;
    lesson.duration = t; lesson.status = 'done';
    $('#finishBtn').disabled = true; $('#finishBtn').textContent = 'Saving…';
    await stopMedia();
    await save();
    leaveGuard = null;
    location.hash = `#/lesson/${lesson.id}`;
  };

  wireCommentBox($('#commentBtn'), () => elapsed(), (t, text) => { (lesson.comments = commentsOf(lesson)).push({ t, text }); save(); });
  $('#startBtn').onclick = start;
  $('#finishBtn').onclick = finish;
  $$('.tap.timed').forEach(b => b.onclick = () => {
    const t = elapsed(); const cat = b.dataset.cat;
    const open = lesson.segments.find(s => s.end == null);
    if (open) { open.end = t; if (open.end - open.start < 0.5) lesson.segments.splice(lesson.segments.indexOf(open), 1); }
    if (!open || open.cat !== cat) { lesson.segments.push({ cat, start: t, end: null }); history.push({ type: 'seg', prev: open && open.end === t ? open : null }); }
    else history.push({ type: 'stop', seg: open });
    flash(b); tick(); save(); $('#undoBtn').disabled = false;
  });
  $$('.tap.count').forEach(b => b.onclick = () => {
    lesson.marks.push({ cat: b.dataset.cat, t: elapsed() });
    if (b.closest('.more-tray')) { $('#moreTray').hidden = true; $('#moreBtn').setAttribute('aria-expanded', false); }
    history.push({ type: 'mark' });
    flash(b); tick(); save(); $('#undoBtn').disabled = false;
  });
  $('#undoBtn').onclick = () => {
    const h = history.pop(); if (!h) return;
    if (h.type === 'mark') lesson.marks.pop();
    else if (h.type === 'seg') { lesson.segments.pop(); if (h.prev && lesson.segments.includes(h.prev)) h.prev.end = null; }
    else if (h.type === 'stop') h.seg.end = null;
    $('#undoBtn').disabled = !history.length; tick(); save(); toast('Undone');
  };

  leaveGuard = (unloading) => {
    if (t0 == null || lesson.status !== 'live') return true;
    if (unloading) return false;
    return confirm('The lesson is still running. Leave and stop recording? What you have so far is saved.');
  };
  teardown = async () => {
    if (t0 != null && lesson.status === 'live') {
      const t = elapsed(); lesson.duration = t;
      for (const s of lesson.segments) if (s.end == null) s.end = t;
      lesson.status = 'done';
      await stopMedia(); await save();
    } else if (stream) stream.getTracks().forEach(t => t.stop());
  };
}

// ---------- Playback coding ----------
async function viewCode(id) {
  const lesson = await DB.getLesson(id);
  if (!lesson) throw new Error('Lesson not found');
  const blob = lesson.hasVideo ? await DB.getVideo(lesson) : null;
  const url = blob ? URL.createObjectURL(blob) : null;
  app().innerHTML = `
    <div class="obs-title wide"><h1>${esc(lesson.title)}</h1><a class="btn primary" href="#/lesson/${lesson.id}" id="doneBtn">Done ✓</a></div>
    <div class="observe">
      <div class="viewer">
        ${url ? (isAudio(lesson) ? `<audio id="vid" controls preload="metadata" src="${url}" style="width:100%"></audio>` : `<video id="vid" controls playsinline preload="metadata" src="${url}"></video>`) : `<p class="notice">This lesson has no recording. You can review, delete and comment on taps here.</p>`}
        <div id="timelineBox"></div>
        <div class="console light">
        <div class="console-top"><span class="time" id="clock">00:00</span><span class="now" id="nowDoing"></span></div>
        <div class="controls">
          <button class="btn" data-skip="-10">⟲ 10s</button><button class="btn" data-skip="10">10s ⟳</button>
          <select id="rate" aria-label="Playback speed"><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option><option value="0.5">0.5×</option></select>
          <button class="btn" id="stopAct">■ Stop activity</button>
          <button class="btn" id="commentBtn" aria-expanded="false">${svgIcon('chat')} Comment here</button>
        </div>
        </div>
        ${commentBoxHTML()}
        <p class="note-line">Tapping an activity starts it at the current time and replaces anything already coded until you tap another or "Stop activity". Use Comment here to note anything at the current time, or ${svgIcon('chat')} on a tap to comment on it.</p>
        <details ${window.innerWidth >= 900 ? "open" : ""} class="taps"><summary>All taps</summary><div class="events-list" id="eventsList"></div></details>
      </div>
      <div class="padwrap">${padHTML(lesson.cats)}</div>
    </div>`;
  const vid = $('#vid');
  let active = null; // open segment being coded: {cat, start}
  const now = () => (vid ? vid.currentTime : 0);
  const save = () => DB.putLesson(lesson);
  const closeActive = (t) => {
    if (!active) return;
    const end = t ?? now();
    if (end > active.start) lesson.segments = applySegment(lesson.segments, { cat: active.cat, start: active.start, end });
    active = null;
  };
  const renderAll = () => {
    const t = now();
    $('#clock').textContent = fmtClock(t);
    refreshPad(lesson, Math.max(lesson.duration || 0, t), active, t); // totals for the whole lesson
    const atT = active ? active : lesson.segments.find(s => s.start <= t && (s.end ?? Infinity) > t);
    const cat = atT && lesson.cats.find(c => c.id === atT.cat);
    $('#nowDoing').innerHTML = active ? `Coding: ${catIco(cat)} ${esc(cat.name)}` : (cat ? `Coded here: ${catIco(cat)} ${esc(cat.name)}` : 'Nothing coded at this point');
    $$('.tap.timed').forEach(b => b.classList.toggle('on', !!(active && b.dataset.cat === active.cat)));
  };
  const renderLists = () => {
    const D = lesson.duration || 1;
    $('#timelineBox').innerHTML = trackHTML(lesson, now());
    const items = [
      ...lesson.segments.map((s, i) => ({ t: s.start, note: s.note, html: `<span><span class="swatch" style="background:${colorOf(lesson.cats.find(c => c.id === s.cat))}"></span>${fmtClock(s.start)}–${fmtClock(s.end ?? D)} ${esc(catName(lesson, s.cat))}</span>`, del: `seg:${i}` })),
      ...lesson.marks.map((m, i) => ({ t: m.t ?? 1e9, note: m.note, html: `<span>${m.t == null ? 'Added after' : fmtClock(m.t)} ${catIco(lesson.cats.find(c => c.id === m.cat))} ${esc(catName(lesson, m.cat))}</span>`, del: `mark:${i}`,
        extra: m.cat === 'cfu' ? strategySelectHTML(m.strategy, `data-cfu="${i}"`) : '' })),
      ...commentsOf(lesson).map((c, i) => ({ t: c.t ?? 1e9, note: c.text, html: `<span class="com-lbl">${c.t == null ? 'No time' : fmtClock(c.t)} ${svgIcon('chat')} Comment</span>`, del: `com:${i}` })),
    ].sort((a, b) => a.t - b.t);
    $('#eventsList').innerHTML = items.length ? `<ul>${items.map(it => `<li><span style="flex:1;min-width:0"><a href="#" data-seek="${it.t}">${it.html}</a>${it.extra || ''}${it.note ? `<span class="note">${esc(it.note)}</span>` : ''}</span><button class="x note-btn" data-note="${it.del}" aria-label="Add or edit comment" title="Comment">${svgIcon('chat')}</button><button class="x" data-del="${it.del}" aria-label="Delete">✕</button></li>`).join('')}</ul>` : '<p class="muted small">No taps yet.</p>';
  };
  renderAll(); renderLists();

  if (vid) {
    const startAt = +new URLSearchParams(location.hash.split('?')[1] || '').get('t');
    if (startAt) vid.addEventListener('loadedmetadata', () => { vid.currentTime = startAt; }, { once: true });
    vid.addEventListener('loadedmetadata', async () => {
      if (isFinite(vid.duration) && vid.duration > 0 && (lesson.mode === 'file' || !lesson.duration)) { lesson.duration = vid.duration; await save(); renderLists(); }
    });
    vid.addEventListener('timeupdate', renderAll);
    vid.addEventListener('seeked', () => { renderAll(); renderLists(); });
    vid.addEventListener('ended', () => { closeActive(lesson.duration || vid.currentTime); save(); renderAll(); renderLists(); });
    $('#rate').onchange = e => (vid.playbackRate = +e.target.value);
    $$('[data-skip]').forEach(b => b.onclick = () => (vid.currentTime = Math.max(0, vid.currentTime + +b.dataset.skip)));
  } else { $$('.controls button, .controls select, .tap').forEach(x => (x.disabled = true)); }

  $('#stopAct').onclick = () => { closeActive(); save(); renderAll(); renderLists(); };
  wireCommentBox($('#commentBtn'), () => now(), (t, text) => { (lesson.comments = commentsOf(lesson)).push({ t, text }); lesson.comments.sort((a, b) => (a.t ?? 1e9) - (b.t ?? 1e9)); save(); renderLists(); }, () => vid && vid.pause());
  if (!vid) $('#commentBtn').hidden = true;
  $('#eventsList').addEventListener('change', e => {
    const sel = e.target.closest('[data-cfu]'); if (!sel) return;
    lesson.marks[+sel.dataset.cfu].strategy = sel.value || undefined; save(); toast(sel.value ? 'Saved' : 'Cleared');
  });
  $$('.tap.timed').forEach(b => b.onclick = () => {
    const t = now(), cat = b.dataset.cat;
    const same = active && active.cat === cat;
    closeActive(t);
    if (!same) active = { cat, start: t };
    if (t > lesson.duration) lesson.duration = t;
    flash(b); save(); renderAll(); renderLists();
  });
  $$('.tap.count').forEach(b => b.onclick = () => {
    const t = now();
    lesson.marks.push({ cat: b.dataset.cat, t }); lesson.marks.sort((a, z) => (a.t ?? 1e9) - (z.t ?? 1e9));
    flash(b); save(); renderAll(); renderLists();
  });
  app().addEventListener('click', e => {
    const d = e.target.closest('[data-del]');
    if (d) { const [k, i] = d.dataset.del.split(':'); (k === 'seg' ? lesson.segments : k === 'com' ? lesson.comments : lesson.marks).splice(+i, 1); save(); renderAll(); renderLists(); return; }
    const nb = e.target.closest('[data-note]');
    if (nb) {
      const [k, i] = nb.dataset.note.split(':');
      if (k === 'com') { const c = lesson.comments[+i]; const txt = prompt('Edit comment (leave empty to delete):', c.text); if (txt !== null) { if (txt.trim()) c.text = txt.trim(); else lesson.comments.splice(+i, 1); save(); renderLists(); } return; }
      const item = (k === 'seg' ? lesson.segments : lesson.marks)[+i];
      const txt = prompt('Comment on this moment (leave empty to remove):', item.note || '');
      if (txt !== null) { item.note = txt.trim() || undefined; save(); renderLists(); }
      return;
    }
    const s = e.target.closest('[data-seek]');
    if (s) { e.preventDefault(); if (vid && +s.dataset.seek < 1e9) vid.currentTime = +s.dataset.seek; }
  });
  $('#timelineBox').addEventListener('click', e => {
    const tr = e.target.closest('.track'); if (!tr || !vid) return;
    const mk = e.target.closest('[data-t]'); if (mk) { vid.currentTime = +mk.dataset.t; return; }
    const r = tr.getBoundingClientRect(); const D = lesson.duration || vid.duration || 0;
    if (D) vid.currentTime = Math.max(0, Math.min(D, ((e.clientX - r.left) / r.width) * D));
  });
  teardown = async () => {
    if (active) { closeActive(); }
    if (vid) vid.pause();
    lesson.status = 'done';
    await save();
    if (url) URL.revokeObjectURL(url);
  };
}
const catName = (lesson, id) => (lesson.cats.find(c => c.id === id) || { name: id }).name;

// Video scrub track: activity blocks, with counted-event icons above, and a playhead.
function trackHTML(lesson, cursor) {
  const D = lesson.duration || 0; if (!D) return '';
  const L = t => `${Math.max(0, Math.min(100, (t / D) * 100)).toFixed(3)}%`;
  const segs = lesson.segments.map(s => { const c = lesson.cats.find(k => k.id === s.cat); const e = Math.min(s.end ?? D, D);
    return `<span class="seg" style="left:${L(s.start)};width:calc(${L(e - s.start)} - 2px);background:${colorOf(c)}" data-tip="${esc(c ? c.name : s.cat)} ${fmtClock(s.start)}–${fmtClock(e)}${s.note ? ' · ' + esc(s.note) : ''}"></span>`; }).join('');
  const marks = lesson.marks.filter(m => m.t != null).map(m => { const c = lesson.cats.find(k => k.id === m.cat);
    return `<button class="mk" style="left:${L(m.t)}" data-t="${m.t}" data-tip="${esc(c ? c.name : m.cat)} at ${fmtClock(m.t)}${m.note ? ' · ' + esc(m.note) : ''}">${catIco(c)}</button>`; }).join('');
  const coms = commentsOf(lesson).filter(c => c.t != null).map(c => `<button class="mk com" style="left:${L(c.t)}" data-t="${c.t}" data-tip="Comment at ${fmtClock(c.t)}: ${esc(c.text)}">${svgIcon('chat')}</button>`).join('');
  return `<div class="track" aria-label="Lesson track. Tap to jump."><div class="mks">${marks}${coms}</div><div class="bar">${segs}<span class="head" style="left:${L(cursor)}"></span></div>
    <div class="ends small muted"><span>0:00</span><span>${fmtClock(D)}</span></div></div>`;
}

// Results timeline in HTML (crisp text at any width): activity row, a row per counted event, minute ticks.
function timelineHTML(lesson) {
  const D = lesson.duration || 0; if (!D) return '<p class="muted small">No timed data.</p>';
  const L = t => (Math.max(0, Math.min(1, t / D)) * 100).toFixed(3) + '%';
  const counts = lesson.cats.filter(c => c.kind === 'count' && lesson.marks.some(m => m.cat === c.id && m.t != null));
  const segs = lesson.segments.map(s => { const c = lesson.cats.find(k => k.id === s.cat); const e = Math.min(s.end ?? D, D);
    return `<i class="seg" style="left:${L(s.start)};width:calc(${L(e - s.start)} - 2px);background:${colorOf(c)}" data-tip="${esc(c ? c.name : s.cat)}: ${fmtClock(s.start)}–${fmtClock(e)} (${fmtDur(e - s.start)})"></i>`; }).join('');
  const rows = counts.map(c => `<div class="tl-row"><span class="tl-lbl">${catIco(c)} ${esc(c.short || c.name)}</span><div class="tl-lane dots">${lesson.marks.filter(m => m.cat === c.id && m.t != null).map(m => `<i class="dot" style="left:${L(m.t)}" data-tip="${esc(c.name)} at ${fmtClock(m.t)}${m.note ? ' · ' + esc(m.note) : ''}"></i>`).join('')}</div></div>`).join('');
  const step = D > 3600 ? 900 : D > 1500 ? 600 : D > 600 ? 300 : D > 120 ? 60 : 10;
  let ticks = ''; for (let t = 0; t <= D + 0.5; t += step) ticks += `<span style="left:${L(t)}">${step < 60 ? fmtClock(t) : Math.round(t / 60) + 'm'}</span>`;
  const cs = commentsOf(lesson).filter(c => c.t != null);
  const comRow = cs.length ? `<div class="tl-row"><span class="tl-lbl">${svgIcon('chat')} Comments</span><div class="tl-lane dots">${cs.map(c => `<a class="dot com" href="#/${lesson.hasVideo ? 'code' : 'lesson'}/${lesson.id}${lesson.hasVideo ? `?t=${c.t.toFixed(1)}` : ''}" style="left:${L(c.t)}" data-tip="${fmtClock(c.t)}: ${esc(c.text)}"></a>`).join('')}</div></div>` : '';
  return `<div class="tl"><div class="tl-row"><span class="tl-lbl">Activity</span><div class="tl-lane bar">${segs}</div></div>${rows}${comRow}
    <div class="tl-row"><span class="tl-lbl"></span><div class="tl-axis">${ticks}</div></div></div>`;
}

// ---------- Charts (plain SVG) ----------
// Lesson timeline: one row of activity blocks over time, then one row of dots per counted event.
function timelineSVG(lesson, opt = {}) {
  const D = lesson.duration || 0;
  const W = 1000, labelW = opt.compact ? 0 : 120, rowH = opt.height || 30;
  const counts = opt.compact ? [] : lesson.cats.filter(c => c.kind === 'count' && lesson.marks.some(m => m.cat === c.id));
  const H = rowH + counts.length * 22 + (opt.compact ? 4 : 30);
  const x = t => labelW + (D ? (t / D) * (W - labelW) : 0);
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${opt.compact ? 26 : H}px" role="img" aria-label="Lesson timeline">`;
  if (!opt.compact) out += `<text x="0" y="${rowH / 2 + 4}" class="sec">Activity</text>`;
  out += `<rect x="${labelW}" y="0" width="${W - labelW}" height="${rowH}" rx="4" fill="var(--surface-2)"/>`;
  for (const s of lesson.segments) {
    const c = lesson.cats.find(k => k.id === s.cat); const end = Math.min(s.end ?? D, D);
    const x0 = x(s.start), w = Math.max(1, x(end) - x0 - 2); // 2px surface gap between blocks
    out += `<rect x="${x0 + 1}" y="0" width="${w}" height="${rowH}" rx="3" style="fill:${colorOf(c)}" data-tip="${esc(c ? c.name : s.cat)}: ${fmtClock(s.start)}–${fmtClock(end)} (${fmtDur(end - s.start)})"/>`;
  }
  counts.forEach((c, i) => {
    const y = rowH + 14 + i * 22;
    out += `<text x="0" y="${y + 4}" class="sec">${esc(c.short || c.name)}</text><line x1="${labelW}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)"/>`;
    for (const m of lesson.marks.filter(m => m.cat === c.id && m.t != null)) out += `<circle cx="${x(m.t)}" cy="${y}" r="5" fill="var(--text)" stroke="var(--surface)" stroke-width="2" data-tip="${esc(c.name)} at ${fmtClock(m.t)}"/>`;
  });
  if (!opt.compact && D) {
    const step = D > 3600 ? 900 : D > 1500 ? 600 : D > 600 ? 300 : 60;
    out += `<g class="axis">`;
    for (let t = 0; t <= D + 1; t += step) out += `<text x="${x(t)}" y="${H - 4}" text-anchor="${t === 0 ? 'start' : 'middle'}">${Math.round(t / 60)}m</text>`;
    out += `</g>`;
  }
  if (opt.cursor != null && D) out += `<line x1="${x(opt.cursor)}" x2="${x(opt.cursor)}" y1="-2" y2="${rowH + 2}" stroke="var(--text)" stroke-width="3"/>`;
  return out + `</svg>`;
}
// Horizontal bars (HTML so text stays readable at any width): rows = [{label, value, text, color, tip}]
function hbarsSVG(rows, max, opt = {}) {
  return `<div class="hbars" role="table" aria-label="${esc(opt.label || 'Bar chart')}">${rows.map(r => `
    <div class="hbar" role="row" data-tip="${esc(r.tip || r.label + ': ' + r.text)}">
      <span class="hl" role="cell">${r.icon || ''}${esc(r.label)}</span>
      <span class="ht" role="cell"><i style="width:calc((100% - 110px) * ${max ? Math.max(r.value > 0 ? 0.008 : 0, r.value / max).toFixed(4) : 0});background:${r.color}"></i><b>${esc(r.text)}</b></span>
    </div>`).join('')}</div>`;
}
// 100% stacked bar per lesson, in HTML so labels stay readable on phones.
function stackedHTML(lessons, cats) {
  return `<div class="stack-list">${lessons.map(l => { const m = metrics(l);
    const parts = [...cats.map(c => ({ c, v: m.by[c.id]?.pct || 0 })), { c: { name: 'Not coded' }, v: m.uncodedPct, uncoded: true }].filter(p => p.v > 0);
    return `<div class="stack-row"><div class="stack-lbl">${esc(l.title)}</div><div class="stack-bar">${parts.map(p => `<i style="flex:${p.v.toFixed(4)};background:${p.uncoded ? 'var(--surface-3)' : colorOf(p.c)}" data-tip="${esc(l.title)}: ${esc(p.c.name)} ${pct(p.v)}">${p.v >= 0.08 ? `<b${p.uncoded ? ' class="dim"' : ''}>${pct(p.v)}</b>` : ''}</i>`).join('')}</div></div>`; }).join('')}</div>`;
}
// 100% stacked bar per lesson.
function stackedSVG(lessons, cats) {
  const W = 1000, labelW = 260, rowH = 44, barH = 26, H = lessons.length * rowH;
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" style="height:auto;aspect-ratio:${W}/${H}" role="img" aria-label="How lesson time was spent">`;
  lessons.forEach((l, i) => {
    const m = metrics(l); const y = i * rowH + (rowH - barH) / 2;
    out += `<text x="0" y="${i * rowH + rowH / 2 + 7}" style="font-size:17px;fill:var(--text-2)">${esc(trunc(l.title, 22))}</text>`;
    let x = labelW;
    const parts = [...cats.map(c => ({ c, v: m.by[c.id]?.pct || 0 })), { c: { name: 'Not coded' }, v: m.uncodedPct, uncoded: true }];
    for (const p of parts) {
      if (p.v <= 0) continue;
      const w = p.v * (W - labelW);
      out += `<rect x="${x + 1}" y="${y}" width="${Math.max(1, w - 2)}" height="${barH}" rx="3" style="fill:${p.uncoded ? 'var(--surface-2)' : colorOf(p.c)}" data-tip="${esc(l.title)}: ${esc(p.c.name)} ${pct(p.v)}"/>`;
      if (w > 60) out += `<text x="${x + w / 2}" y="${y + barH / 2 + 6}" text-anchor="middle" style="font-size:15px;font-weight:700;fill:${p.uncoded ? 'var(--text-2)' : '#fff'}" pointer-events="none">${pct(p.v)}</text>`;
      x += w;
    }
  });
  return out + `</svg>`;
}
const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
function legendHTML(cats, extra = '') {
  return `<div class="legend">${cats.map(c => `<span><i style="background:${colorOf(c)}"></i>${esc(c.name)}</span>`).join('')}${extra}</div>`;
}

// Independent work: how much was spent stepping back (scanning) versus at tables.
function splitHTML(lesson, m) {
  if (m.scanShare == null) return '';
  const scan = lesson.cats.find(c => c.id === 'scan'), tables = lesson.cats.find(c => c.id === 'tables');
  const sc = m.by.scan.sec, tb = m.by.tables.sec;
  return `<div class="card"><h2 class="card-title">Independent work: stepping back or at tables?</h2>
    <div class="split"><i style="flex:${sc};background:${colorOf(scan)}" data-tip="${esc(scan.name)}: ${fmtDur(sc)}">${m.scanShare >= .12 ? `<b>${pct(m.scanShare)}</b>` : ''}</i><i style="flex:${tb};background:${colorOf(tables)}" data-tip="${esc(tables.name)}: ${fmtDur(tb)}">${1 - m.scanShare >= .12 ? `<b>${pct(1 - m.scanShare)}</b>` : ''}</i></div>
    <div class="split-key"><span><i style="background:${colorOf(scan)}"></i>${catIco(scan)} Scanning the room · ${fmtDur(sc)}</span><span><i style="background:${colorOf(tables)}"></i>${catIco(tables)} At tables · ${fmtDur(tb)}</span></div></div>`;
}

// ---------- Lesson results ----------
async function viewLesson(id) {
  const lesson = await DB.getLesson(id);
  if (!lesson) throw new Error('Lesson not found');
  if (lesson.status === 'live' || lesson.status === 'draft') {
    if (lesson.status === 'draft' && !lesson.segments.length && !lesson.marks.length) { location.replace(`#/live/${id}`); return; }
    for (const s of lesson.segments) if (s.end == null) s.end = lesson.duration;
    lesson.status = 'done'; await DB.putLesson(lesson);
  }
  const m = metrics(lesson);
  const timed = lesson.cats.filter(c => c.kind === 'timed'), counts = lesson.cats.filter(c => c.kind === 'count');
  const cfu = counts.find(c => c.id === 'cfu') || counts[0];
  const talkNames = timed.filter(c => c.talk).map(c => c.short || c.name).join(', ') || 'none set';
  const workNames = timed.filter(c => c.work).map(c => c.short || c.name).join(', ') || 'none set';
  const maxPct = Math.max(0.0001, ...timed.map(c => m.by[c.id].pct), m.uncodedPct);
  const barRows = [...timed.map(c => ({ label: c.short || c.name, icon: catIco(c), value: m.by[c.id].pct, text: `${pct(m.by[c.id].pct)} · ${fmtDur(m.by[c.id].sec)}`, color: colorOf(c), tip: `${c.name}: ${fmtDur(m.by[c.id].sec)} (${pct(m.by[c.id].pct)} of lesson)` })),
    ...(m.uncoded > 1 ? [{ label: 'Not coded', value: m.uncodedPct, text: `${pct(m.uncodedPct)} · ${fmtDur(m.uncoded)}`, color: 'var(--text-2)' }] : [])];
  app().innerHTML = `
    <section class="page-head">
      <div><a class="back" href="#/">← Lessons</a><h1>${esc(lesson.title)}</h1>
      <p class="sub">${[fmtDate(lesson.createdAt), lesson.teacher, lesson.group, lesson.subject].filter(Boolean).map(esc).join(' · ')}</p>
      <div class="lc-chips"><span class="chip">${svgIcon(modeOf(lesson).icon)} ${esc(modeOf(lesson).title)}</span>${lesson.observer && lesson.mode !== 'self' ? `<span class="chip">${svgIcon('person')} ${esc(lesson.observer)}</span>` : ''}</div></div>
    </section>
    <div class="actions">
      <a class="btn primary" href="#/report/${lesson.id}">${svgIcon('report')} Report</a>
      <a class="btn" href="#/code/${lesson.id}">${lesson.hasVideo ? `${svgIcon('play')} ${isAudio(lesson) ? 'Listen and code' : 'Watch and code'}` : `${svgIcon('edit')} Review taps`}</a>
      ${lesson.hasVideo ? `<button class="btn" id="dlVid">${svgIcon('download')} ${isAudio(lesson) ? 'Audio' : 'Video'}</button>` : ''}
      <button class="btn" id="dlCsv">${svgIcon('download')} CSV</button>
      <button class="btn danger" id="delBtn">Delete</button>
    </div>
    <div class="stats-row">
      <div class="stat hero-bal"><div class="k">Balance of the lesson</div>${balanceHTML(m.talkPct, m.hasWork ? m.workPct : 0, { foot: `${fmtDur(m.talkSec)} teacher talk · ${fmtDur(m.workSec)} independent · ${fmtDur(m.D)} lesson` })}</div>
      ${m.hasWork ? `<div class="stat" data-tip="The longest time students worked without a break for whole-class teaching or transition."><div class="k">${svgIcon('timer')} Longest independent stretch</div><div class="v">${m.workRun ? fmtDur(m.workRun) : '–'}</div>${m.workRun ? `<div class="small muted">from ${fmtClock(m.workRunFrom)}</div>` : ''}</div>` : ''}
      ${cfu ? `<div class="stat"><div class="k">${catIco(cfu)} ${esc(cfu.short || cfu.name)} per hour</div><div class="v">${fmtRate(m.by[cfu.id].perHour)}</div></div>` : ''}
    </div>
    <p class="muted small">Lesson length ${fmtDur(m.D)}. Independent work counts: ${esc(workNames)}. Teacher talk counts: ${esc(talkNames)}. Change these in Settings.</p>
    <div class="card"><h2 class="card-title">Lesson timeline</h2>${legendHTML(timed)}${timelineHTML(lesson)}</div>
    ${splitHTML(lesson, m)}
    ${planVsActualHTML(lesson, m)}
    <h2>Time by activity</h2>
    <div class="card">${hbarsSVG(barRows, maxPct, { label: 'Time by activity' })}</div>
    <h2>Counted events</h2>
    <p class="muted small">Missed some while teaching or observing? Use ＋ to add them after the lesson. Added counts have no time, so they appear in totals but not on the timeline.</p>
    <div class="card scroll-x"><table class="data counts"><thead><tr><th>Event</th><th>Count</th><th>Per hour</th><th>Average gap</th><th>Adjust</th></tr></thead><tbody>
      ${counts.map(c => { const n = m.by[c.id].count; const added = lesson.marks.filter(k => k.cat === c.id && k.t == null).length; return `<tr><td>${catIco(c)} ${esc(c.name)}</td><td>${n}${added ? ` <span class="muted small">(${added} added after)</span>` : ''}</td><td>${fmtRate(m.by[c.id].perHour)}</td><td>${n ? fmtDur(m.D / n) : '–'}</td>
        <td style="white-space:nowrap"><button class="x adj" data-adj="-1" data-c="${c.id}" aria-label="Remove one ${esc(c.name)}" ${added ? '' : 'disabled'} style="color:var(--text)">−</button><button class="x adj" data-adj="1" data-c="${c.id}" aria-label="Add one ${esc(c.name)}" style="color:var(--text)">＋</button></td></tr>`; }).join('')}
    </tbody></table></div>
    ${cfuSectionHTML(lesson)}
    ${resultsCommentsHTML(lesson)}
    <h2>Reflection</h2>
    <div class="card"><label for="reflection" class="small muted">Notes on the lesson as a whole, e.g. the teacher's own reflections after a colleague observed. Saved automatically.</label>
      <textarea id="reflection" rows="4" style="width:100%;margin-top:6px" placeholder="What went well? What will you try next time?">${esc(lesson.reflection || '')}</textarea></div>
    <h2>Next steps</h2>
    <div class="card"><label for="nextSteps" class="small muted">One or two things to work on before the next observation. These lead the report. Saved automatically.</label>
      <textarea id="nextSteps" rows="3" style="width:100%;margin-top:6px" placeholder="e.g. Plan a hinge question at the end of each explanation">${esc(lesson.nextSteps || '')}</textarea></div>
    <h2>Activity table</h2>
    <div class="card scroll-x"><table class="data"><thead><tr><th>Activity</th><th>Time</th><th>% of lesson</th><th>Episodes</th><th>Teacher talk?</th></tr></thead><tbody>
      ${timed.map(c => `<tr><td><span class="swatch" style="background:${colorOf(c)}"></span>${esc(c.name)}</td><td>${fmtDur(m.by[c.id].sec)}</td><td>${pct(m.by[c.id].pct)}</td><td>${lesson.segments.filter(s => s.cat === c.id).length}</td><td>${c.talk ? 'Yes' : 'No'}</td></tr>`).join('')}
      <tr><td>Not coded</td><td>${fmtDur(m.uncoded)}</td><td>${pct(m.uncodedPct)}</td><td></td><td></td></tr>
    </tbody></table></div>`;
  const dv = $('#dlVid');
  if (dv) dv.onclick = async () => { const b = await DB.getVideo(lesson); if (!b) return toast('No video found'); download(b, `${safeName(lesson.title)}.${(lesson.mime || '').includes('mp4') ? (isAudio(lesson) ? 'm4a' : 'mp4') : 'webm'}`); };
  $$('.adj').forEach(b => b.onclick = async () => {
    if (+b.dataset.adj > 0) lesson.marks.push({ cat: b.dataset.c, t: null, tally: true });
    else { const i = lesson.marks.map(k => k.cat === b.dataset.c && k.t == null).lastIndexOf(true); if (i >= 0) lesson.marks.splice(i, 1); }
    await DB.putLesson(lesson); const y = window.scrollY; await viewLesson(lesson.id); window.scrollTo(0, y);
  });
  const cs = $('#classSizeInp');
  if (cs) cs.onchange = async () => { lesson.classSize = Math.max(1, Math.min(60, +cs.value || DEFAULT_CLASS_SIZE)); await DB.putLesson(lesson); const y = window.scrollY; await viewLesson(lesson.id); window.scrollTo(0, y); };
  $$('[data-cfu]').forEach(sel => sel.onchange = async () => {
    lesson.marks[+sel.dataset.cfu].strategy = sel.value || undefined; await DB.putLesson(lesson);
    const y = window.scrollY; await viewLesson(lesson.id); window.scrollTo(0, y);
  });
  const redraw = async () => { const y = window.scrollY; await viewLesson(lesson.id); window.scrollTo(0, y); };
  $('#addCom').onsubmit = async e => {
    e.preventDefault(); const text = $('#comText').value.trim(); if (!text) return $('#comText').focus();
    const t = parseClock($('#comTime').value); if (Number.isNaN(t)) { toast('Use minutes:seconds, e.g. 12:30'); return $('#comTime').focus(); }
    (lesson.comments = commentsOf(lesson)).push({ t, text }); lesson.comments.sort((a, b) => (a.t ?? 1e9) - (b.t ?? 1e9));
    await DB.putLesson(lesson); await redraw(); toast('Comment added');
  };
  $$('[data-cdel]').forEach(b => b.onclick = async () => { if (!confirm('Delete this comment?')) return; lesson.comments.splice(+b.dataset.cdel, 1); await DB.putLesson(lesson); await redraw(); });
  $$('[data-cedit]').forEach(b => b.onclick = async () => { const c = lesson.comments[+b.dataset.cedit]; const v = prompt('Edit comment:', c.text); if (v === null) return; if (v.trim()) c.text = v.trim(); else lesson.comments.splice(+b.dataset.cedit, 1); await DB.putLesson(lesson); await redraw(); });
  let rt; $('#reflection').oninput = e => { clearTimeout(rt); rt = setTimeout(() => { lesson.reflection = e.target.value; DB.putLesson(lesson); }, 500); };
  let nt; $('#nextSteps').oninput = e => { clearTimeout(nt); nt = setTimeout(() => { lesson.nextSteps = e.target.value; DB.putLesson(lesson); }, 500); };
  $('#dlCsv').onclick = () => download(new Blob([lessonCSV(lesson)], { type: 'text/csv' }), `${safeName(lesson.title)}.csv`);
  $('#delBtn').onclick = async () => {
    if (!confirm(`Delete "${lesson.title}" and its video from this device? This cannot be undone.`)) return;
    await DB.deleteLesson(lesson.id); location.hash = '#/';
  };
}
function cfuSectionHTML(lesson) {
  if (!lesson.cats.some(c => c.id === 'cfu') && !lesson.marks.some(m => m.cat === 'cfu')) return '';
  const st = cfuStats(lesson);
  const idx = lesson.marks.map((m, i) => ({ m, i })).filter(x => x.m.cat === 'cfu').sort((a, b) => (a.m.t ?? 1e9) - (b.m.t ?? 1e9));
  const used = CFU_STRATEGIES.filter(x => st.byStrat[x.id]).sort((a, b) => st.byStrat[b.id] - st.byStrat[a.id]);
  const maxN = Math.max(1, ...used.map(x => st.byStrat[x.id]), st.unclassified);
  const rows = [...used.map(x => { const v = cfuVisibility(x, st.n); return { label: x.name, value: st.byStrat[x.id], text: `${st.byStrat[x.id]} · ${Math.round(v.vis)}%`, color: tierOf(x.tier).color,
      tip: `${x.name}: ${x.desc} Reaches ${x.reach === 'class' ? 'the whole class' : x.reach + ' student' + (x.reach > 1 ? 's' : '')}; each use sees about ${Math.round(v.vis)}% of the class.` }; }),
    ...(st.unclassified ? [{ label: 'Not yet chosen', value: st.unclassified, text: String(st.unclassified), color: 'var(--text-2)' }] : [])];
  const tiers = CFU_TIERS.filter(t => st.byTier[t.key]);
  const gapWarn = st.longestGap != null && st.longestGap >= 15 * 60;
  return `<h2>Checks for understanding</h2>
    <p class="muted small">Tap ${svgIcon('check')} CFU during the lesson, then choose which kind each check was here or while watching back. The % beside each strategy, and the visibility score, is the share of the class each check gives you a clear picture of, based on your CFU simulation: a hinge question sees most of the room, a cold call sees one student.</p>
    <div class="stats-row">
      <div class="stat accent" data-tip="Average across the checks you have classified: students reached ÷ class size × how clear the strategy's evidence is."><div class="k">${svgIcon('eye')} Class visibility per check</div><div class="v">${st.visibility == null ? '–' : Math.round(st.visibility) + '%'}</div>${st.visibility == null ? '' : `<div class="meter"><i style="width:${st.visibility.toFixed(1)}%"></i></div>`}</div>
      <div class="stat" data-tip="How many times, on average, you got clear evidence from each student. A thumbs-up from the whole class counts for little; a whiteboard from everyone counts for a lot."><div class="k">${svgIcon('person')} Clear checks per student</div><div class="v">${st.checksPerStudent == null ? '–' : st.checksPerStudent.toFixed(1)}</div></div>
      <div class="stat" data-tip="Share of classified checks that used a strong whole-class strategy."><div class="k">${svgIcon('globe')} Whole-class strong</div><div class="v">${st.strongShare == null ? '–' : pct(st.strongShare)}</div></div>
      <div class="stat${gapWarn ? ' warn' : ''}" data-tip="Longest stretch of the lesson with no timed check, including from the start and to the end."><div class="k">${svgIcon('hourglass')} Longest gap</div><div class="v">${st.longestGap == null ? '–' : fmtDur(st.longestGap)}</div>${gapWarn ? '<div class="small">Over 15 minutes without a check</div>' : ''}</div>
    </div>
    <div class="card">
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">Strategy mix</h3>
        <label class="small" style="font-weight:400">Students in class <input type="number" id="classSizeInp" min="1" max="60" value="${st.n}" style="width:64px"></label></div>
      ${rows.length ? `<div class="legend">${tiers.map(t => `<span><i style="background:${t.color}"></i>${esc(t.label)}</span>`).join('')}${st.unclassified ? '<span><i style="background:var(--text-2)"></i>Not yet chosen</span>' : ''}</div>${hbarsSVG(rows, maxN, { label: 'Checks by strategy' })}` : '<p class="muted small">No checks for understanding recorded.</p>'}
    </div>
    ${idx.length ? `<div class="card cfu-list"><h3>Choose the kind of each check ${st.unclassified ? `<span class="chip">${st.unclassified} to do</span>` : '<span class="chip">All done</span>'}</h3><ul>
      ${idx.map(({ m, i }) => `<li><span class="when">${m.t == null ? 'Added after' : fmtClock(m.t)}</span>${strategySelectHTML(m.strategy, `data-cfu="${i}"`)}${lesson.hasVideo && m.t != null ? `<a class="small" href="#/code/${lesson.id}">Watch</a>` : ''}${m.note ? `<span class="note">${esc(m.note)}</span>` : ''}</li>`).join('')}
    </ul></div>` : ''}`;
}
function resultsCommentsHTML(lesson) {
  const notes = [...lesson.segments.map(x => ({ t: x.start, cat: x.cat, note: x.note })), ...lesson.marks.map(x => ({ t: x.t, cat: x.cat, note: x.note })).filter(x => x.t != null),
    ...commentsOf(lesson).map((c, i) => ({ t: c.t, note: c.text, com: i }))].filter(x => x.note).sort((a, b) => (a.t ?? 1e9) - (b.t ?? 1e9));
  const watch = t => lesson.hasVideo && t != null ? `<a class="btn small-btn" href="#/code/${lesson.id}?t=${t.toFixed(1)}">${svgIcon('play')} ${isAudio(lesson) ? 'Listen' : 'Watch'}</a>` : '';
  return `<h2>Comments</h2>
    <div class="card">
      ${notes.length ? `<div class="events-list res-com" style="max-height:none"><ul>${notes.map(n => `<li><span style="flex:1;min-width:0"><b>${n.t == null ? 'No time' : fmtClock(n.t)}</b> ${n.com != null ? `${svgIcon('chat')}` : `${catIco(lesson.cats.find(c => c.id === n.cat))} ${esc(catName(lesson, n.cat))}`}<span class="note">${esc(n.note)}</span></span>
        ${watch(n.t)}${n.com != null ? `<button class="x note-btn" data-cedit="${n.com}" aria-label="Edit comment">${svgIcon('pencil')}</button><button class="x" data-cdel="${n.com}" aria-label="Delete comment">✕</button>` : ''}</li>`).join('')}</ul></div>` : '<p class="muted small">No comments yet.</p>'}
      <form class="add-com" id="addCom"><input type="text" id="comTime" inputmode="numeric" placeholder="mm:ss" aria-label="Time in the lesson, minutes:seconds" title="Time in the lesson, e.g. 12:30">
        <input type="text" id="comText" placeholder="Add a comment" aria-label="Comment"><button class="btn primary" type="submit">Add</button></form>
      <p class="small muted" style="margin:6px 0 0">Type the time in the lesson, e.g. 12:30, or leave it empty for a general comment.${lesson.hasVideo ? ' To comment while watching, use Comment here on the playback screen.' : ''}</p>
    </div>`;
}
function lessonCSV(l) {
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const m = metrics(l);
  const rows = [['lesson', 'teacher', 'class', 'subject', 'date', 'type', 'category', 'start_seconds', 'end_seconds', 'duration_seconds', 'teacher_talk', 'comment', 'cfu_strategy']];
  const base = [l.title, l.teacher, l.group, l.subject, new Date(l.createdAt).toISOString().slice(0, 10)];
  for (const s of l.segments) { const c = l.cats.find(k => k.id === s.cat) || {}; const e = s.end ?? m.D; rows.push([...base, 'activity', c.name || s.cat, s.start.toFixed(1), e.toFixed(1), (e - s.start).toFixed(1), c.talk ? 'yes' : 'no', s.note]); }
  for (const k of l.marks) rows.push([...base, 'event', catName(l, k.cat), k.t == null ? 'added after lesson' : k.t.toFixed(1), '', '', '', k.note, stratOf(k.strategy)?.name || '']);
  for (const c of commentsOf(l)) rows.push([...base, 'comment', '', c.t == null ? '' : c.t.toFixed(1), '', '', '', c.text]);
  if (l.reflection) rows.push([...base, 'reflection', '', '', '', '', '', l.reflection]);
  rows.push([]); rows.push(['summary', 'value']);
  rows.push(['lesson_length_seconds', m.D.toFixed(0)]); rows.push(['teacher_talk_percent', (m.talkPct * 100).toFixed(1)]); rows.push(['independent_work_percent', (m.workPct * 100).toFixed(1)]);
  if (m.scanShare != null) rows.push(['independent_time_scanning_percent', (m.scanShare * 100).toFixed(1)]);
  const st = cfuStats(l);
  rows.push(['class_size', st.n]);
  if (st.visibility != null) { rows.push(['cfu_class_visibility_percent', st.visibility.toFixed(1)]); rows.push(['cfu_clear_checks_per_student', st.checksPerStudent.toFixed(2)]); rows.push(['cfu_whole_class_strong_percent', (st.strongShare * 100).toFixed(1)]); }
  if (st.longestGap != null) rows.push(['cfu_longest_gap_minutes', (st.longestGap / 60).toFixed(1)]);
  rows.push(['cfu_not_classified', st.unclassified]);
  for (const c of l.cats) rows.push([c.kind === 'timed' ? `${c.name} percent` : `${c.name} per hour`, c.kind === 'timed' ? (m.by[c.id].pct * 100).toFixed(1) : m.by[c.id].perHour.toFixed(2)]);
  return rows.map(r => r.map(q).join(',')).join('\n');
}

// ---------- Compare ----------
async function viewCompare(ids) {
  const lessons = (await Promise.all(ids.map(id => DB.getLesson(id)))).filter(Boolean).sort((a, b) => a.createdAt - b.createdAt);
  if (lessons.length < 2) { app().innerHTML = `<p>Pick at least two lessons to compare. <a href="#/">Back</a></p>`; return; }
  // Union of categories, in the current settings order first, so colours stay with the same activity.
  const cats = []; const seen = new Set();
  for (const c of [...loadCats(), ...lessons.flatMap(l => l.cats)]) {
    if (seen.has(c.id) || !lessons.some(l => l.cats.some(k => k.id === c.id))) continue;
    seen.add(c.id); cats.push(c);
  }
  const timed = withSlots(cats).filter(c => c.kind === 'timed'), counts = cats.filter(c => c.kind === 'count');
  // Use each lesson's own category definitions for talk, but the shared slot for colour.
  const ms = lessons.map(metrics);
  const talkMax = Math.max(0.0001, ...ms.map(m => m.talkPct));
  const label = l => `${trunc(l.title, 24)}`;
  const countCharts = counts.filter(c => ms.some(m => m.by[c.id]?.count)).map(c => {
    const max = Math.max(0.0001, ...ms.map(m => m.by[c.id]?.perHour || 0));
    return `<div class="card"><h3>${catIco(c)} ${esc(c.name)} per hour</h3>${hbarsSVG(lessons.map((l, i) => ({ label: label(l), value: ms[i].by[c.id]?.perHour || 0, text: fmtRate(ms[i].by[c.id]?.perHour || 0), color: 'var(--primary)', tip: `${l.title}: ${ms[i].by[c.id]?.count || 0} in ${fmtDur(ms[i].D)}` })), max, { labelW: 330, label: c.name + ' per hour' })}</div>`;
  }).join('');
  app().innerHTML = `
    <section class="page-head"><div><a class="back" href="#/">← Lessons</a><h1>Compare lessons</h1>
    <p class="sub">${lessons.map(l => `${esc(l.title)} (${fmtDate(l.createdAt)})`).join(' · ')}</p></div></section>
    <div class="card hero-card"><h2 class="card-title">Balance: teacher talk to independent work</h2>
      <div class="bal-list">${lessons.map((l, i) => `<div class="bal-row"><span class="bal-lbl">${esc(label(l))}</span>${balanceHTML(ms[i].talkPct, ms[i].hasWork ? ms[i].workPct : 0, { compact: true })}<span class="bal-txt"><b>${pct(ms[i].talkPct)}</b> to <b>${pct(ms[i].workPct)}</b></span></div>`).join('')}</div>
      <div class="legend" style="margin:10px 0 0"><span><i class="bk talk"></i>Teacher talk</span><span><i class="bk work"></i>Independent work</span><span><i class="bk other"></i>Other</span></div></div>
    ${ms.some(m => m.hasWork) ? `<div class="card"><h2 class="card-title">Independent work, % of lesson</h2>
      ${hbarsSVG(lessons.map((l, i) => ({ label: label(l), value: ms[i].workPct, text: `${pct(ms[i].workPct)} · ${fmtDur(ms[i].workSec)}`, tip: `${l.title}: longest unbroken stretch ${fmtDur(ms[i].workRun)}`, color: 'var(--primary)' })), Math.max(0.0001, ...ms.map(m => m.workPct)), { label: 'Independent work' })}</div>` : ''}
    <div class="card"><h2 class="card-title">Teacher talk, % of lesson</h2>
      ${hbarsSVG(lessons.map((l, i) => ({ label: label(l), value: ms[i].talkPct, text: `${pct(ms[i].talkPct)} · ${fmtDur(ms[i].talkSec)}`, color: 'var(--accent)' })), talkMax, { labelW: 330, label: 'Teacher talk' })}</div>
    ${ms.some(m => m.scanShare != null) ? `<div class="card"><h2 class="card-title">Independent time spent scanning the room (not at tables)</h2>
      ${hbarsSVG(lessons.map((l, i) => ({ label: label(l), value: ms[i].scanShare || 0, text: ms[i].scanShare == null ? 'no independent work' : pct(ms[i].scanShare), color: 'var(--accent-2)' })), 1, { label: 'Scanning share' })}</div>` : ''}
    ${cfuCompareHTML(lessons, label)}
    <h2>How time was spent</h2>
    <div class="card">${legendHTML(timed, '<span><i style="background:var(--surface-2);outline:1px solid var(--line)"></i>Not coded</span>')}${stackedHTML(lessons, timed)}</div>
    <h2>Counted events</h2>
    <div class="multiples">${countCharts || '<p class="muted">No counted events in these lessons.</p>'}</div>
    <h2>All figures</h2>
    <div class="card scroll-x"><table class="data"><thead><tr><th>Measure</th>${lessons.map(l => `<th>${esc(trunc(l.title, 20))}</th>`).join('')}</tr></thead><tbody>
      <tr><td>Lesson length</td>${ms.map(m => `<td>${fmtDur(m.D)}</td>`).join('')}</tr>
      <tr><td><b>Independent work</b></td>${ms.map(m => `<td><b>${m.hasWork ? pct(m.workPct) : '–'}</b></td>`).join('')}</tr>
      <tr><td>Longest independent stretch</td>${ms.map(m => `<td>${m.hasWork ? fmtDur(m.workRun) : '–'}</td>`).join('')}</tr>
      <tr><td>Teacher talk</td>${ms.map(m => `<td>${pct(m.talkPct)}</td>`).join('')}</tr>
      <tr><td>Independent time scanning the room</td>${ms.map(m => `<td>${m.scanShare == null ? '–' : pct(m.scanShare)}</td>`).join('')}</tr>
      ${timed.map(c => `<tr><td><span class="swatch" style="background:${colorOf(c)}"></span>${esc(c.name)}</td>${ms.map(m => `<td>${pct(m.by[c.id]?.pct || 0)}</td>`).join('')}</tr>`).join('')}
      <tr><td>Not coded</td>${ms.map(m => `<td>${pct(m.uncodedPct)}</td>`).join('')}</tr>
      ${(() => { const ss = lessons.map(cfuStats); return `<tr><td>CFU class visibility per check</td>${ss.map(x => `<td>${x.visibility == null ? '–' : Math.round(x.visibility) + '%'}</td>`).join('')}</tr>
      <tr><td>CFU clear checks per student</td>${ss.map(x => `<td>${x.checksPerStudent == null ? '–' : x.checksPerStudent.toFixed(1)}</td>`).join('')}</tr>
      <tr><td>CFU whole-class strong</td>${ss.map(x => `<td>${x.strongShare == null ? '–' : pct(x.strongShare)}</td>`).join('')}</tr>
      <tr><td>Longest gap without a CFU</td>${ss.map(x => `<td>${x.longestGap == null ? '–' : fmtDur(x.longestGap)}</td>`).join('')}</tr>`; })()}
      ${counts.map(c => `<tr><td>${esc(c.name)} per hour</td>${ms.map(m => `<td>${fmtRate(m.by[c.id]?.perHour || 0)} <span class="muted small">(${m.by[c.id]?.count || 0})</span></td>`).join('')}</tr>`).join('')}
    </tbody></table></div>
    <div class="row" style="margin-top:16px"><button class="btn" id="dlCmp">Export comparison CSV</button><a class="btn" href="#/">Back to lessons</a></div>`;
  $('#dlCmp').onclick = () => {
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['measure', ...lessons.map(l => l.title)], ['date', ...lessons.map(l => new Date(l.createdAt).toISOString().slice(0, 10))],
      ['lesson_length_minutes', ...ms.map(m => (m.D / 60).toFixed(1))], ['teacher_talk_percent', ...ms.map(m => (m.talkPct * 100).toFixed(1))], ['independent_work_percent', ...ms.map(m => (m.workPct * 100).toFixed(1))],
      ['independent_time_scanning_percent', ...ms.map(m => m.scanShare == null ? '' : (m.scanShare * 100).toFixed(1))],
      ...timed.map(c => [`${c.name} percent`, ...ms.map(m => ((m.by[c.id]?.pct || 0) * 100).toFixed(1))]),
      ...counts.map(c => [`${c.name} per hour`, ...ms.map(m => (m.by[c.id]?.perHour || 0).toFixed(2))]),
      ...(() => { const ss = lessons.map(cfuStats); return [['cfu_class_visibility_percent', ...ss.map(x => x.visibility == null ? '' : x.visibility.toFixed(1))],
        ['cfu_clear_checks_per_student', ...ss.map(x => x.checksPerStudent == null ? '' : x.checksPerStudent.toFixed(2))],
        ['cfu_whole_class_strong_percent', ...ss.map(x => x.strongShare == null ? '' : (x.strongShare * 100).toFixed(1))],
        ['cfu_longest_gap_minutes', ...ss.map(x => x.longestGap == null ? '' : (x.longestGap / 60).toFixed(1))]]; })()];
    download(new Blob([rows.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' }), 'lesson-comparison.csv');
  };
}

function cfuCompareHTML(lessons, label) {
  const ss = lessons.map(cfuStats);
  if (!ss.some(x => x.total)) return '';
  const stacked = lessons.map((l, i) => { const x = ss[i]; const tot = Math.max(1, x.total);
    const parts = [...CFU_TIERS.map(t => ({ n: x.byTier[t.key] || 0, color: t.color, name: t.label })), { n: x.unclassified, color: 'var(--text-2)', name: 'Not yet chosen' }].filter(p => p.n);
    return `<div class="stack-row"><div class="stack-label">${esc(label(l))}</div><div class="stack-bar">${parts.map(p => `<i style="width:${(100 * p.n / tot).toFixed(2)}%;background:${p.color}" title="${esc(p.name)}: ${p.n}"></i>`).join('') || '<span class="muted small">no checks</span>'}</div><div class="stack-val small">${x.total} checks</div></div>`; }).join('');
  return `<h2>Checks for understanding</h2>
    <div class="card"><h2 class="card-title">Class visibility per check</h2>
      ${hbarsSVG(lessons.map((l, i) => ({ label: label(l), value: (ss[i].visibility || 0) / 100, text: ss[i].visibility == null ? 'not classified yet' : `${Math.round(ss[i].visibility)}% · ${ss[i].checksPerStudent.toFixed(1)} clear checks per student`, color: 'var(--primary)' })), 1, { label: 'CFU visibility' })}</div>
    <div class="card"><h2 class="card-title">Strategy mix</h2>
      <div class="legend">${CFU_TIERS.map(t => `<span><i style="background:${t.color}"></i>${esc(t.label)}</span>`).join('')}<span><i style="background:var(--text-2)"></i>Not yet chosen</span></div>
      <div class="stack-cfu">${stacked}</div></div>`;
}



// ---------- Balance: teacher talk against independent work ----------
// The headline: how the lesson's time was shared between the teacher leading and students working on their own.
function balanceHTML(talk, work, opt = {}) {
  const other = Math.max(0, 1 - talk - work);
  const seg = (v, cls, label) => v > 0 ? `<i class="${cls}" style="flex:${v.toFixed(4)}" data-tip="${label}: ${pct(v)}">${v >= 0.12 ? `<b>${pct(v)}</b>` : ''}</i>` : '';
  return `<div class="balance${opt.compact ? ' compact' : ''}">
    ${opt.compact ? '' : `<div class="bal-nums"><div><span class="bal-k"><i class="bk talk"></i>Teacher talk</span><b class="bal-v">${pct(talk)}</b></div>
      <div class="bal-vs">to</div><div class="r"><span class="bal-k"><i class="bk work"></i>Independent work</span><b class="bal-v">${pct(work)}</b></div></div>`}
    <div class="bal-bar" role="img" aria-label="Teacher talk ${pct(talk)}, independent work ${pct(work)}, other ${pct(other)}">${seg(talk, 'talk', 'Teacher talk')}${seg(work, 'work', 'Independent work')}${seg(other, 'other', 'Other (transitions or not tagged)')}</div>
    ${opt.compact ? '' : `<div class="bal-foot small">${opt.foot || ''}</div>`}</div>`;
}

// ---------- Report: a shareable summary of one observation, made on this device ----------
const mins = sec => { const m = Math.round(sec / 60); return `${m} minute${m === 1 ? '' : 's'}`; };
function longestGapAt(lesson) { // where the longest stretch without a check for understanding falls
  const D = lesson.duration || 0; if (!D) return null;
  const pts = [0, ...lesson.marks.filter(m => m.cat === 'cfu' && m.t != null).map(m => m.t).sort((a, b) => a - b), D];
  let best = { gap: 0, from: 0 };
  for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] > best.gap) best = { gap: pts[i] - pts[i - 1], from: pts[i - 1] };
  return best;
}
// Plain, factual sentences for the top of the report. No judgements: the figures speak, the reflection and next steps carry the professional view.
function keyPoints(lesson, m) {
  const out = [], timed = lesson.cats.filter(c => c.kind === 'timed');
  const talkNames = timed.filter(c => c.talk).map(c => (c.short || c.name).toLowerCase());
  if (m.hasWork) out.push(`The balance was <b>${pct(m.talkPct)} teacher talk to ${pct(m.workPct)} independent work</b>${1 - m.talkPct - m.workPct > 0.02 ? `, with ${pct(Math.max(0, 1 - m.talkPct - m.workPct))} on transitions or not tagged` : ''}.`);
  if (m.hasWork) out.push(`Students were working independently for ${mins(m.workSec)}: <b>${pct(m.workPct)}</b> of the ${mins(m.D)}.${m.workRun >= 60 ? ` The longest unbroken stretch was ${mins(m.workRun)}, from ${fmtClock(m.workRunFrom)}.` : ''}`);
  else out.push(`The lesson lasted ${mins(m.D)}.`);
  if (m.uncodedPct > 0.05) out.push(`${pct(m.uncodedPct)} of the lesson was not tagged.`);
  if (talkNames.length) out.push(`The teacher was leading the whole class (${talkNames.join(' or ')}) for ${mins(m.talkSec)}: <b>${pct(m.talkPct)}</b> of the lesson.`);
  if (m.scanShare != null) out.push(`During independent work the teacher spent <b>${pct(m.scanShare)}</b> of the time stepping back and scanning the room, and ${pct(1 - m.scanShare)} at tables.`);
  const top = timed.filter(c => m.by[c.id]?.sec).sort((a, b) => m.by[b.id].sec - m.by[a.id].sec)[0];
  if (top) out.push(`The longest single activity overall was ${esc(top.name.toLowerCase())}, at ${mins(m.by[top.id].sec)} (${pct(m.by[top.id].pct)}).`);
  if (lesson.cats.some(c => c.id === 'cfu')) {
    const st = cfuStats(lesson), g = longestGapAt(lesson);
    if (!st.total) out.push('No checks for understanding were recorded.');
    else {
      out.push(`There were <b>${st.total} check${st.total === 1 ? '' : 's'} for understanding</b>, about ${fmtRate(m.by.cfu.perHour)} an hour.`);
      if (g && g.gap >= 60) out.push(`The longest stretch without a check was ${mins(g.gap)}, from ${fmtClock(g.from)} to ${fmtClock(g.from + g.gap)}.`);
      if (st.visibility != null) {
        const used = CFU_STRATEGIES.filter(x => st.byStrat[x.id]).sort((a, b) => st.byStrat[b.id] - st.byStrat[a.id]).slice(0, 3).map(x => `${x.name.toLowerCase()} (${st.byStrat[x.id]})`);
        out.push(`Checks used: ${used.join(', ')}. On average each check gave a clear picture of about <b>${Math.round(st.visibility)}%</b> of the class.`);
      }
      if (st.unclassified) out.push(`${st.unclassified} check${st.unclassified === 1 ? ' has' : 's have'} no strategy chosen yet.`);
    }
  }
  for (const c of lesson.cats.filter(c => c.kind === 'count' && c.id !== 'cfu')) { const n = m.by[c.id]?.count || 0; if (n) out.push(`${esc(c.name)}: ${n} (${fmtRate(m.by[c.id].perHour)} an hour).`); }
  if (lesson.plan && lesson.plan.phases?.length) { const pm = planMetrics(lesson.plan); out.push(`The plan had independent work at ${pct(pm.workPct)} (it was ${pct(m.workPct)}), teacher talk at ${pct(pm.talkPct)} and ${pm.checks} checks for understanding; the lesson had ${pct(m.talkPct)} and ${lesson.marks.filter(k => k.cat === 'cfu').length}.`); }
  return out;
}
function reportHTML(lesson) {
  const m = metrics(lesson), md = modeOf(lesson);
  const timed = lesson.cats.filter(c => c.kind === 'timed'), counts = lesson.cats.filter(c => c.kind === 'count');
  const st = cfuStats(lesson);
  const who = lesson.mode === 'self' ? 'Self-observation' : lesson.observer ? `Observed by ${esc(lesson.observer)}` : 'Peer observation';
  const maxPct = Math.max(0.0001, ...timed.map(c => m.by[c.id].pct));
  const notes = [...lesson.segments.map(x => ({ t: x.start, what: `${catIco(lesson.cats.find(c => c.id === x.cat))} ${esc(catName(lesson, x.cat))}`, note: x.note })),
    ...lesson.marks.filter(x => x.t != null).map(x => ({ t: x.t, what: `${catIco(lesson.cats.find(c => c.id === x.cat))} ${esc(catName(lesson, x.cat))}`, note: x.note })),
    ...commentsOf(lesson).map(c => ({ t: c.t, what: `${svgIcon('chat')} Comment`, note: c.text }))].filter(x => x.note).sort((a, b) => (a.t ?? 1e9) - (b.t ?? 1e9));
  const used = CFU_STRATEGIES.filter(x => st.byStrat[x.id]).sort((a, b) => st.byStrat[b.id] - st.byStrat[a.id]);
  return `<article class="report">
    <header class="rp-head">
      <div class="rp-brand"><img src="logo-mark.svg" alt="" width="28" height="28"> Lesson Lens · Observation report</div>
      <h1>${esc(lesson.title)}</h1>
      <p class="rp-meta">${[fmtDate(lesson.createdAt), lesson.teacher && `Teacher: ${esc(lesson.teacher)}`, lesson.group && `Class: ${esc(lesson.group)}`, lesson.subject && esc(lesson.subject)].filter(Boolean).join(' · ')}</p>
      <p class="rp-meta">${who} · ${esc(md.title)}${lesson.classSize ? ` · ${classSizeOf(lesson)} students` : ''}</p>
    </header>
    ${lesson.nextSteps ? `<section class="rp-block rp-next"><h2>Next steps</h2><p>${esc(lesson.nextSteps).replace(/\n/g, '<br>')}</p></section>` : ''}
    <section class="rp-block"><h2>At a glance</h2><ul class="rp-points">${keyPoints(lesson, m).map(x => `<li>${x}</li>`).join('')}</ul></section>
    <div class="stat rp-bal">${balanceHTML(m.talkPct, m.hasWork ? m.workPct : 0, { foot: `${fmtDur(m.talkSec)} teacher talk · ${fmtDur(m.workSec)} independent · ${fmtDur(m.D)} lesson` })}</div>
    <div class="stats-row rp-stats">
      <div class="stat"><div class="k">${svgIcon('clock')} Lesson length</div><div class="v">${fmtDur(m.D)}</div></div>
      ${m.hasWork ? `<div class="stat"><div class="k">${svgIcon('timer')} Longest independent stretch</div><div class="v">${fmtDur(m.workRun)}</div></div>` : ''}
      ${m.by.cfu ? `<div class="stat"><div class="k">${svgIcon('check')} Checks per hour</div><div class="v">${fmtRate(m.by.cfu.perHour)}</div></div>` : ''}
    </div>
    <section class="rp-block"><h2>How the lesson unfolded</h2>${legendHTML(timed.filter(c => m.by[c.id].sec))}${timelineHTML(lesson)}</section>
    <section class="rp-block"><h2>Time by activity</h2>${hbarsSVG(timed.filter(c => m.by[c.id].sec).map(c => ({ label: c.short || c.name, icon: catIco(c), value: m.by[c.id].pct, text: `${pct(m.by[c.id].pct)} · ${fmtDur(m.by[c.id].sec)}`, color: colorOf(c) })), maxPct, { label: 'Time by activity' })}
      ${m.scanShare != null ? `<p class="small muted" style="margin:10px 0 0">Independent work: ${pct(m.scanShare)} scanning the room, ${pct(1 - m.scanShare)} at tables.</p>` : ''}</section>
    ${st.total ? `<section class="rp-block"><h2>Checks for understanding</h2>
      <div class="stats-row rp-stats">
        <div class="stat"><div class="k">Checks</div><div class="v">${st.total}</div></div>
        <div class="stat"><div class="k">Class visibility per check</div><div class="v">${st.visibility == null ? '–' : Math.round(st.visibility) + '%'}</div></div>
        <div class="stat"><div class="k">Clear checks per student</div><div class="v">${st.checksPerStudent == null ? '–' : st.checksPerStudent.toFixed(1)}</div></div>
        <div class="stat"><div class="k">Longest gap</div><div class="v">${st.longestGap == null ? '–' : fmtDur(st.longestGap)}</div></div>
      </div>
      ${used.length ? `<table class="data"><thead><tr><th>Strategy</th><th>Type</th><th>Times</th><th>Sees of class</th></tr></thead><tbody>${used.map(x => `<tr><td><span class="swatch" style="background:${tierOf(x.tier).color}"></span>${esc(x.name)}</td><td>${esc(tierOf(x.tier).label)}</td><td>${st.byStrat[x.id]}</td><td>${Math.round(cfuVisibility(x, st.n).vis)}%</td></tr>`).join('')}${st.unclassified ? `<tr><td>Not yet chosen</td><td></td><td>${st.unclassified}</td><td></td></tr>` : ''}</tbody></table>` : ''}
      <p class="small muted" style="margin:8px 0 0">Visibility is the share of the class each check gives a clear picture of, based on the CFU simulation: a hinge question sees most of the room, a cold call sees one student.</p></section>` : ''}
    ${counts.filter(c => c.id !== 'cfu' && m.by[c.id]?.count).length ? `<section class="rp-block"><h2>Other events</h2><table class="data"><thead><tr><th>Event</th><th>Count</th><th>Per hour</th></tr></thead><tbody>
      ${counts.filter(c => c.id !== 'cfu' && m.by[c.id]?.count).map(c => `<tr><td>${catIco(c)} ${esc(c.name)}</td><td>${m.by[c.id].count}</td><td>${fmtRate(m.by[c.id].perHour)}</td></tr>`).join('')}</tbody></table></section>` : ''}
    ${lesson.plan && lesson.plan.phases?.length ? `<section class="rp-block rp-pva">${planVsActualHTML(lesson, m)}</section>` : ''}
    <section class="rp-block"><h2>Comments</h2>${notes.length ? `<ul class="rp-notes">${notes.map(n => `<li><b>${n.t == null ? 'General' : fmtClock(n.t)}</b><span class="rp-what">${n.what}</span><span class="rp-note">${esc(n.note)}</span></li>`).join('')}</ul>` : '<p class="muted small">No comments.</p>'}</section>
    <section class="rp-block"><h2>Reflection</h2>${lesson.reflection ? `<p>${esc(lesson.reflection).replace(/\n/g, '<br>')}</p>` : '<p class="muted small">No reflection written yet.</p>'}</section>
    <footer class="rp-foot">Made with Lesson Lens on ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. No video or audio is included in this report.</footer>
  </article>`;
}
async function viewReport(id) {
  const lesson = await DB.getLesson(id);
  if (!lesson) throw new Error('Lesson not found');
  app().innerHTML = `
    <div class="report-bar no-print"><a class="back" href="#/lesson/${lesson.id}">← Back to results</a><span class="spacer"></span>
      <button class="btn" id="rpDl">${svgIcon('download')} Download report</button><button class="btn primary" id="rpPrint">${svgIcon('printer')} Print or save as PDF</button></div>
    ${!lesson.nextSteps || !lesson.reflection ? `<p class="notice no-print">Tip: add ${[!lesson.reflection && 'a reflection', !lesson.nextSteps && 'next steps'].filter(Boolean).join(' and ')} on the <a href="#/lesson/${lesson.id}">results page</a> so the report carries the professional conversation, not just the figures.</p>` : ''}
    ${reportHTML(lesson)}`;
  $('#rpPrint').onclick = () => window.print();
  $('#rpDl').onclick = async () => {
    try { const html = await standaloneReport(lesson); download(new Blob([html], { type: 'text/html' }), `${safeName(lesson.title)} - report.html`); }
    catch (e) { toast('Could not build the file: ' + e.message, 4000); }
  };
}
// One self-contained HTML file (styles, fonts and logo inside), so it opens on any device, emails cleanly and prints the same.
async function standaloneReport(lesson) {
  const b64 = async url => { const r = await fetch(url); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); return btoa(s); };
  let css = await (await fetch('styles.css')).text();
  css = css.replace('url("fonts/fraunces.woff2")', `url(data:font/woff2;base64,${await b64('fonts/fraunces.woff2')})`)
           .replace('url("fonts/nunito.woff2")', `url(data:font/woff2;base64,${await b64('fonts/nunito.woff2')})`);
  const logo = `data:image/svg+xml;base64,${await b64('logo-mark.svg')}`;
  const body = reportHTML(lesson).replace('src="logo-mark.svg"', `src="${logo}"`).replace(/ data-tip="[^"]*"/g, '').replace(/<a class="dot com" href="[^"]*"/g, '<a class="dot com"');
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light">
<title>${esc(lesson.title)} · Observation report</title><style>${css}</style></head><body class="report-doc"><main>${body}</main></body></html>`;
}

// ---------- Lesson plans ----------
// A plan is the lesson laid out as timed phases, using the same buttons the app measures,
// with the number of checks for understanding planned in each phase. Plans live in localStorage (they are small).
const loadPlans = () => { try { const p = JSON.parse(localStorage.getItem('obs.plans')); return Array.isArray(p) ? p : []; } catch (e) { return []; } };
const savePlans = ps => localStorage.setItem('obs.plans', JSON.stringify(ps));
const getPlan = id => loadPlans().find(p => p.id === id);
function putPlan(plan) { const ps = loadPlans(); const i = ps.findIndex(p => p.id === plan.id); plan.updatedAt = Date.now(); if (i >= 0) ps[i] = plan; else ps.unshift(plan); savePlans(ps); }
function newPlan() {
  const cats = loadCats(); const has = id => cats.some(c => c.id === id && c.kind === 'timed');
  const starter = [['entry', 5, 0], ['explain', 12, 2], ['model', 6, 1], ['scan', 17, 2], ['transition', 3, 0]].filter(x => has(x[0]));
  return { id: uid(), createdAt: Date.now(), title: 'New lesson plan', teacher: '', group: '', subject: '', classSize: +localStorage.getItem('obs.classSize') || DEFAULT_CLASS_SIZE,
    cats, phases: starter.map(([cat, min, checks]) => ({ cat, min, checks, strategy: '', note: '' })) };
}
const planCat = (plan, id) => plan.cats.find(c => c.id === id) || loadCats().find(c => c.id === id) || { id, name: id, short: id, kind: 'timed' };
// Planned figures. Checks are assumed to be spread evenly through their phase.
function planMetrics(plan) {
  const n = classSizeOf(plan); let t = 0, talk = 0, work = 0, visSum = 0, nVis = 0, clear = 0;
  const by = {}, ticks = [], blocks = [];
  for (const ph of plan.phases) {
    const d = Math.max(0, +ph.min || 0) * 60, c = planCat(plan, ph.cat), k = Math.max(0, Math.round(+ph.checks || 0));
    by[ph.cat] = (by[ph.cat] || 0) + d; if (c.talk) talk += d; if (c.work) work += d;
    blocks.push({ c, start: t, end: t + d });
    for (let i = 0; i < k; i++) ticks.push(t + d * (i + 0.5) / k);
    const st = stratOf(ph.strategy); if (st && k) { const v = cfuVisibility(st, n); visSum += v.vis * k; nVis += k; clear += v.reached * st.q * k; }
    t += d;
  }
  const pts = [0, ...ticks, t]; let gap = 0, gapFrom = 0;
  for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] > gap) { gap = pts[i] - pts[i - 1]; gapFrom = pts[i - 1]; }
  const checks = ticks.length;
  return { D: t, by, blocks, ticks, talkPct: t ? talk / t : 0, workPct: t ? work / t : 0, checks, perHour: t ? checks / (t / 3600) : 0,
    gap: t ? gap : null, gapFrom, visibility: nVis ? visSum / nVis : null, clearPerStudent: nVis ? clear / n : null, unplannedKind: checks - nVis };
}
// A bar of activity blocks on a time scale, with check ticks above it.
function blocksBarHTML(blocks, ticks, scale, label) {
  const L = x => (100 * x / (scale || 1)).toFixed(2) + '%';
  return `<div class="pbar-wrap">${label ? `<span class="pbar-lbl">${esc(label)}</span>` : ''}<div class="pbar">
    ${blocks.filter(b => b.end > b.start).map(b => `<i style="left:${L(b.start)};width:${L(b.end - b.start)};background:${colorOf(b.c)}" data-tip="${esc(b.c.name)}: ${fmtClock(b.start)}–${fmtClock(b.end)}"></i>`).join('')}
    ${ticks.map(x => `<b class="ptick" style="left:${L(x)}" data-tip="Check for understanding at ${fmtClock(x)}"></b>`).join('')}</div></div>`;
}
function planSummaryHTML(plan) {
  const pm = planMetrics(plan);
  const gapWarn = pm.gap != null && pm.gap >= 15 * 60;
  const timed = plan.cats.filter(c => c.kind === 'timed' && pm.by[c.id]);
  return `<div class="stats-row plan-stats">
      <div class="stat hero-bal"><div class="k">Planned balance</div>${balanceHTML(pm.talkPct, pm.workPct, { foot: `${fmtDur(pm.D)} lesson` })}</div>
      <div class="stat"><div class="k">${svgIcon('check')} Checks per hour</div><div class="v">${fmtRate(pm.perHour)}</div><div class="small muted">${pm.checks} planned</div></div>
      <div class="stat${gapWarn ? ' warn' : ''}"><div class="k">${svgIcon('hourglass')} Longest gap</div><div class="v">${pm.gap == null ? '–' : fmtDur(pm.gap)}</div>${gapWarn ? `<div class="small">No check from ${fmtClock(pm.gapFrom)} to ${fmtClock(pm.gapFrom + pm.gap)}</div>` : ''}</div>
      <div class="stat"><div class="k">${svgIcon('eye')} Class visibility per check</div><div class="v">${pm.visibility == null ? '–' : Math.round(pm.visibility) + '%'}</div>${pm.unplannedKind > 0 ? `<div class="small muted">${pm.unplannedKind} check${pm.unplannedKind === 1 ? '' : 's'} with no strategy chosen</div>` : ''}</div>
    </div>
    <div class="card"><h2 class="card-title">Lesson shape</h2>${legendHTML(timed)}${blocksBarHTML(pm.blocks, pm.ticks, pm.D)}
      <div class="pbar-axis"><span>0:00</span><span>${fmtClock(pm.D)}</span></div><p class="small muted" style="margin:6px 0 0">Marks above the bar are the planned checks for understanding.</p></div>`;
}

const planStripHTML = plan => { const pm = planMetrics(plan);
  return `<span><b>${fmtDur(pm.D)}</b></span><span>Talk <b>${pct(pm.talkPct)}</b> to independent <b>${pct(pm.workPct)}</b></span><span>Checks <b>${fmtRate(pm.perHour)}/h</b></span><span class="${pm.gap >= 900 ? 'warn' : ''}">Gap <b>${pm.gap == null ? '–' : fmtDur(pm.gap)}</b></span>`; };
function viewPlans() {
  const plans = loadPlans().sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  app().innerHTML = `
    <section class="page-head"><div><h1>Lesson plans</h1><p class="sub">Plan a lesson with the same measures the app records, then observe it and see plan against what happened.</p></div>
      <button class="btn primary big" id="newPlanBtn">${svgIcon('plus')} New plan</button></section>
    ${plans.length ? `<div class="lesson-grid">${plans.map(p => { const pm = planMetrics(p);
      return `<article class="lesson-card"><a class="lc-main" href="#/plan/${p.id}">
        <div class="lc-head"><h3>${esc(p.title)}</h3></div>
        <div class="lc-meta">${[p.group, p.subject, `${p.phases.length} phase${p.phases.length === 1 ? '' : 's'}`].filter(Boolean).map(esc).join(' · ')}</div>
        <div class="minibar">${pm.blocks.filter(b => b.end > b.start).map(b => `<i style="left:${(100 * b.start / (pm.D || 1)).toFixed(2)}%;width:${(100 * (b.end - b.start) / (pm.D || 1)).toFixed(2)}%;background:${colorOf(b.c)}"></i>`).join('')}</div>
        <div class="lc-bal"><span><i class="bk talk"></i>Talk <b>${pct(pm.talkPct)}</b></span>${balanceHTML(pm.talkPct, pm.workPct, { compact: true })}<span><b>${pct(pm.workPct)}</b> Independent<i class="bk work"></i></span></div><div class="lc-stats"><div><span>Length</span><b>${fmtDur(pm.D)}</b></div><div><span>Checks/hour</span><b>${fmtRate(pm.perHour)}</b></div></div></a>
        <div class="plan-actions"><a class="btn small-btn" href="#/plan/${p.id}">Edit</a><a class="btn primary small-btn" href="#/new?plan=${p.id}">Observe</a></div></article>`; }).join('')}</div>`
    : `<div class="empty-state"><img src="logo-mark.svg" alt="" width="96" height="96"><h2>Plan your first lesson</h2>
        <p>Lay the lesson out as phases: Do Now, explanation, modelling, independent work and so on. Add the checks for understanding you plan in each phase. You'll see teacher talk, students working, checks per hour and the longest gap without a check as you go.</p></div>`}`;
  $('#newPlanBtn').onclick = () => { const p = newPlan(); putPlan(p); location.hash = `#/plan/${p.id}`; };
}

function viewPlan(id) {
  const plan = getPlan(id);
  if (!plan) { app().innerHTML = `<p>Plan not found. <a href="#/plans">Back to plans</a></p>`; return; }
  const timedCats = () => { const cur = loadCats().filter(c => c.kind === 'timed'); const ids = new Set(cur.map(c => c.id));
    return [...cur, ...plan.cats.filter(c => c.kind === 'timed' && !ids.has(c.id) && plan.phases.some(ph => ph.cat === c.id))]; };
  // Keep the plan's own button list in step with Settings, so colours match what will be recorded.
  plan.cats = withSlots([...timedCats(), ...loadCats().filter(c => c.kind === 'count')]);
  const save = () => putPlan(plan);
  const refresh = () => { $('#planSummary').innerHTML = planSummaryHTML(plan); $('#planStrip').innerHTML = planStripHTML(plan); let t = 0; plan.phases.forEach((ph, i) => { const el = $(`[data-when="${i}"]`); if (el) el.textContent = `${fmtClock(t)}–${fmtClock(t + (+ph.min || 0) * 60)}`; t += (+ph.min || 0) * 60; }); };
  const render = () => {
    const cats = timedCats();
    let t = 0;
    app().innerHTML = `
      <section class="page-head"><div><a class="back" href="#/plans">← Plans</a><h1>${esc(plan.title)}</h1><p class="sub">Saved automatically on this device.</p></div>
        <div class="row"><a class="btn primary big" href="#/new?plan=${plan.id}">${svgIcon('play')} Observe this lesson</a></div></section>
      <div class="plan-layout">
        <div>
          <div class="card"><h2 class="card-title">Lesson details</h2><div class="grid2">
            <div class="field"><label for="pTitle">Lesson name</label><input type="text" id="pTitle" data-pf="title" value="${esc(plan.title)}"></div>
            <div class="field"><label for="pGroup">Class / year group</label><input type="text" id="pGroup" data-pf="group" value="${esc(plan.group || '')}" placeholder="e.g. 9X2"></div>
            <div class="field"><label for="pSubject">Subject</label><input type="text" id="pSubject" data-pf="subject" value="${esc(plan.subject || '')}" placeholder="e.g. Maths"></div>
            <div class="field"><label for="pSize">Students in class</label><input type="number" id="pSize" data-pf="classSize" min="1" max="60" value="${classSizeOf(plan)}"></div>
          </div></div>
          <h2>Phases</h2>
          <div class="phases">${plan.phases.map((ph, i) => { const c = planCat(plan, ph.cat); const when = `${fmtClock(t)}–${fmtClock(t + (+ph.min || 0) * 60)}`; t += (+ph.min || 0) * 60;
            return `<div class="phase card" style="--c:${colorOf(c)}" data-i="${i}">
              <div class="ph-top"><span class="ph-ico">${catIco(c)}</span>
                <select class="ph-cat" data-f="cat" aria-label="Activity">${cats.map(k => `<option value="${k.id}" ${k.id === ph.cat ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select>
                <span class="ph-when" data-when="${i}">${when}</span>
                <span class="ph-tools"><button class="x" data-up="${i}" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button class="x" data-down="${i}" aria-label="Move down" ${i < plan.phases.length - 1 ? '' : 'disabled'}>↓</button><button class="x" data-rm="${i}" aria-label="Remove phase">✕</button></span></div>
              <div class="ph-nums">
                <div class="stepper"><span class="st-lbl">Minutes</span><button type="button" data-step="min:-1:${i}" aria-label="One minute less">−</button><input type="number" data-f="min" min="0" max="120" inputmode="numeric" value="${+ph.min || 0}" aria-label="Minutes"><button type="button" data-step="min:1:${i}" aria-label="One minute more">＋</button></div>
                <div class="stepper"><span class="st-lbl">Checks for understanding</span><button type="button" data-step="checks:-1:${i}" aria-label="One check less">−</button><input type="number" data-f="checks" min="0" max="30" inputmode="numeric" value="${+ph.checks || 0}" aria-label="Checks for understanding"><button type="button" data-step="checks:1:${i}" aria-label="One check more">＋</button></div>
                <div class="ph-strat" ${+ph.checks ? '' : 'hidden'}>${strategySelectHTML(ph.strategy, 'data-f="strategy"').replace('Choose which kind…', 'How will you check?')}</div>
              </div>
              <input type="text" class="ph-note" data-f="note" value="${esc(ph.note || '')}" placeholder="What happens in this phase?">
            </div>`; }).join('')}</div>
          <div class="card add-phase"><h3>Add a phase</h3><div class="chips-row">${cats.map(k => `<button type="button" class="chip-btn" data-add="${k.id}" style="--c:${colorOf(k)}">${catIco(k)} ${esc(k.short || k.name)}</button>`).join('')}</div></div>
          <div class="row" style="margin-top:14px"><button class="btn" id="dupPlan">Copy plan</button><button class="btn danger" id="delPlan">Delete plan</button></div>
        </div>
        <aside class="plan-side" id="planSummary">${planSummaryHTML(plan)}</aside>
      </div>
      <div class="plan-strip" id="planStrip" aria-live="polite">${planStripHTML(plan)}</div>`;
  };
  render();
  const phaseOf = el => plan.phases[+el.closest('.phase').dataset.i];
  app().oninput = e => {
    const f = e.target.dataset.pf; if (f) { plan[f] = f === 'classSize' ? Math.max(1, Math.min(60, +e.target.value || DEFAULT_CLASS_SIZE)) : e.target.value; if (f === 'title') $('h1').textContent = e.target.value || 'Lesson plan'; save(); refresh(); return; }
    const pf = e.target.dataset.f; if (!pf || !e.target.closest('.phase')) return;
    const ph = phaseOf(e.target);
    if (pf === 'min' || pf === 'checks') { ph[pf] = Math.max(0, +e.target.value || 0); e.target.closest('.phase').querySelector('.ph-strat').hidden = !+ph.checks; }
    else if (pf === 'note') ph.note = e.target.value;
    save(); refresh();
  };
  app().onchange = e => {
    const pf = e.target.dataset.f; if (!pf || !e.target.closest('.phase')) return;
    const ph = phaseOf(e.target);
    if (pf === 'cat') { ph.cat = e.target.value; save(); render(); }
    else if (pf === 'strategy') { ph.strategy = e.target.value; save(); refresh(); }
  };
  app().onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.step) { const [f, d, i] = b.dataset.step.split(':'); const ph = plan.phases[+i]; ph[f] = Math.max(0, (+ph[f] || 0) + +d);
      const ph_el = b.closest('.phase'); ph_el.querySelector(`[data-f="${f}"]`).value = ph[f]; ph_el.querySelector('.ph-strat').hidden = !+ph.checks; save(); refresh(); return; }
    if (b.dataset.add) { plan.phases.push({ cat: b.dataset.add, min: 5, checks: 0, strategy: '', note: '' }); save(); render(); const last = $$('.phase').pop(); last && last.scrollIntoView({ block: 'center' }); return; }
    const move = (i, j) => { const [x] = plan.phases.splice(i, 1); plan.phases.splice(j, 0, x); save(); render(); };
    if (b.dataset.up) return move(+b.dataset.up, +b.dataset.up - 1);
    if (b.dataset.down) return move(+b.dataset.down, +b.dataset.down + 1);
    if (b.dataset.rm) { plan.phases.splice(+b.dataset.rm, 1); save(); render(); return; }
    if (b.id === 'dupPlan') { const c = JSON.parse(JSON.stringify(plan)); c.id = uid(); c.createdAt = Date.now(); c.title = plan.title + ' (copy)'; putPlan(c); location.hash = `#/plan/${c.id}`; return; }
    if (b.id === 'delPlan') { if (!confirm(`Delete the plan "${plan.title}"? Lessons already observed from it keep their copy.`)) return; savePlans(loadPlans().filter(p => p.id !== plan.id)); location.hash = '#/plans'; }
  };
  teardown = () => { app().oninput = app().onchange = app().onclick = null; };
}

// Results: what was planned against what happened.
function planVsActualHTML(lesson, m) {
  const plan = lesson.plan; if (!plan || !plan.phases || !plan.phases.length) return '';
  const pm = planMetrics(plan), st = cfuStats(lesson);
  const scale = Math.max(pm.D, m.D) || 1;
  const actualBlocks = lesson.segments.map(s => ({ c: lesson.cats.find(k => k.id === s.cat) || planCat(plan, s.cat), start: s.start, end: Math.min(s.end ?? m.D, m.D) }));
  const actualTicks = lesson.marks.filter(k => k.cat === 'cfu' && k.t != null).map(k => k.t);
  const ids = [...new Set([...plan.phases.map(p => p.cat), ...lesson.cats.filter(c => c.kind === 'timed' && m.by[c.id]?.sec).map(c => c.id)])];
  const diff = (a, b, f) => { const d = b - a; return Math.abs(d) < 1e-9 ? '<span class="muted">same</span>' : `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${f(Math.abs(d))}</span>`; };
  const dur = x => fmtDur(x), pp = x => Math.round(x * 100) + ' pts', num = x => (Math.round(x * 10) / 10).toString();
  const row = (label, a, b, fa, fd) => `<tr><td>${label}</td><td>${fa(a)}</td><td>${fa(b)}</td><td>${fd ? diff(a, b, fd) : ''}</td></tr>`;
  return `<h2>Plan against what happened</h2>
    <div class="card"><h2 class="card-title">Lesson shape</h2>
      ${blocksBarHTML(pm.blocks, pm.ticks, scale, 'Planned')}${blocksBarHTML(actualBlocks, actualTicks, scale, 'Happened')}
      <div class="pbar-axis indent"><span>0:00</span><span>${fmtClock(scale)}</span></div>
      <p class="small muted" style="margin:6px 0 0">Marks above each bar are checks for understanding.</p></div>
    <div class="card scroll-x"><table class="data pva"><thead><tr><th>Measure</th><th>Planned</th><th>Happened</th><th>Difference</th></tr></thead><tbody>
      ${row('Lesson length', pm.D, m.D, dur, dur)}
      ${row('<b>Teacher talk</b>', pm.talkPct, m.talkPct, pct, pp)}
      ${row('<b>Independent work</b>', pm.workPct, m.workPct, pct, pp)}
      ${row('Checks for understanding', pm.checks, st.total, String, num)}
      ${row('Checks per hour', pm.perHour, m.by.cfu?.perHour || 0, fmtRate, num)}
      ${pm.gap != null && st.longestGap != null ? row('Longest gap without a check', pm.gap, st.longestGap, dur, dur) : ''}
      ${pm.visibility != null && st.visibility != null ? row('Class visibility per check', pm.visibility / 100, st.visibility / 100, pct, pp) : ''}
      ${ids.map(id => { const c = lesson.cats.find(k => k.id === id) || planCat(plan, id); return row(`<span class="swatch" style="background:${colorOf(c)}"></span>${esc(c.name)}`, pm.by[id] || 0, m.by[id]?.sec || 0, dur, dur); }).join('')}
    </tbody></table></div>`;
}

// ---------- Settings ----------
function viewSettings() {
  let cats = loadCats();
  const render = () => {
    const nT = cats.filter(c => c.kind === 'timed').length, nC = cats.filter(c => c.kind === 'count').length;
    app().innerHTML = `
      <section class="page-head"><div><h1>Settings</h1><p class="sub">Choose your buttons and manage data on this device.</p></div></section>
      <div class="card">
        <h2 class="card-title">Buttons</h2>
        <p class="muted small"><b>Timed</b> buttons measure how long something lasts (one at a time). <b>Counted</b> buttons count how often something happens. Tick "Independent work" or "Teacher talk" to choose what counts towards those percentages. Independent work is the headline figure. The guide is the one-line explanation shown under the ? button. Changes apply to new lessons; past lessons keep the buttons they were recorded with.</p>
        <div id="catList">${cats.map((c, i) => `
          <div class="cat-row" data-i="${i}">
            <span class="icon-pick"><span class="icon-prev">${catIco(c)}</span><select data-f="icon" aria-label="Icon">${ICON_CHOICES.map(k => `<option value="${k}" ${k === iconKeyOf(c) ? 'selected' : ''}>${k[0].toUpperCase() + k.slice(1)}</option>`).join('')}</select></span>
            <input type="text" value="${esc(c.name)}" data-f="name" aria-label="Name">
            <input type="text" class="short" value="${esc(c.short || '')}" data-f="short" aria-label="Short label" placeholder="Short label">
            <span class="talk small" style="${c.kind === 'timed' ? '' : 'visibility:hidden'}"><label style="font-weight:400"><input type="checkbox" data-f="talk" ${c.talk ? 'checked' : ''}> Teacher talk</label>
              <label style="font-weight:400"><input type="checkbox" data-f="work" ${c.work ? 'checked' : ''}> Independent work</label></span>
            <span class="row" style="flex-wrap:nowrap">${c.kind === 'timed' ? `<span class="swatch" style="background:${colorOf(c)};width:14px;height:14px" title="Timed"></span>` : '<span class="small muted">#</span>'}
              <button class="x" data-up="${i}" aria-label="Move up" style="color:var(--text-2)">↑</button><button class="x" data-rm="${i}" aria-label="Remove">✕</button></span>
            <input type="text" class="desc" value="${esc(descOf(c))}" data-f="desc" aria-label="Guide" placeholder="Guide: what does this button mean?">
          </div>`).join('')}</div>
        <div class="row" style="margin-top:12px">
          <button class="btn" id="addTimed" ${nT >= MAX_TIMED ? 'disabled' : ''}>＋ Timed activity</button>
          <button class="btn" id="addCount" ${nC >= MAX_COUNT ? 'disabled' : ''}>＋ Counted event</button>
          <span class="spacer"></span>
          <button class="btn" id="resetCats">Reset to defaults</button>
          <button class="btn primary" id="saveCats">Save buttons</button>
        </div>
        <p class="muted small">Up to ${MAX_TIMED} timed activities (each gets its own colour) and ${MAX_COUNT} counted events.</p>
      </div>
      <h2>Data on this device</h2>
      <div class="card">
        <p id="storageInfo" class="muted small">Checking storage…</p>
        <div class="row">
          <button class="btn" id="persistBtn">Protect data from automatic clearing</button>
          <button class="btn" id="exportAll">Back up lesson data (no video)</button>
          <label class="btn" for="importFile">Restore from backup</label><input type="file" id="importFile" accept="application/json,.json" hidden>
        </div>
        <p class="muted small">Videos and data never leave this device unless you download them. Clearing the browser's site data deletes them, so download videos you want to keep.</p>
      </div>`;
    app().addEventListener('change', e => { const sel = e.target.closest('.icon-pick select'); if (sel) sel.previousElementSibling.innerHTML = svgIcon(sel.value); });
    const sync = () => $$('.cat-row').forEach(r => { const c = cats[+r.dataset.i]; $$('[data-f]', r).forEach(inp => { c[inp.dataset.f] = inp.type === 'checkbox' ? inp.checked : inp.value; }); });
    $$('[data-rm]').forEach(b => b.onclick = () => { sync(); cats.splice(+b.dataset.rm, 1); cats = withSlots(cats); render(); });
    $$('[data-up]').forEach(b => b.onclick = () => { sync(); const i = +b.dataset.up; if (i > 0) { [cats[i - 1], cats[i]] = [cats[i], cats[i - 1]]; cats = withSlots(cats); render(); } });
    $('#addTimed').onclick = () => { sync(); cats.push({ id: uid(), name: 'New activity', short: '', icon: 'star', kind: 'timed', talk: false }); cats = withSlots(cats); render(); };
    $('#addCount').onclick = () => { sync(); cats.push({ id: uid(), name: 'New event', short: '', icon: 'plus', kind: 'count' }); render(); };
    $('#resetCats').onclick = () => { cats = withSlots(DEFAULT_CATS.map(c => ({ ...c }))); render(); };
    $('#saveCats').onclick = () => { sync(); cats = cats.filter(c => c.name.trim()); saveCats(cats); cats = loadCats(); toast('Buttons saved'); render(); };
    $('#persistBtn').onclick = async () => { const ok = navigator.storage && navigator.storage.persist && await navigator.storage.persist(); toast(ok ? 'Data protected' : 'This browser did not allow it'); info(); };
    $('#exportAll').onclick = async () => { const ls = await DB.allLessons(); download(new Blob([JSON.stringify({ app: 'lesson-observer', version: 1, exportedAt: new Date().toISOString(), cats: loadCats(), plans: loadPlans(), lessons: ls.map(l => ({ ...l, hasVideo: false })) }, null, 1)], { type: 'application/json' }), `lesson-lens-backup-${new Date().toISOString().slice(0, 10)}.json`); };
    $('#importFile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const data = JSON.parse(await f.text()); let n = 0;
        for (const l of data.lessons || []) { if (l.id && Array.isArray(l.segments)) { if (!(await DB.getLesson(l.id))) { await DB.putLesson({ ...l, hasVideo: false }); n++; } } }
        let np = 0; if (Array.isArray(data.plans)) { const ps = loadPlans(); for (const pl of data.plans) if (pl.id && Array.isArray(pl.phases) && !ps.some(x => x.id === pl.id)) { ps.push(pl); np++; } savePlans(ps); }
        toast(`Restored ${n} lesson${n === 1 ? '' : 's'}${np ? ` and ${np} plan${np === 1 ? '' : 's'}` : ''}`);
      } catch (err) { toast('That file could not be read'); }
    };
    info();
  };
  const info = async () => {
    const el = $('#storageInfo'); if (!el) return;
    const ls = await DB.allLessons();
    let s = `${ls.length} lesson${ls.length === 1 ? '' : 's'}, ${ls.filter(l => l.hasVideo).length} with video.`;
    try {
      if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); s += ` Using ${(e.usage / 1e9).toFixed(2)} GB of about ${(e.quota / 1e9).toFixed(1)} GB available to this app.`; }
      if (navigator.storage && navigator.storage.persisted) s += (await navigator.storage.persisted()) ? ' Data is protected.' : ' Data is not yet protected from automatic clearing.';
    } catch (e) {}
    el.textContent = s;
  };
  render();
}

// ---------- Sample data ----------
async function addDemoLessons() {
  const cats = loadCats();
  const has = id => cats.some(c => c.id === id);
  const mk = (title, days, plan, marks) => {
    let t = 0; const segments = [];
    for (const [cat, min] of plan) { if (has(cat)) segments.push({ cat, start: t, end: t + min * 60 }); t += min * 60; }
    const ms = [];
    for (const [cat, n, strats] of marks) if (has(cat)) for (let i = 0; i < n; i++) {
      const k = { cat, t: Math.round(((i + 0.5) / n) * t + (Math.random() - 0.5) * 60) };
      if (strats && strats[i]) k.strategy = strats[i];
      ms.push(k);
    }
    return { classSize: 28, id: uid(), createdAt: Date.now() - days * 86400000, title, teacher: 'Sample', group: '8B', subject: 'Science', mode: 'live', duration: t, segments, marks: ms.sort((a, b) => a.t - b.t), cats, hasVideo: false, status: 'done', sample: true };
  };
  await DB.putLesson(mk('Sample: Photosynthesis (before coaching)', 14,
    [['transition', 6], ['explain', 31], ['tables', 10], ['scan', 2], ['explain', 6], ['transition', 5]],
    [['cfu', 5, ['does_everyone', 'cold_call', 'thumbs', 'cold_call', 'does_everyone']], ['feedback', 3], ['behaviour', 7]]));
  await DB.putLesson(mk('Sample: Respiration (after coaching)', 2,
    [['entry', 5], ['explain', 11], ['model', 6], ['scan', 12], ['tables', 5], ['group', 8], ['explain', 5], ['transition', 2]],
    [['cfu', 14, ['whiteboards', 'cold_call', 'hinge_question', 'circulate', 'abcd_cards', 'cold_call', 'whiteboards', 'directed_questions', 'hinge_question', 'circulate', 'cold_call', 'three_wrong', '', 'exit_ticket']], ['feedback', 9], ['behaviour', 2]]));
}

// ---------- Boot ----------
(async function boot() {
  try { DB.ready = DB.open(); await DB.ready; } catch (e) { app().innerHTML = `<div class="card"><h2>Storage unavailable</h2><p>This browser blocked local storage (private browsing can do this). ${esc(e.message || '')}</p></div>`; return; }
  route();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
