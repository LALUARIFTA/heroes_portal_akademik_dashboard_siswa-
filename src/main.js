import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import './styles/dashboard.css';
import Chart from 'chart.js/auto';
import { createIcons,
  AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpDown, ArrowUpRight, Atom,
  Award, Bell, BookOpen, BookOpenCheck, Calculator, Calendar, CalendarDays, ChevronDown,
  ChevronLeft, ChevronRight, CircleCheck, CircleX, Compass, Earth, Eye, FlaskConical, Info,
  Landmark, Languages, Leaf, Mail, Megaphone, Menu, Pencil, Plus, RotateCcw, Search, SearchX,
  Settings, Trash2, TriangleAlert, Trophy, UserCheck, UserCog, X,
} from 'lucide';
import DEFAULT_AVATAR from './assets/images/profile-avatar.jpg';
import { createDemoData } from './data/demo.js';

const icons = {
  AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpDown, ArrowUpRight, Atom,
  Award, Bell, BookOpen, BookOpenCheck, Calculator, Calendar, CalendarDays, ChevronDown,
  ChevronLeft, ChevronRight, CircleCheck, CircleX, Compass, Earth, Eye, FlaskConical, Info,
  Landmark, Languages, Leaf, Mail, Megaphone, Menu, Pencil, Plus, RotateCcw, Search, SearchX,
  Settings, Trash2, TriangleAlert, Trophy, UserCheck, UserCog, X,
};

/* =====================================================================
   1. SAFE STORAGE, ESCAPING & SUBJECT THEMES
===================================================================== */
const STORAGE_KEY = 'heroes_student_portal_v1';

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createFallbackAvatarSvg(name) {
  const initial = (name || 'H').trim().charAt(0).toUpperCase();
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="20" fill="#EEF2FF"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Inter,sans-serif" font-size="38" font-weight="700" fill="#4F46E5">${initial}</text></svg>`
  );
}

const SUBJECT_THEMES = {
  'Geografi': { bg: '#EEF2FF', text: '#4338CA', iconBg: '#E0E7FF', icon: 'earth' },
  'Fisika': { bg: '#FEF3C7', text: '#B45309', iconBg: '#FDE68A', icon: 'atom' },
  'Kimia': { bg: '#D1FAE5', text: '#047857', iconBg: '#A7F3D0', icon: 'flask-conical' },
  'Pendidikan Jasmani': { bg: '#FCE7F3', text: '#BE185D', iconBg: '#FBCFE8', icon: 'trophy' },
  'Matematika': { bg: '#E0F2FE', text: '#0369A1', iconBg: '#BAE6FD', icon: 'calculator' },
  'Biologi': { bg: '#ECFCCB', text: '#4D7C0F', iconBg: '#D9F99D', icon: 'leaf' },
  'Bahasa Inggris': { bg: '#F3E8FF', text: '#7E22CE', iconBg: '#E9D5FF', icon: 'languages' },
  'Sejarah': { bg: '#FFEDD5', text: '#C2410C', iconBg: '#FED7AA', icon: 'landmark' }
};

function getSubjectTheme(subject) {
  return SUBJECT_THEMES[subject] || { bg: '#F1F5F9', text: '#334155', iconBg: '#E2E8F0', icon: 'book-open' };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDemoData();
    const parsed = JSON.parse(raw);
    const def = createDemoData();
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.marks) || !Array.isArray(parsed.timetable)) {
      return def;
    }
    return {
      profile: Object.assign({}, def.profile, parsed.profile || {}),
      marks: parsed.marks,
      timetable: Array.isArray(parsed.timetable) ? parsed.timetable : def.timetable,
      homeworks: Array.isArray(parsed.homeworks) ? parsed.homeworks : def.homeworks,
      attendances: Array.isArray(parsed.attendances) ? parsed.attendances : def.attendances,
      messages: Array.isArray(parsed.messages) ? parsed.messages : def.messages,
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : def.alerts
    };
  } catch (err) {
    return createDemoData();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    // Ignore storage quota or sandbox restriction errors gracefully
  }
}

let appState = loadState();

// UI transient state
const uiState = {
  activeRoute: 'dashboard',
  selectedDay: 'Jumat',
  activeMarkIndex: 0,
  calendarYear: 2026,
  calendarMonth: 11, // 0-indexed: 11 = Desember
  calendarTypeFilter: 'Semua',
  selectedCalendarDate: null,
  chartTimeframe: '30d',
  chartSubjectFilter: 'Semua',
  chartCrossFilterSubject: null,
  tables: {
    dashboard: { search: '', filter: 'Semua', sortKey: 'date', sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
    marks: { search: '', filter: 'Semua', sortKey: 'date', sortDir: 'desc', page: 1, pageSize: 6, selected: [] },
    attendances: { search: '', filter: 'Semua', sortKey: 'date', sortDir: 'desc', page: 1, pageSize: 6, selected: [] },
    messages: { search: '', filter: 'Semua', sortKey: 'date', sortDir: 'desc', page: 1, pageSize: 6, selected: [] },
    timetable: { search: '', filter: 'Semua', sortKey: 'start', sortDir: 'asc', page: 1, pageSize: 7, selected: [] },
    homeworks: { search: '', filter: 'Semua', sortKey: 'dueDate', sortDir: 'asc', page: 1, pageSize: 6, selected: [] },
    alerts: { search: '', filter: 'Semua', sortKey: 'date', sortDir: 'desc', page: 1, pageSize: 6, selected: [] }
  }
};

const chartInstances = {};

function destroyChart(key) {
  if (chartInstances[key]) {
    try { chartInstances[key].destroy(); } catch (e) {}
    delete chartInstances[key];
  }
}

function destroyAllMainCharts() {
  Object.keys(chartInstances).forEach(function (k) {
    if (k !== 'vacationGauge') destroyChart(k);
  });
}

/* =====================================================================
   2. TOASTS, MODALS, DRAWERS & COUNT-UP ANIMATION
===================================================================== */
function showToast(message, type) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const t = type || 'success';
  const styles = {
    success: 'bg-slate-900 text-white border-emerald-500/40',
    info: 'bg-brand-600 text-white border-brand-400/40',
    warning: 'bg-amber-600 text-white border-amber-400/40',
    error: 'bg-rose-600 text-white border-rose-400/40'
  };
  const icons = {
    success: 'circle-check',
    info: 'info',
    warning: 'triangle-alert',
    error: 'circle-x'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold animate-fade-up ${styles[t] || styles.success}`;
  el.innerHTML = `<i data-lucide="${icons[t] || 'circle-check'}" class="w-4 h-4 shrink-0"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  refreshIcons();
  setTimeout(function () {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(function () { el.remove(); }, 260);
  }, 3200);
}

function animateCountUp(el, targetVal, decimals) {
  if (!el) return;
  const end = parseFloat(targetVal);
  if (isNaN(end)) { el.textContent = targetVal; return; }
  const start = 0;
  const duration = 520;
  const startTime = performance.now();
  function frame(now) {
    const p = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const cur = start + (end - start) * eased;
    el.textContent = decimals > 0 ? cur.toFixed(decimals) : Math.round(cur).toString();
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function refreshIcons() {
  createIcons({ icons });
}

/* Confirm Modal */
let confirmCallback = null;
function openConfirm(title, message, onConfirm, okText) {
  const modal = document.getElementById('confirm-modal');
  if (!modal) return;
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-message').textContent = message;
  document.getElementById('confirm-ok').textContent = okText || 'Ya, Hapus';
  confirmCallback = onConfirm;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  refreshIcons();
}
function closeConfirm() {
  const modal = document.getElementById('confirm-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  confirmCallback = null;
}

/* Detail Drawer */
function openDetailDrawer(badgeText, title, bodyHtml, footerHtml) {
  const drawer = document.getElementById('detail-drawer');
  if (!drawer) return;
  document.getElementById('drawer-badge').textContent = badgeText;
  document.getElementById('drawer-title').textContent = title;
  document.getElementById('detail-drawer-body').innerHTML = bodyHtml;
  document.getElementById('detail-drawer-footer').innerHTML = footerHtml || '';
  drawer.classList.remove('hidden');
  drawer.classList.add('flex');
  refreshIcons();
}
function closeDetailDrawer() {
  const drawer = document.getElementById('detail-drawer');
  if (!drawer) return;
  drawer.classList.add('hidden');
  drawer.classList.remove('flex');
}

/* CRUD Modal */
let activeCrudConfig = null;
function openCrudModal(config) {
  const modal = document.getElementById('crud-modal');
  if (!modal) return;
  activeCrudConfig = config;
  document.getElementById('crud-modal-title').textContent = config.title;
  document.getElementById('crud-modal-subtitle').textContent = config.subtitle || 'Isi informasi dengan lengkap dan benar.';
  document.getElementById('crud-modal-submit').textContent = config.submitLabel || 'Simpan';
  const fieldsContainer = document.getElementById('crud-modal-fields');
  fieldsContainer.innerHTML = config.fields.map(function (f) {
    const val = f.value !== undefined && f.value !== null ? f.value : '';
    const reqMark = f.required ? '<span class="text-rose-500">*</span>' : '';
    if (f.type === 'select') {
      const opts = f.options.map(function (o) {
        const ov = typeof o === 'string' ? o : o.value;
        const ol = typeof o === 'string' ? o : o.label;
        return `<option value="${escapeHtml(ov)}" ${String(val) === String(ov) ? 'selected' : ''}>${escapeHtml(ol)}</option>`;
      }).join('');
      return `
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="field-${f.name}">${escapeHtml(f.label)} ${reqMark}</label>
          <select id="field-${f.name}" name="${f.name}" class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15">${opts}</select>
          <p data-error-for="${f.name}" class="hidden text-[11px] text-rose-600 mt-1 font-medium"></p>
        </div>`;
    }
    if (f.type === 'textarea') {
      return `
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="field-${f.name}">${escapeHtml(f.label)} ${reqMark}</label>
          <textarea id="field-${f.name}" name="${f.name}" rows="3" placeholder="${escapeHtml(f.placeholder || '')}" class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15">${escapeHtml(val)}</textarea>
          <p data-error-for="${f.name}" class="hidden text-[11px] text-rose-600 mt-1 font-medium"></p>
        </div>`;
    }
    return `
      <div>
        <label class="block text-xs font-semibold text-slate-700 mb-1.5" for="field-${f.name}">${escapeHtml(f.label)} ${reqMark}</label>
        <input id="field-${f.name}" name="${f.name}" type="${f.type || 'text'}" ${f.step ? `step="${f.step}"` : ''} ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.max !== undefined ? `max="${f.max}"` : ''} value="${escapeHtml(val)}" placeholder="${escapeHtml(f.placeholder || '')}" class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15" />
        <p data-error-for="${f.name}" class="hidden text-[11px] text-rose-600 mt-1 font-medium"></p>
      </div>`;
  }).join('');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  refreshIcons();
}

function closeCrudModal() {
  const modal = document.getElementById('crud-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  activeCrudConfig = null;
}

/* =====================================================================
   3. RIGHT SIDEBAR, PROFILE STATS & VACATION GAUGE (CHART.JS)
===================================================================== */
function computeAverageMark() {
  if (!appState.marks.length) return 0;
  const sum = appState.marks.reduce(function (acc, m) { return acc + (parseFloat(m.score) || 0); }, 0);
  return sum / appState.marks.length;
}

function updateRightSidebar(animateNumbers) {
  const p = appState.profile;
  const avg = computeAverageMark();

  const firstNameEl = document.getElementById('greeting-first-name');
  if (firstNameEl) firstNameEl.textContent = p.firstName || p.fullName.split(' ')[0];

  const fullNameEl = document.getElementById('profile-full-name');
  if (fullNameEl) fullNameEl.textContent = p.fullName;

  const roleEl = document.getElementById('profile-role-text');
  if (roleEl) roleEl.textContent = p.role;

  const idEl = document.getElementById('profile-dropdown-id');
  if (idEl) idEl.textContent = p.studentId;

  const avatarSrc = p.avatarUrl || DEFAULT_AVATAR;
  ['sidebar-profile-avatar', 'mobile-header-avatar'].forEach(function (id) {
    const img = document.getElementById(id);
    if (img) {
      img.src = avatarSrc;
      img.onerror = function () { this.onerror = null; this.src = createFallbackAvatarSvg(p.fullName); };
    }
  });

  const luckyEl = document.getElementById('stat-lucky-number');
  const avgEl = document.getElementById('stat-marks-avg');
  const rankEl = document.getElementById('stat-class-rank');
  if (animateNumbers) {
    animateCountUp(luckyEl, p.luckyNumber, 0);
    animateCountUp(avgEl, avg, 2);
    animateCountUp(rankEl, p.classRank, 0);
  } else {
    if (luckyEl) luckyEl.textContent = p.luckyNumber;
    if (avgEl) avgEl.textContent = avg.toFixed(2);
    if (rankEl) rankEl.textContent = p.classRank;
  }

  const vacLabel = document.getElementById('vacation-days-label');
  if (vacLabel) vacLabel.textContent = `${p.vacationDays} hari`;

  renderVacationGauge();
  updateNavAndNotifBadges();
}

function renderVacationGauge() {
  const canvas = document.getElementById('vacation-gauge-chart');
  if (!canvas) return;
  destroyChart('vacationGauge');

  const days = Math.max(0, Number(appState.profile.vacationDays) || 0);
  const total = Math.max(days, Number(appState.profile.totalYearDays) || 300);
  const progress = Math.min(100, Math.round(((total - days) / total) * 100));
  const pct = Math.max(12, Math.min(95, 100 - Math.round((days / total) * 100) + 25));

  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 140, 140, 0);
  grad.addColorStop(0, '#4F46E5');
  grad.addColorStop(0.6, '#6366F1');
  grad.addColorStop(1, '#F59E0B');

  chartInstances.vacationGauge = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Progres Semester', 'Sisa Menuju Liburan'],
      datasets: [{
        data: [pct, 100 - pct],
        backgroundColor: [grad, '#F1F5F9'],
        borderWidth: 0,
        borderRadius: [12, 0]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      rotation: 225,
      circumference: 270,
      cutout: '82%',
      animation: { duration: 750, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: true,
          backgroundColor: '#0F172A',
          titleFont: { family: 'Plus Jakarta Sans Variable', size: 11, weight: '700' },
          bodyFont: { family: 'Inter Variable', size: 11 },
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            label: function (context) {
              if (context.dataIndex === 0) return ` Progres tahun ajaran: ${context.raw}%`;
              return ` Sisa menuju liburan: ${days} hari`;
            }
          }
        }
      }
    }
  });
}

function updateNavAndNotifBadges() {
  const unreadAlerts = appState.alerts.filter(function (a) { return !a.read; }).length;
  const unreadMsgs = appState.messages.filter(function (m) { return m.status === 'Belum Dibaca'; }).length;
  const pendingHw = appState.homeworks.filter(function (h) { return h.status !== 'Selesai'; }).length;

  const bMarks = document.getElementById('nav-badge-marks');
  if (bMarks) bMarks.textContent = appState.marks.length;

  const bMsgs = document.getElementById('nav-badge-messages');
  if (bMsgs) {
    bMsgs.textContent = unreadMsgs;
    bMsgs.classList.toggle('hidden', unreadMsgs === 0);
  }

  const bHw = document.getElementById('nav-badge-homeworks');
  if (bHw) bHw.textContent = pendingHw;

  const bAlerts = document.getElementById('nav-badge-alerts');
  if (bAlerts) {
    bAlerts.textContent = unreadAlerts;
    bAlerts.classList.toggle('hidden', unreadAlerts === 0);
  }

  const bellBadge = document.getElementById('notif-count-badge');
  if (bellBadge) {
    bellBadge.textContent = unreadAlerts;
    bellBadge.classList.toggle('hidden', unreadAlerts === 0);
  }

  const panelUnread = document.getElementById('notif-panel-unread');
  if (panelUnread) panelUnread.textContent = `${unreadAlerts} baru`;

  renderNotificationDropdown();
}

function renderNotificationDropdown() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  if (!appState.alerts.length) {
    list.innerHTML = '<div class="py-6 text-center text-xs text-slate-400">Tidak ada notifikasi.</div>';
    return;
  }
  list.innerHTML = appState.alerts.slice(0, 6).map(function (a) {
    const dotClass = a.read ? 'bg-slate-200' : (a.priority === 'Tinggi' ? 'bg-rose-500' : 'bg-brand-600');
    return `
      <button type="button" data-notif-id="${escapeHtml(a.id)}" class="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-3 ${a.read ? 'opacity-65' : 'bg-brand-50/25'}">
        <span class="w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotClass}"></span>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold text-slate-800 truncate">${escapeHtml(a.title)}</p>
          <p class="text-[11px] text-slate-500 line-clamp-2 mt-0.5">${escapeHtml(a.detail)}</p>
          <p class="text-[10px] text-slate-400 mt-1">${escapeHtml(a.date)} &bull; ${escapeHtml(a.category)}</p>
        </div>
      </button>`;
  }).join('');
}

