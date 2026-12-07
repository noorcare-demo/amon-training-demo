// AMON Craft Platform - training program demo (self-contained, no dependencies)
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC = __dirname;

// ---------- program reference data (from AMON-TRN-YTH-072 v2.1.0) ----------
const PROGRAM = {
  code: 'AMON-TRN-YTH-072',
  version: 'v2.1.0',
  title: 'منصة آمون الحرفية — أكاديمية نيفرت للتأهيل الحرفي والرقمي',
  weeks: 16, hours: 96, weeklyHours: 6, practicalPct: 65, adminPct: 35,
  units: [
    { id: 'U1', n: 1, name: 'السلامة وعلوم الجلود والثقافة المؤسسية', weeks: '1 – 2', w1: 1, w2: 2, hours: 12,
      technical: ['التعرف على الجلود الطبيعية (البقري، الماعز، الشمواه)', 'التمييز بين الجلد الطبيعي والصناعي', 'فحص عيوب الجلد', 'تحديد اتجاه الألياف والسمك'],
      admin: ['قواعد السلامة المهنية (PPE)', 'نظام ترتيب بيئة العمل (5S)', 'التعريف بمنظومة آمون ومصنع نيفرت', 'مفهوم الجودة من المرة الأولى (ISO 9001)'] },
    { id: 'U2', n: 2, name: 'قراءة الباترون والتعشيش وتجهيز الأطقم', weeks: '3 – 4', w1: 3, w2: 4, hours: 12,
      technical: ['قراءة الباترونات الهندسية', 'ترتيب القطع لتقليل الهالك (Nesting)', 'الترقيم التسلسلي لأجزاء الطقم', 'التعامل مع أطقم القطع المجهزة بالليزر (Numbered Kits)'],
      admin: ['فهم وحدة القياس المزدوجة (القدم المربع والقطعة)', 'مفهوم استغلال القص (Yield)', 'مطابقة كود المنتج (SKU) مع بطاقة التشغيل'] },
    { id: 'U3', n: 3, name: 'التخفيف والتجميع واللصق الآمن', weeks: '5 – 7', w1: 5, w2: 7, hours: 18,
      technical: ['ضبط سمك الأطراف (Edge Skiving)', 'استخدام اللواصق المائية الصديقة للبيئة', 'تثبيت البطانات الداخلية', 'تركيب السحابات والكباسين والحلقات المعدنية'],
      admin: ['إدارة الوقت المعياري للعملية (Standard Minutes)', 'الالتزام بفواصل الجفاف (Drying Lag)', 'تقليل الفاقد في الخامات'] },
    { id: 'U4', n: 4, name: 'الخياطة اليدوية المتقنة والتشطيب', weeks: '8 – 10', w1: 8, w2: 10, hours: 18,
      technical: ['التخريم المنتظم بالشوكة', 'غرزة السرج اليدوية المزدوجة (Saddle Stitching)', 'صقل وتلوين الحواف (Edge Burnishing)', 'ضبط شد الخيط'],
      admin: ['معيار عدد الغرز في البوصة (SPI)', 'مطابقة المنتج مع العينة الذهبية (Golden Sample)', 'توثيق الملاحظات الفنية'] },
    { id: 'U5', n: 5, name: 'الزخرفة والحفر اليدوي التراثي (Tooling)', weeks: '11 – 12', w1: 11, w2: 12, hours: 12,
      technical: ['نقل التصميمات التراثية (اللوتس والزخارف النباتية) على الجلد النباتي', 'الحفر والدق بالأقلام المعدنية', 'التعتيق اليدوي للون (Antiquing)'],
      admin: ['حماية التصاميم التراثية والملكية الفكرية', 'التوثيق البصري لمراحل العمل', 'بناء الهوية الحرفية المميزة للتجمع التراثي (HER)'] },
    { id: 'U6', n: 6, name: 'التشغيل الرقمي على تطبيق آمون (PWA)', weeks: '13 – 14', w1: 13, w2: 14, hours: 12,
      technical: ['تطبيق عملي على استلام طقم (Kit) حقيقي', 'تنفيذ دفعة تدريبية مصغرة (5 قطع) من السلع الصغيرة (SGD) والمحافظ (WAL)'],
      admin: ['استخدام تطبيق الهاتف للأسر (/app) بدون إنترنت', 'تسجيل استلام الطقم وتحديث الإنجاز (+1 / +5)', 'إرسال طلبات الدعم', 'قراءة مؤشرات الأجر'] },
    { id: 'U7', n: 7, name: 'ضبط الجودة والتسعير ومشروع التخرج', weeks: '15 – 16', w1: 15, w2: 16, hours: 12,
      technical: ['تنفيذ منتج متكامل (محفظة أو حقيبة صغيرة) وفق مواصفات التصدير', 'اجتياز الفحص النهائي على بوابات الجودة الخمس'],
      admin: ['حساب تكلفة القطعة والأجر العادل (ω)', 'التسعير وهامش الربح', 'محاكاة تسليم الدفعة (QC Pass)', 'تحديث مصفوفة المهارات'] }
  ],
  tracks: [
    { id: 'cadet', name: 'المسار التمهيدي (البراعم)', ages: '10 – 13 سنة',
      outcome: 'شهادة اجتياز تأسيسية (Level-01 Cadet) وتأهيل للانتقال للمسار المتقدم',
      technical: 'التعرف على أنواع الجلود الطبيعية، مبادئ الرسم على الجلد، التلوين المائي الآمن، التضفير اليدوي، وتجميع القطع الجاهزة (Kits) دون أدوات حادة',
      admin: 'مبادئ التنظيم والنظافة (5S)، قراءة بطاقة الصنف (SKU)، العمل الجماعي، وحساب الخامات الأساسية',
      color: '#00A09D' },
    { id: 'applied', name: 'المسار التطبيقي (الشابات)', ages: '14 – 18 سنة',
      outcome: 'اعتماد في مصفوفة المهارات (SGD / WAL / HER) وبطاقة PIN',
      technical: 'قص الباترونات بالاستمبات الآمنة، التخفيف (Skiving)، اللصق المائي الآمن، الخياطة اليدوية (Saddle Stitch)، الحفر اليدوي (Tooling)، وتشطيب الحواف',
      admin: 'إدارة الدفعة (Lot) عبر تطبيق آمون، فحص الجودة الذاتي (QC)، حساب التكلفة والوقت المعياري، وريادة الأعمال بإشراف الأسرة',
      color: '#714B67' }
  ],
  weights: [
    { id: 'compliance', name: 'الالتزام والسلامة المهنية', weight: 15, desc: 'الحضور المنتظم بنسبة لا تقل عن 85%، والالتزام التام بإجراءات السلامة ونظافة موقع العمل (5S)', min: 60 },
    { id: 'technical', name: 'الكفاءة الفنية ومطابقة العينة الذهبية', weight: 45, desc: 'دقة أبعاد لا تتجاوز ± 1.0 مم، انتظام الغرز وتشطيب الحواف دون عيوب ظاهرة (Zero Critical Defects)', min: 60 },
    { id: 'digital', name: 'الكفاءة الإدارية والرقمية', weight: 25, desc: 'استخدام تطبيق آمون لتسجيل استلام الأطقم والإنجاز، وحساب تكلفة الخامات والوقت المعياري بدقة', min: 60 },
    { id: 'speed', name: 'السرعة المعيارية وربط المهارات', weight: 15, desc: 'معامل سرعة لا يقل عن 0.75 من الزمن المعياري، وتسجيل التخصص المعتمد في سجل الوحدة الأسرية (SGD / WAL / HER)', min: 60 }
  ],
  gates: [
    { id: 'G1', name: 'بوابة السلامة والالتزام', criteria: 'PPE مكتمل، التزام 5S، لا حوادث، حضور لا يقل عن 85%' },
    { id: 'G2', name: 'بوابة اكتمال الطقم ومطابقة SKU', criteria: 'استلام الطقم مسجل على التطبيق، عدد القطع مطابق، كود SKU مطابق لبطاقة التشغيل' },
    { id: 'G3', name: 'بوابة المطابقة الفنية للعينة الذهبية', criteria: 'الأبعاد داخل ± 1.0 مم، انتظام الغرز، تشطيب الحواف دون عيوب ظاهرة (Zero Critical Defects)' },
    { id: 'G4', name: 'بوابة التوثيق الرقمي', criteria: 'كل مراحل الإنجاز مسجلة على تطبيق آمون، لا توجد سجلات معلقة أو غير مزامنة' },
    { id: 'G5', name: 'بوابة التسعير والتسليم النهائي', criteria: 'حساب تكلفة القطعة والأجر العادل (ω)، اعتماد QC Pass، جاهزية التسليم' }
  ],
  skills: [
    { id: 'S1', name: 'قراءة الباترون', unit: 'U2' },
    { id: 'S2', name: 'التعشيش وتقليل الهالك', unit: 'U2' },
    { id: 'S3', name: 'التخفيف (Skiving)', unit: 'U3' },
    { id: 'S4', name: 'اللصق الآمن', unit: 'U3' },
    { id: 'S5', name: 'غرزة السرج', unit: 'U4' },
    { id: 'S6', name: 'تشطيب الحواف', unit: 'U4' },
    { id: 'S7', name: 'الحفر التراثي (Tooling)', unit: 'U5' },
    { id: 'S8', name: 'التشغيل الرقمي (PWA)', unit: 'U6' },
    { id: 'S9', name: 'حساب التكلفة والوقت', unit: 'U7' }
  ],
  pinUnits: ['SGD', 'WAL', 'HER']
};

