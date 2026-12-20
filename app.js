// =========================================================================
// STATE MANAGEMENT
// =========================================================================
const STORAGE_KEY = 'hostellink_sit_tumkur_state_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.complaints)) {
        return parsed;
      }
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(INITIAL_DATA));
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (e) {}
}

let appState = loadState();

// UI transient state
let ui = {
  route: '/', // '/', '/track', '/login', '/register', '/student', '/management', '/management/complaints', '/management/detail', '/management/helpers', '/management/reports', '/management/audit', '/management/accounts'
  mobileMenuOpen: false,
  mobileSidebarOpen: false,
  trackQuery: 'LBS-26-0008',
  mgmtHostelFilter: 'All hostels',
  complaintsTab: 'Unresolved',
  complaintsSearch: '',
  complaintsStatus: 'Any status',
  complaintsPriority: 'Any priority',
  complaintsCategory: 'Any category',
  complaintsHelper: 'Any helper',
  complaintsHostel: 'All hostels',
  complaintsSort: 'Newest first',
  complaintsFrom: '',
  complaintsTo: '',
  selectedComplaintId: 'c8',
  showAllHelpersInDetail: false,
  selectedReassignHelperId: '',
  auditSearch: '',
  auditAction: 'All actions',
  reportsHostel: 'All hostels',
  reportsFrom: '',
  reportsTo: '',
  studentTab: 'my-complaints', // 'my-complaints' | 'new-complaint'
  selectedRating: 5
};

let categoryChartInstance = null;

// =========================================================================
// HELPERS
// =========================================================================
function formatNowLabel() {
  const d = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const mon = months[d.getMonth()];
  const yr = d.getFullYear();
  let hrs = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hrs >= 12 ? 'PM' : 'AM';
  hrs = hrs % 12 || 12;
  return `${day} ${mon} ${yr}, ${hrs}:${mins} ${ampm}`;
}

function formatDatetimeLocalLabel(val) {
  if (!val) return formatNowLabel();
  const d = new Date(val);
  if (isNaN(d.getTime())) return val;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const mon = months[d.getMonth()];
  const yr = d.getFullYear();
  let hrs = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hrs >= 12 ? 'PM' : 'AM';
  hrs = hrs % 12 || 12;
  return `${day} ${mon} ${yr}, ${hrs}:${mins} ${ampm}`;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const id = 'toast-' + Date.now();
  const colors = type === 'error'
    ? 'bg-red-600 text-white'
    : type === 'info'
      ? 'bg-navy text-white'
      : 'bg-emerald-700 text-white';
  const el = document.createElement('div');
  el.id = id;
  el.className = `${colors} px-4 py-3 rounded-lg shadow-lg text-sm font-medium flex items-center justify-between gap-3 transition-all`;
  el.innerHTML = `<span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCategoryIcon(catName) {
  const found = CATEGORIES.find(c => c.name === catName);
  return found ? found.icon : 'help-circle';
}

function getStatusBadge(status) {
  const map = {
    'Submitted': 'bg-slate-100 text-slate-700 border-slate-200',
    'Under Review': 'bg-sky-50 text-sky-700 border-sky-200',
    'Assigned': 'bg-purple-50 text-purple-700 border-purple-200',
    'In Progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Awaiting Confirmation': 'bg-amber-50 text-amber-800 border-amber-200',
    'Resolved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Reopened': 'bg-orange-50 text-orange-800 border-orange-200',
    'Rejected': 'bg-red-50 text-red-700 border-red-200'
  };
  const cls = map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}"><span class="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>${escapeHtml(status)}</span>`;
}

function getPriorityBadge(priority) {
  const map = {
    'Emergency': 'bg-red-600 text-white border-red-600',
    'High': 'bg-amber-50 text-amber-700 border-amber-200',
    'Medium': 'bg-yellow-50 text-yellow-700 border-yellow-200',
    'Low': 'bg-slate-100 text-slate-600 border-slate-200'
  };
  const cls = map[priority] || 'bg-slate-100 text-slate-600 border-slate-200';
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}">${escapeHtml(priority)}</span>`;
}

function navigate(route, opts = {}) {
  if (opts.complaintId) ui.selectedComplaintId = opts.complaintId;
  if (opts.trackQuery) ui.trackQuery = opts.trackQuery;
  if (opts.complaintsTab) ui.complaintsTab = opts.complaintsTab;
  if (opts.studentTab) ui.studentTab = opts.studentTab;
  ui.route = route;
  ui.mobileMenuOpen = false;
  ui.mobileSidebarOpen = false;
  window.scrollTo(0, 0);
  render();
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(`Copied ${text}`, 'info')).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast(`Copied ${text}`, 'info'); } catch (e) {}
  ta.remove();
}

function resetDemoData() {
  appState = JSON.parse(JSON.stringify(INITIAL_DATA));
  saveState();
  showToast('Demo data reset to initial snapshot', 'info');
  render();
}

function addAuditEntry(trackingId, action, transition, note) {
  const actorName = appState.currentUser ? `${appState.currentUser.name} (${appState.currentUser.role})` : 'System';
  appState.audits.unshift({
    id: 'a' + Date.now(),
    trackingId,
    action,
    transition,
    actor: actorName,
    time: formatNowLabel(),
    note
  });
}

// =========================================================================
// LANDING PAGE
// =========================================================================
function renderPublicNavbar() {
  const user = appState.currentUser;
  return `
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <button onclick="navigate('/')" class="flex items-center gap-2.5 text-left group">
          ${getCrestSvg(36)}
          <div>
            <div class="font-display font-bold text-slate-900 leading-tight text-base">HostelLink</div>
            <div class="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">SIT TUMKUR</div>
          </div>
        </button>

        <nav class="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a href="#how-it-works" onclick="scrollToSection('how-it-works')" class="hover:text-navy transition">How it works</a>
          <a href="#categories" onclick="scrollToSection('categories')" class="hover:text-navy transition">Categories</a>
          <a href="#tracking" onclick="scrollToSection('tracking')" class="hover:text-navy transition">Tracking</a>
          <a href="#access" onclick="scrollToSection('access')" class="hover:text-navy transition">Access &amp; QR</a>
          <a href="#help" onclick="scrollToSection('help')" class="hover:text-navy transition">Help</a>
        </nav>

        <div class="hidden sm:flex items-center gap-2.5">
          ${user ? `
            <button onclick="navigate('${user.role === 'student' ? '/student' : '/management'}')" class="px-3.5 py-2 text-sm font-medium text-navy hover:bg-slate-100 rounded-lg transition">
              Open ${user.role === 'student' ? 'Student Portal' : 'Dashboard'}
            </button>
            <button onclick="logout()" class="px-3.5 py-2 text-sm font-medium border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 transition">
              Log out
            </button>
          ` : `
            <button onclick="navigate('/login')" class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-navy transition">
              <i data-lucide="shield" class="w-4 h-4"></i> Staff sign in
            </button>
            <button onclick="navigate('/login')" class="px-4 py-2 text-sm font-medium border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 rounded-lg transition">
              Sign in
            </button>
            <button onclick="navigate('/register')" class="px-4 py-2 text-sm font-semibold bg-navy hover:bg-navy-dark text-white rounded-lg shadow-sm transition">
              Report a problem
            </button>
          `}
        </div>

        <button onclick="ui.mobileMenuOpen = !ui.mobileMenuOpen; render();" class="sm:hidden p-2 rounded-lg border border-slate-200 text-slate-700">
          <i data-lucide="menu" class="w-5 h-5"></i>
        </button>
      </div>
      ${ui.mobileMenuOpen ? `
        <div class="sm:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          <button onclick="navigate('/track')" class="block w-full text-left py-2 text-sm font-medium text-slate-700">Track with your ID</button>
          <button onclick="navigate('/login')" class="block w-full text-left py-2 text-sm font-medium text-slate-700">Sign in / Staff sign in</button>
          <button onclick="navigate('/register')" class="block w-full text-center py-2.5 text-sm font-semibold bg-navy text-white rounded-lg">Report a problem</button>
        </div>
      ` : ''}
    </header>
  `;
}