/* =====================================================================
   4. REUSABLE INTERACTIVE TABLE ENGINE (SEARCH, FILTER, SORT, PAGINATE, BULK)
===================================================================== */
function renderInteractiveTable(cfg) {
  const ts = uiState.tables[cfg.tableKey];
  let rows = cfg.data.slice();

  // Cross-filter from chart click (if any)
  if (cfg.crossFilterSubject) {
    rows = rows.filter(function (r) { return r.subject === cfg.crossFilterSubject; });
  }

  // Filter dropdown
  if (ts.filter && ts.filter !== 'Semua' && cfg.filterField) {
    rows = rows.filter(function (r) { return String(r[cfg.filterField]) === String(ts.filter); });
  }

  // Instant search
  if (ts.search.trim()) {
    const q = ts.search.trim().toLowerCase();
    rows = rows.filter(function (r) {
      return cfg.searchFields.some(function (f) {
        return String(r[f] || '').toLowerCase().includes(q);
      });
    });
  }

  // Sort
  if (ts.sortKey) {
    rows.sort(function (a, b) {
      const av = a[ts.sortKey];
      const bv = b[ts.sortKey];
      const an = parseFloat(av);
      const bn = parseFloat(bv);
      let cmp = 0;
      if (!isNaN(an) && !isNaN(bn) && typeof av !== 'string') {
        cmp = an - bn;
      } else if (!isNaN(an) && !isNaN(bn) && /^\d+(\.\d+)?$/.test(String(av)) && /^\d+(\.\d+)?$/.test(String(bv))) {
        cmp = an - bn;
      } else {
        cmp = String(av || '').localeCompare(String(bv || ''), 'id');
      }
      return ts.sortDir === 'asc' ? cmp : -cmp;
    });
  }

  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / ts.pageSize));
  if (ts.page > totalPages) ts.page = totalPages;
  const startIdx = (ts.page - 1) * ts.pageSize;
  const pageRows = rows.slice(startIdx, startIdx + ts.pageSize);

  // Clean stale selections
  const validIds = new Set(cfg.data.map(function (r) { return r.id; }));
  ts.selected = ts.selected.filter(function (id) { return validIds.has(id); });
  const allPageSelected = pageRows.length > 0 && pageRows.every(function (r) { return ts.selected.includes(r.id); });

  const filterOptionsHtml = (cfg.filterOptions || []).map(function (o) {
    return `<option value="${escapeHtml(o)}" ${ts.filter === o ? 'selected' : ''}>${escapeHtml(o)}</option>`;
  }).join('');

  const crossChipHtml = cfg.crossFilterSubject ? `
    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-100 text-brand-700 text-[11px] font-semibold">
      <span>Filter Grafik: ${escapeHtml(cfg.crossFilterSubject)}</span>
      <button type="button" data-action="clear-cross-filter" class="hover:text-brand-900"><i data-lucide="x" class="w-3 h-3"></i></button>
    </div>` : '';

  const bulkBarHtml = ts.selected.length > 0 ? `
    <div class="mb-3 px-4 py-2.5 rounded-2xl bg-brand-600 text-white flex flex-wrap items-center justify-between gap-3 animate-fade-up">
      <span class="text-xs font-semibold">${ts.selected.length} data terpilih</span>
      <div class="flex items-center gap-2">
        ${cfg.bulkStatusLabel ? `<button type="button" data-table-action="bulk-status" data-table-key="${cfg.tableKey}" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-semibold transition-colors">${escapeHtml(cfg.bulkStatusLabel)}</button>` : ''}
        <button type="button" data-table-action="bulk-delete" data-table-key="${cfg.tableKey}" class="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-[11px] font-semibold transition-colors flex items-center gap-1.5">
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Hapus Terpilih
        </button>
      </div>
    </div>` : '';

  const headersHtml = cfg.columns.map(function (col) {
    const isSorted = ts.sortKey === col.key;
    const sortIcon = isSorted ? (ts.sortDir === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-up-down';
    return `
      <th class="py-3 px-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400 select-none whitespace-nowrap">
        ${col.sortable !== false ? `
          <button type="button" data-table-action="sort" data-table-key="${cfg.tableKey}" data-sort-key="${col.key}" class="inline-flex items-center gap-1 hover:text-brand-600 transition-colors ${isSorted ? 'text-brand-600' : ''}">
            <span>${escapeHtml(col.label)}</span>
            <i data-lucide="${sortIcon}" class="w-3 h-3"></i>
          </button>` : escapeHtml(col.label)}
      </th>`;
  }).join('');

  const bodyHtml = pageRows.length > 0 ? pageRows.map(function (row) {
    const checked = ts.selected.includes(row.id) ? 'checked' : '';
    const cells = cfg.columns.map(function (col) {
      return `<td class="py-3 px-3.5 text-xs text-slate-700 whitespace-nowrap">${col.render ? col.render(row) : escapeHtml(row[col.key])}</td>`;
    }).join('');
    return `
      <tr class="group border-b border-slate-100/90 hover:bg-brand-50/35 transition-colors">
        <td class="py-3 pl-4 pr-2 w-9">
          <input type="checkbox" data-table-action="select-row" data-table-key="${cfg.tableKey}" data-id="${escapeHtml(row.id)}" ${checked} class="w-3.5 h-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer" />
        </td>
        ${cells}
        <td class="py-3 px-3.5 text-right whitespace-nowrap">
          <div class="inline-flex items-center gap-1">
            <button type="button" data-table-action="view" data-entity="${cfg.entity}" data-id="${escapeHtml(row.id)}" data-tooltip="Lihat Detail" class="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" data-table-action="edit" data-entity="${cfg.entity}" data-id="${escapeHtml(row.id)}" data-tooltip="Edit" class="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors">
              <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" data-table-action="delete" data-entity="${cfg.entity}" data-id="${escapeHtml(row.id)}" data-tooltip="Hapus" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('') : `
    <tr>
      <td colspan="${cfg.columns.length + 2}" class="py-10 text-center">
        <div class="flex flex-col items-center justify-center max-w-xs mx-auto">
          <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <i data-lucide="search-x" class="w-6 h-6"></i>
          </div>
          <p class="text-xs font-bold text-slate-700">Tidak ada data yang cocok</p>
          <p class="text-[11px] text-slate-400 mt-1">Coba ubah kata kunci pencarian atau filter yang sedang aktif.</p>
          <button type="button" data-table-action="reset-filter" data-table-key="${cfg.tableKey}" class="mt-3 px-3.5 py-1.5 rounded-xl bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-semibold transition-colors">
            Reset Filter
          </button>
        </div>
      </td>
    </tr>`;

  // Pagination buttons
  let pageNumsHtml = '';
  for (let i = 1; i <= totalPages; i++) {
    pageNumsHtml += `
      <button type="button" data-table-action="page" data-table-key="${cfg.tableKey}" data-page="${i}" class="w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${i === ts.page ? 'bg-brand-600 text-white shadow-xs' : 'text-slate-500 hover:bg-slate-100'}">${i}</button>`;
  }

  const fromNum = total === 0 ? 0 : startIdx + 1;
  const toNum = Math.min(startIdx + ts.pageSize, total);

  return `
    <section class="bg-white rounded-2xl border border-slate-100 shadow-card-soft p-5 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="text-[15px] font-bold text-slate-900">${escapeHtml(cfg.title)}</h2>
            ${crossChipHtml}
          </div>
          <p class="text-xs text-slate-400 mt-0.5">${escapeHtml(cfg.subtitle)}</p>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <div class="relative">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input
              type="text"
              data-table-input="search"
              data-table-key="${cfg.tableKey}"
              value="${escapeHtml(ts.search)}"
              placeholder="Cari data..."
              class="w-44 sm:w-52 pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500 focus:bg-white"
            />
          </div>
          ${cfg.filterOptions ? `
            <select data-table-input="filter" data-table-key="${cfg.tableKey}" class="px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:border-brand-500">
              ${filterOptionsHtml}
            </select>` : ''}
          <button type="button" data-table-action="add" data-entity="${cfg.entity}" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs transition-colors">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>${escapeHtml(cfg.addLabel || 'Tambah')}</span>
          </button>
        </div>
      </div>

      ${bulkBarHtml}

      <div class="overflow-x-auto rounded-xl border border-slate-100">
        <table class="w-full border-collapse">
          <thead class="bg-slate-50/80 border-b border-slate-100">
            <tr>
              <th class="py-3 pl-4 pr-2 w-9 text-left">
                <input type="checkbox" data-table-action="select-all" data-table-key="${cfg.tableKey}" data-page-ids="${pageRows.map(function (r) { return r.id; }).join(',')}" ${allPageSelected ? 'checked' : ''} class="w-3.5 h-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer" />
              </th>
              ${headersHtml}
              <th class="py-3 px-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-400">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${bodyHtml}
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div class="flex items-center gap-3">
          <span>Menampilkan <strong class="text-slate-800">${fromNum}–${toNum}</strong> dari <strong class="text-slate-800">${total}</strong> data</span>
          <select data-table-input="pagesize" data-table-key="${cfg.tableKey}" class="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
            ${[5, 6, 10, 15].map(function (n) { return `<option value="${n}" ${ts.pageSize === n ? 'selected' : ''}>${n} / hal</option>`; }).join('')}
          </select>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" data-table-action="page" data-table-key="${cfg.tableKey}" data-page="${Math.max(1, ts.page - 1)}" ${ts.page <= 1 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none">Sebelumnya</button>
          ${pageNumsHtml}
          <button type="button" data-table-action="page" data-table-key="${cfg.tableKey}" data-page="${Math.min(totalPages, ts.page + 1)}" ${ts.page >= totalPages ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none">Berikutnya</button>
        </div>
      </div>
    </section>`;
}

/* =====================================================================
   5. STATUS BADGE HELPERS
===================================================================== */
function renderStatusBadge(status, entity, id) {
  const map = {
    'Lulus': 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    'Sempurna': 'bg-brand-50 text-brand-700 border-brand-200/70',
    'Remedial': 'bg-amber-50 text-amber-700 border-amber-200/70',
    'Hadir': 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    'Izin': 'bg-sky-50 text-sky-700 border-sky-200/70',
    'Sakit': 'bg-amber-50 text-amber-700 border-amber-200/70',
    'Alpha': 'bg-rose-50 text-rose-700 border-rose-200/70',
    'Selesai': 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    'Berlangsung': 'bg-brand-50 text-brand-700 border-brand-200/70',
    'Belum Dimulai': 'bg-slate-100 text-slate-600 border-slate-200/70',
    'Belum Dibaca': 'bg-accent-100 text-accent-700 border-accent-200',
    'Dibaca': 'bg-slate-100 text-slate-500 border-slate-200/70',
    'Tinggi': 'bg-rose-50 text-rose-700 border-rose-200/70',
    'Sedang': 'bg-amber-50 text-amber-700 border-amber-200/70',
    'Rendah': 'bg-sky-50 text-sky-700 border-sky-200/70'
  };
  const cls = map[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  return `<button type="button" data-table-action="cycle-status" data-entity="${entity}" data-id="${escapeHtml(id)}" data-tooltip="Klik untuk ubah status" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-transform hover:scale-105 ${cls}">${escapeHtml(status)}</button>`;
}