// ---------- in-memory store: rebuilt from seed on every restart ----------
let db = null;

function seed() {
  const trainees = [
    { id: 'T1', code: 'AMN-001', name: 'ملك سعيد عبد الرحمن', dob: '2014-03-11', guardian: 'سعيد عبد الرحمن', guardianPhone: '01001234567', consent: true, consentAt: '2026-09-06', joined: '2026-09-07', status: 'active' },
    { id: 'T2', code: 'AMN-002', name: 'حبيبة مصطفى كامل', dob: '2013-07-22', guardian: 'مصطفى كامل', guardianPhone: '01109876543', consent: true, consentAt: '2026-09-06', joined: '2026-09-07', status: 'active' },
    { id: 'T3', code: 'AMN-003', name: 'جنى أحمد فتحي', dob: '2009-01-30', guardian: 'أحمد فتحي', guardianPhone: '01204567890', consent: true, consentAt: '2026-09-08', joined: '2026-09-09', status: 'active' },
    { id: 'T4', code: 'AMN-004', name: 'نور الدين محمود', dob: '2008-11-05', guardian: 'محمود السيد', guardianPhone: '01505551234', consent: true, consentAt: '2026-09-08', joined: '2026-09-09', status: 'active' },
    { id: 'T5', code: 'AMN-005', name: 'سلمى إبراهيم حسن', dob: '2009-05-19', guardian: 'إبراهيم حسن', guardianPhone: '01007778899', consent: false, consentAt: null, joined: '2026-09-14', status: 'pending_consent' },
    { id: 'T6', code: 'AMN-006', name: 'ريم خالد عبد الله', dob: '2012-09-02', guardian: 'خالد عبد الله', guardianPhone: '01112345678', consent: true, consentAt: '2026-09-10', joined: '2026-09-11', status: 'active' },
    { id: 'T7', code: 'AMN-007', name: 'يوسف عادل رشاد', dob: '2008-02-14', guardian: 'عادل رشاد', guardianPhone: '01233445566', consent: true, consentAt: '2026-09-10', joined: '2026-09-11', status: 'active' }
  ];
  // age -> track
  trainees.forEach(t => {
    const age = 2026 - Number(t.dob.slice(0, 4)) - (Number(t.dob.slice(5, 7)) > 11 ? 1 : 0);
    t.age = age;
    t.track = age <= 13 ? 'cadet' : 'applied';
  });

  // sessions: two per unit (weeks), first six units partly held
  const sessions = [];
  const topics = {
    U1: ['السلامة المهنية وPPE ونظام 5S', 'أنواع الجلود الطبيعية وفحص العيوب'],
    U2: ['قراءة الباترون الهندسي', 'التعشيش وتجهيز الأطقم المرقمة'],
    U3: ['التخفيف الآمن وضبط سمك الأطراف', 'اللواصق المائية وتركيب البطانات'],
    U4: ['التخريم وغرزة السرج', 'صقل الحواف وضبط شد الخيط'],
    U5: ['نقل الزخارف التراثية', 'الحفر والتعتيك اليدوي'],
    U6: ['استلام الطقم على التطبيق', 'دفعة تدريبية مصغرة (5 قطع)'],
    U7: ['مشروع التخرج وضبط الجودة', 'التسعير ومراجعة بوابات الجودة']
  };
  let seq = 0;
  PROGRAM.units.forEach(u => {
    [0, 1].forEach(i => {
      seq++;
      const w = i === 0 ? u.w1 : u.w2;
      const d = new Date(Date.UTC(2026, 8, 5 + (w - 1) * 7 + i * 3));
      sessions.push({
        id: 'S' + String(seq).padStart(3, '0'),
        unitId: u.id, n: seq, week: w, date: d.toISOString().slice(0, 10),
        hours: u.hours / 2, topic: topics[u.id][i],
        state: w <= 4 ? 'done' : (w === 5 ? 'planned' : 'planned'),
        attendance: {}
      });
    });
  });
  // attendance for held sessions
  const held = sessions.filter(s => s.state === 'done');
  const pattern = { T1: ['present', 'present'], T2: ['present', 'late'], T3: ['present', 'present'], T4: ['absent', 'present'], T5: ['present', 'present'], T6: ['present', 'present'], T7: ['present', 'present'] };
  held.forEach((s, idx) => {
    trainees.forEach(t => {
      const p = pattern[t.id] || ['present', 'present'];
      s.attendance[t.id] = idx % 2 === 0 ? p[0] : p[1];
    });
  });

  const evaluations = {};
  const evalSeed = {
    T1: { compliance: 95, technical: 78, digital: 82, speed: 76 },
    T2: { compliance: 90, technical: 84, digital: 88, speed: 80 },
    T3: { compliance: 92, technical: 86, digital: 90, speed: 84 },
    T4: { compliance: 72, technical: 68, digital: 74, speed: 70 },
    T5: { compliance: 88, technical: 0, digital: 0, speed: 0 },
    T6: { compliance: 86, technical: 74, digital: 80, speed: 78 },
    T7: { compliance: 94, technical: 90, digital: 92, speed: 88 }
  };
  Object.keys(evalSeed).forEach(id => { evaluations[id] = { scores: evalSeed[id], approved: id !== 'T5', at: id !== 'T5' ? '2026-12-01' : null }; });

  const skills = {};
  const skillSeed = { T1: { S1: 3, S2: 2, S3: 2, S4: 2, S5: 1, S6: 1, S7: 1, S8: 3, S9: 1 }, T3: { S1: 3, S2: 3, S3: 3, S4: 2, S5: 3, S6: 2, S7: 1, S8: 3, S9: 2 }, T7: { S1: 3, S2: 3, S3: 3, S4: 3, S5: 3, S6: 3, S7: 2, S8: 3, S9: 3 } };
  trainees.forEach(t => { skills[t.id] = { levels: Object.assign({ S1: 0, S2: 0, S3: 0, S4: 0, S5: 0, S6: 0, S7: 0, S8: 0, S9: 0 }, skillSeed[t.id] || {}), pin: t.id === 'T3' ? 'WAL' : null, pinAt: t.id === 'T3' ? '2026-11-28' : null }; });

  const gates = {};
  trainees.forEach(t => {
    const full = t.id === 'T7' || t.id === 'T3';
    gates[t.id] = { G1: 'pass', G2: 'pass', G3: full ? 'pass' : 'pending', G4: full ? 'pass' : 'pending', G5: full ? 'pass' : 'pending' };
  });

  return {
    seededAt: new Date().toISOString(),
    program: PROGRAM,
    trainees,
    sessions,
    evaluations,
    skills,
    gates,
    certificates: [
      { id: 'C1', traineeId: 'T3', number: 'AMON-CERT-2026-0001', issuedAt: '2026-12-02', level: 'Level-02 Applied', status: 'issued' }
    ],
    appEvents: [
      { id: 'E1', traineeId: 'T3', type: 'kit_receipt', qty: 1, note: 'طقم محفظة WAL-014', at: '2026-12-03T10:12:00', synced: true, source: 'app' },
      { id: 'E2', traineeId: 'T3', type: 'completion', qty: 5, note: 'دفعة تدريبية', at: '2026-12-03T15:40:00', synced: true, source: 'app' },
      { id: 'E3', traineeId: 'T7', type: 'kit_receipt', qty: 1, note: 'طقم حقيبة SGD-021', at: '2026-12-04T09:05:00', synced: true, source: 'app' },
      { id: 'E4', traineeId: 'T7', type: 'completion', qty: 3, note: 'تشطيب الحواف', at: '2026-12-04T13:20:00', synced: true, source: 'app' },
      { id: 'E5', traineeId: 'T1', type: 'support', qty: 0, note: 'الخيط بيتقطع معايا', at: '2026-12-05T11:02:00', synced: true, source: 'app' }
    ],
    costs: [
      { id: 'K1', product: 'محفظة WAL-014', sqft: 1.4, sqftPrice: 210, hardware: 35, minutes: 95, hourWage: 60, overhead: 12, margin: 35, at: '2026-12-01' }
    ]
  };
}