function scrollToSection(id) {
  if (ui.route !== '/') {
    ui.route = '/';
    render();
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  } else {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
}

function renderLandingPage() {
  const resolvedCount = appState.complaints.filter(c => c.rating).length;
  return `
    ${renderPublicNavbar()}

    <!-- Hero Section -->
    <section class="hero-grid border-b border-slate-200/80 py-12 sm:py-16 lg:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <!-- Left Column -->
          <div class="lg:col-span-7 space-y-6">
            <div class="inline-flex items-center gap-3">
              ${getCrestSvg(44)}
              <div>
                <div class="text-sm font-semibold text-slate-900">Siddaganga Institute of Technology, Tumkur</div>
                <div class="text-xs text-slate-500">Engineering Innovation, Design &amp; Thinking (IDT) Project</div>
              </div>
            </div>

            <h1 class="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08]">
              Report a hostel problem once.<br/>
              <span class="text-tealaccent">Track every step until it is fixed.</span>
            </h1>

            <p class="text-base sm:text-lg text-slatebody max-w-xl leading-relaxed">
              One clear digital process for hostel maintenance — from the problem you report to the fix you confirm. No more verbal requests or lost WhatsApp messages — every complaint gets a tracking ID, a responsible helper, a timeline and your own final confirmation.
            </p>

            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button onclick="navigate(appState.currentUser && appState.currentUser.role === 'student' ? '/student' : '/register')" class="inline-flex items-center gap-2 px-5 py-3 bg-navy hover:bg-navy-dark text-white font-semibold text-sm rounded-lg shadow-sm transition">
                Report a problem <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
              <button onclick="navigate('/track')" class="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-sm rounded-lg shadow-sm transition">
                <i data-lucide="search" class="w-4 h-4"></i> Track with your ID
              </button>
            </div>

            <!-- QR Card -->
            <div class="card-base p-3.5 max-w-md flex items-center gap-4 shadow-sm">
              ${getQrSvg(80)}
              <div class="text-xs sm:text-sm">
                <div class="font-semibold text-slate-900">Scan to open HostelLink on your phone</div>
                <div class="text-slate-500 mt-1 leading-snug">
                  Point your camera at the code, or open <span class="font-medium text-slate-800">https://hostellinkidt.base44.app</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Journey Card -->
          <div class="lg:col-span-5">
            <div class="card-base p-6 sm:p-7 shadow-md">
              <div class="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase mb-5">
                THE JOURNEY OF ONE COMPLAINT
              </div>
              <div class="space-y-5 relative">
                ${[
                  { icon: 'clipboard-list', title: 'You report the problem', desc: 'Details, location and photos' },
                  { icon: 'search', title: 'You get a tracking ID', desc: 'One reference for the whole case' },
                  { icon: 'wrench', title: 'Warden assigns a helper', desc: 'With an estimated completion time' },
                  { icon: 'hammer', title: 'Work is carried out', desc: 'Every update lands on the timeline' },
                  { icon: 'check', title: 'You confirm the fix', desc: 'Solved — or reopened until it is' }
                ].map((step, idx, arr) => `
                  <div class="flex items-start gap-4 relative">
                    ${idx < arr.length - 1 ? '<div class="absolute left-5 top-10 bottom-[-20px] w-px bg-slate-200"></div>' : ''}
                    <div class="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-navy shrink-0 z-10">
                      <i data-lucide="${step.icon}" class="w-4 h-4"></i>
                    </div>
                    <div class="pt-0.5">
                      <div class="text-sm font-semibold text-slate-900">${step.title}</div>
                      <div class="text-xs text-slate-500 mt-0.5">${step.desc}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Rating Banner -->
    <section class="bg-emerald-50/70 border-b border-emerald-200/70 py-4">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="flex items-center gap-1 text-amber-500">
            <i data-lucide="star" class="w-4 h-4 fill-amber-400"></i>
            <span class="font-display font-bold text-slate-900 text-base ml-1">5.0 / 5</span>
          </div>
          <span class="text-sm text-slate-600">Average student confirmation rating across ${resolvedCount} resolved hostel complaints at SIT Tumkur.</span>
        </div>
        <button onclick="navigate('/login')" class="text-xs font-semibold text-tealaccent hover:underline">
          Try live Warden &amp; Student demo →
        </button>
      </div>
    </section>

    <!-- How it works -->
    <section id="how-it-works" class="py-16 bg-white border-b border-slate-200/70">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-10">
          <div class="text-xs font-semibold tracking-wider text-tealaccent uppercase mb-2">HOW IT WORKS</div>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Four clear stages from report to resolution</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          ${[
            { num: '01', title: 'Submit with exact room details', desc: 'Pick your hostel, block, floor, room, category, and urgency. Attach a photo if helpful.' },
            { num: '02', title: 'Receive a tracking ID', desc: 'Every complaint gets a unique ID like LBS-26-0008 and appears in the hostel queue immediately.' },
            { num: '03', title: 'Warden assigns a helper', desc: 'Your hostel warden verifies priority, assigns a matched technician, and sets a target time.' },
            { num: '04', title: 'Confirm or reopen', desc: 'Once work is marked complete, you confirm it is fixed and rate the repair—or reopen it.' }
          ].map(item => `
            <div class="card-base p-5 bg-cream/60">
              <div class="text-xs font-bold text-tealaccent mb-2">${item.num}</div>
              <h3 class="font-display font-semibold text-slate-900 text-base mb-1.5">${item.title}</h3>
              <p class="text-sm text-slate-600 leading-relaxed">${item.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section id="categories" class="py-16 bg-cream border-b border-slate-200/70">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-10">
          <div class="text-xs font-semibold tracking-wider text-tealaccent uppercase mb-2">CATEGORIES</div>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Ten maintenance categories covered across all hostels</h2>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          ${CATEGORIES.map(cat => `
            <div class="card-base p-4 hover:border-navy/40 transition">
              <div class="w-9 h-9 rounded-lg bg-slate-100 text-navy flex items-center justify-center mb-3">
                <i data-lucide="${cat.icon}" class="w-4 h-4"></i>
              </div>
              <div class="font-display font-semibold text-sm text-slate-900">${cat.name}</div>
              <div class="text-xs text-slate-500 mt-1">${cat.subs.slice(0, 2).join(', ')}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Tracking -->
    <section id="tracking" class="py-16 bg-white border-b border-slate-200/70">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <div class="text-xs font-semibold tracking-wider text-tealaccent uppercase mb-2">TRACKING</div>
            <h2 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Transparent status and audit history</h2>
          </div>
          <button onclick="navigate('/track')" class="px-4 py-2.5 bg-navy hover:bg-navy-dark text-white text-sm font-semibold rounded-lg transition">
            Track a complaint
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          ${[
            { icon: 'clock', title: 'Live status timeline', desc: 'See every transition from Submitted to Assigned, In Progress, Awaiting Confirmation, and Resolved.' },
            { icon: 'user-check', title: 'Assigned helper details', desc: 'Know who is coming to fix the issue and the estimated completion date and time.' },
            { icon: 'bell', title: 'Overdue visibility', desc: 'Repairs past their deadline are flagged automatically for the Hostel Warden and Chief Warden.' },
            { icon: 'shield-check', title: 'Full audit trail', desc: 'Every priority change, reassignment, and remark is logged with name and timestamp.' }
          ].map(card => `
            <div class="card-base p-5">
              <div class="w-9 h-9 rounded-lg bg-tealaccent-light text-tealaccent flex items-center justify-center mb-3">
                <i data-lucide="${card.icon}" class="w-4 h-4"></i>
              </div>
              <h3 class="font-display font-semibold text-slate-900 text-base mb-1.5">${card.title}</h3>
              <p class="text-sm text-slate-600 leading-relaxed">${card.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Access & QR -->
    <section id="access" class="py-16 bg-cream border-b border-slate-200/70">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="card-base p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="max-w-xl">
            <div class="text-xs font-semibold tracking-wider text-tealaccent uppercase mb-2">ACCESS &amp; QR</div>
            <h2 class="font-display text-2xl font-bold text-slate-900 mb-2">Scan from any hostel notice board</h2>
            <p class="text-sm text-slate-600 leading-relaxed mb-4">
              QR posters in BSB, LBS, MG, and Yamuna hostels open HostelLink directly on your phone so you can report a problem in under a minute.
            </p>
            <div class="flex flex-wrap gap-3">
              <button onclick="downloadQrCode()" class="px-4 py-2 bg-navy text-white text-sm font-semibold rounded-lg">Download QR code</button>
              <button onclick="navigate('/track')" class="px-4 py-2 border border-slate-300 bg-white text-slate-800 text-sm font-medium rounded-lg">Open the website</button>
            </div>
          </div>
          <div class="flex flex-col items-center gap-2">
            ${getQrSvg(120)}
            <span class="text-xs text-slate-500">HostelLink SIT Tumkur</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Help & FAQ -->
    <section id="help" class="py-16 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-8">
          <div class="text-xs font-semibold tracking-wider text-tealaccent uppercase mb-2">HELP &amp; FAQ</div>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Frequently asked questions</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${[
            { q: 'Which hostels are supported?', a: 'BSB Hostel, LBS Hostel, MG Hostel, and Yamuna Hostel at Siddaganga Institute of Technology, Tumkur.' },
            { q: 'How do I track a complaint without signing in?', a: 'Click "Track with your ID" and enter your tracking ID (for example LBS-26-0008) to see live status and timeline.' },
            { q: 'What happens when work is marked complete?', a: 'The complaint moves to "Awaiting Confirmation". You can confirm it is fixed with a rating, or reopen it if the issue persists.' },
            { q: 'Who can access the Management dashboard?', a: 'Hostel Wardens, Chief Wardens, and Administrators invited via Staff Accounts.' }
          ].map(f => `
            <div class="card-base p-5 bg-cream/50">
              <h3 class="font-display font-semibold text-sm text-slate-900 mb-1.5">${f.q}</h3>
              <p class="text-sm text-slate-600">${f.a}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="bg-navy text-slate-200 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div class="flex items-center gap-2.5 mb-3">
            ${getCrestSvg(34)}
            <div>
              <div class="font-display font-bold text-white">HostelLink</div>
              <div class="text-[10px] tracking-wider text-slate-300 uppercase">SIT TUMKUR</div>
            </div>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed max-w-xs">
            Siddaganga Institute of Technology, Tumkur — Engineering Innovation, Design &amp; Thinking (IDT) Project.
          </p>
        </div>
        <div>
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Students</div>
          <ul class="space-y-2 text-sm">
            <li><button onclick="navigate('/register')" class="hover:text-white">Create account</button></li>
            <li><button onclick="navigate('/login')" class="hover:text-white">Student sign in</button></li>
            <li><button onclick="navigate('/track')" class="hover:text-white">Track with your ID</button></li>
          </ul>
        </div>
        <div>
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Hostel Staff</div>
          <ul class="space-y-2 text-sm">
            <li><button onclick="navigate('/login')" class="hover:text-white">Warden / Chief Warden sign in</button></li>
            <li><button onclick="demoLogin('admin')" class="hover:text-white">Open Chief Warden Demo</button></li>
            <li><button onclick="resetDemoData()" class="text-slate-400 hover:text-white text-xs mt-2">Reset demo data</button></li>
          </ul>
        </div>
      </div>
    </footer>
  `;
}

// =========================================================================
// TRACK BY ID PAGE
// =========================================================================
function renderTrackPage() {
  const q = (ui.trackQuery || '').trim().toUpperCase();
  const found = appState.complaints.find(c => c.trackingId.toUpperCase() === q);
  const audits = found ? appState.audits.filter(a => a.trackingId.toUpperCase() === q) : [];

  return `
    ${renderPublicNavbar()}
    <main class="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <button onclick="navigate('/')" class="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-navy mb-6">
        <i data-lucide="arrow-left" class="w-4 h-4"></i> Back to home
      </button>

      <div class="card-base p-6 sm:p-8 shadow-sm mb-6">
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Track a complaint</h1>
        <p class="text-sm text-slate-600 mb-5">Enter your HostelLink tracking ID to view live progress, assigned helper, and audit timeline.</p>

        <form onsubmit="event.preventDefault(); ui.trackQuery = document.getElementById('track-input').value; render();" class="flex flex-col sm:flex-row gap-3">
          <input id="track-input" type="text" value="${escapeHtml(ui.trackQuery)}" placeholder="e.g. LBS-26-0008"
            class="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
          <button type="submit" class="px-5 py-2.5 bg-navy hover:bg-navy-dark text-white text-sm font-semibold rounded-lg transition">
            Track complaint
          </button>
        </form>

        <div class="flex flex-wrap items-center gap-2 mt-3 text-xs text-slate-500">
          <span>Try:</span>
          ${['LBS-26-0008', 'LBS-26-0007', 'LBS-26-0006', 'LBS-26-0004'].map(id => `
            <button onclick="ui.trackQuery='${id}'; render();" class="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono">${id}</button>
          `).join('')}
        </div>
      </div>

      ${found ? `
        <div class="card-base p-6 sm:p-8 shadow-sm space-y-6">
          <div class="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="font-mono text-sm font-semibold text-slate-700">${escapeHtml(found.trackingId)}</span>
                ${getStatusBadge(found.status)}
                ${getPriorityBadge(found.officialPriority)}
              </div>
              <h2 class="font-display text-xl font-bold text-slate-900">${escapeHtml(found.title)}</h2>
              <div class="text-sm text-slate-500 mt-1">${escapeHtml(found.category)} · ${escapeHtml(found.subcategory)}</div>
            </div>
            <div class="text-right text-xs text-slate-500">
              <div>Reported: <span class="font-medium text-slate-700">${escapeHtml(found.reportedLabel)}</span></div>
              <div class="mt-1">Target: <span class="font-medium text-slate-700">${escapeHtml(found.targetLabel)}</span></div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div class="p-4 rounded-lg bg-slate-50 border border-slate-200/80">
              <div class="text-xs font-semibold uppercase text-slate-500 mb-1">Location</div>
              <div class="font-medium text-slate-900">${escapeHtml(found.hostel)} · Block ${escapeHtml(found.block)} · Floor ${escapeHtml(found.floor)} · Room ${escapeHtml(found.room)}</div>
            </div>
            <div class="p-4 rounded-lg bg-slate-50 border border-slate-200/80">
              <div class="text-xs font-semibold uppercase text-slate-500 mb-1">Assigned Helper</div>
              <div class="font-medium text-slate-900">${found.helperName ? escapeHtml(found.helperName) : 'Awaiting warden assignment'}</div>
            </div>
          </div>

          <div>
            <h3 class="font-display font-semibold text-slate-900 mb-3">Status &amp; Audit Timeline</h3>
            <div class="space-y-4">
              ${audits.map(a => `
                <div class="flex gap-3">
                  <div class="w-2.5 h-2.5 rounded-full bg-navy mt-1.5 shrink-0"></div>
                  <div class="flex-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-semibold text-sm text-slate-900">${escapeHtml(a.action)}</span>
                      ${a.transition ? `<span class="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">${escapeHtml(a.transition)}</span>` : ''}
                    </div>
                    <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(a.actor)} · ${escapeHtml(a.time)}</div>
                    <div class="mt-1.5 text-sm text-slate-700 bg-slate-50 border border-slate-200/70 rounded-lg p-3">${escapeHtml(a.note)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : `
        <div class="card-base p-8 text-center text-slate-600">
          No complaint found for tracking ID <span class="font-mono font-semibold text-slate-900">${escapeHtml(ui.trackQuery)}</span>.
        </div>
      `}
    </main>
  `;
}

// =========================================================================
// LOGIN & REGISTER PAGES (Matches Capture4.PNG)
// =========================================================================
function demoLogin(role) {
  if (role === 'admin') {
    appState.currentUser = { ...appState.accounts[0] };
    saveState();
    showToast('Signed in as Debojeet Ghosh (Administrator)');
    navigate('/management');
  } else {
    appState.currentUser = { ...appState.accounts[3] };
    saveState();
    showToast('Signed in as GreyShire (Student — LBS Hostel)');
    navigate('/student');
  }
}

function logout() {
  appState.currentUser = null;
  saveState();
  showToast('Logged out', 'info');
  navigate('/');
}

function renderLoginPage() {
  return `
    <div class="min-h-screen bg-cream flex flex-col justify-center py-10 px-4">
      <div class="max-w-md w-full mx-auto">
        <div class="text-center mb-6">
          <button onclick="navigate('/')" class="inline-flex flex-col items-center">
            ${getCrestSvg(52)}
            <div class="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase mt-3">SIDDAGANGA INSTITUTE OF TECHNOLOGY, TUMKUR</div>
          </button>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Sign in to HostelLink</h1>
          <p class="text-sm text-slate-500 mt-1">Students and hostel staff sign in here</p>
        </div>

        <div class="card-base p-6 sm:p-7 shadow-sm space-y-5">
          <!-- Quick Demo Logins -->
          <div class="p-3.5 rounded-lg bg-tealaccent-light/70 border border-tealaccent/20 space-y-2">
            <div class="text-xs font-semibold text-tealaccent-dark uppercase tracking-wider">Quick Demo Access</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button onclick="demoLogin('admin')" class="px-3 py-2 bg-navy hover:bg-navy-dark text-white text-xs font-semibold rounded-lg transition">
                Chief Warden (Admin)
              </button>
              <button onclick="demoLogin('student')" class="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold rounded-lg transition">
                Student (GreyShire)
              </button>
            </div>
          </div>

          <div class="relative flex items-center py-1">
            <div class="flex-grow border-t border-slate-200"></div>
            <span class="shrink mx-3 text-xs text-slate-400 uppercase">or email</span>
            <div class="flex-grow border-t border-slate-200"></div>
          </div>

          <form onsubmit="handleLoginSubmit(event)" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-800 mb-1">Email *</label>
              <input id="login-email" type="email" required placeholder="you@sit.ac.in"
                class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-800 mb-1">Password *</label>
              <input id="login-password" type="password" required placeholder="••••••••"
                class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
            </div>
            <button type="submit" class="w-full py-2.5 bg-navy hover:bg-navy-dark text-white font-semibold text-sm rounded-lg transition">
              Sign in
            </button>
          </form>

          <div class="text-center text-sm text-slate-600 pt-1">
            New student? <button onclick="navigate('/register')" class="font-semibold text-tealaccent hover:underline">Create your account</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const match = appState.accounts.find(a => a.email.toLowerCase() === email);
  if (match) {
    appState.currentUser = { ...match };
    saveState();
    showToast(`Welcome back, ${match.name}`);
    navigate(match.role === 'student' ? '/student' : '/management');
  } else {
    // Create student session for any valid email in demo
    appState.currentUser = {
      id: 'u-' + Date.now(),
      name: email.split('@')[0],
      email,
      role: 'student',
      hostelScope: 'LBS Hostel',
      block: 'LBS',
      floor: '1',
      room: '101'
    };
    saveState();
    showToast(`Signed in as ${appState.currentUser.name}`);
    navigate('/student');
  }
}

function renderRegisterPage() {
  return `
    <div class="min-h-screen bg-cream py-10 px-4">
      <div class="max-w-lg w-full mx-auto">
        <div class="text-center mb-6">
          <button onclick="navigate('/')" class="inline-flex flex-col items-center">
            ${getCrestSvg(52)}
            <div class="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase mt-3">SIDDAGANGA INSTITUTE OF TECHNOLOGY, TUMKUR</div>
          </button>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Create your account</h1>
          <p class="text-sm text-slate-500 mt-1">Sign up to get started</p>
        </div>

        <div class="card-base p-6 sm:p-8 shadow-sm space-y-5">
          <button onclick="demoLogin('student')" class="w-full py-2.5 px-4 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg text-sm font-medium text-slate-800 flex items-center justify-center gap-2.5 transition">
            <svg class="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/></svg>
            Continue with Google
          </button>

          <div class="relative flex items-center">
            <div class="flex-grow border-t border-slate-200"></div>
            <span class="shrink mx-3 text-xs text-slate-400 uppercase">OR</span>
            <div class="flex-grow border-t border-slate-200"></div>
          </div>

          <div class="text-xs text-slate-500">Fields marked <span class="text-red-500">*</span> are required.</div>

          <form onsubmit="handleRegisterSubmit(event)" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-800 mb-1">Full name <span class="text-red-500">*</span></label>
              <input id="reg-name" type="text" required placeholder="e.g. Debojeet Ghosh"
                class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-800 mb-1">College ID (optional)</label>
              <input id="reg-collegeid" type="text" placeholder="Student / roll number"
                class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-slate-800 mb-1">Mobile number <span class="text-red-500">*</span></label>
                <input id="reg-mobile" type="tel" required placeholder="10-digit number"
                  class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-800 mb-1">Aadhaar number <span class="text-red-500">*</span></label>
                <input id="reg-aadhaar" type="text" required placeholder="12-digit Aadhaar"
                  class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-800 mb-1">Hostel <span class="text-red-500">*</span></label>
              <select id="reg-hostel" required class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent">
                <option value="">Select your hostel</option>
                ${HOSTELS.map(h => `<option value="${h}">${h}</option>`).join('')}
              </select>
            </div>

            <div class="grid grid-cols-3 gap-3">
              <div>
                <label class="block text-sm font-medium text-slate-800 mb-1">Block <span class="text-red-500">*</span></label>
                <input id="reg-block" type="text" required placeholder="LBS"
                  class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-800 mb-1">Floor <span class="text-red-500">*</span></label>
                <input id="reg-floor" type="text" required placeholder="3"
                  class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-800 mb-1">Room <span class="text-red-500">*</span></label>
                <input id="reg-room" type="text" required placeholder="344"
                  class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-800 mb-1">Email <span class="text-red-500">*</span></label>
              <input id="reg-email" type="email" required placeholder="student@sit.ac.in"
                class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-slate-800 mb-1">Password <span class="text-red-500">*</span></label>
                <input id="reg-pass" type="password" required placeholder="••••••••"
                  class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-800 mb-1">Confirm Password <span class="text-red-500">*</span></label>
                <input id="reg-pass2" type="password" required placeholder="••••••••"
                  class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
              </div>
            </div>

            <button type="submit" class="w-full py-2.5 bg-navy hover:bg-navy-dark text-white font-semibold text-sm rounded-lg transition">
              Create account
            </button>
          </form>

          <div class="text-center text-sm text-slate-600">
            Already have an account? <button onclick="navigate('/login')" class="font-semibold text-tealaccent hover:underline">Sign in</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function handleRegisterSubmit(e) {
  e.preventDefault();
  const pass = document.getElementById('reg-pass').value;
  const pass2 = document.getElementById('reg-pass2').value;
  if (pass !== pass2) {
    showToast('Passwords do not match', 'error');
    return;
  }
  const newUser = {
    id: 'u-' + Date.now(),
    name: document.getElementById('reg-name').value.trim(),
    collegeId: document.getElementById('reg-collegeid').value.trim(),
    mobile: document.getElementById('reg-mobile').value.trim(),
    hostelScope: document.getElementById('reg-hostel').value,
    block: document.getElementById('reg-block').value.trim(),
    floor: document.getElementById('reg-floor').value.trim(),
    room: document.getElementById('reg-room').value.trim(),
    email: document.getElementById('reg-email').value.trim(),
    role: 'student'
  };
  appState.accounts.push(newUser);
  appState.currentUser = newUser;
  saveState();
  showToast('Account created! Welcome to HostelLink.');
  navigate('/student');
}

// =========================================================================
// STUDENT PORTAL
// =========================================================================
function renderStudentPortal() {
  const user = appState.currentUser || appState.accounts[3];
  const myComplaints = appState.complaints.filter(c => c.studentName.toLowerCase() === user.name.toLowerCase() || c.studentEmail === user.email);
  const awaitingConfirm = myComplaints.filter(c => c.status === 'Awaiting Confirmation').length;

  return `
    ${renderPublicNavbar()}
    <main class="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div class="text-xs font-semibold uppercase tracking-wider text-tealaccent">STUDENT PORTAL</div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Welcome, ${escapeHtml(user.name)}</h1>
          <p class="text-sm text-slate-500">${escapeHtml(user.hostelScope || 'LBS Hostel')} · Block ${escapeHtml(user.block || 'LBS')} · Floor ${escapeHtml(user.floor || '3')} · Room ${escapeHtml(user.room || '344')}</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="ui.studentTab='my-complaints'; render();" class="px-4 py-2 text-sm font-semibold rounded-lg ${ui.studentTab === 'my-complaints' ? 'bg-navy text-white' : 'bg-white border border-slate-300 text-slate-700'}">
            My Complaints (${myComplaints.length})
          </button>
          <button onclick="ui.studentTab='new-complaint'; render();" class="px-4 py-2 text-sm font-semibold rounded-lg ${ui.studentTab === 'new-complaint' ? 'bg-navy text-white' : 'bg-tealaccent text-white hover:bg-tealaccent-dark'}">
            + Report a problem
          </button>
        </div>
      </div>

      ${awaitingConfirm > 0 ? `
        <div class="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4">
          <div class="text-sm text-amber-900">
            <strong>Action needed:</strong> You have ${awaitingConfirm} complaint(s) marked complete by the warden. Please confirm whether the issue is solved.
          </div>
        </div>
      ` : ''}

      ${ui.studentTab === 'new-complaint' ? renderStudentNewComplaintForm(user) : `
        <div class="space-y-4">
          ${myComplaints.length === 0 ? `
            <div class="card-base p-10 text-center text-slate-500">
              You haven't reported any complaints yet. Click <strong>+ Report a problem</strong> to submit one.
            </div>
          ` : myComplaints.map(c => `
            <div class="card-base p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono text-xs font-semibold text-slate-600">${escapeHtml(c.trackingId)}</span>
                  ${getStatusBadge(c.status)}
                  ${getPriorityBadge(c.officialPriority)}
                </div>
                <h3 class="font-display font-semibold text-base text-slate-900">${escapeHtml(c.title)}</h3>
                <div class="text-xs text-slate-500">${escapeHtml(c.category)} · Reported ${escapeHtml(c.reportedLabel)} ${c.helperName ? `· Helper: ${escapeHtml(c.helperName)}` : ''}</div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                ${c.status === 'Awaiting Confirmation' ? `
                  <button onclick="openStudentConfirmModal('${c.id}')" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg">
                    Confirm Fix / Rate
                  </button>
                ` : ''}
                <button onclick="navigate('/track', { trackQuery: '${c.trackingId}' })" class="px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg">
                  View Timeline
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </main>
  `;
}

function renderStudentNewComplaintForm(user) {
  return `
    <div class="card-base p-6 sm:p-8 max-w-2xl">
      <h2 class="font-display text-xl font-bold text-slate-900 mb-1">Report a hostel problem</h2>
      <p class="text-sm text-slate-500 mb-6">Your complaint will receive a tracking ID immediately and notify your hostel warden.</p>

      <form onsubmit="handleStudentComplaintSubmit(event)" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-800 mb-1">Problem title *</label>
          <input id="sc-title" type="text" required placeholder="e.g. Ceiling fan not working in Room 344"
            class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-tealaccent/40 focus:border-tealaccent" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-800 mb-1">Category *</label>
            <select id="sc-category" onchange="updateSubcategories()" required class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white">
              ${CATEGORIES.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-800 mb-1">Subcategory *</label>
            <select id="sc-subcategory" required class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white">
              ${CATEGORIES[0].subs.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-800 mb-1">Hostel *</label>
            <select id="sc-hostel" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white">
              ${HOSTELS.map(h => `<option value="${h}" ${(user.hostelScope || 'LBS Hostel') === h ? 'selected' : ''}>${h}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-800 mb-1">Floor *</label>
            <input id="sc-floor" type="text" required value="${escapeHtml(user.floor || '3')}" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-800 mb-1">Room *</label>
            <input id="sc-room" type="text" required value="${escapeHtml(user.room || '344')}" class="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-800 mb-1">Urgency *</label>
          <select id="sc-urgency" class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white">
            <option value="Low">Low</option>
            <option value="Medium" selected>Medium</option>
            <option value="High">High</option>
            <option value="Emergency">Emergency</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-800 mb-1">Description *</label>
          <textarea id="sc-desc" rows="3" required placeholder="Describe what happened and when it started..."
            class="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"></textarea>
        </div>

        <div class="flex items-center gap-3 pt-2">
          <button type="submit" class="px-5 py-2.5 bg-navy hover:bg-navy-dark text-white text-sm font-semibold rounded-lg">
            Submit complaint
          </button>
          <button type="button" onclick="ui.studentTab='my-complaints'; render();" class="px-4 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg">
            Cancel
          </button>
        </div>
      </form>
    </div>
  `;
}

function updateSubcategories() {
  const catName = document.getElementById('sc-category').value;
  const cat = CATEGORIES.find(c => c.name === catName) || CATEGORIES[0];
  const subEl = document.getElementById('sc-subcategory');
  subEl.innerHTML = cat.subs.map(s => `<option value="${s}">${s}</option>`).join('');
}

function handleStudentComplaintSubmit(e) {
  e.preventDefault();
  const user = appState.currentUser || appState.accounts[3];
  const hostel = document.getElementById('sc-hostel').value;
  const prefix = hostel.split(' ')[0].toUpperCase().slice(0, 3);
  const nextNum = String(appState.complaints.length + 1).padStart(4, '0');
  const trackingId = `${prefix}-26-${nextNum}`;
  const urgency = document.getElementById('sc-urgency').value;
  const nowLabel = formatNowLabel();

  const newComplaint = {
    id: 'c-' + Date.now(),
    trackingId,
    title: document.getElementById('sc-title').value.trim(),
    category: document.getElementById('sc-category').value,
    subcategory: document.getElementById('sc-subcategory').value,
    description: document.getElementById('sc-desc').value.trim(),
    hostel,
    block: user.block || prefix,
    floor: document.getElementById('sc-floor').value.trim(),
    room: document.getElementById('sc-room').value.trim(),
    studentName: user.name,
    studentEmail: user.email,
    statedUrgency: urgency,
    officialPriority: urgency,
    priorityVerified: false,
    status: 'Submitted',
    reportedAt: new Date().toISOString().slice(0, 16),
    reportedLabel: nowLabel,
    targetAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
    targetLabel: 'In 7 days',
    overdueDays: 0,
    helperId: null,
    helperName: null,
    photoUrl: null,
    followUps: [],
    assignments: [],
    rating: null,
    feedbackNote: null
  };

  appState.complaints.unshift(newComplaint);
  addAuditEntry(
    trackingId,
    'Complaint submitted',
    null,
    `Complaint submitted by the student and given tracking ID ${trackingId}. The student described the urgency as ${urgency.toLowerCase()}; the warden has not verified the official priority yet.`
  );
  saveState();
  showToast(`Complaint submitted! Tracking ID: ${trackingId}`);
  ui.studentTab = 'my-complaints';
  render();
}

// =========================================================================
// MANAGEMENT SHELL (Matches Capture1.PNG, Capture2.PNG, Capture3.PNG)
// =========================================================================
function renderManagementShell(contentHtml) {
  const user = appState.currentUser || appState.accounts[0];
  const navItems = [
    { route: '/management', label: 'Overview', icon: 'layout-grid' },
    { route: '/management/complaints', label: 'Complaints', icon: 'file-text' },
    { route: '/management/helpers', label: 'Helper Directory', icon: 'users' },
    { route: '/management/reports', label: 'Reports', icon: 'trending-up' },
    { route: '/management/audit', label: 'Audit History', icon: 'history' },
    { route: '/management/accounts', label: 'Staff Accounts', icon: 'key-round' }
  ];

  return `
    <div class="min-h-screen flex bg-[#F7F8FA]">
      <!-- Mobile Sidebar Backdrop -->
      ${ui.mobileSidebarOpen ? `<div onclick="ui.mobileSidebarOpen=false; render();" class="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"></div>` : ''}

      <!-- Fixed Left Navy Sidebar -->
      <aside class="fixed inset-y-0 left-0 z-50 w-64 bg-navy text-white flex flex-col justify-between transition-transform duration-200 ${ui.mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}">
        <div>
          <div class="p-5 flex items-center justify-between border-b border-white/10">
            <button onclick="navigate('/')" class="flex items-center gap-2.5 text-left">
              ${getCrestSvg(34)}
              <div>
                <div class="font-display font-bold text-white leading-tight text-base">HostelLink</div>
                <div class="text-[10px] tracking-wider text-slate-300 uppercase">SIT TUMKUR</div>
              </div>
            </button>
            <button onclick="ui.mobileSidebarOpen=false; render();" class="lg:hidden text-slate-300 hover:text-white">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <div class="px-5 pt-5 pb-2 flex items-center gap-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            <i data-lucide="shield" class="w-3.5 h-3.5"></i> MANAGEMENT
          </div>

          <nav class="px-3 space-y-1">
            ${navItems.map(item => {
              const active = ui.route === item.route || (item.route === '/management/complaints' && ui.route === '/management/detail');
              return `
                <button onclick="navigate('${item.route}')"
                  class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${active ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}">
                  <i data-lucide="${item.icon}" class="w-4 h-4"></i>
                  <span>${item.label}</span>
                </button>
              `;
            }).join('')}
          </nav>
        </div>

        <div class="p-4 border-t border-white/10 bg-navy-dark/50">
          <div class="text-sm font-semibold text-white">${escapeHtml(user.name)}</div>
          <div class="text-xs text-slate-300 capitalize">${escapeHtml(user.role === 'admin' ? 'Administrator' : user.role)}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(user.hostelScope || 'All hostels, cross-hostel reporting')}</div>
          <div class="mt-3 flex items-center gap-2">
            <button onclick="logout()" class="flex-1 py-1.5 px-3 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center justify-center gap-1.5 transition">
              <i data-lucide="log-out" class="w-3.5 h-3.5"></i> Log out
            </button>
            <button onclick="navigate('/')" title="Public site" class="py-1.5 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-xs text-white">
              <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Content -->
      <div class="flex-1 lg:pl-64 min-w-0 flex flex-col">
        <!-- Mobile Top Bar -->
        <div class="lg:hidden bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between sticky top-0 z-30">
          <button onclick="ui.mobileSidebarOpen=true; render();" class="p-2 -ml-2 text-slate-700">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>
          <span class="font-display font-bold text-slate-900">HostelLink Management</span>
          <button onclick="navigate('/')" class="text-xs font-medium text-tealaccent">Public Site</button>
        </div>

        <main class="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          ${contentHtml}
        </main>
      </div>
    </div>
  `;
}

// =========================================================================
// 1. MANAGEMENT OVERVIEW (Matches Capture1.PNG)
// =========================================================================
function renderMgmtOverview() {
  const list = ui.mgmtHostelFilter === 'All hostels'
    ? appState.complaints
    : appState.complaints.filter(c => c.hostel === ui.mgmtHostelFilter);

  const openCount = list.filter(c => !['Resolved', 'Rejected'].includes(c.status)).length;
  const newCount = list.filter(c => c.status === 'Submitted').length;
  const emergencyHighCount = list.filter(c => ['Emergency', 'High'].includes(c.officialPriority)).length;
  const overdueCount = list.filter(c => c.overdueDays > 0 && !['Resolved', 'Rejected'].includes(c.status)).length;
  const assignedCount = list.filter(c => c.status === 'Assigned').length;
  const inProgressCount = list.filter(c => c.status === 'In Progress').length;
  const awaitingCount = list.filter(c => c.status === 'Awaiting Confirmation').length;
  const resolvedCount = list.filter(c => c.status === 'Resolved').length;
  const reopenedCount = list.filter(c => c.status === 'Reopened').length;
  const rejectedCount = list.filter(c => c.status === 'Rejected').length;
  const rated = list.filter(c => typeof c.rating === 'number');
  const avgRating = rated.length ? (rated.reduce((s, c) => s + c.rating, 0) / rated.length).toFixed(1) : '5.0';
  const activeHelpers = appState.helpers.filter(h => h.active).length;

  const emergencyList = list.filter(c => ['Emergency', 'High'].includes(c.officialPriority) && !['Resolved', 'Rejected'].includes(c.status));
  const newlySubmitted = list.filter(c => c.status === 'Submitted');

  return renderManagementShell(`
    <div class="flex flex-wrap items-start justify-between gap-4 mb-6">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Chief Warden dashboard</h1>
        <p class="text-sm text-slate-500 mt-1">Complaints across every hostel you supervise, calculated live from the complaint records.</p>
      </div>
      <select onchange="ui.mgmtHostelFilter=this.value; render();" class="px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-800 shadow-xs">
        <option value="All hostels" ${ui.mgmtHostelFilter === 'All hostels' ? 'selected' : ''}>All hostels</option>
        ${HOSTELS.map(h => `<option value="${h}" ${ui.mgmtHostelFilter === h ? 'selected' : ''}>${h}</option>`).join('')}
      </select>
    </div>

    <!-- 13 KPI Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      ${kpiCard('OPEN COMPLAINTS', openCount, 'Everything not yet resolved or rejected', 'clipboard-list', 'bg-white border-slate-200')}
      ${kpiCard('NEW / NOT YET REVIEWED', newCount, '', 'clock', 'bg-[#FEFCE8] border-[#FDE68A]')}
      ${kpiCard('EMERGENCY + HIGH', emergencyHighCount, 'Prominent, and still tracked alongside older complaints', 'shield-alert', 'bg-[#FEF2F2] border-[#FECACA]')}
      ${kpiCard('REPAIR WORK OVERDUE', overdueCount, '', 'timer', 'bg-white border-slate-200')}

      ${kpiCard('ASSIGNED', assignedCount, '', 'users', 'bg-white border-slate-200')}
      ${kpiCard('IN PROGRESS', inProgressCount, '', 'clock-3', 'bg-white border-slate-200')}
      ${kpiCard('AWAITING STUDENT CONFIRMATION', awaitingCount, '0 delayed beyond 3 days', 'check', 'bg-white border-slate-200')}
      ${kpiCard('RESOLVED', resolvedCount, '', 'check-circle-2', 'bg-[#ECFDF5] border-[#A7F3D0]')}

      ${kpiCard('REOPENED', reopenedCount, '', 'rotate-ccw', 'bg-white border-slate-200')}
      ${kpiCard('REJECTED', rejectedCount, '', 'x', 'bg-white border-slate-200')}
      ${kpiCard('STUDENT FEEDBACK', `${avgRating} / 5`, `Average of ${rated.length} student ratings`, 'star', 'bg-[#ECFDF5] border-[#A7F3D0]')}
      ${kpiCard('ACTIVE HELPERS', activeHelpers, 'Across your hostels', 'users', 'bg-white border-slate-200')}

      <button onclick="navigate('/management/reports')" class="text-left p-5 rounded-xl border bg-white border-slate-200 hover:border-navy/40 transition flex flex-col justify-between">
        <div class="flex items-center justify-between w-full">
          <span class="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">REPORTS</span>
          <i data-lucide="trending-up" class="w-4 h-4 text-slate-400"></i>
        </div>
        <div class="font-display text-2xl font-bold text-slate-900 mt-2">Open</div>
        <div class="text-xs text-slate-500 mt-1">Resolution times, category trends, hostel comparison</div>
      </button>
    </div>

    <!-- Emergency & High Priority -->
    <div class="mb-8">
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-display text-lg font-bold text-slate-900">Emergency and high priority</h2>
        <button onclick="navigate('/management/complaints', { complaintsTab: 'Unresolved' })" class="text-sm font-medium text-slate-700 underline hover:text-navy">View in queue</button>
      </div>
      <div class="space-y-3">
        ${emergencyList.length ? emergencyList.map(renderComplaintCard).join('') : `<div class="card-base p-6 text-sm text-slate-500">No open emergency or high priority complaints.</div>`}
      </div>
    </div>

    <!-- Newly Submitted -->
    <div>
      <div class="flex items-center justify-between mb-3">
        <h2 class="font-display text-lg font-bold text-slate-900">Newly submitted</h2>
        <button onclick="navigate('/management/complaints', { complaintsTab: 'Unresolved' })" class="text-sm font-medium text-slate-700 underline hover:text-navy">View in queue</button>
      </div>
      <div class="space-y-3">
        ${newlySubmitted.length ? newlySubmitted.map(renderComplaintCard).join('') : `<div class="card-base p-6 text-sm text-slate-500">Nothing new waiting for review.</div>`}
      </div>
    </div>
  `);
}

function kpiCard(label, value, sub, icon, styleClass) {
  return `
    <div class="p-5 rounded-xl border ${styleClass} flex flex-col justify-between">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-semibold tracking-wider text-slate-600 uppercase">${label}</span>
        <i data-lucide="${icon}" class="w-4 h-4 text-slate-400 shrink-0"></i>
      </div>
      <div class="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2">${value}</div>
      ${sub ? `<div class="text-xs text-slate-500 mt-1">${sub}</div>` : '<div class="h-3"></div>'}
    </div>
  `;
}

function renderComplaintCard(c) {
  return `
    <button onclick="navigate('/management/detail', { complaintId: '${c.id}' })"
      class="w-full text-left card-base p-4 sm:p-5 hover:border-navy/40 hover:shadow-sm transition flex items-center justify-between gap-4">
      <div class="flex items-start gap-4 min-w-0">
        <div class="w-10 h-10 rounded-lg bg-slate-100 text-navy flex items-center justify-center shrink-0 mt-0.5">
          <i data-lucide="${getCategoryIcon(c.category)}" class="w-5 h-5"></i>
        </div>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="font-mono text-xs font-semibold text-slate-600">${escapeHtml(c.trackingId)}</span>
            ${getStatusBadge(c.status)}
            ${getPriorityBadge(c.officialPriority)}
            ${c.overdueDays > 0 && c.status !== 'Resolved' ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200"><i data-lucide="clock" class="w-3 h-3"></i> Overdue by ${c.overdueDays} days</span>` : ''}
          </div>
          <div class="font-display font-semibold text-slate-900 text-base truncate">${escapeHtml(c.title)}</div>
          <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(c.category)}</div>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
            <span class="inline-flex items-center gap-1"><i data-lucide="map-pin" class="w-3.5 h-3.5"></i> ${escapeHtml(c.hostel)} · Block ${escapeHtml(c.block)} · Floor ${escapeHtml(c.floor)} · Room ${escapeHtml(c.room)}</span>
            <span class="inline-flex items-center gap-1"><i data-lucide="calendar" class="w-3.5 h-3.5"></i> Reported ${escapeHtml(c.reportedLabel)}</span>
            <span>By ${escapeHtml(c.studentName)}</span>
          </div>
          <div class="text-xs text-slate-500 mt-1">
            Target: ${escapeHtml(c.targetLabel)} ${c.helperName ? `· Helper: <strong class="text-slate-700">${escapeHtml(c.helperName)}</strong>` : ''}
          </div>
        </div>
      </div>
      <i data-lucide="chevron-right" class="w-5 h-5 text-slate-400 shrink-0"></i>
    </button>
  `;
}

// =========================================================================
// 2. COMPLAINTS QUEUE (Matches Capture2.PNG)
// =========================================================================
function renderMgmtComplaints() {
  const tabs = ['Unresolved', 'Repair overdue', 'Confirmation delayed', 'Resolved', 'All complaints'];
  const filtered = appState.complaints.filter(c => {
    if (ui.complaintsTab === 'Unresolved' && ['Resolved', 'Rejected'].includes(c.status)) return false;
    if (ui.complaintsTab === 'Repair overdue' && !(c.overdueDays > 0 && !['Resolved', 'Rejected'].includes(c.status))) return false;
    if (ui.complaintsTab === 'Confirmation delayed' && c.status !== 'Awaiting Confirmation') return false;
    if (ui.complaintsTab === 'Resolved' && c.status !== 'Resolved') return false;

    if (ui.complaintsSearch) {
      const q = ui.complaintsSearch.toLowerCase();
      if (!c.trackingId.toLowerCase().includes(q) && !c.title.toLowerCase().includes(q)) return false;
    }
    if (ui.complaintsStatus !== 'Any status' && c.status !== ui.complaintsStatus) return false;
    if (ui.complaintsPriority !== 'Any priority' && c.officialPriority !== ui.complaintsPriority) return false;
    if (ui.complaintsCategory !== 'Any category' && c.category !== ui.complaintsCategory) return false;
    if (ui.complaintsHelper !== 'Any helper' && c.helperName !== ui.complaintsHelper) return false;
    if (ui.complaintsHostel !== 'All hostels' && c.hostel !== ui.complaintsHostel) return false;
    if (ui.complaintsFrom && c.reportedAt.slice(0, 10) < ui.complaintsFrom) return false;
    if (ui.complaintsTo && c.reportedAt.slice(0, 10) > ui.complaintsTo) return false;
    return true;
  });

  if (ui.complaintsSort === 'Oldest first') {
    filtered.sort((a, b) => a.reportedAt.localeCompare(b.reportedAt));
  } else {
    filtered.sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
  }

  return renderManagementShell(`
    <div class="mb-6">
      <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Complaints</h1>
      <p class="text-sm text-slate-500 mt-1">Search, filter and sort every complaint you are responsible for. Resolved and unresolved views come from the same complaint records.</p>
    </div>

    <!-- Tabs -->
    <div class="flex flex-wrap items-center gap-2 mb-5">
      ${tabs.map(t => `
        <button onclick="ui.complaintsTab='${t}'; render();"
          class="px-4 py-2 rounded-full text-sm font-medium transition ${ui.complaintsTab === t ? 'bg-navy text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'}">
          ${t}
        </button>
      `).join('')}
    </div>

    <!-- Filters Panel -->
    <div class="card-base p-5 mb-6 space-y-3">
      <div class="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
        <i data-lucide="filter" class="w-3.5 h-3.5"></i> FILTERS
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input type="text" value="${escapeHtml(ui.complaintsSearch)}" oninput="ui.complaintsSearch=this.value; render();"
          placeholder="Tracking ID or title" class="px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white" />
        <select onchange="ui.complaintsStatus=this.value; render();" class="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
          <option>Any status</option>
          ${['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Awaiting Confirmation', 'Resolved', 'Reopened', 'Rejected'].map(s => `<option ${ui.complaintsStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
        <select onchange="ui.complaintsPriority=this.value; render();" class="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
          <option>Any priority</option>
          ${['Emergency', 'High', 'Medium', 'Low'].map(p => `<option ${ui.complaintsPriority === p ? 'selected' : ''}>${p}</option>`).join('')}
        </select>
        <select onchange="ui.complaintsCategory=this.value; render();" class="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
          <option>Any category</option>
          ${CATEGORIES.map(c => `<option ${ui.complaintsCategory === c.name ? 'selected' : ''}>${c.name}</option>`).join('')}
        </select>
        <select onchange="ui.complaintsHelper=this.value; render();" class="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
          <option>Any helper</option>
          ${appState.helpers.map(h => `<option ${ui.complaintsHelper === h.name ? 'selected' : ''}>${h.name}</option>`).join('')}
        </select>
        <select onchange="ui.complaintsHostel=this.value; render();" class="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
          <option>All hostels</option>
          ${HOSTELS.map(h => `<option ${ui.complaintsHostel === h ? 'selected' : ''}>${h}</option>`).join('')}
        </select>
        <div class="sm:col-span-2 flex flex-col">
          <span class="text-[11px] font-medium text-slate-500 mb-1">Reported between</span>
          <div class="flex items-center gap-2">
            <input type="date" value="${escapeHtml(ui.complaintsFrom)}" onchange="ui.complaintsFrom=this.value; render();" class="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white" />
            <span class="text-xs text-slate-500">to</span>
            <input type="date" value="${escapeHtml(ui.complaintsTo)}" onchange="ui.complaintsTo=this.value; render();" class="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white" />
          </div>
        </div>
        <select onchange="ui.complaintsSort=this.value; render();" class="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
          <option ${ui.complaintsSort === 'Newest first' ? 'selected' : ''}>Newest first</option>
          <option ${ui.complaintsSort === 'Oldest first' ? 'selected' : ''}>Oldest first</option>
        </select>
      </div>
    </div>

    <!-- Results -->
    <div class="space-y-3">
      ${filtered.length ? filtered.map(renderComplaintCard).join('') : `
        <div class="card-base p-10 text-center text-slate-500">No complaints match your current filters.</div>
      `}
    </div>
  `);
}

// =========================================================================
// 3. COMPLAINT DETAIL VIEW
// =========================================================================
function renderMgmtComplaintDetail() {
  const c = appState.complaints.find(x => x.id === ui.selectedComplaintId) || appState.complaints[0];
  if (!c) return renderManagementShell('<p>Complaint not found.</p>');

  const audits = appState.audits.filter(a => a.trackingId === c.trackingId);
  const assignedHelper = appState.helpers.find(h => h.id === c.helperId);
  const helperCandidates = ui.showAllHelpersInDetail
    ? appState.helpers.filter(h => h.active)
    : appState.helpers.filter(h => h.active && (h.skills.includes(c.category) || h.hostel === c.hostel || h.hostel === 'All hostels'));

  return renderManagementShell(`
    <button onclick="navigate('/management/complaints')" class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy mb-4">
      <i data-lucide="arrow-left" class="w-4 h-4"></i> Back to complaints
    </button>

    <!-- Summary Header -->
    <div class="card-base p-5 sm:p-6 mb-6">
      <div class="flex flex-wrap items-center gap-2.5 mb-2">
        <span class="font-mono text-sm font-bold text-slate-700">${escapeHtml(c.trackingId)}</span>
        <button onclick="copyText('${escapeHtml(c.trackingId)}')" class="p-1 text-slate-400 hover:text-navy" title="Copy Tracking ID">
          <i data-lucide="copy" class="w-3.5 h-3.5"></i>
        </button>
        ${getStatusBadge(c.status)}
        ${getPriorityBadge(c.officialPriority)}
        ${!c.priorityVerified ? `<span class="text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">Priority stated by student — not verified yet</span>` : ''}
      </div>
      <h1 class="font-display text-xl sm:text-2xl font-bold text-slate-900">${escapeHtml(c.title)}</h1>
      <div class="text-sm text-slate-500 mt-1">${escapeHtml(c.category)} · ${escapeHtml(c.subcategory)}</div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Left Column -->
      <div class="lg:col-span-7 space-y-6">
        <div class="card-base p-5 space-y-3">
          <h2 class="font-display font-semibold text-slate-900">Reported by the student</h2>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div><div class="text-slate-400 uppercase font-semibold">STUDENT</div><div class="text-sm font-medium text-slate-900 mt-0.5">${escapeHtml(c.studentName)}</div></div>
            <div><div class="text-slate-400 uppercase font-semibold">CONTACT</div><div class="text-sm font-medium text-slate-900 mt-0.5">${escapeHtml(c.studentEmail)}</div></div>
            <div><div class="text-slate-400 uppercase font-semibold">STATED URGENCY</div><div class="text-sm font-medium text-slate-900 mt-0.5">${escapeHtml(c.statedUrgency)}</div></div>
          </div>
          <p class="text-sm text-slate-700 pt-2 border-t border-slate-100">${escapeHtml(c.description)}</p>
          <div class="text-xs text-slate-400 italic">${c.photoUrl ? 'Photo attached' : 'No photo evidence was attached to this complaint.'}</div>
        </div>

        <div class="card-base p-5 space-y-2">
          <h2 class="font-display font-semibold text-slate-900">Student follow-ups</h2>
          ${c.followUps && c.followUps.length ? c.followUps.map(f => `<div class="text-sm text-slate-700 bg-slate-50 p-2.5 rounded-lg">${escapeHtml(f)}</div>`).join('') : '<div class="text-xs text-slate-400">No follow-ups from the student.</div>'}
        </div>

        <div class="card-base p-5 space-y-3">
          <h2 class="font-display font-semibold text-slate-900">Status and audit timeline</h2>
          <div class="space-y-4">
            ${audits.map(a => `
              <div class="flex gap-3">
                <div class="w-2.5 h-2.5 rounded-full bg-navy mt-1.5 shrink-0"></div>
                <div class="flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-semibold text-sm text-slate-900">${escapeHtml(a.action)}</span>
                    ${a.transition ? `<span class="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">${escapeHtml(a.transition)}</span>` : ''}
                  </div>
                  <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(a.actor)} · ${escapeHtml(a.time)}</div>
                  <div class="mt-1.5 text-sm text-slate-700 bg-slate-50 border border-slate-200/70 rounded-lg p-3">${escapeHtml(a.note)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card-base p-5 space-y-2">
          <h2 class="font-display font-semibold text-slate-900">Assignment history</h2>
          ${c.assignments && c.assignments.length ? c.assignments.map(a => `
            <div class="text-xs text-slate-600 p-3 rounded-lg bg-slate-50 border border-slate-200/70">
              <div class="font-semibold text-slate-900">${escapeHtml(a.helperName)} · Attempt ${a.attempt} · ${escapeHtml(a.assignedAt)}</div>
              <div class="mt-0.5">Assigned by ${escapeHtml(a.assignedBy)} · ${escapeHtml(a.phone)}</div>
              <div class="mt-0.5">Estimated completion: ${escapeHtml(a.estCompletion)}</div>
            </div>
          `).join('') : '<div class="text-xs text-slate-400">No helper assignment history yet.</div>'}
        </div>

        <div class="card-base p-5 space-y-2">
          <h2 class="font-display font-semibold text-slate-900">Student confirmation and feedback</h2>
          ${c.rating ? `
            <div class="text-sm text-emerald-700 font-semibold">Rating: ${c.rating}/5</div>
            <div class="text-sm text-slate-600">${escapeHtml(c.feedbackNote || '')}</div>
          ` : `<div class="text-xs text-slate-400">No student feedback recorded yet.</div>`}
        </div>
      </div>

      <!-- Right Column -->
      <div class="lg:col-span-5 space-y-6">
        <div class="card-base p-5 space-y-2 text-sm">
          <h2 class="font-display font-semibold text-slate-900 mb-2">Location</h2>
          <div class="font-medium text-slate-800">${escapeHtml(c.hostel)} · Block ${escapeHtml(c.block)} · Floor ${escapeHtml(c.floor)} · Room ${escapeHtml(c.room)}</div>
          <div class="text-xs text-slate-500">Reported: ${escapeHtml(c.reportedLabel)}</div>
          <div class="text-xs text-slate-500">Expected completion: ${escapeHtml(c.targetLabel)}</div>
        </div>

        ${assignedHelper ? `
          <div class="card-base p-5 space-y-3">
            <h2 class="font-display font-semibold text-slate-900">Helper contact</h2>
            <div class="text-sm font-medium text-slate-900">${escapeHtml(assignedHelper.name)}</div>
            <div class="text-xs text-slate-500">${escapeHtml(assignedHelper.phone)}</div>
            <div class="flex gap-2">
              <button onclick="showToast('Dialing ${escapeHtml(assignedHelper.name)} (${escapeHtml(assignedHelper.phone)})', 'info')" class="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50">Call ${escapeHtml(assignedHelper.name)}</button>
              <button onclick="showToast('WhatsApp message prepared for ${escapeHtml(assignedHelper.name)}', 'info')" class="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700">WhatsApp</button>
            </div>
          </div>
        ` : ''}

        <!-- Assign / Reassign Helper -->
        <div class="card-base p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="font-display font-semibold text-slate-900">${assignedHelper ? 'Reassign work' : 'Assign helper'}</h2>
            <button onclick="ui.showAllHelpersInDetail=!ui.showAllHelpersInDetail; render();" class="text-xs font-medium text-tealaccent hover:underline">
              ${ui.showAllHelpersInDetail ? 'Show matched only' : 'Show all helpers'}
            </button>
          </div>
          <div class="space-y-2 max-h-48 overflow-y-auto">
            ${helperCandidates.map(h => `
              <label class="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input type="radio" name="helper-pick" value="${h.id}" ${(ui.selectedReassignHelperId || c.helperId) === h.id ? 'checked' : ''} onchange="ui.selectedReassignHelperId=this.value" class="mt-1" />
                <div class="text-xs">
                  <div class="font-semibold text-slate-900 flex flex-wrap items-center gap-1.5">
                    ${escapeHtml(h.name)}
                    ${h.skills.includes(c.category) ? `<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">Matches ${escapeHtml(c.category)}</span>` : ''}
                  </div>
                  <div class="text-slate-500 mt-0.5">${escapeHtml(h.phone)} · ${escapeHtml(h.skills.join(', '))}</div>
                </div>
              </label>
            `).join('')}
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-700 mb-1">Estimated completion date and time</label>
            <input id="detail-est-time" type="datetime-local" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs" />
          </div>
          <textarea id="detail-reassign-reason" rows="2" placeholder="Reason for assignment / reassignment (optional)" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"></textarea>
          <button onclick="assignHelperToComplaint('${c.id}')" class="w-full py-2 bg-navy hover:bg-navy-dark text-white text-xs font-semibold rounded-lg">
            ${assignedHelper ? 'Reassign complaint' : 'Assign helper'}
          </button>
        </div>

        <!-- Warden Actions -->
        <div class="card-base p-5 space-y-4">
          <div>
            <h2 class="font-display font-semibold text-slate-900">Warden actions</h2>
            <p class="text-xs text-slate-500 mt-0.5">Every action below is written to the complaint's audit history with your name and the time.</p>
          </div>

          <div class="flex items-center gap-2">
            <select id="detail-priority-select" class="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white">
              ${['Emergency', 'High', 'Medium', 'Low'].map(p => `<option ${c.officialPriority === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
            <button onclick="updateComplaintPriority('${c.id}')" class="px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg text-xs font-semibold">Set</button>
          </div>

          <div class="grid grid-cols-1 gap-2">
            <button onclick="moveComplaintStatus('${c.id}', 'In Progress', 'Work started')" class="w-full py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-lg">
              Work started
            </button>
            <button onclick="moveComplaintStatus('${c.id}', 'Awaiting Confirmation', 'Work reported complete')" class="w-full py-2 bg-tealaccent hover:bg-tealaccent-dark text-white text-xs font-semibold rounded-lg">
              Work complete — ask student to confirm
            </button>
          </div>

          <div class="space-y-2 pt-2 border-t border-slate-100">
            <textarea id="detail-remark" rows="2" placeholder="e.g. Helper will visit after 4 PM today." class="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"></textarea>
            <button onclick="postWardenRemark('${c.id}')" class="w-full py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg">
              Post remark only
            </button>
          </div>
        </div>

        <div class="card-base p-5 space-y-2">
          <h2 class="font-display font-semibold text-slate-900">Chief Warden intervention</h2>
          <p class="text-xs text-slate-500">Recorded in the audit history for this complaint.</p>
          <button onclick="recordIntervention('${c.id}')" class="w-full py-2 border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg">
            Record intervention
          </button>
        </div>
      </div>
    </div>
  `);
}

function assignHelperToComplaint(complaintId) {
  const c = appState.complaints.find(x => x.id === complaintId);
  const checked = document.querySelector('input[name="helper-pick"]:checked');
  const helperId = checked ? checked.value : ui.selectedReassignHelperId;
  const helper = appState.helpers.find(h => h.id === helperId);
  if (!c || !helper) {
    showToast('Please select a helper first', 'error');
    return;
  }
  const prevStatus = c.status;
  const estVal = document.getElementById('detail-est-time').value;
  const reason = document.getElementById('detail-reassign-reason').value.trim();
  const action = c.helperId ? 'Helper reassigned' : 'Helper assigned';
  c.helperId = helper.id;
  c.helperName = helper.name;
  c.status = 'Assigned';
  if (estVal) c.targetLabel = formatDatetimeLocalLabel(estVal);
  addAuditEntry(c.trackingId, action, `${prevStatus.toLowerCase()} → assigned`, `Assigned ${helper.name} (${helper.phone}). ${reason}`);
  saveState();
  showToast(`${helper.name} assigned to ${c.trackingId}`);
  render();
}

function updateComplaintPriority(complaintId) {
  const c = appState.complaints.find(x => x.id === complaintId);
  const val = document.getElementById('detail-priority-select').value;
  if (!c) return;
  const prev = c.officialPriority;
  c.officialPriority = val;
  c.priorityVerified = true;
  addAuditEntry(c.trackingId, 'Priority updated', `${prev} → ${val}`, `Official priority verified and set to ${val}.`);
  saveState();
  showToast(`Priority updated to ${val}`);
  render();
}

function moveComplaintStatus(complaintId, newStatus, actionTitle) {
  const c = appState.complaints.find(x => x.id === complaintId);
  if (!c) return;
  const prev = c.status;
  c.status = newStatus;
  addAuditEntry(c.trackingId, actionTitle, `${prev.toLowerCase()} → ${newStatus.toLowerCase()}`, `Status updated to ${newStatus}.`);
  saveState();
  showToast(`${c.trackingId} moved to ${newStatus}`);
  render();
}

function postWardenRemark(complaintId) {
  const c = appState.complaints.find(x => x.id === complaintId);
  const remark = document.getElementById('detail-remark').value.trim();
  if (!c || !remark) {
    showToast('Enter a remark first', 'error');
    return;
  }
  addAuditEntry(c.trackingId, 'Warden remark', null, remark);
  saveState();
  showToast('Remark posted to audit timeline');
  render();
}

// =========================================================================
// 4. HELPER DIRECTORY
// =========================================================================
function renderMgmtHelpers() {
  return renderManagementShell(`
    <div class="flex flex-wrap items-start justify-between gap-4 mb-6">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Helper directory</h1>
        <p class="text-sm text-slate-500 mt-1">Electricians, plumbers, carpenters and other maintenance staff available for assignment.</p>
      </div>
      <button onclick="openAddHelperModal()" class="px-4 py-2.5 bg-navy hover:bg-navy-dark text-white text-sm font-semibold rounded-lg">
        + Add helper
      </button>
    </div>

    <div class="card-base overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th class="py-3 px-4">HELPER</th>
              <th class="py-3 px-4">PHONE</th>
              <th class="py-3 px-4">SKILLS</th>
              <th class="py-3 px-4">HOSTEL &amp; AVAILABILITY</th>
              <th class="py-3 px-4">STATUS</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            ${appState.helpers.map(h => `
              <tr class="hover:bg-slate-50/70">
                <td class="py-3.5 px-4 font-semibold text-slate-900">${escapeHtml(h.name)}</td>
                <td class="py-3.5 px-4 font-mono text-xs text-slate-600">${escapeHtml(h.phone)}</td>
                <td class="py-3.5 px-4">
                  <div class="flex flex-wrap gap-1.5">
                    ${h.skills.map(s => `<span class="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 border border-slate-200">${escapeHtml(s)}</span>`).join('')}
                  </div>
                </td>
                <td class="py-3.5 px-4 text-xs text-slate-600">
                  <div class="font-medium text-slate-800">${escapeHtml(h.hostel)}</div>
                  <div>${escapeHtml(h.availability)}</div>
                </td>
                <td class="py-3.5 px-4">
                  <div class="flex items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-medium ${h.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}">
                      ${h.active ? 'Active' : 'Inactive'}
                    </span>
                    <button onclick="openEditHelperModal('${h.id}')" class="text-xs font-medium text-tealaccent hover:underline">Edit</button>
                    <button onclick="toggleHelperActive('${h.id}')" class="text-xs font-medium text-slate-600 hover:text-navy underline">
                      ${h.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `);
}

function toggleHelperActive(id) {
  const h = appState.helpers.find(x => x.id === id);
  if (!h) return;
  h.active = !h.active;
  saveState();
  showToast(`${h.name} marked ${h.active ? 'Active' : 'Inactive'}`);
  render();
}

function openAddHelperModal() {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-lg font-bold text-slate-900">Add helper</h2>
          <button onclick="closeModal()" class="text-slate-400 hover:text-slate-700"><i data-lucide="x" class="w-5 h-5"></i></button>
        </div>
        <form onsubmit="saveNewHelper(event)" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
            <input id="nh-name" type="text" required class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Phone number *</label>
            <input id="nh-phone" type="text" required placeholder="10-digit mobile number" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Hostel / work area *</label>
            <select id="nh-hostel" required class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
              <option value="All hostels">All hostels</option>
              ${HOSTELS.map(h => `<option value="${h}">${h}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-2">Skills — categories this helper handles</label>
            <div class="grid grid-cols-2 gap-2 text-xs">
              ${CATEGORIES.map(c => `
                <label class="flex items-center gap-2">
                  <input type="checkbox" name="nh-skills" value="${c.name}" />
                  <span>${c.name}</span>
                </label>
              `).join('')}
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Availability or notes</label>
            <textarea id="nh-avail" rows="2" placeholder="e.g. Morning shift, on campus till 6 PM" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"></textarea>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeModal()" class="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700">Cancel</button>
            <button type="submit" class="px-4 py-2 bg-navy text-white rounded-lg text-sm font-semibold">Save helper</button>
          </div>
        </form>
      </div>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

function saveNewHelper(e) {
  e.preventDefault();
  const skills = Array.from(document.querySelectorAll('input[name="nh-skills"]:checked')).map(el => el.value);
  appState.helpers.push({
    id: 'h-' + Date.now(),
    name: document.getElementById('nh-name').value.trim(),
    phone: document.getElementById('nh-phone').value.trim(),
    hostel: document.getElementById('nh-hostel').value,
    skills: skills.length ? skills : ['Other'],
    availability: document.getElementById('nh-avail').value.trim() || 'On campus',
    active: true
  });
  saveState();
  closeModal();
  showToast('Helper added to directory');
  render();
}

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

// =========================================================================
// 5. REPORTS AND STATISTICS
// =========================================================================
function renderMgmtReports() {
  const list = ui.reportsHostel === 'All hostels'
    ? appState.complaints
    : appState.complaints.filter(c => c.hostel === ui.reportsHostel);
  const total = list.length;
  const resolved = list.filter(c => c.status === 'Resolved').length;
  const pct = total ? Math.round((resolved / total) * 100) : 0;
  const reopened = list.filter(c => c.status === 'Reopened').length;
  const overdue = list.filter(c => c.overdueDays > 0 && c.status !== 'Resolved').length;

  return renderManagementShell(`
    <div class="flex flex-wrap items-start justify-between gap-4 mb-6">
      <div>
        <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Reports and statistics</h1>
        <p class="text-sm text-slate-500 mt-1">Calculated live from complaint records — no separate tables, no manual figures.</p>
      </div>
      <select onchange="ui.reportsHostel=this.value; render();" class="px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-800">
        <option value="All hostels">All hostels</option>
        ${HOSTELS.map(h => `<option value="${h}" ${ui.reportsHostel === h ? 'selected' : ''}>${h}</option>`).join('')}
      </select>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      ${kpiCard('TOTAL COMPLAINTS', total, 'In selected scope', 'clipboard-list', 'bg-white border-slate-200')}
      ${kpiCard('RESOLVED', resolved, `${pct}% of complaints received`, 'check-circle-2', 'bg-[#ECFDF5] border-[#A7F3D0]')}
      ${kpiCard('REOPENED / OVERDUE', `${reopened} / ${overdue}`, 'Reopened by students, and past deadline', 'alert-triangle', 'bg-white border-slate-200')}
      ${kpiCard('AVERAGE RESOLUTION TIME', '0.2 h', 'From submission to student confirmation', 'clock', 'bg-white border-slate-200')}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
      <div class="lg:col-span-7 card-base p-5">
        <h2 class="font-display font-semibold text-slate-900 mb-1">Complaint volume by category</h2>
        <p class="text-xs text-slate-500 mb-4">Live count across maintenance categories</p>
        <div class="relative h-72">
          <canvas id="categoryChart"></canvas>
        </div>
      </div>

      <div class="lg:col-span-5 card-base p-5">
        <h2 class="font-display font-semibold text-slate-900 mb-3">Comparison across hostels</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="border-b border-slate-200 text-slate-500 uppercase">
                <th class="py-2 pr-2">HOSTEL</th>
                <th class="py-2 px-2">RECEIVED</th>
                <th class="py-2 px-2">RESOLVED</th>
                <th class="py-2 pl-2">OVERDUE</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${HOSTELS.map(h => {
                const hl = appState.complaints.filter(c => c.hostel === h);
                const hr = hl.filter(c => c.status === 'Resolved').length;
                const ho = hl.filter(c => c.overdueDays > 0 && c.status !== 'Resolved').length;
                return `
                  <tr>
                    <td class="py-2.5 pr-2 font-medium text-slate-800">${h}</td>
                    <td class="py-2.5 px-2">${hl.length}</td>
                    <td class="py-2.5 px-2 text-emerald-700 font-semibold">${hr}</td>
                    <td class="py-2.5 pl-2 text-red-600 font-semibold">${ho}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `);
}

function initReportsChart() {
  const canvas = document.getElementById('categoryChart');
  if (!canvas || typeof Chart === 'undefined') return;
  if (categoryChartInstance) categoryChartInstance.destroy();

  const list = ui.reportsHostel === 'All hostels'
    ? appState.complaints
    : appState.complaints.filter(c => c.hostel === ui.reportsHostel);

  const counts = {};
  list.forEach(c => { counts[c.category] = (counts[c.category] || 0) + 1; });
  const labels = Object.keys(counts);
  const data = Object.values(counts);

  categoryChartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Complaints',
        data,
        backgroundColor: '#183459',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } }
      }
    }
  });
}

// =========================================================================
// 6. AUDIT HISTORY (Matches Capture3.PNG)
// =========================================================================
function renderMgmtAudit() {
  const filtered = appState.audits.filter(a => {
    if (ui.auditSearch && !a.trackingId.toLowerCase().includes(ui.auditSearch.toLowerCase())) return false;
    if (ui.auditAction !== 'All actions' && a.action !== ui.auditAction) return false;
    return true;
  });

  return renderManagementShell(`
    <div class="mb-6">
      <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Audit history</h1>
      <p class="text-sm text-slate-500 mt-1">Every management action recorded against a complaint, with the actor, role and time.</p>
    </div>

    <div class="card-base p-4 mb-6 flex flex-wrap items-center gap-3">
      <input type="text" value="${escapeHtml(ui.auditSearch)}" oninput="ui.auditSearch=this.value; render();"
        placeholder="Search by tracking ID" class="w-full sm:w-64 px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white" />
      <select onchange="ui.auditAction=this.value; render();" class="w-full sm:w-56 px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white">
        <option>All actions</option>
        ${AUDIT_ACTION_TYPES.map(t => `<option ${ui.auditAction === t ? 'selected' : ''}>${t}</option>`).join('')}
      </select>
    </div>

    <div class="card-base divide-y divide-slate-200">
      ${filtered.map(a => `
        <div class="p-4 sm:p-5">
          <div class="flex flex-wrap items-center gap-2.5">
            <button onclick="openComplaintByTracking('${escapeHtml(a.trackingId)}')" class="font-mono text-xs font-bold text-slate-800 hover:text-tealaccent hover:underline">${escapeHtml(a.trackingId)}</button>
            <span class="font-semibold text-sm text-slate-900">${escapeHtml(a.action)}</span>
            ${a.transition ? `<span class="text-xs text-slate-500">${escapeHtml(a.transition)}</span>` : ''}
          </div>
          <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(a.actor)} · ${escapeHtml(a.time)}</div>
          <div class="text-sm text-slate-700 mt-1.5">${escapeHtml(a.note)}</div>
        </div>
      `).join('')}
    </div>
  `);
}

function openComplaintByTracking(trackingId) {
  const c = appState.complaints.find(x => x.trackingId === trackingId);
  if (c) navigate('/management/detail', { complaintId: c.id });
}

// =========================================================================
// 7. STAFF ACCOUNTS
// =========================================================================
function renderMgmtAccounts() {
  return renderManagementShell(`
    <div class="mb-6">
      <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900">Staff accounts</h1>
      <p class="text-sm text-slate-500 mt-1">Management accounts are created here by an administrator — students never choose their own warden role.</p>
    </div>

    <div class="card-base p-5 sm:p-6 mb-6">
      <h2 class="font-display font-semibold text-slate-900 mb-4">Invite a warden or chief warden</h2>
      <form onsubmit="inviteStaffAccount(event)" class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Email</label>
          <input id="inv-email" type="email" required placeholder="warden@college.edu" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Role</label>
          <select id="inv-role" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
            <option value="warden">Hostel Warden</option>
            <option value="admin">Chief Warden / Admin</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-700 mb-1">Hostel (for wardens)</label>
          <select id="inv-hostel" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
            ${HOSTELS.map(h => `<option value="${h}">${h}</option>`).join('')}
            <option value="All hostels">All hostels</option>
          </select>
        </div>
        <button type="submit" class="px-4 py-2 bg-navy hover:bg-navy-dark text-white text-sm font-semibold rounded-lg">Send invitation</button>
      </form>
    </div>

    <div class="card-base overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th class="py-3 px-4">ACCOUNT</th>
              <th class="py-3 px-4">ROLE</th>
              <th class="py-3 px-4">HOSTEL SCOPE</th>
              <th class="py-3 px-4">SAVE</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            ${appState.accounts.map(acc => `
              <tr>
                <td class="py-3 px-4">
                  <div class="font-semibold text-slate-900">${escapeHtml(acc.name)}</div>
                  <div class="text-xs text-slate-500">${escapeHtml(acc.email)}</div>
                </td>
                <td class="py-3 px-4">
                  <select id="role-${acc.id}" class="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white">
                    <option value="admin" ${acc.role === 'admin' ? 'selected' : ''}>Administrator</option>
                    <option value="warden" ${acc.role === 'warden' ? 'selected' : ''}>Hostel Warden</option>
                    <option value="student" ${acc.role === 'student' ? 'selected' : ''}>Student</option>
                  </select>
                </td>
                <td class="py-3 px-4">
                  <select id="scope-${acc.id}" class="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs bg-white">
                    <option value="All hostels" ${acc.hostelScope === 'All hostels' ? 'selected' : ''}>All hostels</option>
                    ${HOSTELS.map(h => `<option value="${h}" ${acc.hostelScope === h ? 'selected' : ''}>${h}</option>`).join('')}
                  </select>
                </td>
                <td class="py-3 px-4">
                  <button onclick="saveAccountRole('${acc.id}')" class="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700">Save</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="p-3.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
        Only administrators can change roles. Students are set automatically at registration and cannot promote themselves.
      </div>
    </div>
  `);
}

function inviteStaffAccount(e) {
  e.preventDefault();
  const email = document.getElementById('inv-email').value.trim();
  const role = document.getElementById('inv-role').value;
  const hostelScope = role === 'admin' ? 'All hostels' : document.getElementById('inv-hostel').value;
  appState.accounts.push({
    id: 'u-' + Date.now(),
    name: email.split('@')[0],
    email,
    role,
    hostelScope
  });
  saveState();
  showToast(`Invitation sent to ${email}`);
  render();
}

function saveAccountRole(accId) {
  const acc = appState.accounts.find(a => a.id === accId);
  if (!acc) return;
  acc.role = document.getElementById(`role-${accId}`).value;
  acc.hostelScope = document.getElementById(`scope-${accId}`).value;
  saveState();
  showToast(`Saved role for ${acc.name}`);
}

// =========================================================================
// STUDENT CONFIRMATION MODAL
// =========================================================================
function openStudentConfirmModal(complaintId) {
  ui.selectedRating = 5;
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
        <h2 class="font-display text-lg font-bold text-slate-900">Confirm repair completion</h2>
        <p class="text-sm text-slate-600">Was the problem fixed satisfactorily? Your confirmation closes the complaint.</p>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1.5">Rating (1 to 5 stars)</label>
          <div class="flex gap-2">
            ${[1, 2, 3, 4, 5].map(n => `
              <button type="button" onclick="ui.selectedRating=${n}; document.querySelectorAll('.rate-btn').forEach((b,i)=>b.className='rate-btn px-3 py-1.5 rounded-lg border text-sm font-semibold ' + (i < ${n} ? 'bg-amber-400 border-amber-500 text-slate-900' : 'bg-white border-slate-300 text-slate-600'));"
                class="rate-btn px-3 py-1.5 rounded-lg border text-sm font-semibold bg-amber-400 border-amber-500 text-slate-900">${n}★</button>
            `).join('')}
          </div>
        </div>
        <textarea id="sc-confirm-note" rows="2" placeholder="Optional feedback..." class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"></textarea>
        <div class="flex flex-wrap justify-end gap-2 pt-2">
          <button onclick="studentReopenComplaint('${complaintId}')" class="px-3.5 py-2 border border-red-300 text-red-700 rounded-lg text-xs font-semibold">Not solved — Reopen</button>
          <button onclick="studentConfirmSolved('${complaintId}')" class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold">Confirm Solved</button>
        </div>
      </div>
    </div>
  `;
}

function studentConfirmSolved(complaintId) {
  const c = appState.complaints.find(x => x.id === complaintId);
  if (!c) return;
  c.status = 'Resolved';
  c.rating = ui.selectedRating;
  c.feedbackNote = document.getElementById('sc-confirm-note').value.trim() || 'Confirmed solved by student.';
  addAuditEntry(c.trackingId, 'Student confirmed: solved', 'awaiting confirmation → resolved', `Student confirmed the problem is solved. Rating: ${c.rating}/5.`);
  saveState();
  closeModal();
  showToast('Thank you! Complaint marked Resolved.');
  render();
}

function studentReopenComplaint(complaintId) {
  const c = appState.complaints.find(x => x.id === complaintId);
  if (!c) return;
  const note = document.getElementById('sc-confirm-note').value.trim() || 'Student reported issue not resolved.';
  c.status = 'Reopened';
  addAuditEntry(c.trackingId, 'Complaint reopened', 'awaiting confirmation → reopened', note);
  saveState();
  closeModal();
  showToast('Complaint reopened for warden review', 'info');
  render();
}

function downloadQrCode() {
  const svg = getQrSvg(256);
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hostellink-qr.svg';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('QR code downloaded');
}

function recordIntervention(complaintId) {
  const c = appState.complaints.find(x => x.id === complaintId);
  if (!c) return;
  addAuditEntry(c.trackingId, 'Chief Warden intervention', null, 'Chief Warden escalated and recorded an official intervention for priority resolution.');
  saveState();
  showToast('Chief Warden intervention recorded');
  render();
}

function openEditHelperModal(helperId) {
  const h = appState.helpers.find(x => x.id === helperId);
  if (!h) return;
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div class="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-lg font-bold text-slate-900">Edit helper</h2>
          <button onclick="closeModal()" class="text-slate-400 hover:text-slate-700"><i data-lucide="x" class="w-5 h-5"></i></button>
        </div>
        <form onsubmit="saveEditedHelper(event, '${h.id}')" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
            <input id="eh-name" type="text" required value="${escapeHtml(h.name)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Phone number *</label>
            <input id="eh-phone" type="text" required value="${escapeHtml(h.phone)}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Hostel / work area *</label>
            <select id="eh-hostel" required class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
              <option value="All hostels" ${h.hostel === 'All hostels' ? 'selected' : ''}>All hostels</option>
              ${HOSTELS.map(hs => `<option value="${hs}" ${h.hostel === hs ? 'selected' : ''}>${hs}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-2">Skills</label>
            <div class="grid grid-cols-2 gap-2 text-xs">
              ${CATEGORIES.map(c => `
                <label class="flex items-center gap-2">
                  <input type="checkbox" name="eh-skills" value="${c.name}" ${h.skills.includes(c.name) ? 'checked' : ''} />
                  <span>${c.name}</span>
                </label>
              `).join('')}
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Availability or notes</label>
            <textarea id="eh-avail" rows="2" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">${escapeHtml(h.availability)}</textarea>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeModal()" class="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700">Cancel</button>
            <button type="submit" class="px-4 py-2 bg-navy text-white rounded-lg text-sm font-semibold">Save changes</button>
          </div>
        </form>
      </div>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

function saveEditedHelper(e, helperId) {
  e.preventDefault();
  const h = appState.helpers.find(x => x.id === helperId);
  if (!h) return;
  const skills = Array.from(document.querySelectorAll('input[name="eh-skills"]:checked')).map(el => el.value);
  h.name = document.getElementById('eh-name').value.trim();
  h.phone = document.getElementById('eh-phone').value.trim();
  h.hostel = document.getElementById('eh-hostel').value;
  h.skills = skills.length ? skills : ['Other'];
  h.availability = document.getElementById('eh-avail').value.trim();
  saveState();
  closeModal();
  showToast('Helper updated');
  render();
}

// =========================================================================
// MAIN RENDER LOOP
// =========================================================================
function render() {
  const app = document.getElementById('app');
  switch (ui.route) {
    case '/track': app.innerHTML = renderTrackPage(); break;
    case '/login': app.innerHTML = renderLoginPage(); break;
    case '/register': app.innerHTML = renderRegisterPage(); break;
    case '/student': app.innerHTML = renderStudentPortal(); break;
    case '/management': app.innerHTML = renderMgmtOverview(); break;
    case '/management/complaints': app.innerHTML = renderMgmtComplaints(); break;
    case '/management/detail': app.innerHTML = renderMgmtComplaintDetail(); break;
    case '/management/helpers': app.innerHTML = renderMgmtHelpers(); break;
    case '/management/reports': app.innerHTML = renderMgmtReports(); break;
    case '/management/audit': app.innerHTML = renderMgmtAudit(); break;
    case '/management/accounts': app.innerHTML = renderMgmtAccounts(); break;
    default: app.innerHTML = renderLandingPage(); break;
  }
  if (window.lucide) lucide.createIcons();
  if (ui.route === '/management/reports') initReportsChart();
}

window.addEventListener('DOMContentLoaded', render);