/* =====================================================================
   6. DASHBOARD VIEW (1:1 VISUAL CLONE + INTERACTIVE CHARTS & TABLE)
===================================================================== */
const DAYS_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const DAY_DATE_MAP = {
  'Senin': '21-12-2026',
  'Selasa': '22-12-2026',
  'Rabu': '23-12-2026',
  'Kamis': '24-12-2026',
  'Jumat': '25-12-2026'
};
const MONTHS_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function renderDashboardView() {
  // 1. Timetable items for selected day
  const dayClasses = appState.timetable
    .filter(function (c) { return c.day === uiState.selectedDay; })
    .sort(function (a, b) { return a.start.localeCompare(b.start); });

  const hours = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00'];

  const timetableCardsHtml = dayClasses.length ? dayClasses.map(function (item, idx) {
    const th = getSubjectTheme(item.subject);
    return `
      <div data-class-id="${escapeHtml(item.id)}" class="timetable-card cursor-pointer rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 border border-transparent hover:border-brand-200 animate-fade-up" style="background:${th.bg}; animation-delay:${idx * 0.04}s">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style="background:${th.iconBg}; color:${th.text}">
            <i data-lucide="${th.icon}" class="w-4 h-4"></i>
          </div>
          <div class="min-w-0">
            <p class="text-[13px] font-bold truncate" style="color:${th.text}">${escapeHtml(item.subject)}</p>
            <p class="text-[11px] font-medium opacity-75" style="color:${th.text}">${escapeHtml(item.start)} – ${escapeHtml(item.end)}</p>
          </div>
        </div>
        <span class="text-[12.5px] font-bold shrink-0 pr-1" style="color:${th.text}">${escapeHtml(item.room)}</span>
      </div>`;
  }).join('') : `
    <div class="py-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
      <p class="text-xs font-semibold text-slate-500">Tidak ada jadwal pada hari ${escapeHtml(uiState.selectedDay)}.</p>
      <button type="button" data-table-action="add" data-entity="timetable" class="mt-2.5 text-xs font-bold text-brand-600 hover:underline">+ Tambah Jadwal</button>
    </div>`;

  // 2. Latest Marks Carousel
  const marksList = appState.marks.slice(0, 6);
  if (uiState.activeMarkIndex >= marksList.length) uiState.activeMarkIndex = 0;
  const activeMark = marksList[uiState.activeMarkIndex] || { subject: '-', unit: 'Belum ada nilai', badge: '-', score: 0 };

  const markCirclesHtml = marksList.slice(0, 4).map(function (m, idx) {
    const isActive = idx === uiState.activeMarkIndex;
    return `
      <button type="button" data-mark-idx="${idx}" class="mark-circle rounded-full flex items-center justify-center shrink-0 ${isActive ? 'is-active' : ''}" data-tooltip="${escapeHtml(m.subject)} (${m.score})">
        ${escapeHtml(m.badge || m.score)}
      </button>`;
  }).join('');

  // 3. Calendar Widget (Homeworks & Tests)
  const year = uiState.calendarYear;
  const month = uiState.calendarMonth;
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = (firstDayOfMonth.getDay() + 6) % 7; // Mon = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  // Map events by YYYY-MM-DD
  const eventsByDate = {};
  appState.homeworks.forEach(function (hw) {
    if (uiState.calendarTypeFilter !== 'Semua' && hw.type !== uiState.calendarTypeFilter) return;
    if (!eventsByDate[hw.dueDate]) eventsByDate[hw.dueDate] = [];
    eventsByDate[hw.dueDate].push(hw);
  });

  let calCells = '';
  for (let i = startWeekday - 1; i >= 0; i--) {
    calCells += `<div class="cal-day cal-muted h-8 flex items-center justify-center text-[11.5px] text-slate-300">${prevMonthDays - i}</div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    const iso = `${year}-${mm}-${dd}`;
    const evs = eventsByDate[iso] || [];
    const isSelected = uiState.selectedCalendarDate === iso;

    let circleCls = 'text-slate-700 font-semibold';
    if (evs.length > 0) {
      const primaryType = evs[0].type;
      if (primaryType === 'Tugas') circleCls = 'bg-brand-600 text-white font-bold shadow-sm';
      else if (primaryType === 'Ujian') circleCls = 'bg-accent-500 text-white font-bold shadow-sm';
      else circleCls = 'bg-emerald-500 text-white font-bold shadow-sm';
    } else if (isSelected) {
      circleCls = 'bg-brand-100 text-brand-700 font-bold';
    }

    const dotsHtml = evs.length > 1 ? `
      <span class="flex items-center justify-center gap-0.5 mt-0.5">
        ${evs.slice(0, 3).map(function (e) {
          const c = e.type === 'Tugas' ? 'bg-brand-600' : (e.type === 'Ujian' ? 'bg-accent-500' : 'bg-emerald-500');
          return `<span class="w-1 h-1 rounded-full ${c}"></span>`;
        }).join('')}
      </span>` : '';

    calCells += `
      <button type="button" data-cal-date="${iso}" class="flex flex-col items-center justify-center py-0.5 focus:outline-none group">
        <span class="cal-day w-7 h-7 rounded-full flex items-center justify-center text-[11.5px] ${circleCls} ${isSelected ? 'ring-2 ring-brand-300 ring-offset-1' : ''}">${d}</span>
        ${dotsHtml}
      </button>`;
  }
  const totalCells = startWeekday + daysInMonth;
  const trailing = (7 - (totalCells % 7)) % 7;
  for (let t = 1; t <= trailing; t++) {
    calCells += `<div class="cal-day cal-muted h-8 flex items-center justify-center text-[11.5px] text-slate-300">${t}</div>`;
  }

  // Selected calendar date detail box
  let selectedDateBox = '';
  if (uiState.selectedCalendarDate) {
    const dayEvs = appState.homeworks.filter(function (h) { return h.dueDate === uiState.selectedCalendarDate; });
    selectedDateBox = `
      <div class="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-100 animate-fade-up">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-bold text-slate-700">Agenda ${escapeHtml(uiState.selectedCalendarDate)}</span>
          <button type="button" id="close-cal-detail" class="text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-3 h-3"></i></button>
        </div>
        ${dayEvs.length ? dayEvs.map(function (e) {
          return `<div class="flex items-center justify-between py-1 text-[11px]"><span class="font-semibold text-slate-700 truncate">${escapeHtml(e.title)}</span><span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-100 text-brand-700 ml-2 shrink-0">${escapeHtml(e.type)}</span></div>`;
        }).join('') : '<p class="text-[11px] text-slate-400">Tidak ada tugas atau ujian pada tanggal ini.</p>'}
      </div>`;
  }

  // 4. Dashboard Interactive Table (Marks + Quick CRUD)
  const subjectsList = ['Semua'].concat(Array.from(new Set(appState.marks.map(function (m) { return m.subject; }))));
  const dashboardTableHtml = renderInteractiveTable({
    tableKey: 'dashboard',
    entity: 'marks',
    title: 'Daftar Nilai & Evaluasi Terkini',
    subtitle: 'Klik grafik batang di atas untuk memfilter tabel berdasarkan mata pelajaran secara otomatis.',
    addLabel: 'Tambah Nilai',
    data: appState.marks,
    filterField: 'subject',
    filterOptions: subjectsList,
    searchFields: ['subject', 'unit', 'teacher', 'status'],
    crossFilterSubject: uiState.chartCrossFilterSubject,
    bulkStatusLabel: 'Tandai Lulus',
    columns: [
      {
        key: 'subject',
        label: 'Mata Pelajaran',
        render: function (r) {
          const th = getSubjectTheme(r.subject);
          return `<div class="flex items-center gap-2.5"><span class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style="background:${th.bg};color:${th.text}"><i data-lucide="${th.icon}" class="w-3.5 h-3.5"></i></span><span class="font-bold text-slate-800">${escapeHtml(r.subject)}</span></div>`;
        }
      },
      { key: 'unit', label: 'Materi / Ujian' },
      {
        key: 'score',
        label: 'Skor',
        render: function (r) {
          return `<span class="inline-flex items-center justify-center w-9 h-7 rounded-lg bg-brand-50 text-brand-700 font-extrabold text-xs">${Number(r.score).toFixed(1)}</span>`;
        }
      },
      { key: 'date', label: 'Tanggal' },
      {
        key: 'status',
        label: 'Status',
        render: function (r) { return renderStatusBadge(r.status, 'marks', r.id); }
      }
    ]
  });

  return `
    <!-- ABOVE THE FOLD: 1:1 VISUAL CLONE OF REFERENCE SCREENSHOT -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      <!-- LEFT SUB-COLUMN: TIMETABLE -->
      <section class="lg:col-span-7 animate-fade-up">
        <div class="flex items-start justify-between gap-3 mb-5">
          <div>
            <h2 class="text-[16px] font-bold text-slate-900">Jadwal Pelajaran</h2>
            <p class="text-[12px] text-slate-400 mt-0.5">${escapeHtml(uiState.selectedDay)}, ${escapeHtml(DAY_DATE_MAP[uiState.selectedDay] || '25-12-2026')}</p>
          </div>
          <div class="flex items-center gap-2">
            <div class="relative">
              <select id="dashboard-day-select" aria-label="Pilih Hari Jadwal" class="appearance-none pl-3.5 pr-8 py-1.5 rounded-full border border-slate-200 bg-white text-[12px] font-semibold text-slate-600 hover:border-brand-300 focus:outline-none focus:border-brand-500 cursor-pointer">
                ${DAYS_LIST.map(function (d) { return `<option value="${d}" ${uiState.selectedDay === d ? 'selected' : ''}>${DAY_DATE_MAP[d]} (${d})</option>`; }).join('')}
              </select>
              <i data-lucide="calendar" class="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            </div>
            <button type="button" data-table-action="add" data-entity="timetable" data-tooltip="Tambah Jadwal" class="w-8 h-8 rounded-full bg-brand-50 hover:bg-brand-600 text-brand-600 hover:text-white flex items-center justify-center transition-colors">
              <i data-lucide="plus" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <!-- Hourly Timeline Wrapper -->
        <div class="relative pl-12">
          <!-- Background Hour Markers & Gridlines -->
          <div class="absolute inset-0 pointer-events-none flex flex-col justify-between py-1">
            ${hours.map(function (h) {
              return `
                <div class="flex items-center gap-3">
                  <span class="w-9 text-[11px] font-medium text-slate-400 tabular-nums">${h}</span>
                  <div class="flex-1 border-t border-slate-100"></div>
                </div>`;
            }).join('')}
          </div>
          <!-- Subject Cards Stack -->
          <div class="relative z-10 space-y-2.5 py-2 pr-1">
            ${timetableCardsHtml}
          </div>
        </div>
      </section>

      <!-- RIGHT SUB-COLUMN: LATEST MARKS + CALENDAR -->
      <div class="lg:col-span-5 space-y-7">
        <!-- LATEST MARKS CAROUSEL -->
        <section class="animate-fade-up stagger-1">
          <div class="flex items-start justify-between">
            <div>
              <h2 class="text-[16px] font-bold text-slate-900">Nilai Terbaru</h2>
              <p class="text-[12px] text-slate-400 mt-0.5">18.12.2026 — 25.12.2026</p>
            </div>
            <button type="button" data-table-action="add" data-entity="marks" class="text-[11.5px] font-semibold text-brand-600 hover:text-brand-700">+ Tambah</button>
          </div>

          <div class="mt-5 flex items-center justify-between gap-2">
            <button type="button" id="marks-prev-btn" class="w-8 h-8 rounded-full text-slate-400 hover:text-brand-600 hover:bg-brand-50 flex items-center justify-center transition-colors" aria-label="Nilai Sebelumnya">
              <i data-lucide="arrow-left" class="w-4 h-4"></i>
            </button>
            <div class="flex items-center justify-center gap-3 flex-1">
              ${markCirclesHtml}
            </div>
            <button type="button" id="marks-next-btn" class="w-8 h-8 rounded-full text-slate-400 hover:text-brand-600 hover:bg-brand-50 flex items-center justify-center transition-colors" aria-label="Nilai Berikutnya">
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>

          <div class="mt-3 text-center">
            <p class="text-[13.5px] font-bold text-slate-900">${escapeHtml(activeMark.subject)}</p>
            <p class="text-[11.5px] text-slate-400 mt-0.5">${escapeHtml(activeMark.unit)}</p>
          </div>
        </section>

        <!-- HOMEWORKS & TESTS CALENDAR -->
        <section class="animate-fade-up stagger-2">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h2 class="text-[16px] font-bold text-slate-900">Tugas &amp; Ujian</h2>
              <p class="text-[12px] text-slate-400 mt-0.5">${MONTHS_ID[month]} ${year}</p>
            </div>
            <div class="flex items-center gap-1">
              <button type="button" id="cal-prev-month" class="w-7 h-7 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 flex items-center justify-center transition-colors" aria-label="Bulan Sebelumnya">
                <i data-lucide="chevron-left" class="w-4 h-4"></i>
              </button>
              <button type="button" id="cal-next-month" class="w-7 h-7 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 flex items-center justify-center transition-colors" aria-label="Bulan Berikutnya">
                <i data-lucide="chevron-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- Day Headers -->
          <div class="grid grid-cols-7 text-center mb-2">
            ${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (d) {
              return `<span class="text-[11px] font-semibold text-slate-400 pb-1 border-b border-slate-100">${d}</span>`;
            }).join('')}
          </div>

          <!-- Calendar Dates Grid -->
          <div class="grid grid-cols-7 gap-y-1 text-center">
            ${calCells}
          </div>

          ${selectedDateBox}

          <!-- Interactive Legend Filter -->
          <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-2.5 flex-wrap">
            ${[
              { label: 'Semua', dot: 'bg-slate-400' },
              { label: 'Tugas', dot: 'bg-brand-600' },
              { label: 'Ujian', dot: 'bg-accent-500' },
              { label: 'Tes', dot: 'bg-emerald-500' }
            ].map(function (item) {
              const active = uiState.calendarTypeFilter === item.label;
              return `
                <button type="button" data-cal-filter="${item.label}" class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full transition-colors ${active ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-700'}">
                  <span class="w-2 h-2 rounded-full ${item.dot}"></span>
                  <span>${item.label}</span>
                </button>`;
            }).join('')}
          </div>
        </section>
      </div>
    </div>

    <!-- BELOW THE FOLD: INTERACTIVE ANALYTICS CHARTS (CHART.JS) -->
    <div class="pt-2 border-t border-slate-100 space-y-5 animate-fade-up stagger-3">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="text-[16px] font-bold text-slate-900">Analitik Performa Akademik</h2>
          <p class="text-xs text-slate-400 mt-0.5">Tersinkronisasi otomatis dengan data Nilai &amp; Kehadiran. Klik legend atau batang grafik untuk eksplorasi.</p>
        </div>
        <div class="inline-flex items-center bg-slate-100 p-1 rounded-xl self-start">
          ${[
            { id: '7d', label: '7 Hari' },
            { id: '30d', label: '30 Hari' },
            { id: '1y', label: '1 Tahun' }
          ].map(function (tf) {
            const active = uiState.chartTimeframe === tf.id;
            return `<button type="button" data-chart-tf="${tf.id}" class="whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${active ? 'bg-white text-brand-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'}">${tf.label}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Line/Area Chart -->
        <div class="lg:col-span-7 bg-[#F8FAFC] rounded-2xl border border-slate-100 p-4 sm:p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-xs font-bold text-slate-800">Tren Nilai &amp; Indeks Kehadiran</h3>
            <span class="text-[11px] font-semibold text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded-full">Real-Time</span>
          </div>
          <div class="relative h-56">
            <canvas id="dashboard-trend-chart"></canvas>
          </div>
        </div>

        <!-- Rounded Bar Chart (Click to Cross-Filter Table) -->
        <div class="lg:col-span-5 bg-[#F8FAFC] rounded-2xl border border-slate-100 p-4 sm:p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-xs font-bold text-slate-800">Rata-rata per Mata Pelajaran</h3>
            <span class="text-[10.5px] font-medium text-slate-400">Klik batang untuk filter</span>
          </div>
          <div class="relative h-56">
            <canvas id="dashboard-subject-chart"></canvas>
          </div>
        </div>
      </div>
    </div>

    <!-- INTERACTIVE DATA TABLE ON DASHBOARD -->
    ${dashboardTableHtml}
  `;
}

function initDashboardCharts() {

  // 1. Trend Line/Area Chart
  const trendCanvas = document.getElementById('dashboard-trend-chart');
  if (trendCanvas) {
    destroyChart('dashboardTrend');
    const ctx = trendCanvas.getContext('2d');
    const indigoGrad = ctx.createLinearGradient(0, 0, 0, 220);
    indigoGrad.addColorStop(0, 'rgba(79, 70, 229, 0.24)');
    indigoGrad.addColorStop(1, 'rgba(79, 70, 229, 0.0)');

    const amberGrad = ctx.createLinearGradient(0, 0, 0, 220);
    amberGrad.addColorStop(0, 'rgba(245, 158, 11, 0.18)');
    amberGrad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');

    const avgNow = Number(computeAverageMark().toFixed(2));
    const tfData = {
      '7d': {
        labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
        marks: [4.5, 4.6, 4.7, 4.65, 4.8, 4.78, avgNow],
        att: [5.2, 5.4, 5.3, 5.5, 5.6, 5.6, 5.7]
      },
      '30d': {
        labels: ['Mg 1', 'Mg 2', 'Mg 3', 'Mg 4', 'Kini'],
        marks: [4.2, 4.45, 4.62, 4.75, avgNow],
        att: [5.0, 5.2, 5.1, 5.5, 5.65]
      },
      '1y': {
        labels: ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
        marks: [4.1, 4.3, 4.4, 4.55, 4.7, avgNow],
        att: [5.1, 5.2, 5.4, 5.3, 5.5, 5.65]
      }
    };
    const chosen = tfData[uiState.chartTimeframe] || tfData['30d'];

    chartInstances.dashboardTrend = new Chart(ctx, {
      type: 'line',
      data: {
        labels: chosen.labels,
        datasets: [
          {
            label: 'Rata-rata Nilai (Skala 6)',
            data: chosen.marks,
            borderColor: '#4F46E5',
            backgroundColor: indigoGrad,
            borderWidth: 2.5,
            fill: true,
            tension: 0.42,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#FFFFFF',
            pointBorderColor: '#4F46E5',
            pointBorderWidth: 2.5
          },
          {
            label: 'Skor Kehadiran (Skala 6)',
            data: chosen.att,
            borderColor: '#F59E0B',
            backgroundColor: amberGrad,
            borderWidth: 2.5,
            fill: true,
            tension: 0.42,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#FFFFFF',
            pointBorderColor: '#F59E0B',
            pointBorderWidth: 2.5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: { usePointStyle: true, boxWidth: 8, font: { family: 'Inter Variable', size: 11, weight: '600' }, color: '#475569' }
          },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 10,
            titleFont: { family: 'Plus Jakarta Sans Variable', size: 11, weight: '700' },
            bodyFont: { family: 'Inter Variable', size: 11 }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { size: 11 } } },
          y: {
            min: 2.5,
            max: 6,
            grid: { color: '#E2E8F0', borderDash: [4, 4] },
            ticks: { color: '#94A3B8', font: { size: 11 }, stepSize: 0.5 }
          }
        }
      }
    });
  }

  // 2. Subject Average Bar Chart (Clickable Cross-Filter)
  const subjCanvas = document.getElementById('dashboard-subject-chart');
  if (subjCanvas) {
    destroyChart('dashboardSubject');
    const grouped = {};
    appState.marks.forEach(function (m) {
      if (!grouped[m.subject]) grouped[m.subject] = { sum: 0, count: 0 };
      grouped[m.subject].sum += Number(m.score) || 0;
      grouped[m.subject].count += 1;
    });
    const labels = Object.keys(grouped);
    const values = labels.map(function (k) { return Number((grouped[k].sum / grouped[k].count).toFixed(2)); });
    const colors = labels.map(function (k) {
      if (uiState.chartCrossFilterSubject && uiState.chartCrossFilterSubject !== k) return '#CBD5E1';
      return k === uiState.chartCrossFilterSubject ? '#F59E0B' : '#4F46E5';
    });

    chartInstances.dashboardSubject = new Chart(subjCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Rata-rata Nilai',
          data: values,
          backgroundColor: colors,
          borderRadius: 8,
          maxBarThickness: 28
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        onClick: function (_evt, elements) {
          if (elements && elements.length > 0) {
            const idx = elements[0].index;
            const clickedSubj = labels[idx];
            uiState.chartCrossFilterSubject = (uiState.chartCrossFilterSubject === clickedSubj) ? null : clickedSubj;
            uiState.tables.dashboard.page = 1;
            renderActiveRoute();
            if (uiState.chartCrossFilterSubject) {
              showToast(`Tabel difilter untuk mata pelajaran ${clickedSubj}`, 'info');
            }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 10,
            callbacks: {
              label: function (c) { return ` Rata-rata: ${c.raw} / 6.0`; }
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#64748B', font: { size: 10.5 } } },
          y: { min: 0, max: 6, grid: { color: '#E2E8F0' }, ticks: { color: '#94A3B8', font: { size: 11 }, stepSize: 1 } }
        }
      }
    });
  }
}

/* =====================================================================
   7. ALL 7 SUB-MENU VIEWS (ZERO EMPTY PAGES, FULL CRUD + CHARTS)
===================================================================== */
function renderMarksView() {
  const avg = computeAverageMark();
  const highest = appState.marks.reduce(function (m, x) { return Math.max(m, Number(x.score) || 0); }, 0);
  const passed = appState.marks.filter(function (x) { return x.status !== 'Remedial'; }).length;
  const subjects = ['Semua'].concat(Array.from(new Set(appState.marks.map(function (m) { return m.subject; }))));

  return `
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-up">
      <div class="rounded-2xl bg-brand-50/70 border border-brand-100 p-4">
        <p class="text-xs font-semibold text-brand-600">Rata-rata Kumulatif</p>
        <p class="text-2xl font-extrabold text-brand-900 mt-1">${avg.toFixed(2)} <span class="text-xs font-medium text-brand-500">/ 6.0</span></p>
      </div>
      <div class="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4">
        <p class="text-xs font-semibold text-emerald-600">Nilai Tertinggi</p>
        <p class="text-2xl font-extrabold text-emerald-900 mt-1">${highest.toFixed(1)}</p>
      </div>
      <div class="rounded-2xl bg-accent-50/80 border border-accent-100 p-4">
        <p class="text-xs font-semibold text-accent-600">Tingkat Kelulusan</p>
        <p class="text-2xl font-extrabold text-slate-900 mt-1">${appState.marks.length ? Math.round((passed / appState.marks.length) * 100) : 0}% <span class="text-xs font-medium text-slate-500">(${passed}/${appState.marks.length})</span></p>
      </div>
    </div>

    <div class="bg-[#F8FAFC] rounded-2xl border border-slate-100 p-5 animate-fade-up stagger-1">
      <h3 class="text-sm font-bold text-slate-900 mb-3">Distribusi Skor per Mata Pelajaran</h3>
      <div class="relative h-56"><canvas id="marks-page-chart"></canvas></div>
    </div>

    ${renderInteractiveTable({
      tableKey: 'marks',
      entity: 'marks',
      title: 'Manajemen Nilai Akademik',
      subtitle: 'Tambah, ubah, atau hapus catatan nilai. Rata-rata di panel kanan otomatis diperbarui.',
      addLabel: 'Tambah Nilai',
      data: appState.marks,
      filterField: 'subject',
      filterOptions: subjects,
      searchFields: ['subject', 'unit', 'teacher', 'status'],
      bulkStatusLabel: 'Tandai Lulus',
      columns: [
        { key: 'subject', label: 'Mata Pelajaran', render: function (r) { return `<span class="font-bold text-slate-800">${escapeHtml(r.subject)}</span>`; } },
        { key: 'unit', label: 'Unit / Evaluasi' },
        { key: 'teacher', label: 'Pengajar' },
        { key: 'score', label: 'Skor', render: function (r) { return `<span class="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 font-extrabold">${Number(r.score).toFixed(1)}</span>`; } },
        { key: 'date', label: 'Tanggal' },
        { key: 'status', label: 'Status', render: function (r) { return renderStatusBadge(r.status, 'marks', r.id); } }
      ]
    })}
  `;
}

function renderAttendancesView() {
  const hadir = appState.attendances.filter(function (a) { return a.status === 'Hadir'; }).length;
  const izin = appState.attendances.filter(function (a) { return a.status === 'Izin'; }).length;
  const sakit = appState.attendances.filter(function (a) { return a.status === 'Sakit'; }).length;
  const rate = appState.attendances.length ? Math.round((hadir / appState.attendances.length) * 100) : 0;

  return `
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-up">
      <div class="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4">
        <p class="text-xs font-semibold text-emerald-700">Persentase Hadir</p>
        <p class="text-2xl font-extrabold text-emerald-900 mt-1">${rate}%</p>
      </div>
      <div class="rounded-2xl bg-brand-50/70 border border-brand-100 p-4">
        <p class="text-xs font-semibold text-brand-700">Total Hadir</p>
        <p class="text-2xl font-extrabold text-brand-900 mt-1">${hadir}</p>
      </div>
      <div class="rounded-2xl bg-sky-50/70 border border-sky-100 p-4">
        <p class="text-xs font-semibold text-sky-700">Izin Resmi</p>
        <p class="text-2xl font-extrabold text-sky-900 mt-1">${izin}</p>
      </div>
      <div class="rounded-2xl bg-amber-50/70 border border-amber-100 p-4">
        <p class="text-xs font-semibold text-amber-700">Sakit</p>
        <p class="text-2xl font-extrabold text-amber-900 mt-1">${sakit}</p>
      </div>
    </div>

    <div class="bg-[#F8FAFC] rounded-2xl border border-slate-100 p-5 animate-fade-up stagger-1">
      <h3 class="text-sm font-bold text-slate-900 mb-3">Ringkasan Komposisi Kehadiran</h3>
      <div class="relative h-52"><canvas id="attendance-page-chart"></canvas></div>
    </div>

    ${renderInteractiveTable({
      tableKey: 'attendances',
      entity: 'attendances',
      title: 'Log Kehadiran Kelas',
      subtitle: 'Pantau dan kelola catatan presensi setiap sesi pelajaran.',
      addLabel: 'Catat Kehadiran',
      data: appState.attendances,
      filterField: 'status',
      filterOptions: ['Semua', 'Hadir', 'Izin', 'Sakit', 'Alpha'],
      searchFields: ['subject', 'date', 'note', 'status'],
      bulkStatusLabel: 'Tandai Hadir',
      columns: [
        { key: 'date', label: 'Tanggal' },
        { key: 'subject', label: 'Mata Pelajaran', render: function (r) { return `<span class="font-bold text-slate-800">${escapeHtml(r.subject)}</span>`; } },
        { key: 'session', label: 'Sesi Jam' },
        { key: 'status', label: 'Status', render: function (r) { return renderStatusBadge(r.status, 'attendances', r.id); } },
        { key: 'note', label: 'Catatan' }
      ]
    })}
  `;
}

function renderMessagesView() {
  return `
    ${renderInteractiveTable({
      tableKey: 'messages',
      entity: 'messages',
      title: 'Kotak Masuk & Pesan Pengajar',
      subtitle: 'Baca pesan dari guru, wali kelas, dan kirim pesan baru secara langsung.',
      addLabel: 'Tulis Pesan',
      data: appState.messages,
      filterField: 'status',
      filterOptions: ['Semua', 'Belum Dibaca', 'Dibaca'],
      searchFields: ['sender', 'role', 'subject', 'body'],
      bulkStatusLabel: 'Tandai Dibaca',
      columns: [
        {
          key: 'sender',
          label: 'Pengirim',
          render: function (r) {
            return `<div><p class="font-bold text-slate-800">${escapeHtml(r.sender)}</p><p class="text-[11px] text-slate-400">${escapeHtml(r.role)}</p></div>`;
          }
        },
        { key: 'subject', label: 'Subjek', render: function (r) { return `<span class="${r.status === 'Belum Dibaca' ? 'font-bold text-slate-900' : 'text-slate-600'}">${escapeHtml(r.subject)}</span>`; } },
        { key: 'date', label: 'Waktu' },
        { key: 'status', label: 'Status', render: function (r) { return renderStatusBadge(r.status, 'messages', r.id); } }
      ]
    })}
  `;
}

function renderTimetableView() {
  return `
    <div class="flex items-center gap-2 flex-wrap animate-fade-up">
      ${DAYS_LIST.map(function (d) {
        const count = appState.timetable.filter(function (x) { return x.day === d; }).length;
        const active = uiState.tables.timetable.filter === d;
        return `<button type="button" data-timetable-day-pill="${d}" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${active ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-600'}">${d} <span class="ml-1 opacity-75">(${count})</span></button>`;
      }).join('')}
      <button type="button" data-timetable-day-pill="Semua" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${uiState.tables.timetable.filter === 'Semua' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">Semua Hari</button>
    </div>

    ${renderInteractiveTable({
      tableKey: 'timetable',
      entity: 'timetable',
      title: 'Jadwal Mingguan Lengkap',
      subtitle: 'Perubahan jadwal di sini langsung memperbarui timeline pada halaman Dashboard.',
      addLabel: 'Tambah Kelas',
      data: appState.timetable,
      filterField: 'day',
      filterOptions: ['Semua'].concat(DAYS_LIST),
      searchFields: ['day', 'subject', 'room', 'teacher', 'topic'],
      columns: [
        { key: 'day', label: 'Hari', render: function (r) { return `<span class="font-bold text-brand-700">${escapeHtml(r.day)}</span>`; } },
        {
          key: 'subject',
          label: 'Mata Pelajaran',
          render: function (r) {
            const th = getSubjectTheme(r.subject);
            return `<span class="inline-flex items-center gap-2 font-bold text-slate-800"><span class="w-2.5 h-2.5 rounded-full" style="background:${th.text}"></span>${escapeHtml(r.subject)}</span>`;
          }
        },
        { key: 'start', label: 'Jam', render: function (r) { return `${escapeHtml(r.start)} – ${escapeHtml(r.end)}`; } },
        { key: 'room', label: 'Ruang', render: function (r) { return `<span class="px-2 py-0.5 rounded-lg bg-slate-100 font-bold text-slate-700">${escapeHtml(r.room)}</span>`; } },
        { key: 'teacher', label: 'Pengajar' }
      ]
    })}
  `;
}

function renderHomeworksView() {
  const done = appState.homeworks.filter(function (h) { return h.status === 'Selesai'; }).length;
  const active = appState.homeworks.filter(function (h) { return h.status === 'Berlangsung'; }).length;
  const todo = appState.homeworks.filter(function (h) { return h.status === 'Belum Dimulai'; }).length;

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-up">
      <div class="lg:col-span-7 grid grid-cols-3 gap-3.5">
        <div class="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-4 flex flex-col justify-center">
          <p class="text-xs font-semibold text-emerald-700">Selesai</p>
          <p class="text-2xl font-extrabold text-emerald-900 mt-1">${done}</p>
        </div>
        <div class="rounded-2xl bg-brand-50/70 border border-brand-100 p-4 flex flex-col justify-center">
          <p class="text-xs font-semibold text-brand-700">Berlangsung</p>
          <p class="text-2xl font-extrabold text-brand-900 mt-1">${active}</p>
        </div>
        <div class="rounded-2xl bg-amber-50/70 border border-amber-100 p-4 flex flex-col justify-center">
          <p class="text-xs font-semibold text-amber-700">Belum Dimulai</p>
          <p class="text-2xl font-extrabold text-amber-900 mt-1">${todo}</p>
        </div>
      </div>
      <div class="lg:col-span-5 bg-[#F8FAFC] rounded-2xl border border-slate-100 p-4">
        <div class="relative h-36"><canvas id="homeworks-page-chart"></canvas></div>
      </div>
    </div>

    ${renderInteractiveTable({
      tableKey: 'homeworks',
      entity: 'homeworks',
      title: 'Daftar Tugas, Ujian & Tes',
      subtitle: 'Tersinkronisasi penuh dengan kalender Tugas & Ujian pada Dashboard.',
      addLabel: 'Tambah Tugas',
      data: appState.homeworks,
      filterField: 'type',
      filterOptions: ['Semua', 'Tugas', 'Ujian', 'Tes'],
      searchFields: ['title', 'subject', 'type', 'status', 'dueDate'],
      bulkStatusLabel: 'Tandai Selesai',
      columns: [
        { key: 'title', label: 'Judul Tugas / Ujian', render: function (r) { return `<span class="font-bold text-slate-800">${escapeHtml(r.title)}</span>`; } },
        { key: 'subject', label: 'Mapel' },
        { key: 'type', label: 'Jenis', render: function (r) { return `<span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${escapeHtml(r.type)}</span>`; } },
        { key: 'dueDate', label: 'Tenggat' },
        { key: 'status', label: 'Status', render: function (r) { return renderStatusBadge(r.status, 'homeworks', r.id); } }
      ]
    })}
  `;
}