db = seed();
const startedAt = new Date().toISOString();
let seqCounter = 1000;
const nid = (p) => p + (++seqCounter);

// ---------- computed helpers ----------
function attendanceOf(traineeId) {
  const held = db.sessions.filter(s => s.state === 'done');
  let attended = 0, total = 0;
  held.forEach(s => {
    const v = s.attendance[traineeId];
    if (!v) return;
    total++;
    if (v === 'present' || v === 'late') attended++;
  });
  const pct = total ? Math.round((attended / total) * 1000) / 10 : 0;
  return { attended, total, pct, ok: pct >= 85 };
}
function evalTotal(scores) {
  let total = 0;
  db.program.weights.forEach(w => { total += ((Number(scores[w.id]) || 0) * w.weight) / 100; });
  return Math.round(total * 10) / 10;
}
function evalDetail(scores) {
  return db.program.weights.map(w => ({
    id: w.id, name: w.name, weight: w.weight,
    score: Number(scores[w.id]) || 0,
    weighted: Math.round(((Number(scores[w.id]) || 0) * w.weight / 100) * 10) / 10,
    min: w.min, belowMin: (Number(scores[w.id]) || 0) < w.min
  }));
}
function blockersFor(t) {
  const b = [];
  if (!t.consent) b.push('موافقة ولي الأمر غير مسجلة');
  const att = attendanceOf(t.id);
  if (!att.ok) b.push(`نسبة الحضور ${att.pct}% أقل من 85%`);
  const ev = db.evaluations[t.id];
  if (!ev || !ev.approved) b.push('التقييم لم يُعتمد بعد');
  if (ev && ev.approved) {
    const d = evalDetail(ev.scores);
    d.forEach(x => { if (x.belowMin) b.push(`${x.name}: ${x.score} أقل من الحد الأدنى ${x.min}`); });
    const total = evalTotal(ev.scores);
    if (total < 70) b.push(`المجموع الموزون ${total} أقل من 70`);
  }
  const g = db.gates[t.id] || {};
  db.program.gates.forEach(gate => { if (g[gate.id] !== 'pass') b.push(`${gate.name}: لم تُجتز`); });
  if (t.track === 'applied' && !(db.skills[t.id] && db.skills[t.id].pin)) b.push('لم تُسجَّل وحدة التخصص (SGD / WAL / HER)');
  return b;
}

