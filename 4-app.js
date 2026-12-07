/* AMON training demo — back office SPA */
const S = { data: null, route: null };

const ICON = (k) => `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${{
  dashboard:'<rect x="1.5" y="1.5" width="5" height="5" rx="1"/><rect x="9.5" y="1.5" width="5" height="5" rx="1"/><rect x="1.5" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  trainees:'<circle cx="5.5" cy="5" r="2.5"/><path d="M1 13c0-2.2 2-3.6 4.5-3.6S10 10.8 10 13"/><circle cx="12.5" cy="5.5" r="2"/><path d="M11 13c0-1.7 1-2.8 2.5-2.8S16 11.3 16 13"/>',
  sessions:'<rect x="1.5" y="3" width="13" height="11.5" rx="1.5"/><path d="M1.5 6.5h13M5 1.5v3M11 1.5v3"/>',
  program:'<path d="M8 3.5C6.5 2.2 4.5 2 1.5 2v11c3 0 5 .2 6.5 1.5 1.5-1.3 3.5-1.5 6.5-1.5V2c-3 0-5 .2-6.5 1.5z"/><path d="M8 3.5v11"/>',
  tracks:'<circle cx="8" cy="8" r="6.3"/><circle cx="8" cy="8" r="3.2"/><circle cx="8" cy="8" r=".8"/>',
  evaluation:'<path d="M2 13V7M6 13V3M10 13V9M14 13V5"/>',
  skills:'<rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1"/><rect x="9" y="1.5" width="5.5" height="5.5" rx="1"/><rect x="1.5" y="9" width="5.5" height="5.5" rx="1"/><rect x="9" y="9" width="5.5" height="5.5" rx="1"/>',
  gates:'<rect x="2.5" y="1.5" width="11" height="13" rx="1.5"/><path d="M10 8h.01"/><path d="M6 1.5v13"/>',
  certificates:'<circle cx="8" cy="6.5" r="4.2"/><path d="M5.6 10.2 4.5 14.5 8 12.8l3.5 1.7-1.1-4.3"/>',
  costing:'<circle cx="8" cy="8" r="6.3"/><path d="M8 4.5v7M6 6.2h3.2a1.6 1.6 0 0 1 0 3.2H6"/>',
  appfeed:'<rect x="4" y="1.5" width="8" height="13" rx="1.8"/><path d="M7 12.6h2"/>'
}[k]}</svg>`;
const MENU = [
  { group: 'التشغيل', items: [
    ['#/dashboard', 'لوحة المعلومات', 'dashboard'],
    ['#/trainees', 'المتدربات', 'trainees'],
    ['#/sessions', 'الجلسات والحضور', 'sessions'],
  ]},
  { group: 'المنهج', items: [
    ['#/program', 'البرنامج التدريبي', 'program'],
    ['#/tracks', 'المسارات العمرية', 'tracks'],
  ]},
  { group: 'التقييم والاعتماد', items: [
    ['#/evaluation', 'التقييم الموزون', 'evaluation'],
    ['#/skills', 'مصفوفة المهارات', 'skills'],
    ['#/gates', 'بوابات الجودة', 'gates'],
    ['#/certificates', 'الشهادات', 'certificates'],
  ]},
  { group: 'الاقتصاد والإنتاج', items: [
    ['#/costing', 'تكلفة القطعة والأجر', 'costing'],
    ['#/appfeed', 'سجل تطبيق المتدربة', 'appfeed'],
  ]},
];

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = (n) => (n == null ? '—' : Number(n).toLocaleString('en-US'));