function renderAlertsView() {
  return `
    ${renderInteractiveTable({
      tableKey: 'alerts',
      entity: 'alerts',
      title: 'Pusat Peringatan & Pengumuman',
      subtitle: 'Kelola seluruh notifikasi akademik yang tampil pada ikon lonceng topbar.',
      addLabel: 'Buat Peringatan',
      data: appState.alerts,
      filterField: 'priority',
      filterOptions: ['Semua', 'Tinggi', 'Sedang', 'Rendah'],
      searchFields: ['title', 'category', 'priority', 'detail'],
      bulkStatusLabel: 'Tandai Dibaca',
      columns: [
        {
          key: 'title',
          label: 'Judul Peringatan',
          render: function (r) {
            return `<div class="flex items-center gap-2"><span class="w-2 h-2 rounded-full ${r.read ? 'bg-slate-300' : 'bg-brand-600'}"></span><span class="${r.read ? 'text-slate-500' : 'font-bold text-slate-900'}">${escapeHtml(r.title)}</span></div>`;
          }
        },
        { key: 'category', label: 'Kategori' },
        { key: 'priority', label: 'Prioritas', render: function (r) { return renderStatusBadge(r.priority, 'alerts', r.id); } },
        { key: 'date', label: 'Waktu' }
      ]
    })}
  `;
}