// ---------- tiny router ----------
function send(res, code, obj, headers) {
  const body = typeof obj === 'string' ? obj : JSON.stringify(obj);
  res.writeHead(code, Object.assign({
    'Content-Type': typeof obj === 'string' ? 'text/html; charset=utf-8' : 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  }, headers || {}));
  res.end(body);
}
function readBody(req) {
  return new Promise(resolve => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { resolve({}); } });
  });
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

async function api(req, res, url) {
  const p = url.pathname.replace(/^\/api/, '');
  const body = req.method === 'POST' ? await readBody(req) : {};

  if (p === '/state') {
    const trainees = db.trainees.map(t => Object.assign({}, t, {
      attendance: attendanceOf(t.id),
      evalTotal: db.evaluations[t.id] && db.evaluations[t.id].approved ? evalTotal(db.evaluations[t.id].scores) : null,
      evalApproved: !!(db.evaluations[t.id] && db.evaluations[t.id].approved),
      blockers: blockersFor(t),
      certificate: db.certificates.find(c => c.traineeId === t.id) || null
    }));
    return send(res, 200, { meta: { seededAt: db.seededAt, startedAt, version: db.program.version }, program: db.program, trainees, sessions: db.sessions, evaluations: db.evaluations, skills: db.skills, gates: db.gates, certificates: db.certificates, appEvents: db.appEvents, costs: db.costs });
  }
  if (p === '/consent') {
    const t = db.trainees.find(x => x.id === body.traineeId);
    if (!t) return send(res, 404, { error: 'not found' });
    t.consent = !!body.consent;
    t.consentAt = t.consent ? new Date().toISOString().slice(0, 10) : null;
    t.status = t.consent ? 'active' : 'pending_consent';
    return send(res, 200, { ok: true, trainee: t });
  }
  if (p === '/trainee') {
    if (body.action === 'add') {
      const t = { id: nid('T'), code: 'AMN-' + String(db.trainees.length + 1).padStart(3, '0'), name: body.name || 'متدربة جديدة', dob: body.dob || '2012-01-01', guardian: body.guardian || '', guardianPhone: body.guardianPhone || '', consent: false, consentAt: null, joined: new Date().toISOString().slice(0, 10), status: 'pending_consent' };
      const age = 2026 - Number(t.dob.slice(0, 4));
      t.age = age; t.track = age <= 13 ? 'cadet' : 'applied';
      db.trainees.push(t);
      db.evaluations[t.id] = { scores: { compliance: 0, technical: 0, digital: 0, speed: 0 }, approved: false, at: null };
      db.skills[t.id] = { levels: { S1: 0, S2: 0, S3: 0, S4: 0, S5: 0, S6: 0, S7: 0, S8: 0, S9: 0 }, pin: null, pinAt: null };
      db.gates[t.id] = { G1: 'pending', G2: 'pending', G3: 'pending', G4: 'pending', G5: 'pending' };
      return send(res, 200, { ok: true, trainee: t });
    }
    const t = db.trainees.find(x => x.id === body.traineeId);
    if (!t) return send(res, 404, { error: 'not found' });
    ['name', 'dob', 'guardian', 'guardianPhone'].forEach(k => { if (body[k] !== undefined) t[k] = body[k]; });
    const age = 2026 - Number(t.dob.slice(0, 4)); t.age = age; t.track = age <= 13 ? 'cadet' : 'applied';
    return send(res, 200, { ok: true, trainee: t });
  }
  if (p === '/attendance') {
    const s = db.sessions.find(x => x.id === body.sessionId);
    if (!s) return send(res, 404, { error: 'not found' });
    s.attendance[body.traineeId] = body.status;
    if (s.state === 'planned') s.state = 'done';
    return send(res, 200, { ok: true, session: s });
  }
  if (p === '/session-state') {
    const s = db.sessions.find(x => x.id === body.sessionId);
    if (!s) return send(res, 404, { error: 'not found' });
    s.state = body.state;
    return send(res, 200, { ok: true, session: s });
  }
  if (p === '/evaluation') {
    const ev = db.evaluations[body.traineeId] || (db.evaluations[body.traineeId] = { scores: {}, approved: false, at: null });
    Object.keys(ev.scores).forEach(k => { if (body.scores && body.scores[k] !== undefined) ev.scores[k] = Number(body.scores[k]); });
    if (body.approve) { ev.approved = true; ev.at = new Date().toISOString().slice(0, 10); }
    return send(res, 200, { ok: true, evaluation: ev, total: evalTotal(ev.scores), detail: evalDetail(ev.scores) });
  }
  if (p === '/skills') {
    const sk = db.skills[body.traineeId];
    if (!sk) return send(res, 404, { error: 'not found' });
    if (body.skillId) sk.levels[body.skillId] = Number(body.level);
    if (body.pin !== undefined) { sk.pin = body.pin; sk.pinAt = body.pin ? new Date().toISOString().slice(0, 10) : null; }
    return send(res, 200, { ok: true, skills: sk });
  }
  if (p === '/gate') {
    const g = db.gates[body.traineeId];
    if (!g) return send(res, 404, { error: 'not found' });
    g[body.gateId] = body.state;
    return send(res, 200, { ok: true, gates: g });
  }
  if (p === '/certificate') {
    const t = db.trainees.find(x => x.id === body.traineeId);
    if (!t) return send(res, 404, { error: 'not found' });
    const blockers = blockersFor(t);
    if (blockers.length) return send(res, 409, { ok: false, blockers });
    const existing = db.certificates.find(c => c.traineeId === t.id);
    if (existing) return send(res, 200, { ok: true, certificate: existing, already: true });
    const cert = { id: nid('C'), traineeId: t.id, number: 'AMON-CERT-2026-' + String(db.certificates.length + 1).padStart(4, '0'), issuedAt: new Date().toISOString().slice(0, 10), level: t.track === 'cadet' ? 'Level-01 Cadet' : 'Level-02 Applied', status: 'issued' };
    db.certificates.push(cert);
    return send(res, 200, { ok: true, certificate: cert });
  }
  if (p === '/app-event') {
    const ev = { id: nid('E'), traineeId: body.traineeId, type: body.type, qty: Number(body.qty) || 0, note: body.note || '', at: body.at || new Date().toISOString().slice(0, 19), synced: true, source: body.source || 'app' };
    db.appEvents.unshift(ev);
    return send(res, 200, { ok: true, event: ev });
  }
  if (p === '/sync') {
    const list = Array.isArray(body.events) ? body.events : [];
    const saved = list.map(e => ({ id: nid('E'), traineeId: e.traineeId, type: e.type, qty: Number(e.qty) || 0, note: e.note || '', at: e.at || new Date().toISOString().slice(0, 19), synced: true, source: 'app-offline' }));
    db.appEvents = saved.concat(db.appEvents);
    return send(res, 200, { ok: true, accepted: saved.length, events: saved });
  }
  if (p === '/cost') {
    const c = { id: nid('K'), product: body.product || 'قطعة', sqft: Number(body.sqft) || 0, sqftPrice: Number(body.sqftPrice) || 0, hardware: Number(body.hardware) || 0, minutes: Number(body.minutes) || 0, hourWage: Number(body.hourWage) || 0, overhead: Number(body.overhead) || 0, margin: Number(body.margin) || 0, at: new Date().toISOString().slice(0, 10) };
    db.costs.unshift(c);
    return send(res, 200, { ok: true, cost: c, calc: costCalc(c) });
  }
  if (p === '/reset') { db = seed(); return send(res, 200, { ok: true, seededAt: db.seededAt }); }
  return send(res, 404, { error: 'unknown endpoint' });
}