function toast(msg, kind) {
  const t = $('#toast');
  t.textContent = msg; t.className = 'toast show ' + (kind || '');
  clearTimeout(t._h); t._h = setTimeout(() => { t.className = 'toast'; }, 2600);
}
async function api(path, body) {
  const r = await fetch('/api' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, ...j };
}
async function refresh() {
  const r = await fetch('/api/state'); S.data = await r.json(); render();
}
function trainee(id) { return S.data.trainees.find(t => t.id === id); }
function trackName(id) { const t = S.data.program.tracks.find(x => x.id === id); return t ? t.name : id; }
function unitOf(id) { return S.data.program.units.find(u => u.id === id); }
function fmtDate(d) { if (!d) return '—'; const x = new Date(d); return x.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
function pill(text, kind) { return `<span class="pill ${kind}">${esc(text)}</span>`; }

function renderSidebar() {
  const cur = (location.hash || '#/dashboard').split('/')[1];
  let h = '';
  MENU.forEach(g => {
    h += `<div class="group">${g.group}</div>`;
    g.items.forEach(([href, label, ic]) => {
      const key = href.split('/')[1];
      h += `<a href="${href}" class="${cur === key ? 'active' : ''}"><span class="ic">${ICON(ic)}</span>${label}</a>`;
    });
  });
  $('#sidebar').innerHTML = h;
}
function cp(title, sub, actions) {
  $('#cp').innerHTML = `<div class="crumb">${esc(title)}${sub ? `<small>${sub}</small>` : ''}</div><div class="spacer"></div>${actions || ''}`;
}

/* ---------- views ---------- */
const VIEWS = {};

VIEWS.dashboard = () => {
  const d = S.data;
  const active = d.trainees.filter(t => t.status === 'active').length;
  const pendingConsent = d.trainees.filter(t => !t.consent).length;
  const heldSessions = d.sessions.filter(s => s.state === 'done').length;
  const avgAtt = Math.round(d.trainees.reduce((a, t) => a + t.attendance.pct, 0) / d.trainees.length * 10) / 10;
  const certs = d.certificates.length;
  const ready = d.trainees.filter(t => t.blockers.length === 0).length;
  const events = d.appEvents.slice(0, 6);
  cp('لوحة المعلومات', 'منصة آمون الحرفية · ' + d.program.code + ' · ' + d.program.version,
    `<button class="btn" onclick="location.hash='#/about'">عن الديمو</button>`);
  return `
  <div class="grid g4">
    <div class="kpi"><div class="v">${num(d.trainees.length)}</div><div class="l">متدربات مسجلات</div><div class="sub">${active} نشِطة · ${pendingConsent} بانتظار موافقة ولي الأمر</div></div>
    <div class="kpi"><div class="v">${num(heldSessions)} <span style="font-size:14px;color:#9a9aa8">من</span> ${num(d.sessions.length)}</div><div class="l">جلسات منعقدة</div><div class="sub">${d.program.weeks} أسبوعًا · ${d.program.hours} ساعة تدريبية</div></div>
    <div class="kpi"><div class="v">${avgAtt}%</div><div class="l">متوسط الحضور</div><div class="sub">شرط الاجتياز: 85% أو أكثر</div></div>
    <div class="kpi"><div class="v">${num(certs)}</div><div class="l">شهادات صادرة</div><div class="sub">${ready} متدربة مستوفية لكل الشروط</div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><div class="hd">البرنامج في سطور</div><div class="bd">
      <div class="grid g3">
        <div><div class="v" style="font-size:20px;font-weight:700">${d.program.units.length}</div><div class="tiny muted">وحدات تدريبية</div></div>
        <div><div class="v" style="font-size:20px;font-weight:700">${d.program.weeks}</div><div class="tiny muted">أسبوعًا</div></div>
        <div><div class="v" style="font-size:20px;font-weight:700">${d.program.hours}</div><div class="tiny muted">ساعة</div></div>
      </div>
      <div class="hr"></div>
      <div class="tiny muted" style="margin-bottom:6px">توزيع الساعات: ${d.program.practicalPct}% تدريب عملي فني · ${d.program.adminPct}% تأهيل إداري ورقمي وجودة</div>
      <div class="bar"><i style="width:${d.program.practicalPct}%"></i></div>
      <div class="legend"><span><i style="background:var(--teal)"></i> عملي فني 62 ساعة</span><span><i style="background:#eee"></i> إداري ورقمي 34 ساعة</span></div>
      <div class="hr"></div>
      <div class="tiny">أوزان التقييم: ${d.program.weights.map(w => `${w.name.split(' ')[0]} ${w.weight}%`).join(' · ')}</div>
    </div></div>
    <div class="card"><div class="hd">آخر ما وصل من تطبيق المتدربة</div><div class="bd">
      <div class="feed">${events.map(e => {
        const t = trainee(e.traineeId);
        const label = { kit_receipt: 'استلام طقم', completion: 'تحديث إنجاز', support: 'طلب دعم' }[e.type] || e.type;
        const ico = { kit_receipt: '📦', completion: '✅', support: '🆘' }[e.type] || '•';
        return `<div class="it"><span class="ico">${ico}</span><div style="flex:1"><b>${esc(t ? t.name : e.traineeId)}</b> · ${label}${e.qty ? ' +' + e.qty : ''}<div class="tiny muted">${esc(e.note || '')} · ${fmtDate(e.at)}</div></div><a class="btn sm" href="#/trainees/${e.traineeId}">الملف</a></div>`;
      }).join('')}</div>
    </div></div>
  </div>
  <div class="card" style="margin-top:16px"><div class="hd">حالة المتدربات</div><div class="bd" style="padding:0">
    <table class="list"><thead><tr><th>الكود</th><th>الاسم</th><th>المسار</th><th>الحضور</th><th>المجموع الموزون</th><th>الشهادة</th><th>ما ينقص</th></tr></thead><tbody>
    ${d.trainees.map(t => `<tr class="row" onclick="location.hash='#/trainees/${t.id}'">
      <td class="mono">${t.code}</td><td>${esc(t.name)}</td><td class="tiny">${trackName(t.track)}</td>
      <td class="mono">${t.attendance.pct}% ${t.attendance.ok ? pill('مطابق', 'ok') : pill('أقل من 85%', 'bad')}</td>
      <td class="mono">${t.evalTotal == null ? '<span class="muted">غير معتمد</span>' : t.evalTotal}</td>
      <td>${t.certificate ? pill('صادرة', 'ok') : (t.blockers.length === 0 ? pill('جاهزة', 'info') : pill('غير جاهزة', 'muted'))}</td>
      <td class="tiny muted">${t.blockers.length ? t.blockers.length + ' بند' : 'مكتمل'}</td></tr>`).join('')}
    </tbody></table></div></div>`;
};

VIEWS.trainees = (id) => {
  if (id) return VIEWS.trainee(id);
  cp('المتدربات', 'التسجيل وموافقة ولي الأمر والمسار العمري',
    `<button class="btn primary" onclick="addTrainee()">+ تسجيل متدربة</button>`);
  return `<div class="card"><div class="bd" style="padding:0">
  <table class="list"><thead><tr><th></th><th>الكود</th><th>الاسم</th><th>العمر</th><th>المسار</th><th>ولي الأمر</th><th>الموافقة</th><th>الحضور</th><th>الحالة</th></tr></thead><tbody>
  ${S.data.trainees.map(t => `<tr class="row" onclick="location.hash='#/trainees/${t.id}'">
    <td style="width:34px"><input type="checkbox" onclick="event.stopPropagation()"></td>
    <td class="mono">${t.code}</td><td><b>${esc(t.name)}</b></td><td class="mono">${t.age}</td>
    <td class="tiny">${trackName(t.track)}</td><td class="tiny">${esc(t.guardian)}<div class="muted">${esc(t.guardianPhone)}</div></td>
    <td>${t.consent ? pill('موقّعة', 'ok') : pill('ناقصة', 'bad')}</td>
    <td class="mono">${t.attendance.pct}%</td>
    <td>${t.status === 'active' ? pill('نشِطة', 'ok') : pill('بانتظار الموافقة', 'warn')}</td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="note" style="margin-top:14px">موافقة ولي الأمر مكتوبة مسبقًا شرط لقبول التسجيل، ولا يُسمح بأي عمل إنتاجي تجاري لمن هنّ دون 15 عامًا — دورهن تعلم آمن وتجميع يدوي بسيط تحت إشراف مدربات معتمدات.</div>`;
};

VIEWS.trainee = (id) => {
  const t = trainee(id);
  if (!t) return '<div class="alert bad">المتدربة غير موجودة</div>';
  const ev = S.data.evaluations[t.id] || { scores: {}, approved: false };
  const sk = S.data.skills[t.id] || { levels: {}, pin: null };
  const g = S.data.gates[t.id] || {};
  cp(t.name, t.code + ' · ' + trackName(t.track),
    `<button class="btn" onclick="location.hash='#/trainees'">رجوع</button>`);
  return `
  <div class="statusbar" style="border-radius:6px 6px 0 0;border:1px solid var(--border);border-bottom:none">
    <div class="st active">${t.consent ? '●' : '○'} مسجلة</div>
    <div class="st ${t.consent ? 'active' : ''}">موافقة ولي الأمر</div>
    <div class="st ${t.attendance.ok ? 'active' : ''}">حضور ${t.attendance.pct}%</div>
    <div class="st ${ev.approved ? 'active' : ''}">تقييم معتمد</div>
    <div class="st ${sk.pin ? 'active' : ''}">تخصص ${sk.pin || '—'}</div>
    <div class="st ${t.certificate ? 'active' : ''}">${t.certificate ? 'شهادة صادرة' : 'شهادة'}</div>
  </div>
  <div class="card" style="border-radius:0 0 6px 6px">
    <div class="bd">
      <div class="form">
        <div class="f"><label>الاسم</label><input value="${esc(t.name)}" onchange="saveTrainee('${t.id}','name',this.value)"></div>
        <div class="f"><label>تاريخ الميلاد</label><input value="${esc(t.dob)}" onchange="saveTrainee('${t.id}','dob',this.value)"></div>
        <div class="f"><label>ولي الأمر</label><input value="${esc(t.guardian)}" onchange="saveTrainee('${t.id}','guardian',this.value)"></div>
        <div class="f"><label>تليفون ولي الأمر</label><input value="${esc(t.guardianPhone)}" onchange="saveTrainee('${t.id}','guardianPhone',this.value)"></div>
        <div class="f"><label>المسار العمري (تلقائي من العمر)</label><input value="${esc(trackName(t.track))} — ${t.age} سنة" disabled></div>
        <div class="f"><label>تاريخ التسجيل</label><input value="${fmtDate(t.joined)}" disabled></div>
      </div>
      <div class="hr"></div>
      <div class="grid g2">
        <div>
          <b>موافقة ولي الأمر</b>
          <div class="tiny muted" style="margin:6px 0">${t.consent ? 'موقّعة في ' + fmtDate(t.consentAt) : 'لم تُسجل بعد — التسجيل يبقى معلقًا'}</div>
          ${t.consent
            ? `<button class="btn sm" onclick="setConsent('${t.id}',false)">إلغاء الموافقة</button>`
            : `<button class="btn primary sm" onclick="setConsent('${t.id}',true)">تسجيل الموافقة</button>`}
        </div>
        <div>
          <b>ملخص التقييم</b>
          <div class="tiny muted" style="margin:6px 0">${ev.approved ? 'معتمد · المجموع الموزون ' + t.evalTotal : 'غير معتمد'}</div>
          <a class="btn sm" href="#/evaluation/${t.id}">فتح شاشة التقييم</a>
        </div>
      </div>
      <div class="hr"></div>
      <b>ما ينقص لإصدار الشهادة</b>
      <div style="margin-top:8px">${t.blockers.length ? t.blockers.map(b => `<div class="chip">${esc(b)}</div>`).join('') : `<span class="pill ok">كل الشروط مستوفاة</span>`}</div>
      <div class="hr"></div>
      <div class="grid g3">
        <div><b class="tiny">الحضور</b><div class="mono" style="font-size:18px">${t.attendance.attended} / ${t.attendance.total}</div></div>
        <div><b class="tiny">التخصص (PIN)</b><div style="font-size:18px">${sk.pin || '—'}</div></div>
        <div><b class="tiny">الشهادة</b><div style="font-size:18px">${t.certificate ? t.certificate.number : '—'}</div></div>
      </div>
    </div>
  </div>`;
};

VIEWS.tracks = () => {
  cp('المسارات العمرية', 'تدرج مهاري حسب الشريحة العمرية');
  const tr = S.data.program.tracks;
  return `<div class="grid g2">${tr.map(t => `<div class="card" style="border-top:4px solid ${t.color}"><div class="hd">${esc(t.name)} <span class="pill info">${t.ages}</span></div><div class="bd">
    <div class="tiny muted">المخرج المعتمد بالمنصة</div><div style="margin:4px 0 12px;font-weight:600">${esc(t.outcome)}</div>
    <div class="tiny muted">التركيز الفني واليدوي</div><div style="margin:4px 0 12px;line-height:1.8">${esc(t.technical)}</div>
    <div class="tiny muted">التركيز الإداري والرقمي</div><div style="margin:4px 0 0;line-height:1.8">${esc(t.admin)}</div>
    <div class="hr"></div>
    <div class="tiny muted">${S.data.trainees.filter(x => x.track === t.id).length} متدربة في هذا المسار</div>
  </div></div>`).join('')}</div>
  <div class="note" style="margin-top:14px">ميثاق حماية النشء: التدريب تعليمي آمن خارج أوقات الدراسة الرسمية وبموافقة كتابية مسبقة من ولي الأمر. يُحظر تشغيل من هنّ دون 15 عامًا في أي عمل إنتاجي تجاري أو تعريضهن لمواد مذيبة أو ماكينات حادة أو ليزر، ويبدأ الانضمام للوحدات الإنتاجية الأسرية المعتمدة (ACTIVE Unit) من 15 إلى 18 عامًا ضمن ضوابط الحماية القانونية.</div>`;
};

VIEWS.program = () => {
  const p = S.data.program;
  cp('البرنامج التدريبي', `${p.weeks} أسبوعًا · ${p.hours} ساعة · ${p.weeklyHours} ساعات أسبوعيًا`);
  return `<div class="grid g3">${p.units.map(u => {
    const ss = S.data.sessions.filter(s => s.unitId === u.id);
    const done = ss.filter(s => s.state === 'done').length;
    return `<div class="unit-card" onclick="location.hash='#/unit/${u.id}'">
      <div class="meta"><span class="pill info">الوحدة ${u.n}</span><span>${u.weeks}</span><span>${u.hours} ساعة</span></div>
      <h3>${esc(u.name)}</h3>
      <div class="tiny muted">${u.technical.length + u.admin.length} بندًا تدريبيًا · ${done}/${ss.length} جلسة منعقدة</div>
      <div class="bar" style="margin-top:10px"><i style="width:${ss.length ? done / ss.length * 100 : 0}%"></i></div>
    </div>`;
  }).join('')}</div>
  <div class="card" style="margin-top:16px"><div class="hd">الجدول الزمني الكامل</div><div class="bd" style="padding:0">
    <table class="list"><thead><tr><th>الوحدة</th><th>الإطار الزمني</th><th>الساعات</th><th>البنود الفنية</th><th>البنود الإدارية والجودة</th></tr></thead><tbody>
    ${p.units.map(u => `<tr class="row" onclick="location.hash='#/unit/${u.id}'"><td><b>الوحدة ${u.n}</b><div class="tiny muted">${esc(u.name)}</div></td><td class="mono">${u.weeks}</td><td class="mono">${u.hours}</td>
      <td class="tiny" style="line-height:1.8">${u.technical.map(x => '• ' + esc(x)).join('<br>')}</td>
      <td class="tiny" style="line-height:1.8">${u.admin.map(x => '• ' + esc(x)).join('<br>')}</td></tr>`).join('')}
    <tr class="total"><td>الإجمالي</td><td class="mono">16 أسبوعًا</td><td class="mono">96</td><td class="tiny">62 ساعة عملي فني</td><td class="tiny">34 ساعة إداري ورقمي وجودة</td></tr>
    </tbody></table></div></div>`;
};

VIEWS.unit = (id) => {
  const u = unitOf(id);
  if (!u) return '<div class="alert bad">الوحدة غير موجودة</div>';
  const ss = S.data.sessions.filter(s => s.unitId === u.id);
  cp('الوحدة ' + u.n + ': ' + u.name, `الأسابيع ${u.weeks} · ${u.hours} ساعة`,
    `<button class="btn" onclick="location.hash='#/program'">رجوع</button>`);
  return `<div class="grid g2">
    <div class="card"><div class="hd">البنود الفنية والحرفية</div><div class="bd"><ul class="plain">${u.technical.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
    <div class="card"><div class="hd">البنود الإدارية والجودة والمنصة</div><div class="bd"><ul class="plain">${u.admin.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
  </div>
  <div class="card" style="margin-top:16px"><div class="hd">جلسات الوحدة</div><div class="bd" style="padding:0">
    <table class="list"><thead><tr><th>الجلسة</th><th>الأسبوع</th><th>التاريخ</th><th>الساعات</th><th>الموضوع</th><th>الحالة</th><th></th></tr></thead><tbody>
    ${ss.map(s => `<tr class="row" onclick="location.hash='#/session/${s.id}'"><td class="mono">${s.id}</td><td class="mono">${s.week}</td><td class="mono">${fmtDate(s.date)}</td><td class="mono">${s.hours}</td><td>${esc(s.topic)}</td>
      <td>${s.state === 'done' ? pill('منعقدة', 'ok') : pill('مخططة', 'muted')}</td><td><a class="btn sm" href="#/session/${s.id}">الحضور</a></td></tr>`).join('')}
    </tbody></table></div></div>`;
};

VIEWS.sessions = () => {
  cp('الجلسات والحضور', 'قاعدة 85% تُحسب تلقائيًا من الجلسات المنعقدة');
  const groups = {};
  S.data.sessions.forEach(s => { (groups[s.unitId] = groups[s.unitId] || []).push(s); });
  return `<div class="card"><div class="bd" style="padding:0">
  <table class="list"><thead><tr><th>الجلسة</th><th>الوحدة</th><th>الأسبوع</th><th>التاريخ</th><th>الساعات</th><th>الموضوع</th><th>حضور مسجل</th><th>الحالة</th></tr></thead><tbody>
  ${S.data.sessions.map(s => {
    const u = unitOf(s.unitId);
    const c = Object.keys(s.attendance).length;
    return `<tr class="row" onclick="location.hash='#/session/${s.id}'"><td class="mono">${s.id}</td><td class="tiny">و${u.n}</td><td class="mono">${s.week}</td><td class="mono">${fmtDate(s.date)}</td><td class="mono">${s.hours}</td><td>${esc(s.topic)}</td><td class="mono">${c}/${S.data.trainees.length}</td><td>${s.state === 'done' ? pill('منعقدة', 'ok') : pill('مخططة', 'muted')}</td></tr>`;
  }).join('')}</tbody></table></div></div>
  <div class="grid g4" style="margin-top:16px">
    ${S.data.trainees.map(t => `<div class="kpi"><div class="l">${esc(t.name)}</div><div class="v" style="font-size:22px">${t.attendance.pct}%</div>
      <div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, t.attendance.pct)}%;background:${t.attendance.ok ? 'var(--teal)' : 'var(--bad)'}"></i></div>
      <div class="sub">${t.attendance.attended} من ${t.attendance.total} جلسة</div></div>`).join('')}
  </div>`;
};

VIEWS.session = (id) => {
  const s = S.data.sessions.find(x => x.id === id);
  if (!s) return '<div class="alert bad">الجلسة غير موجودة</div>';
  const u = unitOf(s.unitId);
  cp('جلسة ' + s.id + ' — ' + u.name, `${esc(s.topic)} · ${fmtDate(s.date)} · ${s.hours} ساعة`,
    `<button class="btn" onclick="location.hash='#/sessions'">رجوع</button>
     <button class="btn ${s.state === 'done' ? '' : 'primary'}" onclick="setSessionState('${s.id}','${s.state === 'done' ? 'planned' : 'done'}')">${s.state === 'done' ? 'إرجاعها مخططة' : 'تأكيد انعقاد الجلسة'}</button>`);
  const opts = [['present', 'حاضر'], ['late', 'متأخر'], ['absent', 'غائب']];
  return `<div class="card"><div class="bd" style="padding:0">
  <table class="list"><thead><tr><th>المتدربة</th><th>المسار</th><th>الحالة</th><th>حضورها الكلي</th></tr></thead><tbody>
  ${S.data.trainees.map(t => `<tr><td><b>${esc(t.name)}</b><div class="tiny muted">${t.code}</div></td><td class="tiny">${trackName(t.track)}</td>
    <td>${opts.map(([v, l]) => `<button class="btn sm" style="margin-left:4px;${s.attendance[t.id] === v ? 'background:var(--primary);color:#fff;border-color:var(--primary)' : ''}" onclick="markAttendance('${s.id}','${t.id}','${v}')">${l}</button>`).join('')}</td>
    <td class="mono">${t.attendance.pct}% ${t.attendance.ok ? pill('مطابق', 'ok') : pill('أقل من 85%', 'bad')}</td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="note" style="margin-top:14px">الحضور يدخل بوزن 15% في التقييم. المتأخر يُحتسب حاضرًا مع ملاحظة، والغياب يُنقص النسبة فورًا.</div>`;
};

VIEWS.evaluation = (id) => {
  if (id) return evalForm(id);
  cp('التقييم الموزون', '15% التزام وسلامة · 45% كفاءة فنية · 25% إداري ورقمي · 15% سرعة وربط مهارات');
  return `<div class="card"><div class="bd" style="padding:0">
  <table class="list"><thead><tr><th>المتدربة</th>${S.data.program.weights.map(w => `<th class="center">${esc(w.name.split(' ')[0])}<div class="tiny muted">${w.weight}%</div></th>`).join('')}<th>المجموع الموزون</th><th>الحالة</th></tr></thead><tbody>
  ${S.data.trainees.map(t => {
    const ev = S.data.evaluations[t.id] || { scores: {} };
    return `<tr class="row" onclick="location.hash='#/evaluation/${t.id}'"><td><b>${esc(t.name)}</b><div class="tiny muted">${t.code}</div></td>
      ${S.data.program.weights.map(w => `<td class="center mono">${ev.scores[w.id] != null ? ev.scores[w.id] : '—'}</td>`).join('')}
      <td class="mono"><b>${t.evalTotal == null ? '—' : t.evalTotal}</b></td>
      <td>${t.evalApproved ? pill('معتمد', 'ok') : pill('غير معتمد', 'muted')}</td></tr>`;
  }).join('')}</tbody></table></div></div>`;
};

function evalForm(id) {
  const t = trainee(id);
  if (!t) return '<div class="alert bad">المتدربة غير موجودة</div>';
  const ev = S.data.evaluations[t.id] || { scores: {}, approved: false };
  cp('تقييم: ' + t.name, t.code + ' · ' + trackName(t.track), `<button class="btn" onclick="location.hash='#/evaluation'">رجوع</button>`);
  const rows = S.data.program.weights.map(w => `<tr>
    <td><b>${esc(w.name)}</b><div class="tiny muted">${esc(w.desc)}</div></td>
    <td class="center mono">${w.weight}%</td>
    <td class="center"><input class="score-in mono" type="number" min="0" max="100" value="${ev.scores[w.id] != null ? ev.scores[w.id] : 0}" oninput="calcEval('${t.id}')" data-w="${w.id}"></td>
    <td class="center mono" id="w-${w.id}">${Math.round(((Number(ev.scores[w.id])||0) * w.weight / 100) * 10) / 10}</td>
    <td class="center"><span class="tiny muted">حد أدنى ${w.min}</span></td></tr>`).join('');
  return `<div class="card"><div class="bd" style="padding:0">
    <table class="list"><thead><tr><th>المكوّن</th><th>الوزن</th><th>الدرجة (0-100)</th><th>المساهمة</th><th></th></tr></thead><tbody>${rows}</tbody>
    <tfoot><tr class="total"><td>المجموع الموزون</td><td class="mono">100%</td><td></td><td class="center mono" id="evalTotal">${t.evalTotal == null ? '—' : t.evalTotal}</td><td class="center"><span id="evalState">${t.evalApproved ? pill('معتمد', 'ok') : pill('مسودة', 'muted')}</span></td></tr></tfoot></table>
  </div></div>
  <div style="margin-top:14px;display:flex;gap:10px;align-items:center">
    <button class="btn primary" onclick="saveEval('${t.id}', false)">حفظ المسودة</button>
    <button class="btn teal" onclick="saveEval('${t.id}', true)">اعتماد التقييم</button>
    <span class="tiny muted">الاعتماد شرط لإصدار الشهادة، والحد الأدنى للنجاح 70 من 100 مع بلوغ كل مكوّن حده الأدنى.</span>
  </div>
  <div class="note" style="margin-top:14px">معايير القياس كما في الوثيقة: الحضور لا يقل عن 85% والالتزام بإجراءات السلامة و5S؛ دقة أبعاد ±1.0 مم وانتظام الغرز وتشطيب الحواف دون عيوب ظاهرة؛ إتمام تسجيل الاستلام والإنجاز على التطبيق وحساب التكلفة والوقت المعياري؛ معامل سرعة لا يقل عن 0.75 وتسجيل التخصص في SGD / WAL / HER.</div>`;
}

VIEWS.skills = () => {
  cp('مصفوفة المهارات', 'مستوى 0 إلى 3 · التخصص المعتمد SGD / WAL / HER وبطاقة PIN');
  const sk = S.data.program.skills;
  return `<div class="card"><div class="bd" style="padding:0;overflow:auto">
  <table class="list matrix"><thead><tr><th>المتدربة</th>${sk.map(s => `<th class="center">${esc(s.name)}<div class="tiny muted">${s.unit}</div></th>`).join('')}<th class="center">التخصص</th><th class="center">بطاقة PIN</th></tr></thead><tbody>
  ${S.data.trainees.map(t => {
    const k = S.data.skills[t.id] || { levels: {}, pin: null };
    return `<tr><td><b>${esc(t.name)}</b><div class="tiny muted">${trackName(t.track)}</div></td>
      ${sk.map(s => `<td class="cell lvl${k.levels[s.id] || 0}" onclick="cycleSkill('${t.id}','${s.id}')" title="اضغط للتغيير">${k.levels[s.id] || 0}</td>`).join('')}
      <td class="center">
        <select onchange="setPin('${t.id}', this.value)" ${t.track !== 'applied' ? 'disabled' : ''}>
          <option value="" ${!k.pin ? 'selected' : ''}>—</option>
          ${S.data.program.pinUnits.map(u => `<option value="${u}" ${k.pin === u ? 'selected' : ''}>${u}</option>`).join('')}
        </select></td>
      <td class="center">${k.pin ? pill('صادرة ' + fmtDate(k.pinAt), 'ok') : pill('لم تصدر', 'muted')}</td></tr>`;
  }).join('')}</tbody></table></div></div>
  <div class="legend"><span><i style="background:#f0f0f4"></i> 0 لا يوجد</span><span><i style="background:#fdf2e2"></i> 1 مبتدئ</span><span><i style="background:#e8f4f4"></i> 2 متمكن</span><span><i style="background:#e5f5e9"></i> 3 معتمد</span></div>
  <div class="note" style="margin-top:14px">مصفوفة المهارات هي مخرج المسار التطبيقي: تُعتمد فيها التخصصات SGD (سلع صغيرة)، WAL (محافظ)، HER (تراث) وتُصدر بطاقة PIN. المسار التمهيدي لا يُسجّل تخصصًا.</div>`;
};

VIEWS.gates = () => {
  cp('بوابات الجودة الخمس', 'لا تُسلَّم قطعة ولا تُصدر شهادة قبل اجتياز البوابات');
  const g = S.data.program.gates;
  const states = [['pass', 'مجتازة'], ['pending', 'قيد الانتظار'], ['fail', 'غير مجتازة']];
  return `<div class="card"><div class="bd" style="padding:0;overflow:auto">
  <table class="list"><thead><tr><th>المتدربة</th>${g.map(x => `<th class="center">${esc(x.name)}</th>`).join('')}<th class="center">النتيجة</th></tr></thead><tbody>
  ${S.data.trainees.map(t => {
    const row = S.data.gates[t.id] || {};
    const passed = g.filter(x => row[x.id] === 'pass').length;
    return `<tr><td><b>${esc(t.name)}</b><div class="tiny muted">${t.code}</div></td>
      ${g.map(x => `<td class="center"><select onchange="setGate('${t.id}','${x.id}',this.value)">
        ${states.map(([v, l]) => `<option value="${v}" ${row[x.id] === v ? 'selected' : ''}>${l}</option>`).join('')}</select></td>`).join('')}
      <td class="center">${passed === 5 ? pill('5/5', 'ok') : pill(passed + '/5', 'warn')}</td></tr>`;
  }).join('')}</tbody></table></div></div>
  <div class="grid g2" style="margin-top:16px">${g.map(x => `<div class="gate ${'pending'}"><div class="dot">${x.id.replace('G', '')}</div><div><b>${esc(x.name)}</b><div class="tiny muted" style="line-height:1.8">${esc(x.criteria)}</div></div></div>`).join('')}</div>
  <div class="note" style="margin-top:14px">الوثيقة تذكر «بوابات الجودة الخمس» كمرحلة نهائية دون تعدادها؛ البنود الخمسة أعلاه صياغة مقترحة مبنية على معايير الوثيقة نفسها (السلامة، اكتمال الطقم وSKU، المطابقة الفنية، التوثيق الرقمي، التسعير والتسليم) وقابلة للتعديل.</div>`;
};

VIEWS.certificates = () => {
  cp('الشهادات', 'لا تُصدر إلا بعد اجتياز كل الشروط');
  const certs = S.data.certificates;
  const eligible = S.data.trainees.filter(t => !t.certificate);
  return `<div class="grid g2">
    <div class="card"><div class="hd">الشهادات الصادرة (${certs.length})</div><div class="bd" style="padding:0">
      ${certs.length ? `<table class="list"><thead><tr><th>الرقم</th><th>المتدربة</th><th>المستوى</th><th>التاريخ</th></tr></thead><tbody>
      ${certs.map(c => { const t = trainee(c.traineeId); return `<tr class="row" onclick="showCert('${c.id}')"><td class="mono">${c.number}</td><td>${esc(t ? t.name : '')}</td><td class="tiny">${esc(c.level)}</td><td class="mono">${fmtDate(c.issuedAt)}</td></tr>`; }).join('')}
      </tbody></table>` : '<div class="bd muted">لا توجد شهادات بعد</div>'}
    </div></div>
    <div class="card"><div class="hd">إصدار شهادة</div><div class="bd" style="padding:0">
      <table class="list"><thead><tr><th>المتدربة</th><th>الحالة</th><th></th></tr></thead><tbody>
      ${eligible.map(t => `<tr><td><b>${esc(t.name)}</b><div class="tiny muted">${t.code}</div></td>
        <td>${t.blockers.length === 0 ? pill('مستوفية', 'ok') : `<span class="tiny muted">${t.blockers.length} شرط ناقص</span>`}</td>
        <td><button class="btn sm ${t.blockers.length === 0 ? 'primary' : ''}" ${t.blockers.length ? 'disabled' : ''} onclick="issueCert('${t.id}')">إصدار</button></td></tr>`).join('')}
      </tbody></table></div></div>
  </div>
  <div id="certView"></div>`;
};

VIEWS.costing = () => {
  const c = { product: 'محفظة WAL-014', sqft: 1.4, sqftPrice: 210, hardware: 35, minutes: 95, hourWage: 60, overhead: 12, margin: 35 };
  cp('تكلفة القطعة والأجر العادل (ω)', 'الوحدة السابعة: حساب التكلفة والوقت المعياري والتسعير');
  return `<div class="grid g2">
    <div class="card"><div class="hd">آلة الحساب</div><div class="bd">
      <div class="form">
        <div class="f full"><label>المنتج / القطعة</label><input id="c_product" value="${c.product}"></div>
        <div class="f"><label>قدم مربع للقطعة</label><input id="c_sqft" type="number" step="0.1" value="${c.sqft}" oninput="calcCost()"></div>
        <div class="f"><label>سعر القدم المربع (جنيه)</label><input id="c_sqftPrice" type="number" value="${c.sqftPrice}" oninput="calcCost()"></div>
        <div class="f"><label>مستلزمات وإكسسوار (جنيه)</label><input id="c_hardware" type="number" value="${c.hardware}" oninput="calcCost()"></div>
        <div class="f"><label>الوقت المعياري (دقيقة)</label><input id="c_minutes" type="number" value="${c.minutes}" oninput="calcCost()"></div>
        <div class="f"><label>أجر الساعة العادل (جنيه)</label><input id="c_hourWage" type="number" value="${c.hourWage}" oninput="calcCost()"></div>
        <div class="f"><label>مصاريف غير مباشرة %</label><input id="c_overhead" type="number" value="${c.overhead}" oninput="calcCost()"></div>
        <div class="f"><label>هامش ربح %</label><input id="c_margin" type="number" value="${c.margin}" oninput="calcCost()"></div>
      </div>
      <div class="hr"></div>
      <button class="btn primary" onclick="saveCost()">حفظ الحساب في السجل</button>
    </div></div>
    <div class="card"><div class="hd">النتيجة</div><div class="bd" id="costOut"></div></div>
  </div>
  <div class="card" style="margin-top:16px"><div class="hd">سجل الحسابات</div><div class="bd" style="padding:0">
    <table class="list"><thead><tr><th>القطعة</th><th>الخامات</th><th>الأجر ω</th><th>التكلفة الكلية</th><th>سعر البيع</th><th>الربح</th><th>التاريخ</th></tr></thead><tbody>
    ${S.data.costs.map(k => { const x = calcCostOf(k); return `<tr><td><b>${esc(k.product)}</b></td><td class="mono">${x.material}</td><td class="mono">${x.wage}</td><td class="mono">${x.total}</td><td class="mono"><b>${x.price}</b></td><td class="mono">${x.profit}</td><td class="mono tiny">${fmtDate(k.at)}</td></tr>`; }).join('')}
    </tbody></table></div></div>
  <div class="note" style="margin-top:14px">ω هو الأجر العادل للقطعة = (الوقت المعياري ÷ 60) × أجر الساعة. التكلفة الكلية = الخامات + ω + المصاريف غير المباشرة، وسعر البيع يُشتق من الهامش المطلوب. الأرقام إرشادية للديمو وليست قائمة أسعار.</div>`;
};

function calcCostOf(c) {
  const material = Math.round((c.sqft * c.sqftPrice + c.hardware) * 100) / 100;
  const wage = Math.round((c.minutes / 60) * c.hourWage * 100) / 100;
  const direct = material + wage;
  const overhead = Math.round(direct * c.overhead / 100 * 100) / 100;
  const total = Math.round((direct + overhead) * 100) / 100;
  const price = Math.round(total / (1 - c.margin / 100) * 100) / 100;
  return { material, wage, overhead, total, price, profit: Math.round((price - total) * 100) / 100 };
}
function readCost() {
  const g = (id) => Number(document.getElementById('c_' + id).value) || 0;
  return { product: document.getElementById('c_product').value, sqft: g('sqft'), sqftPrice: g('sqftPrice'), hardware: g('hardware'), minutes: g('minutes'), hourWage: g('hourWage'), overhead: g('overhead'), margin: g('margin') };
}
function calcCost() {
  const c = readCost(); const x = calcCostOf(c);
  document.getElementById('costOut').innerHTML = `
    <div class="grid g2">
      <div class="kpi"><div class="l">تكلفة الخامات</div><div class="v" style="font-size:22px">${x.material}</div></div>
      <div class="kpi"><div class="l">الأجر العادل ω</div><div class="v" style="font-size:22px">${x.wage}</div><div class="sub">${c.minutes} دقيقة × ${c.hourWage} جنيه/ساعة</div></div>
      <div class="kpi"><div class="l">مصاريف غير مباشرة</div><div class="v" style="font-size:22px">${x.overhead}</div><div class="sub">${c.overhead}%</div></div>
      <div class="kpi"><div class="l">التكلفة الكلية</div><div class="v" style="font-size:22px">${x.total}</div></div>
    </div>
    <div class="hr"></div>
    <div class="grid g2">
      <div class="kpi" style="border-color:var(--primary)"><div class="l">سعر البيع المقترح</div><div class="v">${x.price} جنيه</div><div class="sub">هامش ${c.margin}%</div></div>
      <div class="kpi"><div class="l">ربح القطعة</div><div class="v" style="font-size:22px">${x.profit} جنيه</div></div>
    </div>`;
}
async function saveCost() {
  const r = await api('/cost', readCost());
  if (r.ok) { await refresh(); toast('تم حفظ الحساب', 'ok'); }
}

VIEWS.appfeed = () => {
  const ev = S.data.appEvents;
  const label = { kit_receipt: 'استلام طقم', completion: 'تحديث إنجاز', support: 'طلب دعم' };
  cp('سجل تطبيق المتدربة', 'كل ما تسجله المتدربة على الموبايل يظهر هنا فورًا',
    `<button class="btn primary" onclick="window.open('/app','_blank')">فتح تطبيق المتدربة</button>`);
  return `<div class="grid g2">
    <div class="card"><div class="hd">السجل (${ev.length})</div><div class="bd">
      <div class="feed">${ev.map(e => { const t = trainee(e.traineeId); const ico = { kit_receipt: '📦', completion: '✅', support: '🆘' }[e.type] || '•';
        return `<div class="it"><span class="ico">${ico}</span><div style="flex:1"><b>${esc(t ? t.name : e.traineeId)}</b> · ${label[e.type] || e.type}${e.qty ? ' +' + e.qty : ''}
          <div class="tiny muted">${esc(e.note || '')} · ${fmtDate(e.at)} ${e.source === 'app-offline' ? pill('من الأوفلاين', 'warn') : ''}</div></div></div>`; }).join('')}</div>
    </div></div>
    <div class="card"><div class="hd">التطبيق على الموبايل</div><div class="bd">
      <div class="qrbox">
        <div class="phone"><div class="scr">
          <div style="font-weight:700;color:#714B67;margin-bottom:8px">آمون · تطبيق المتدربة</div>
          <div style="background:#f4f1f5;border-radius:8px;padding:10px;margin-bottom:8px">📦 استلام الطقم<div class="tiny muted">مسجل اليوم</div></div>
          <div style="display:flex;gap:6px;margin-bottom:8px"><div style="flex:1;background:#714B67;color:#fff;border-radius:8px;padding:10px;text-align:center">+1</div><div style="flex:1;background:#00A09D;color:#fff;border-radius:8px;padding:10px;text-align:center">+5</div></div>
          <div style="background:#f9f9fb;border:1px dashed #ccc;border-radius:8px;padding:10px;text-align:center" class="tiny">يعمل بدون إنترنت<br>ويزامن أول ما الشبكة ترجع</div>
        </div></div>
        <div style="flex:1;min-width:220px">
          <div class="tiny muted">رابط التطبيق</div>
          <div class="mono" style="word-break:break-all;margin:4px 0 10px">${esc(location.origin)}/app</div>
          <button class="btn primary" onclick="window.open('/app','_blank')">افتح على الموبايل</button>
          <div class="hr"></div>
          <div class="tiny muted" style="line-height:1.9">
            تسجيل استلام الطقم، تحديث الإنجاز (+1 / +5)، إرسال طلب دعم، وقراءة مؤشر الأجر.<br>
            السجلات تُحفظ على الجهاز أولًا (أوفلاين) ثم تُرسل للسيرفر وتظهر في الباك أوفيس.
          </div>
        </div>
      </div>
    </div></div>
  </div>`;
};

VIEWS.about = () => {
  const d = S.data;
  cp('عن الديمو', 'ما هو حقيقي وما هو ناقص');
  return `<div class="grid g2">
  <div class="card"><div class="hd">الوثيقة المرجعية</div><div class="bd">
    <div class="tiny muted">الكود</div><div class="mono">${esc(d.program.code)}</div>
    <div class="tiny muted" style="margin-top:8px">الإصدار</div><div class="mono">${esc(d.program.version)}</div>
    <div class="tiny muted" style="margin-top:8px">الجهة</div><div>${esc(d.program.title)}</div>
    <div class="tiny muted" style="margin-top:8px">المدة</div><div>${d.program.weeks} أسبوعًا · ${d.program.hours} ساعة · ${d.program.units.length} وحدات</div>
    <div class="tiny muted" style="margin-top:8px">المرجعية</div><div>ISO 9001 &amp; ISO 21001 — بند الكفاءة 7.2</div>
  </div></div>
  <div class="card"><div class="hd">حالة الديمو</div><div class="bd">
    <div class="tiny" style="line-height:2">
      <b>شغال بالكامل:</b> البرنامج والوحدات والجدول، التسجيل وموافقة ولي الأمر، الجلسات والحضور بقاعدة 85%، التقييم الموزون 15/45/25/15، مصفوفة المهارات وبطاقة PIN، بوابات الجودة، إصدار الشهادة بشرط الاجتياز، حساب تكلفة القطعة والأجر ω، وتطبيق المتدربة (PWA) بالأوفلاين والمزامنة.<br>
      <b>بيانات الديمو:</b> سبع متدربات وجلسات لأربعة أسابيع. كل شيء يُحفظ في ذاكرة السيرفر ويُرجع لحالته الأصلية مع كل إعادة تشغيل.
    </div>
    <div class="hr"></div>
    <button class="btn" onclick="resetDemo()">إعادة ضبط بيانات الديمو</button>
    <div class="tiny muted" style="margin-top:10px">بدأ السيرفر: ${new Date(d.meta.startedAt).toLocaleString('ar-EG')}</div>
  </div></div></div>`;
};

/* ---------- actions ---------- */
async function addTrainee() {
  const name = prompt('اسم المتدربة'); if (!name) return;
  const dob = prompt('تاريخ الميلاد (YYYY-MM-DD)', '2012-05-01') || '2012-05-01';
  const guardian = prompt('اسم ولي الأمر') || '';
  const phone = prompt('تليفون ولي الأمر') || '';
  const r = await api('/trainee', { action: 'add', name, dob, guardian, guardianPhone: phone });
  if (r.ok) { await refresh(); toast('تم التسجيل — بانتظار موافقة ولي الأمر', 'ok'); location.hash = '#/trainees/' + r.trainee.id; }
}
async function saveTrainee(id, field, value) {
  const r = await api('/trainee', { traineeId: id, [field]: value });
  if (r.ok) { await refresh(); toast('تم الحفظ', 'ok'); }
}
async function setConsent(id, val) {
  const r = await api('/consent', { traineeId: id, consent: val });
  if (r.ok) { await refresh(); toast(val ? 'تم تسجيل موافقة ولي الأمر' : 'تم إلغاء الموافقة', val ? 'ok' : ''); }
}
async function markAttendance(sessionId, traineeId, status) {
  const r = await api('/attendance', { sessionId, traineeId, status });
  if (r.ok) { await refresh(); }
}
async function setSessionState(id, state) {
  const r = await api('/session-state', { sessionId: id, state });
  if (r.ok) { await refresh(); toast(state === 'done' ? 'الجلسة أصبحت منعقدة' : 'رجعت مخططة', 'ok'); }
}
function calcEval(id) {
  const inputs = document.querySelectorAll('.score-in');
  let total = 0;
  inputs.forEach(inp => {
    const w = Number(inp.dataset.w);
    const v = Number(inp.value) || 0;
    total += v * w / 100;
  });
  document.getElementById('evalTotal').textContent = Math.round(total * 10) / 10;
}
async function saveEval(id, approve) {
  const scores = {};
  document.querySelectorAll('.score-in').forEach(inp => { scores[inp.dataset.w] = Number(inp.value) || 0; });
  const r = await api('/evaluation', { traineeId: id, scores, approve });
  if (r.ok) { await refresh(); toast(approve ? 'تم اعتماد التقييم' : 'تم حفظ المسودة', 'ok'); }
}
async function cycleSkill(tid, sid) {
  const cur = (S.data.skills[tid] && S.data.skills[tid].levels[sid]) || 0;
  const next = (cur + 1) % 4;
  const r = await api('/skills', { traineeId: tid, skillId: sid, level: next });
  if (r.ok) await refresh();
}
async function setPin(tid, pin) {
  const r = await api('/skills', { traineeId: tid, pin });
  if (r.ok) { await refresh(); toast(pin ? 'تم تسجيل التخصص ' + pin : 'تم إلغاء التخصص', 'ok'); }
}
async function setGate(tid, gid, state) {
  const r = await api('/gate', { traineeId: tid, gateId: gid, state });
  if (r.ok) await refresh();
}
async function issueCert(tid) {
  const r = await api('/certificate', { traineeId: tid });
  if (r.ok) { await refresh(); toast('تم إصدار الشهادة ' + r.certificate.number, 'ok'); showCert(r.certificate.id); }
  else toast('مش هينفع: ' + (r.blockers || []).join(' · '), 'bad');
}
function showCert(cid) {
  const c = S.data.certificates.find(x => x.id === cid); if (!c) return;
  const t = trainee(c.traineeId);
  const box = document.getElementById('certView');
  if (!box) return;
  box.innerHTML = `<div class="cert" style="margin-top:16px">
    <div class="num">${esc(c.number)}</div>
    <h2>شهادة اجتياز معتمدة</h2>
    <div class="tiny muted">${esc(S.data.program.title)}</div>
    <div class="name">${esc(t ? t.name : '')}</div>
    <div class="tiny">أتمت البرنامج التدريبي ${S.data.program.weeks} أسبوعًا / ${S.data.program.hours} ساعة واجتازت بوابات الجودة الخمس</div>
    <div style="margin-top:10px">${esc(c.level)} · ${fmtDate(c.issuedAt)}</div>
    <div class="seal">اعتماد<br>آمون</div>
  </div>
  <div class="noprint" style="margin-top:10px"><button class="btn" onclick="window.print()">طباعة</button></div>`;
  box.scrollIntoView({ behavior: 'smooth' });
}
async function resetDemo() {
  if (!confirm('إرجاع كل بيانات الديمو لحالتها الأصلية؟')) return;
  await api('/reset', {});
  await refresh(); toast('تم ضبط الديمو من جديد', 'ok');
}

/* ---------- router ---------- */
function route() {
  const h = (location.hash || '#/dashboard').replace(/^#\//, '');
  const [name, id] = h.split('/');
  const fn = VIEWS[name] || VIEWS.dashboard;
  renderSidebar();
  $('#view').innerHTML = fn(id);
  if (name === 'costing') calcCost();
  if (name === 'session' || name === 'unit' || name === 'trainee') { /* detail views set their own cp */ }
  if (!['dashboard', 'trainees', 'program', 'sessions', 'evaluation', 'skills', 'gates', 'certificates', 'costing', 'appfeed', 'about', 'tracks', 'unit', 'session', 'trainee'].includes(name)) VIEWS.dashboard();
  window.scrollTo(0, 0);
}
async function boot() {
  const r = await fetch('/api/state'); S.data = await r.json();
  if (!location.hash) location.hash = '#/dashboard';
  render();
  window.addEventListener('hashchange', () => { render(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
function render() { route(); }
boot();