function renderSettingsView() {
  const p = appState.profile;
  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-up">
      <form id="settings-profile-form" class="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-card-soft p-6 space-y-5" novalidate>
        <div class="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 class="text-base font-bold text-slate-900">Pengaturan Profil Siswa</h2>
            <p class="text-xs text-slate-400 mt-0.5">Perubahan akan langsung tersimpan di perangkat dan memperbarui sidebar profil.</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <img id="settings-avatar-preview" src="${escapeHtml(p.avatarUrl || DEFAULT_AVATAR)}" alt="Preview Avatar" class="w-16 h-16 rounded-2xl object-cover ring-4 ring-brand-50" />
          <div class="flex-1">
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="set-avatarUrl">URL Foto Profil (opsional)</label>
            <input id="set-avatarUrl" name="avatarUrl" type="text" value="${escapeHtml(p.avatarUrl)}" class="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500" placeholder="Kosongkan untuk avatar default" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="set-fullName">Nama Lengkap</label>
            <input id="set-fullName" name="fullName" type="text" value="${escapeHtml(p.fullName)}" required class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="set-role">Kelas / Peran</label>
            <input id="set-role" name="role" type="text" value="${escapeHtml(p.role)}" required class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="set-luckyNumber">Nomor Keberuntungan</label>
            <input id="set-luckyNumber" name="luckyNumber" type="number" min="1" max="99" value="${escapeHtml(p.luckyNumber)}" class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1" for="set-vacationDays">Hitung Mundur Liburan (Hari)</label>
            <input id="set-vacationDays" name="vacationDays" type="number" min="1" max="365" value="${escapeHtml(p.vacationDays)}" class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-brand-500" />
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors">Simpan Profil</button>
        </div>
      </form>

      <div class="lg:col-span-4 space-y-5">
        <div class="bg-[#F8FAFC] rounded-2xl border border-slate-100 p-5 space-y-3.5">
          <h3 class="text-sm font-bold text-slate-900">Preferensi Notifikasi</h3>
          ${[
            { key: 'emailNotif', label: 'Notifikasi Nilai via Email' },
            { key: 'pushNotif', label: 'Pengingat Tenggat Tugas' },
            { key: 'weeklyDigest', label: 'Ringkasan Mingguan Wali Kelas' }
          ].map(function (t) {
            return `
              <label class="flex items-center justify-between gap-3 cursor-pointer">
                <span class="text-xs font-medium text-slate-700">${t.label}</span>
                <input type="checkbox" data-setting-toggle="${t.key}" ${p[t.key] ? 'checked' : ''} class="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 cursor-pointer" />
              </label>`;
          }).join('')}
        </div>

        <div class="bg-rose-50/70 rounded-2xl border border-rose-100 p-5">
          <h3 class="text-sm font-bold text-rose-900">Reset Data Portal</h3>
          <p class="text-xs text-rose-700/80 mt-1 leading-relaxed">Kembalikan seluruh nilai, jadwal, kehadiran, pesan, dan tugas ke data awal bawaan Heroes.</p>
          <button type="button" id="settings-reset-data-btn" class="mt-4 w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2">
            <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Reset Data Default
          </button>
        </div>
      </div>
    </div>
  `;
}

function initSubpageCharts() {

  if (uiState.activeRoute === 'marks') {
    const c = document.getElementById('marks-page-chart');
    if (!c) return;
    destroyChart('marksPage');
    const grouped = {};
    appState.marks.forEach(function (m) {
      if (!grouped[m.subject]) grouped[m.subject] = { sum: 0, count: 0 };
      grouped[m.subject].sum += Number(m.score) || 0;
      grouped[m.subject].count += 1;
    });
    const labels = Object.keys(grouped);
    const data = labels.map(function (k) { return Number((grouped[k].sum / grouped[k].count).toFixed(2)); });
    chartInstances.marksPage = new Chart(c.getContext('2d'), {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{ label: 'Rata-rata Nilai', data: data, backgroundColor: '#4F46E5', borderRadius: 10, maxBarThickness: 38 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { min: 0, max: 6, grid: { color: '#E2E8F0' } }
        }
      }
    });
  }

  if (uiState.activeRoute === 'attendances') {
    const c = document.getElementById('attendance-page-chart');
    if (!c) return;
    destroyChart('attendancePage');
    const counts = { Hadir: 0, Izin: 0, Sakit: 0, Alpha: 0 };
    appState.attendances.forEach(function (a) { if (counts[a.status] !== undefined) counts[a.status]++; });
    chartInstances.attendancePage = new Chart(c.getContext('2d'), {
      type: 'bar',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          label: 'Jumlah Sesi',
          data: Object.values(counts),
          backgroundColor: ['#10B981', '#0EA5E9', '#F59E0B', '#F43F5E'],
          borderRadius: 10,
          maxBarThickness: 44
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });
  }

  if (uiState.activeRoute === 'homeworks') {
    const c = document.getElementById('homeworks-page-chart');
    if (!c) return;
    destroyChart('homeworksPage');
    const s = { Selesai: 0, Berlangsung: 0, 'Belum Dimulai': 0 };
    appState.homeworks.forEach(function (h) { if (s[h.status] !== undefined) s[h.status]++; });
    chartInstances.homeworksPage = new Chart(c.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(s),
        datasets: [{ data: Object.values(s), backgroundColor: ['#10B981', '#4F46E5', '#F59E0B'], borderWidth: 0 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: { legend: { position: 'right', labels: { usePointStyle: true, font: { size: 11 } } } }
      }
    });
  }
}

/* =====================================================================
   8. MAIN ROUTER & RENDER ORCHESTRATION
===================================================================== */
const ROUTE_TITLES = {
  dashboard: 'Dashboard',
  marks: 'Nilai Akademik',
  attendances: 'Kehadiran',
  messages: 'Pesan',
  timetable: 'Jadwal Pelajaran',
  homeworks: 'Tugas & Ujian',
  alerts: 'Peringatan',
  settings: 'Pengaturan'
};

function renderActiveRoute() {
  destroyAllMainCharts();
  const container = document.getElementById('main-view-container');
  if (!container) return;

  // Update Sidebar Active State
  document.querySelectorAll('#sidebar-nav .nav-item').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-route') === uiState.activeRoute);
  });

  // Update Topbar Heading & Breadcrumb
  const bc = document.getElementById('topbar-breadcrumb');
  const bcCur = document.getElementById('breadcrumb-current');
  const titleEl = document.getElementById('topbar-title');

  if (uiState.activeRoute === 'dashboard') {
    if (bc) bc.classList.add('hidden');
    if (titleEl) {
      titleEl.innerHTML = `Halo, <span id="greeting-first-name" class="font-extrabold text-slate-900">${escapeHtml(appState.profile.firstName)}</span>!`;
    }
  } else {
    if (bc) bc.classList.remove('hidden');
    if (bcCur) bcCur.textContent = ROUTE_TITLES[uiState.activeRoute] || '';
    if (titleEl) titleEl.innerHTML = `<span class="font-extrabold text-slate-900">${escapeHtml(ROUTE_TITLES[uiState.activeRoute] || '')}</span>`;
  }

  // Render Route HTML
  let html = '';
  switch (uiState.activeRoute) {
    case 'marks': html = renderMarksView(); break;
    case 'attendances': html = renderAttendancesView(); break;
    case 'messages': html = renderMessagesView(); break;
    case 'timetable': html = renderTimetableView(); break;
    case 'homeworks': html = renderHomeworksView(); break;
    case 'alerts': html = renderAlertsView(); break;
    case 'settings': html = renderSettingsView(); break;
    default: html = renderDashboardView(); break;
  }
  container.innerHTML = html;
  refreshIcons();

  // Mount charts after DOM injection
  if (uiState.activeRoute === 'dashboard') {
    initDashboardCharts();
  } else {
    initSubpageCharts();
  }
}

/* =====================================================================
   9. FULL CRUD OPERATIONS FOR ALL ENTITIES
===================================================================== */
const SUBJECT_OPTIONS = Object.keys(SUBJECT_THEMES);

function openEntityForm(entity, itemId) {
  const list = appState[entity];
  const existing = itemId ? list.find(function (x) { return x.id === itemId; }) : null;
  const isEdit = !!existing;

  if (entity === 'marks') {
    openCrudModal({
      title: isEdit ? 'Edit Nilai' : 'Tambah Nilai Baru',
      subtitle: 'Data nilai akan langsung memperbarui grafik dan rata-rata nilai.',
      submitLabel: isEdit ? 'Simpan Perubahan' : 'Tambah Nilai',
      fields: [
        { name: 'subject', label: 'Mata Pelajaran', type: 'select', options: SUBJECT_OPTIONS, value: existing ? existing.subject : 'Fisika', required: true },
        { name: 'unit', label: 'Nama Ujian / Unit', type: 'text', value: existing ? existing.unit : '', placeholder: 'Misal: Ujian – UNIT 9', required: true },
        { name: 'score', label: 'Skor (1.0 – 6.0)', type: 'number', step: '0.1', min: 1, max: 6, value: existing ? existing.score : '5.0', required: true },
        { name: 'teacher', label: 'Guru Pengajar', type: 'text', value: existing ? existing.teacher : 'Pak Hendra Kusuma', required: true },
        { name: 'date', label: 'Tanggal', type: 'date', value: existing ? existing.date : '2026-12-25', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Lulus', 'Sempurna', 'Remedial'], value: existing ? existing.status : 'Lulus', required: true },
        { name: 'note', label: 'Catatan Guru', type: 'textarea', value: existing ? existing.note : '', placeholder: 'Opsional...' }
      ],
      onSubmit: function (vals) {
        const numScore = parseFloat(vals.score);
        if (isNaN(numScore) || numScore < 1 || numScore > 6) return { score: 'Skor harus antara 1.0 hingga 6.0' };
        const record = {
          id: isEdit ? existing.id : 'm' + Date.now(),
          subject: vals.subject,
          unit: vals.unit.trim(),
          score: numScore,
          badge: Number.isInteger(numScore) ? String(numScore) : numScore.toFixed(1),
          teacher: vals.teacher.trim(),
          date: vals.date,
          status: vals.status,
          note: vals.note.trim()
        };
        if (isEdit) {
          const idx = appState.marks.findIndex(function (x) { return x.id === existing.id; });
          appState.marks[idx] = record;
        } else {
          appState.marks.unshift(record);
        }
        saveState();
        updateRightSidebar(true);
        renderActiveRoute();
        showToast(isEdit ? 'Nilai berhasil diperbarui.' : 'Nilai baru berhasil ditambahkan.');
        return null;
      }
    });
    return;
  }

  if (entity === 'timetable') {
    openCrudModal({
      title: isEdit ? 'Edit Jadwal Pelajaran' : 'Tambah Jadwal Pelajaran',
      subtitle: 'Jadwal akan tampil pada timeline harian dan tabel jadwal.',
      fields: [
        { name: 'day', label: 'Hari', type: 'select', options: DAYS_LIST, value: existing ? existing.day : uiState.selectedDay, required: true },
        { name: 'subject', label: 'Mata Pelajaran', type: 'select', options: SUBJECT_OPTIONS, value: existing ? existing.subject : 'Matematika', required: true },
        { name: 'start', label: 'Jam Mulai (HH:MM)', type: 'time', value: existing ? existing.start : '08:00', required: true },
        { name: 'end', label: 'Jam Selesai (HH:MM)', type: 'time', value: existing ? existing.end : '08:45', required: true },
        { name: 'room', label: 'Ruangan', type: 'text', value: existing ? existing.room : '204', placeholder: 'Misal: 219 / Lab 2 / Gym', required: true },
        { name: 'teacher', label: 'Pengajar', type: 'text', value: existing ? existing.teacher : 'Bu Ratna Dewi', required: true },
        { name: 'topic', label: 'Topik Pembahasan', type: 'text', value: existing ? existing.topic : '', placeholder: 'Misal: Integral Parsial' }
      ],
      onSubmit: function (vals) {
        const record = {
          id: isEdit ? existing.id : 't' + Date.now(),
          day: vals.day,
          subject: vals.subject,
          start: vals.start,
          end: vals.end,
          room: vals.room.trim(),
          teacher: vals.teacher.trim(),
          topic: vals.topic.trim() || 'Materi Reguler'
        };
        if (isEdit) {
          const idx = appState.timetable.findIndex(function (x) { return x.id === existing.id; });
          appState.timetable[idx] = record;
        } else {
          appState.timetable.push(record);
        }
        saveState();
        renderActiveRoute();
        showToast(isEdit ? 'Jadwal berhasil diperbarui.' : 'Kelas baru berhasil ditambahkan.');
        return null;
      }
    });
    return;
  }

  if (entity === 'homeworks') {
    openCrudModal({
      title: isEdit ? 'Edit Tugas / Ujian' : 'Tambah Tugas atau Ujian',
      subtitle: 'Akan muncul otomatis di kalender Tugas & Ujian.',
      fields: [
        { name: 'title', label: 'Judul Tugas / Ujian', type: 'text', value: existing ? existing.title : '', placeholder: 'Misal: Kuis Bab 9', required: true },
        { name: 'subject', label: 'Mata Pelajaran', type: 'select', options: SUBJECT_OPTIONS, value: existing ? existing.subject : 'Fisika', required: true },
        { name: 'type', label: 'Kategori', type: 'select', options: ['Tugas', 'Ujian', 'Tes'], value: existing ? existing.type : 'Tugas', required: true },
        { name: 'dueDate', label: 'Tanggal Tenggat', type: 'date', value: existing ? existing.dueDate : '2026-12-28', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Belum Dimulai', 'Berlangsung', 'Selesai'], value: existing ? existing.status : 'Berlangsung', required: true },
        { name: 'priority', label: 'Prioritas', type: 'select', options: ['Tinggi', 'Sedang', 'Rendah'], value: existing ? existing.priority : 'Sedang', required: true },
        { name: 'description', label: 'Deskripsi', type: 'textarea', value: existing ? existing.description : '' }
      ],
      onSubmit: function (vals) {
        const record = {
          id: isEdit ? existing.id : 'h' + Date.now(),
          title: vals.title.trim(),
          subject: vals.subject,
          type: vals.type,
          dueDate: vals.dueDate,
          status: vals.status,
          priority: vals.priority,
          description: vals.description.trim()
        };
        if (isEdit) {
          const idx = appState.homeworks.findIndex(function (x) { return x.id === existing.id; });
          appState.homeworks[idx] = record;
        } else {
          appState.homeworks.unshift(record);
        }
        saveState();
        updateNavAndNotifBadges();
        renderActiveRoute();
        showToast(isEdit ? 'Tugas berhasil diperbarui.' : 'Tugas baru berhasil ditambahkan.');
        return null;
      }
    });
    return;
  }

  if (entity === 'attendances') {
    openCrudModal({
      title: isEdit ? 'Edit Catatan Kehadiran' : 'Catat Kehadiran Baru',
      fields: [
        { name: 'date', label: 'Tanggal', type: 'date', value: existing ? existing.date : '2026-12-25', required: true },
        { name: 'subject', label: 'Mata Pelajaran', type: 'select', options: SUBJECT_OPTIONS, value: existing ? existing.subject : 'Fisika', required: true },
        { name: 'session', label: 'Sesi Jam', type: 'text', value: existing ? existing.session : '07:30 – 09:00', required: true },
        { name: 'status', label: 'Status Kehadiran', type: 'select', options: ['Hadir', 'Izin', 'Sakit', 'Alpha'], value: existing ? existing.status : 'Hadir', required: true },
        { name: 'note', label: 'Keterangan', type: 'text', value: existing ? existing.note : 'Tepat waktu' }
      ],
      onSubmit: function (vals) {
        const record = {
          id: isEdit ? existing.id : 'a' + Date.now(),
          date: vals.date,
          subject: vals.subject,
          session: vals.session.trim(),
          status: vals.status,
          note: vals.note.trim() || '-'
        };
        if (isEdit) {
          const idx = appState.attendances.findIndex(function (x) { return x.id === existing.id; });
          appState.attendances[idx] = record;
        } else {
          appState.attendances.unshift(record);
        }
        saveState();
        renderActiveRoute();
        showToast(isEdit ? 'Kehadiran diperbarui.' : 'Kehadiran dicatat.');
        return null;
      }
    });
    return;
  }

  if (entity === 'messages') {
    openCrudModal({
      title: isEdit ? 'Edit Pesan' : 'Tulis Pesan Baru',
      fields: [
        { name: 'sender', label: 'Pengirim / Penerima', type: 'text', value: existing ? existing.sender : '', placeholder: 'Nama guru atau staf', required: true },
        { name: 'role', label: 'Jabatan / Peran', type: 'text', value: existing ? existing.role : 'Guru Mata Pelajaran', required: true },
        { name: 'subject', label: 'Subjek Pesan', type: 'text', value: existing ? existing.subject : '', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['Belum Dibaca', 'Dibaca'], value: existing ? existing.status : 'Belum Dibaca', required: true },
        { name: 'body', label: 'Isi Pesan', type: 'textarea', value: existing ? existing.body : '', required: true }
      ],
      onSubmit: function (vals) {
        const record = {
          id: isEdit ? existing.id : 'msg' + Date.now(),
          sender: vals.sender.trim(),
          role: vals.role.trim(),
          subject: vals.subject.trim(),
          date: isEdit ? existing.date : '2026-12-25 11:30',
          status: vals.status,
          body: vals.body.trim()
        };
        if (isEdit) {
          const idx = appState.messages.findIndex(function (x) { return x.id === existing.id; });
          appState.messages[idx] = record;
        } else {
          appState.messages.unshift(record);
        }
        saveState();
        updateNavAndNotifBadges();
        renderActiveRoute();
        showToast(isEdit ? 'Pesan diperbarui.' : 'Pesan berhasil dikirim.');
        return null;
      }
    });
    return;
  }

  if (entity === 'alerts') {
    openCrudModal({
      title: isEdit ? 'Edit Peringatan' : 'Buat Peringatan Baru',
      fields: [
        { name: 'title', label: 'Judul Peringatan', type: 'text', value: existing ? existing.title : '', required: true },
        { name: 'category', label: 'Kategori', type: 'select', options: ['Akademik', 'Tugas', 'Jadwal', 'Kehadiran', 'Info'], value: existing ? existing.category : 'Akademik', required: true },
        { name: 'priority', label: 'Prioritas', type: 'select', options: ['Tinggi', 'Sedang', 'Rendah'], value: existing ? existing.priority : 'Sedang', required: true },
        { name: 'detail', label: 'Rincian Pengumuman', type: 'textarea', value: existing ? existing.detail : '', required: true }
      ],
      onSubmit: function (vals) {
        const record = {
          id: isEdit ? existing.id : 'al' + Date.now(),
          title: vals.title.trim(),
          category: vals.category,
          priority: vals.priority,
          date: isEdit ? existing.date : '2026-12-25 11:35',
          read: isEdit ? existing.read : false,
          detail: vals.detail.trim()
        };
        if (isEdit) {
          const idx = appState.alerts.findIndex(function (x) { return x.id === existing.id; });
          appState.alerts[idx] = record;
        } else {
          appState.alerts.unshift(record);
        }
        saveState();
        updateNavAndNotifBadges();
        renderActiveRoute();
        showToast(isEdit ? 'Peringatan diperbarui.' : 'Peringatan baru ditambahkan.');
        return null;
      }
    });
  }
}

function openEntityDetail(entity, id) {
  const list = appState[entity] || [];
  const item = list.find(function (x) { return x.id === id; });
  if (!item) return;

  // Mark message/alert as read when viewed
  if (entity === 'messages' && item.status === 'Belum Dibaca') {
    item.status = 'Dibaca';
    saveState();
    updateNavAndNotifBadges();
    renderActiveRoute();
  }
  if (entity === 'alerts' && !item.read) {
    item.read = true;
    saveState();
    updateNavAndNotifBadges();
    renderActiveRoute();
  }

  const labelMap = {
    subject: 'Mata Pelajaran', unit: 'Materi / Unit', score: 'Skor', teacher: 'Pengajar',
    date: 'Tanggal / Waktu', status: 'Status', note: 'Catatan', day: 'Hari',
    start: 'Jam Mulai', end: 'Jam Selesai', room: 'Ruangan', topic: 'Topik',
    title: 'Judul', type: 'Kategori', dueDate: 'Tenggat', priority: 'Prioritas',
    description: 'Deskripsi', session: 'Sesi', sender: 'Pengirim', role: 'Peran',
    body: 'Isi Pesan', category: 'Kategori', detail: 'Rincian'
  };

  const rowsHtml = Object.keys(item).filter(function (k) { return k !== 'id' && k !== 'badge' && k !== 'read'; }).map(function (k) {
    return `
      <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
        <p class="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">${escapeHtml(labelMap[k] || k)}</p>
        <p class="text-xs font-semibold text-slate-800 mt-1 leading-relaxed">${escapeHtml(item[k])}</p>
      </div>`;
  }).join('');

  const footerHtml = `
    <button type="button" id="drawer-edit-btn" class="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold">Edit Data</button>
    <button type="button" id="drawer-delete-btn" class="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold">Hapus</button>
  `;

  openDetailDrawer(
    ROUTE_TITLES[entity] || 'Detail',
    item.title || item.subject || item.sender || 'Rincian',
    rowsHtml,
    footerHtml
  );

  const editBtn = document.getElementById('drawer-edit-btn');
  if (editBtn) editBtn.onclick = function () { closeDetailDrawer(); openEntityForm(entity, id); };
  const delBtn = document.getElementById('drawer-delete-btn');
  if (delBtn) delBtn.onclick = function () { closeDetailDrawer(); confirmDeleteEntity(entity, id); };
}

function confirmDeleteEntity(entity, id) {
  openConfirm('Hapus Data Ini?', 'Data yang dihapus akan hilang dari daftar dan memperbarui grafik terkait.', function () {
    appState[entity] = (appState[entity] || []).filter(function (x) { return x.id !== id; });
    saveState();
    updateRightSidebar(false);
    renderActiveRoute();
    showToast('Data berhasil dihapus.', 'info');
  });
}

function cycleEntityStatus(entity, id) {
  const list = appState[entity] || [];
  const item = list.find(function (x) { return x.id === id; });
  if (!item) return;
  const cycles = {
    marks: ['Lulus', 'Sempurna', 'Remedial'],
    attendances: ['Hadir', 'Izin', 'Sakit', 'Alpha'],
    homeworks: ['Belum Dimulai', 'Berlangsung', 'Selesai'],
    messages: ['Belum Dibaca', 'Dibaca'],
    alerts: ['Tinggi', 'Sedang', 'Rendah']
  };
  const field = entity === 'alerts' ? 'priority' : 'status';
  const seq = cycles[entity];
  if (!seq) return;
  const nextIdx = (seq.indexOf(item[field]) + 1) % seq.length;
  item[field] = seq[nextIdx];
  saveState();
  updateRightSidebar(false);
  renderActiveRoute();
  showToast(`Status diubah menjadi "${item[field]}"`, 'info');
}

/* =====================================================================
   10. GLOBAL SEARCH HANDLER
===================================================================== */
function renderGlobalSearch(query) {
  const resEl = document.getElementById('global-search-results');
  if (!resEl) return;
  const q = (query || '').trim().toLowerCase();
  if (!q) {
    resEl.innerHTML = '<p class="py-4 text-center text-slate-400">Ketik kata kunci untuk mencari di seluruh portal.</p>';
    return;
  }
  const hits = [];
  appState.marks.forEach(function (m) {
    if ((m.subject + ' ' + m.unit).toLowerCase().includes(q)) hits.push({ route: 'marks', entity: 'marks', id: m.id, title: m.subject + ' — ' + m.unit, meta: 'Nilai: ' + m.score });
  });
  appState.homeworks.forEach(function (h) {
    if ((h.title + ' ' + h.subject).toLowerCase().includes(q)) hits.push({ route: 'homeworks', entity: 'homeworks', id: h.id, title: h.title, meta: h.type + ' • ' + h.dueDate });
  });
  appState.timetable.forEach(function (t) {
    if ((t.subject + ' ' + t.room + ' ' + t.day).toLowerCase().includes(q)) hits.push({ route: 'timetable', entity: 'timetable', id: t.id, title: t.subject + ' (' + t.day + ')', meta: t.start + ' • Ruang ' + t.room });
  });
  appState.messages.forEach(function (m) {
    if ((m.sender + ' ' + m.subject).toLowerCase().includes(q)) hits.push({ route: 'messages', entity: 'messages', id: m.id, title: m.subject, meta: 'Pesan dari ' + m.sender });
  });

  if (!hits.length) {
    resEl.innerHTML = '<p class="py-5 text-center text-slate-400">Tidak ditemukan hasil untuk "' + escapeHtml(query) + '".</p>';
    return;
  }
  resEl.innerHTML = hits.slice(0, 8).map(function (h) {
    return `
      <button type="button" data-search-jump="${h.route}" data-search-entity="${h.entity}" data-search-id="${escapeHtml(h.id)}" class="w-full text-left py-2.5 px-2 hover:bg-brand-50 rounded-xl transition-colors flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="font-semibold text-slate-800 truncate">${escapeHtml(h.title)}</p>
          <p class="text-[10.5px] text-slate-400">${escapeHtml(h.meta)}</p>
        </div>
        <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 text-brand-500 shrink-0"></i>
      </button>`;
  }).join('');
  refreshIcons();
}

/* =====================================================================
   11. EVENT LISTENERS & DELEGATION
===================================================================== */
function closeAllPopovers() {
  ['global-search-panel', 'notif-panel', 'profile-dropdown'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
}

function toggleMobileSidebar(open) {
  const sb = document.getElementById('left-sidebar');
  const bd = document.getElementById('mobile-sidebar-backdrop');
  if (!sb || !bd) return;
  sb.classList.toggle('-translate-x-full', !open);
  bd.classList.toggle('hidden', !open);
}

function toggleMobileProfile(open) {
  const rs = document.getElementById('right-sidebar');
  const bd = document.getElementById('mobile-profile-backdrop');
  if (!rs || !bd) return;
  rs.classList.toggle('translate-x-full', !open);
  bd.classList.toggle('hidden', !open);
}

function resetAllToDefault() {
  openConfirm('Reset Semua Data?', 'Seluruh perubahan yang Anda buat akan dikembalikan ke data awal Heroes.', function () {
    appState = createDemoData();
    saveState();
    uiState.chartCrossFilterSubject = null;
    updateRightSidebar(true);
    renderActiveRoute();
    showToast('Data berhasil dikembalikan ke pengaturan awal.', 'success');
  }, 'Ya, Reset Data');
}

function bindGlobalEvents() {
  // Sidebar Navigation
  document.getElementById('sidebar-nav').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-route]');
    if (!btn) return;
    uiState.activeRoute = btn.getAttribute('data-route');
    toggleMobileSidebar(false);
    closeAllPopovers();
    renderActiveRoute();
    const sc = document.getElementById('main-scroll-area');
    if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('brand-logo-btn').addEventListener('click', function () {
    uiState.activeRoute = 'dashboard';
    renderActiveRoute();
  });

  // Mobile drawers
  document.getElementById('open-mobile-sidebar').addEventListener('click', function () { toggleMobileSidebar(true); });
  document.getElementById('close-mobile-sidebar').addEventListener('click', function () { toggleMobileSidebar(false); });
  document.getElementById('mobile-sidebar-backdrop').addEventListener('click', function () { toggleMobileSidebar(false); });

  document.getElementById('open-mobile-profile').addEventListener('click', function () { toggleMobileProfile(true); });
  document.getElementById('close-mobile-profile').addEventListener('click', function () { toggleMobileProfile(false); });
  document.getElementById('mobile-profile-backdrop').addEventListener('click', function () { toggleMobileProfile(false); });

  // Topbar Search Popover
  const searchBtn = document.getElementById('global-search-btn');
  const searchPanel = document.getElementById('global-search-panel');
  const searchInput = document.getElementById('global-search-input');
  const searchClear = document.getElementById('global-search-clear');

  searchBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    const isHidden = searchPanel.classList.contains('hidden');
    closeAllPopovers();
    if (isHidden) {
      searchPanel.classList.remove('hidden');
      setTimeout(function () { searchInput.focus(); }, 40);
    }
  });

  searchInput.addEventListener('input', function () {
    searchClear.classList.toggle('hidden', !this.value);
    renderGlobalSearch(this.value);
  });

  searchClear.addEventListener('click', function () {
    searchInput.value = '';
    this.classList.add('hidden');
    renderGlobalSearch('');
    searchInput.focus();
  });

  document.getElementById('global-search-results').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-search-jump]');
    if (!btn) return;
    const route = btn.getAttribute('data-search-jump');
    const entity = btn.getAttribute('data-search-entity');
    const id = btn.getAttribute('data-search-id');
    closeAllPopovers();
    uiState.activeRoute = route;
    renderActiveRoute();
    openEntityDetail(entity, id);
  });

  // Notification Dropdown
  const notifBtn = document.getElementById('notif-bell-btn');
  const notifPanel = document.getElementById('notif-panel');
  notifBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    const isHidden = notifPanel.classList.contains('hidden');
    closeAllPopovers();
    if (isHidden) notifPanel.classList.remove('hidden');
  });

  document.getElementById('mark-all-notifs-btn').addEventListener('click', function () {
    appState.alerts.forEach(function (a) { a.read = true; });
    saveState();
    updateNavAndNotifBadges();
    if (uiState.activeRoute === 'alerts') renderActiveRoute();
    showToast('Semua notifikasi ditandai sudah dibaca.', 'info');
  });

  document.getElementById('view-all-alerts-btn').addEventListener('click', function () {
    closeAllPopovers();
    uiState.activeRoute = 'alerts';
    renderActiveRoute();
  });

  document.getElementById('notif-list').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-notif-id]');
    if (!btn) return;
    const id = btn.getAttribute('data-notif-id');
    closeAllPopovers();
    openEntityDetail('alerts', id);
  });

  // Profile Dropdown
  ['profile-menu-btn', 'profile-name-trigger'].forEach(function (id) {
    document.getElementById(id).addEventListener('click', function (e) {
      e.stopPropagation();
      const dd = document.getElementById('profile-dropdown');
      const isHidden = dd.classList.contains('hidden');
      closeAllPopovers();
      if (isHidden) dd.classList.remove('hidden');
    });
  });

  document.getElementById('profile-dropdown').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-profile-action]');
    if (!btn) return;
    const act = btn.getAttribute('data-profile-action');
    closeAllPopovers();
    toggleMobileProfile(false);
    if (act === 'reset') {
      resetAllToDefault();
    } else {
      uiState.activeRoute = act;
      renderActiveRoute();
    }
  });

  // Stat cards click navigation
  document.querySelectorAll('[data-stat-nav]').forEach(function (card) {
    card.addEventListener('click', function () {
      uiState.activeRoute = card.getAttribute('data-stat-nav');
      toggleMobileProfile(false);
      renderActiveRoute();
    });
  });

  // Close popovers on outside click
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#global-search-panel') && !e.target.closest('#global-search-btn')) {
      document.getElementById('global-search-panel').classList.add('hidden');
    }
    if (!e.target.closest('#notif-panel') && !e.target.closest('#notif-bell-btn')) {
      document.getElementById('notif-panel').classList.add('hidden');
    }
    if (!e.target.closest('#profile-dropdown') && !e.target.closest('#profile-menu-btn') && !e.target.closest('#profile-name-trigger')) {
      document.getElementById('profile-dropdown').classList.add('hidden');
    }
  });

  // Escape key & Ctrl+K shortcut
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAllPopovers();
      closeCrudModal();
      closeDetailDrawer();
      closeConfirm();
      toggleMobileSidebar(false);
      toggleMobileProfile(false);
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      closeAllPopovers();
      searchPanel.classList.remove('hidden');
      searchInput.focus();
    }
  });

  // CRUD Modal events
  document.getElementById('crud-modal-close').addEventListener('click', closeCrudModal);
  document.getElementById('crud-modal-cancel').addEventListener('click', closeCrudModal);
  document.getElementById('crud-modal').addEventListener('click', function (e) {
    if (e.target === this) closeCrudModal();
  });
  document.getElementById('crud-modal-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!activeCrudConfig) return;
    const formData = new FormData(this);
    const values = {};
    let hasErr = false;

    // Clear previous errors
    this.querySelectorAll('[data-error-for]').forEach(function (el) {
      el.classList.add('hidden');
      el.textContent = '';
    });

    activeCrudConfig.fields.forEach(function (f) {
      const v = (formData.get(f.name) || '').toString();
      values[f.name] = v;
      if (f.required && !v.trim()) {
        hasErr = true;
        const errEl = document.querySelector(`[data-error-for="${f.name}"]`);
        if (errEl) { errEl.textContent = `${f.label} wajib diisi.`; errEl.classList.remove('hidden'); }
      }
    });
    if (hasErr) return;

    const customErrors = activeCrudConfig.onSubmit(values);
    if (customErrors) {
      Object.keys(customErrors).forEach(function (k) {
        const errEl = document.querySelector(`[data-error-for="${k}"]`);
        if (errEl) { errEl.textContent = customErrors[k]; errEl.classList.remove('hidden'); }
      });
      return;
    }
    closeCrudModal();
  });

  // Detail Drawer events
  document.getElementById('detail-drawer-close').addEventListener('click', closeDetailDrawer);
  document.getElementById('detail-drawer').addEventListener('click', function (e) {
    if (e.target === this) closeDetailDrawer();
  });

  // Confirm Modal events
  document.getElementById('confirm-cancel').addEventListener('click', closeConfirm);
  document.getElementById('confirm-modal').addEventListener('click', function (e) {
    if (e.target === this) closeConfirm();
  });
  document.getElementById('confirm-ok').addEventListener('click', function () {
    const cb = confirmCallback;
    closeConfirm();
    if (typeof cb === 'function') cb();
  });

  // Delegated Main Container Events
  const mainContainer = document.getElementById('main-view-container');

  mainContainer.addEventListener('click', function (e) {
    // Timetable card click on Dashboard
    const classCard = e.target.closest('[data-class-id]');
    if (classCard) {
      openEntityDetail('timetable', classCard.getAttribute('data-class-id'));
      return;
    }

    // Latest Marks carousel arrows & circles
    if (e.target.closest('#marks-prev-btn')) {
      const len = Math.min(4, appState.marks.length);
      if (len > 0) {
        uiState.activeMarkIndex = (uiState.activeMarkIndex - 1 + len) % len;
        renderActiveRoute();
      }
      return;
    }
    if (e.target.closest('#marks-next-btn')) {
      const len = Math.min(4, appState.marks.length);
      if (len > 0) {
        uiState.activeMarkIndex = (uiState.activeMarkIndex + 1) % len;
        renderActiveRoute();
      }
      return;
    }
    const markBtn = e.target.closest('[data-mark-idx]');
    if (markBtn) {
      uiState.activeMarkIndex = Number(markBtn.getAttribute('data-mark-idx'));
      renderActiveRoute();
      return;
    }

    // Calendar navigation & filters
    if (e.target.closest('#cal-prev-month')) {
      uiState.calendarMonth--;
      if (uiState.calendarMonth < 0) { uiState.calendarMonth = 11; uiState.calendarYear--; }
      renderActiveRoute();
      return;
    }
    if (e.target.closest('#cal-next-month')) {
      uiState.calendarMonth++;
      if (uiState.calendarMonth > 11) { uiState.calendarMonth = 0; uiState.calendarYear++; }
      renderActiveRoute();
      return;
    }
    const calFilterBtn = e.target.closest('[data-cal-filter]');
    if (calFilterBtn) {
      uiState.calendarTypeFilter = calFilterBtn.getAttribute('data-cal-filter');
      renderActiveRoute();
      return;
    }
    const calDateBtn = e.target.closest('[data-cal-date]');
    if (calDateBtn) {
      const d = calDateBtn.getAttribute('data-cal-date');
      uiState.selectedCalendarDate = uiState.selectedCalendarDate === d ? null : d;
      renderActiveRoute();
      return;
    }
    if (e.target.closest('#close-cal-detail')) {
      uiState.selectedCalendarDate = null;
      renderActiveRoute();
      return;
    }

    // Chart timeframe switcher
    const tfBtn = e.target.closest('[data-chart-tf]');
    if (tfBtn) {
      uiState.chartTimeframe = tfBtn.getAttribute('data-chart-tf');
      renderActiveRoute();
      return;
    }

    // Clear chart cross-filter
    if (e.target.closest('[data-action="clear-cross-filter"]')) {
      uiState.chartCrossFilterSubject = null;
      renderActiveRoute();
      return;
    }

    // Timetable subpage day pills
    const dayPill = e.target.closest('[data-timetable-day-pill]');
    if (dayPill) {
      uiState.tables.timetable.filter = dayPill.getAttribute('data-timetable-day-pill');
      uiState.tables.timetable.page = 1;
      renderActiveRoute();
      return;
    }

    // Settings reset button
    if (e.target.closest('#settings-reset-data-btn')) {
      resetAllToDefault();
      return;
    }

    // Interactive Table actions
    const actBtn = e.target.closest('[data-table-action]');
    if (!actBtn) return;
    const action = actBtn.getAttribute('data-table-action');
    const tKey = actBtn.getAttribute('data-table-key');
    const entity = actBtn.getAttribute('data-entity');
    const id = actBtn.getAttribute('data-id');

    if (action === 'add') { openEntityForm(entity, null); return; }
    if (action === 'edit') { openEntityForm(entity, id); return; }
    if (action === 'view') { openEntityDetail(entity, id); return; }
    if (action === 'delete') { confirmDeleteEntity(entity, id); return; }
    if (action === 'cycle-status') { cycleEntityStatus(entity, id); return; }

    if (action === 'sort' && tKey) {
      const sk = actBtn.getAttribute('data-sort-key');
      const ts = uiState.tables[tKey];
      if (ts.sortKey === sk) ts.sortDir = ts.sortDir === 'asc' ? 'desc' : 'asc';
      else { ts.sortKey = sk; ts.sortDir = 'asc'; }
      renderActiveRoute();
      return;
    }

    if (action === 'page' && tKey) {
      uiState.tables[tKey].page = Number(actBtn.getAttribute('data-page')) || 1;
      renderActiveRoute();
      return;
    }

    if (action === 'reset-filter' && tKey) {
      uiState.tables[tKey].search = '';
      uiState.tables[tKey].filter = 'Semua';
      uiState.tables[tKey].page = 1;
      uiState.chartCrossFilterSubject = null;
      renderActiveRoute();
      return;
    }

    if (action === 'bulk-delete' && tKey) {
      const targetEntity = tKey === 'dashboard' ? 'marks' : tKey;
      const ids = uiState.tables[tKey].selected.slice();
      openConfirm(`Hapus ${ids.length} Data Terpilih?`, 'Semua data yang dicentang akan dihapus secara permanen.', function () {
        appState[targetEntity] = (appState[targetEntity] || []).filter(function (x) { return !ids.includes(x.id); });
        uiState.tables[tKey].selected = [];
        saveState();
        updateRightSidebar(false);
        renderActiveRoute();
        showToast(`${ids.length} data berhasil dihapus.`, 'info');
      });
      return;
    }

    if (action === 'bulk-status' && tKey) {
      const targetEntity = tKey === 'dashboard' ? 'marks' : tKey;
      const ids = uiState.tables[tKey].selected.slice();
      (appState[targetEntity] || []).forEach(function (item) {
        if (!ids.includes(item.id)) return;
        if (targetEntity === 'marks') item.status = 'Lulus';
        else if (targetEntity === 'attendances') item.status = 'Hadir';
        else if (targetEntity === 'homeworks') item.status = 'Selesai';
        else if (targetEntity === 'messages') item.status = 'Dibaca';
        else if (targetEntity === 'alerts') item.read = true;
      });
      uiState.tables[tKey].selected = [];
      saveState();
      updateRightSidebar(false);
      renderActiveRoute();
      showToast(`Status ${ids.length} data berhasil diperbarui.`, 'success');
    }
  });

  // Delegated change & input events (search, select, checkboxes, settings)
  mainContainer.addEventListener('input', function (e) {
    const inp = e.target.closest('[data-table-input="search"]');
    if (inp) {
      const tKey = inp.getAttribute('data-table-key');
      const cursorPos = inp.selectionStart;
      uiState.tables[tKey].search = inp.value;
      uiState.tables[tKey].page = 1;
      renderActiveRoute();
      const newInp = mainContainer.querySelector(`[data-table-input="search"][data-table-key="${tKey}"]`);
      if (newInp) { newInp.focus(); try { newInp.setSelectionRange(cursorPos, cursorPos); } catch (err) {} }
      return;
    }
    if (e.target.id === 'set-avatarUrl') {
      const prev = document.getElementById('settings-avatar-preview');
      if (prev) {
        prev.src = e.target.value.trim() || DEFAULT_AVATAR;
        prev.onerror = function () { this.onerror = null; this.src = createFallbackAvatarSvg(appState.profile.fullName); };
      }
    }
  });

  mainContainer.addEventListener('change', function (e) {
    if (e.target.id === 'dashboard-day-select') {
      uiState.selectedDay = e.target.value;
      renderActiveRoute();
      return;
    }
    const selFilter = e.target.closest('[data-table-input="filter"]');
    if (selFilter) {
      const tKey = selFilter.getAttribute('data-table-key');
      uiState.tables[tKey].filter = selFilter.value;
      uiState.tables[tKey].page = 1;
      renderActiveRoute();
      return;
    }
    const selPageSize = e.target.closest('[data-table-input="pagesize"]');
    if (selPageSize) {
      const tKey = selPageSize.getAttribute('data-table-key');
      uiState.tables[tKey].pageSize = Number(selPageSize.value) || 5;
      uiState.tables[tKey].page = 1;
      renderActiveRoute();
      return;
    }
    const rowCheck = e.target.closest('[data-table-action="select-row"]');
    if (rowCheck) {
      const tKey = rowCheck.getAttribute('data-table-key');
      const id = rowCheck.getAttribute('data-id');
      const arr = uiState.tables[tKey].selected;
      if (rowCheck.checked && !arr.includes(id)) arr.push(id);
      else if (!rowCheck.checked) uiState.tables[tKey].selected = arr.filter(function (x) { return x !== id; });
      renderActiveRoute();
      return;
    }
    const allCheck = e.target.closest('[data-table-action="select-all"]');
    if (allCheck) {
      const tKey = allCheck.getAttribute('data-table-key');
      const pageIds = (allCheck.getAttribute('data-page-ids') || '').split(',').filter(Boolean);
      if (allCheck.checked) {
        pageIds.forEach(function (id) {
          if (!uiState.tables[tKey].selected.includes(id)) uiState.tables[tKey].selected.push(id);
        });
      } else {
        uiState.tables[tKey].selected = uiState.tables[tKey].selected.filter(function (id) { return !pageIds.includes(id); });
      }
      renderActiveRoute();
      return;
    }
    const toggle = e.target.closest('[data-setting-toggle]');
    if (toggle) {
      const k = toggle.getAttribute('data-setting-toggle');
      appState.profile[k] = toggle.checked;
      saveState();
      showToast('Preferensi notifikasi disimpan.', 'success');
    }
  });

  mainContainer.addEventListener('submit', function (e) {
    if (e.target.id === 'settings-profile-form') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const fullName = (fd.get('fullName') || '').toString().trim();
      const role = (fd.get('role') || '').toString().trim();
      if (!fullName || !role) {
        showToast('Nama lengkap dan kelas wajib diisi.', 'error');
        return;
      }
      appState.profile.fullName = fullName;
      appState.profile.firstName = fullName.split(' ')[0];
      appState.profile.role = role;
      appState.profile.luckyNumber = Math.max(1, Number(fd.get('luckyNumber')) || 27);
      appState.profile.vacationDays = Math.max(1, Number(fd.get('vacationDays')) || 187);
      appState.profile.avatarUrl = (fd.get('avatarUrl') || '').toString().trim();
      saveState();
      updateRightSidebar(true);
      showToast('Profil siswa berhasil diperbarui!', 'success');
    }
  });
}

/* =====================================================================
   12. INITIALIZATION
===================================================================== */
function init() {
  bindGlobalEvents();
  updateRightSidebar(true);
  renderActiveRoute();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