function costCalc(c) {
  const material = Math.round((c.sqft * c.sqftPrice + c.hardware) * 100) / 100;
  const wage = Math.round(((c.minutes / 60) * c.hourWage) * 100) / 100;   // ω: fair wage for standard time
  const direct = material + wage;
  const overhead = Math.round((direct * c.overhead / 100) * 100) / 100;
  const total = Math.round((direct + overhead) * 100) / 100;
  const price = Math.round((total / (1 - c.margin / 100)) * 100) / 100;
  return { material, wage, overhead, total, price, profit: Math.round((price - total) * 100) / 100, omega: wage };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/')) {
    try { return await api(req, res, url); }
    catch (e) { return send(res, 500, { error: String(e && e.message || e) }); }
  }
  let rel = url.pathname === '/' ? '/index.html' : url.pathname;
  if (['/server.js', '/package.json', '/README.md'].includes(rel)) rel = '/__nope';
  if (rel === '/app' || rel === '/app/') rel = '/app.html';
  const file = path.join(PUBLIC, path.normalize(rel).replace(/^(\.\.[\/\\])+/, ''));
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, '<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;padding:40px;direction:rtl">الصفحة غير موجودة</body>');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Service-Worker-Allowed': '/' });
    res.end(data);
  });
});
server.listen(PORT, () => console.log('AMON demo on ' + PORT));
