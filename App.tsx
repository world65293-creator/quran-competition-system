import { useEffect, useMemo, useState } from 'react';
import { Student, Stage, StageSection, SectionStatus, DailyLog } from './types';
import {
  seedStudents, generateId, todayStr,
  calcStageProgress, calcTotalProgress,
  statusLabel, statusColor, statusBg,
  GRADE_OPTIONS, SECTION_OPTIONS,
  buildStage1, buildStage2, buildStage3, buildStage4,
} from './data';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';

const STORAGE_KEY = 'quran_competition_app_v2';
const DEFAULT_USERNAME = 'samaya';
const DEFAULT_PASSWORD = '123456';

interface Stored {
  students: Student[];
  credentials: { username: string; password: string };
}

const loadData = (): Stored => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Migration: ensure structure has stage4
      if (parsed.students && parsed.students.length && !parsed.students[0].stage4) {
        return { students: seedStudents(), credentials: parsed.credentials || { username: DEFAULT_USERNAME, password: DEFAULT_PASSWORD } };
      }
      return parsed;
    }
  } catch {}
  return { students: seedStudents(), credentials: { username: DEFAULT_USERNAME, password: DEFAULT_PASSWORD } };
};

const saveData = (data: Stored) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
};

export default function App() {
  const initial = loadData();
  const [students, setStudents] = useState<Student[]>(initial.students);
  const [credentials, setCredentials] = useState(initial.credentials);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'students' | 'stage1' | 'stage2' | 'stage3' | 'stage4' | 'attendance' | 'reports' | 'settings'>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  useEffect(() => {
    saveData({ students, credentials });
  }, [students, credentials]);

  const selectedStudent = students.find(s => s.id === selectedStudentId) || null;

  if (!isLoggedIn) {
    return <LoginPage credentials={credentials} onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen bg-stone-50" dir="rtl">
      <Sidebar activeView={activeView} setActiveView={setActiveView} onLogout={() => { setIsLoggedIn(false); setSelectedStudentId(null); }} students={students} />
      <main className="mr-0 lg:mr-64 p-4 md:p-6 min-h-screen">
        {activeView === 'dashboard' && <Dashboard students={students} onSelect={(id) => { setSelectedStudentId(id); setActiveView('students'); }} />}
        {activeView === 'students' && (
          <StudentsView
            students={students}
            setStudents={setStudents}
            selectedStudent={selectedStudent}
            setSelectedStudentId={setSelectedStudentId}
          />
        )}
        {activeView === 'stage1' && <StageView title="المرحلة الأولى" subtitle="سورة آل عمران - 5 أقسام" students={students} setStudents={setStudents} stageKey="stage1" />}
        {activeView === 'stage2' && <StageView title="المرحلة الثانية" subtitle="الجزء السادس والعشرون - 5 أقسام" students={students} setStudents={setStudents} stageKey="stage2" />}
        {activeView === 'stage3' && <StageView title="المرحلة الثالثة" subtitle="الجزء السابع والعشرون - 5 أقسام" students={students} setStudents={setStudents} stageKey="stage3" />}
        {activeView === 'stage4' && <StageView title="المرحلة الرابعة" subtitle="الجزء الثامن والعشرون - 5 أقسام" students={students} setStudents={setStudents} stageKey="stage4" />}
        {activeView === 'attendance' && <AttendanceView students={students} setStudents={setStudents} />}
        {activeView === 'reports' && <ReportsView students={students} />}
        {activeView === 'settings' && <SettingsView credentials={credentials} setCredentials={setCredentials} students={students} setStudents={setStudents} />}
      </main>
    </div>
  );
}

/* ---------------- LOGIN ---------------- */
function LoginPage({ credentials, onLogin }: { credentials: { username: string; password: string }; onLogin: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === credentials.username && password === credentials.password) onLogin();
    else setError('بيانات الدخول غير صحيحة');
  };

  return (
    <div className="min-h-screen islamic-pattern flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl card-shadow overflow-hidden animate-fadeIn">
        <div className="teal-gradient p-8 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #fff 0 1px, transparent 1px 30px)' }} />
          <div className="relative">
            <div className="text-5xl mb-3">📖</div>
            <h1 className="text-3xl font-bold mb-2 font-quran">مدرسة سمية</h1>
            <h2 className="text-xl font-semibold mb-1">مسابقة حفظ القرآن الكريم</h2>
            <p className="text-sm opacity-90">بوابة المعلمات المشرفات</p>
          </div>
        </div>
        <form onSubmit={submit} className="p-8 space-y-5">
          <div><label className="block text-sm font-semibold text-gray-700 mb-2">اسم المستخدم</label><input className="input-field" value={username} onChange={e => setUsername(e.target.value)} placeholder="اسم المستخدم" /></div>
          <div><label className="block text-sm font-semibold text-gray-700 mb-2">كلمة المرور</label><input type="password" className="input-field" value={password} onChange={e => setPassword(e.target.value)} placeholder="كلمة المرور" /></div>
          {error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-sm text-center">{error}</div>}
          <button type="submit" className="w-full gold-gradient text-white font-bold py-3 rounded-lg shadow-md hover:shadow-lg transition-all">تسجيل الدخول</button>
          <div className="text-xs text-gray-500 text-center bg-amber-50 p-3 rounded-lg border border-amber-200">
            <span className="font-semibold text-amber-800">بيانات الدخول الافتراضية:</span><br/>
            اسم المستخدم: <b>samaya</b> | كلمة المرور: <b>123456</b>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------------- SIDEBAR ---------------- */
function Sidebar({ activeView, setActiveView, onLogout, students }: any) {
  const [open, setOpen] = useState(false);
  const nav = [
    { key: 'dashboard', label: 'لوحة التحكم', icon: '🏠' },
    { key: 'students', label: 'إدارة الطالبات', icon: '👩‍🎓' },
    { key: 'stage1', label: 'آل عمران', icon: '1️⃣' },
    { key: 'stage2', label: 'الجزء 26', icon: '2️⃣' },
    { key: 'stage3', label: 'الجزء 27', icon: '3️⃣' },
    { key: 'stage4', label: 'الجزء 28', icon: '4️⃣' },
    { key: 'attendance', label: 'الحضور', icon: '📋' },
    { key: 'reports', label: 'التقارير', icon: '📊' },
    { key: 'settings', label: 'الإعدادات', icon: '⚙️' },
  ];

  return (
    <>
      <div className="lg:hidden fixed top-3 right-3 z-40">
        <button onClick={() => setOpen(!open)} className="bg-teal-700 text-white p-3 rounded-lg shadow-lg">☰</button>
      </div>
      {open && <div className="lg:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setOpen(false)} />}
      <aside className={`fixed top-0 right-0 h-screen w-64 bg-gradient-to-b from-teal-800 to-teal-900 text-white shadow-2xl z-40 transition-transform ${open ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 border-b border-teal-700/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center text-2xl shadow-lg">📖</div>
            <div>
              <h1 className="font-quran font-bold text-lg leading-tight">مدرسة سمية</h1>
              <p className="text-xs text-teal-200">حفظ القرآن الكريم</p>
            </div>
          </div>
        </div>
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-220px)]">
          {nav.map(n => (
            <button key={n.key} onClick={() => { setActiveView(n.key); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeView === n.key ? 'bg-amber-500 text-white shadow-md' : 'text-teal-100 hover:bg-teal-700/50'}`}>
              <span className="text-lg">{n.icon}</span><span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="absolute bottom-0 right-0 left-0 p-4 border-t border-teal-700/50">
          <div className="bg-teal-700/40 rounded-lg p-3 mb-3">
            <div className="text-xs text-teal-200">إجمالي الطالبات</div>
            <div className="text-2xl font-bold text-white">{students?.length || 0}</div>
          </div>
          <button onClick={onLogout} className="w-full bg-red-600/80 hover:bg-red-600 text-white py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all">🚪 تسجيل الخروج</button>
        </div>
      </aside>
    </>
  );
}

/* ---------------- DASHBOARD ---------------- */
function Dashboard({ students, onSelect }: { students: Student[]; onSelect: (id: string) => void }) {
  const total = students.length;
  const completedStage1 = students.filter(s => calcStageProgress(s.stage1) === 100).length;
  const completedStage2 = students.filter(s => calcStageProgress(s.stage2) === 100).length;
  const completedStage3 = students.filter(s => calcStageProgress(s.stage3) === 100).length;
  const lowProgress = students.filter(s => calcTotalProgress(s) < 30).length;
  const avg = total ? Math.round(students.reduce((sum, s) => sum + calcTotalProgress(s), 0) / total) : 0;

  const gradeStats = useMemo(() => {
    const map: Record<string, number> = {};
    students.forEach(s => { map[s.grade] = (map[s.grade] || 0) + 1; });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [students]);

  const stageData = [
    { name: 'آل عمران', value: completedStage1, color: '#0f766e' },
    { name: 'الجزء 26', value: completedStage2, color: '#c9a227' },
    { name: 'الجزء 27', value: completedStage3, color: '#7c3aed' },
    { name: 'متأخرات', value: lowProgress, color: '#dc2626' },
  ];

  const progressDist = [
    { name: '0-25%', count: students.filter(s => calcTotalProgress(s) <= 25).length },
    { name: '26-50%', count: students.filter(s => calcTotalProgress(s) > 25 && calcTotalProgress(s) <= 50).length },
    { name: '51-75%', count: students.filter(s => calcTotalProgress(s) > 50 && calcTotalProgress(s) <= 75).length },
    { name: '76-100%', count: students.filter(s => calcTotalProgress(s) > 75).length },
  ];

  const ranking = [...students].sort((a, b) => calcTotalProgress(b) - calcTotalProgress(a)).slice(0, 5);
  const alerts = students.filter(s => calcTotalProgress(s) < 30 && s.dailyLogs.length < 2);

  return (
    <div className="space-y-6 animate-fadeIn">
      <Header title="لوحة التحكم" subtitle="نظرة عامة على مسيرة حفظ القرآن الكريم" />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon="👩‍🎓" label="إجمالي المشاركات" value={total} color="teal" />
        <StatCard icon="✅" label="آل عمران" value={completedStage1} color="emerald" />
        <StatCard icon="📖" label="الجزء 26" value={completedStage2} color="amber" />
        <StatCard icon="📖" label="الجزء 27" value={completedStage3} color="teal" />
        <StatCard icon="⚠️" label="تحتاج متابعة" value={lowProgress} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl card-shadow p-6">
          <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">📈 توزيع التقدم بين الطالبات</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={progressDist}>
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl card-shadow p-6">
          <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">🎯 إنجازات المراحل</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={stageData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                {stageData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl card-shadow p-6">
          <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">🏆 الترتيب حسب التقدم</h3>
          <div className="space-y-3">
            {ranking.map((s, i) => (
              <div key={s.id} onClick={() => onSelect(s.id)} className="flex items-center gap-3 p-3 rounded-lg hover:bg-teal-50 cursor-pointer transition-all border border-gray-100">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${i === 0 ? 'gold-gradient' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-teal-600'}`}>{i + 1}</div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800">{s.name}</div>
                  <div className="text-xs text-gray-500">{s.grade} - شعبة {s.section}</div>
                </div>
                <div className="text-left">
                  <div className="text-lg font-bold text-teal-700">{calcTotalProgress(s)}%</div>
                  <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full teal-gradient" style={{ width: `${calcTotalProgress(s)}%` }} /></div>
                </div>
              </div>
            ))}
            {ranking.length === 0 && <div className="text-center text-gray-400 py-8">لا توجد بيانات</div>}
          </div>
        </div>
        <div className="bg-white rounded-2xl card-shadow p-6">
          <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">🔔 تنبيهات - طالبات تحتاج متابعة</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {alerts.length === 0 && <div className="text-center text-gray-400 py-8">لا توجد تنبيهات حالياً 🎉</div>}
            {alerts.map(s => (
              <div key={s.id} onClick={() => onSelect(s.id)} className="flex items-center gap-3 p-3 rounded-lg bg-red-50 border border-red-100 cursor-pointer hover:bg-red-100 transition-all">
                <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">⚠️</div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800 text-sm">{s.name}</div>
                  <div className="text-xs text-red-600">تقدم منخفض: {calcTotalProgress(s)}% - سجلات يومية قليلة</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">متوسط التقدم العام</span>
              <span className="text-lg font-bold text-amber-600">{avg}%</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden"><div className="h-full gold-gradient" style={{ width: `${avg}%` }} /></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl card-shadow p-6">
        <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">🏫 التوزيع حسب الصف</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={gradeStats} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" stroke="#64748b" />
            <YAxis dataKey="name" type="category" width={150} stroke="#64748b" />
            <Tooltip />
            <Bar dataKey="count" fill="#c9a227" radius={[6, 0, 0, 6]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="bg-white rounded-2xl card-shadow p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-teal-800 font-quran">{title}</h1>
        {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
      </div>
      <div className="text-left">
        <div className="text-xs text-gray-500">{new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
        <div className="text-sm font-semibold text-amber-700">بارك الله في جهودكم</div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: 'teal' | 'emerald' | 'amber' | 'red' }) {
  const map: Record<string, string> = {
    teal: 'text-teal-800 bg-teal-50',
    emerald: 'text-emerald-800 bg-emerald-50',
    amber: 'text-amber-800 bg-amber-50',
    red: 'text-red-800 bg-red-50',
  };
  const [textColor, bgColor] = map[color].split(' ');
  return (
    <div className="bg-white rounded-2xl card-shadow p-5 hover:scale-[1.02] transition-transform">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className={`text-3xl font-bold ${textColor}`}>{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl ${bgColor} flex items-center justify-center text-2xl`}>{icon}</div>
      </div>
    </div>
  );
}

/* ---------------- STUDENTS ---------------- */
function StudentsView({ students, setStudents, selectedStudent, setSelectedStudentId }: any) {
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);

  const filtered = students.filter((s: Student) => {
    const matchSearch = !search || s.name.includes(search) || s.grade.includes(search) || s.section.includes(search);
    const matchGrade = !gradeFilter || s.grade === gradeFilter;
    return matchSearch && matchGrade;
  });

  const addStudent = (name: string, grade: string, section: string, phone: string) => {
    const newStudent: Student = {
      id: generateId(), name, grade, section, phone,
      joinDate: todayStr(),
      stage1: buildStage1(), stage2: buildStage2(), stage3: buildStage3(), stage4: buildStage4(),
      dailyLogs: [], attendance: [], notes: '',
    };
    setStudents([...students, newStudent]);
    setShowAdd(false);
  };

  const updateStudent = (updated: Student) => {
    setStudents(students.map((s: Student) => s.id === updated.id ? updated : s));
    setEditStudent(null);
  };

  const deleteStudent = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الطالبة؟')) {
      setStudents(students.filter((s: Student) => s.id !== id));
    }
  };

  if (selectedStudent) {
    return <StudentDetail student={selectedStudent} onBack={() => setSelectedStudentId(null)} onUpdate={(s: Student) => {
      setStudents(students.map((x: Student) => x.id === s.id ? s : x));
    }} />;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <Header title="إدارة الطالبات" subtitle="إضافة وتعديل ومتابعة بيانات الطالبات المشاركات" />

      <div className="bg-white rounded-2xl card-shadow p-5 flex flex-wrap gap-3 items-center">
        <input className="input-field flex-1 min-w-[200px]" placeholder="🔍 ابحث عن طالبة بالاسم أو الصف أو الشعبة..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input-field max-w-[200px]" value={gradeFilter} onChange={e => setGradeFilter(e.target.value)}>
          <option value="">كل الصفوف</option>
          {GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <button onClick={() => setShowAdd(true)} className="btn-primary whitespace-nowrap">+ إضافة طالبة</button>
      </div>

      <div className="bg-white rounded-2xl card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="teal-gradient text-white">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-bold">#</th>
                <th className="px-4 py-3 text-right text-sm font-bold">الاسم</th>
                <th className="px-4 py-3 text-right text-sm font-bold">الصف</th>
                <th className="px-4 py-3 text-right text-sm font-bold">الشعبة</th>
                <th className="px-4 py-3 text-right text-sm font-bold">آل عمران</th>
                <th className="px-4 py-3 text-right text-sm font-bold">إجمالي التقدم</th>
                <th className="px-4 py-3 text-right text-sm font-bold">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s: Student, i: number) => (
                <tr key={s.id} className="border-b border-gray-100 hover:bg-teal-50/50 transition-colors">
                  <td className="px-4 py-3 text-sm text-gray-500">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold text-gray-800 cursor-pointer" onClick={() => setSelectedStudentId(s.id)}>{s.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{s.grade}</td>
                  <td className="px-4 py-3 text-sm"><span className="bg-amber-100 text-amber-800 px-2 py-1 rounded text-xs font-semibold">{s.section}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden min-w-[60px]"><div className="h-full teal-gradient" style={{ width: `${calcStageProgress(s.stage1)}%` }} /></div>
                      <span className="text-xs font-semibold text-teal-700 whitespace-nowrap">{calcStageProgress(s.stage1)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden min-w-[60px]"><div className="h-full gold-gradient" style={{ width: `${calcTotalProgress(s)}%` }} /></div>
                      <span className="text-xs font-bold text-amber-700 whitespace-nowrap">{calcTotalProgress(s)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setSelectedStudentId(s.id)} className="bg-teal-100 hover:bg-teal-200 text-teal-700 px-2 py-1 rounded text-xs font-semibold">عرض</button>
                      <button onClick={() => setEditStudent(s)} className="bg-amber-100 hover:bg-amber-200 text-amber-700 px-2 py-1 rounded text-xs font-semibold">تعديل</button>
                      <button onClick={() => deleteStudent(s.id)} className="bg-red-100 hover:bg-red-200 text-red-700 px-2 py-1 rounded text-xs font-semibold">حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400">لا توجد نتائج مطابقة</div>}
        </div>
      </div>

      {showAdd && <AddStudentModal onClose={() => setShowAdd(false)} onSave={addStudent} />}
      {editStudent && <AddStudentModal onClose={() => setEditStudent(null)} onSave={(n, g, sec, p) => { updateStudent({ ...editStudent, name: n, grade: g, section: sec, phone: p }); }} initial={editStudent} />}
    </div>
  );
}

function AddStudentModal({ onClose, onSave, initial }: { onClose: () => void; onSave: (n: string, g: string, s: string, p: string) => void; initial?: Student }) {
  const [name, setName] = useState(initial?.name || '');
  const [grade, setGrade] = useState(initial?.grade || GRADE_OPTIONS[0]);
  const [section, setSection] = useState(initial?.section || SECTION_OPTIONS[0]);
  const [phone, setPhone] = useState(initial?.phone || '');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name, grade, section, phone);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fadeIn" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold text-teal-800 mb-4 font-quran">{initial ? 'تعديل بيانات الطالبة' : 'إضافة طالبة جديدة'}</h3>
        <div className="space-y-4">
          <div><label className="block text-sm font-semibold text-gray-700 mb-1">اسم الطالبة كاملاً</label><input className="input-field" value={name} onChange={e => setName(e.target.value)} required /></div>
          <div><label className="block text-sm font-semibold text-gray-700 mb-1">الصف</label>
            <select className="input-field" value={grade} onChange={e => setGrade(e.target.value)}>
              {GRADE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-semibold text-gray-700 mb-1">الشعبة</label>
            <select className="input-field" value={section} onChange={e => setSection(e.target.value)}>
              {SECTION_OPTIONS.map(s => <option key={s} value={s}>شعبة {s}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-semibold text-gray-700 mb-1">رقم الجوال (اختياري)</label><input className="input-field" value={phone} onChange={e => setPhone(e.target.value)} /></div>
        </div>
        <div className="flex gap-2 mt-6">
          <button type="submit" className="flex-1 btn-primary">حفظ</button>
          <button type="button" onClick={onClose} className="flex-1 btn-outline">إلغاء</button>
        </div>
      </form>
    </div>
  );
}

/* ---------------- STUDENT DETAIL ---------------- */
function StudentDetail({ student, onBack, onUpdate }: { student: Student; onBack: () => void; onUpdate: (s: Student) => void }) {
  const [logMemo, setLogMemo] = useState('');
  const [logReview, setLogReview] = useState<'جيدة' | 'متوسطة' | 'تحتاج متابعة'>('جيدة');
  const [logNote, setLogNote] = useState('');
  const [logGrade, setLogGrade] = useState(90);

  const addLog = () => {
    if (!logMemo.trim()) return;
    const newLog: DailyLog = { id: generateId(), date: todayStr(), memorized: logMemo, reviewStatus: logReview, note: logNote, grade: logGrade };
    onUpdate({ ...student, dailyLogs: [newLog, ...student.dailyLogs] });
    setLogMemo(''); setLogNote(''); setLogGrade(90);
  };

  const deleteLog = (id: string) => {
    onUpdate({ ...student, dailyLogs: student.dailyLogs.filter(l => l.id !== id) });
  };

  const updateSectionStatus = (stageKey: 'stage1' | 'stage2' | 'stage3' | 'stage4', sectionId: number, status: SectionStatus) => {
    const stage: Stage = student[stageKey];
    const updated = { ...stage, sections: stage.sections.map(sec => sec.id === sectionId ? { ...sec, status, date: status !== 'not-started' ? todayStr() : undefined } : sec) };
    onUpdate({ ...student, [stageKey]: updated });
  };

  const updateNotes = (notes: string) => onUpdate({ ...student, notes });

  const recentChart = student.dailyLogs.slice(0, 10).reverse().map(l => ({ name: l.date.slice(5), grade: l.grade }));

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white rounded-2xl card-shadow p-6 flex flex-wrap items-center gap-4">
        <button onClick={onBack} className="text-teal-700 font-semibold hover:bg-teal-50 px-3 py-2 rounded-lg">← العودة</button>
        <div className="flex items-center gap-4 flex-1">
          <div className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center text-2xl text-white font-bold shadow-lg">{student.name.charAt(0)}</div>
          <div>
            <h1 className="text-2xl font-bold text-teal-800 font-quran">{student.name}</h1>
            <p className="text-sm text-gray-500">{student.grade} - شعبة {student.section} | انضمت: {student.joinDate}</p>
          </div>
        </div>
        <div className="text-center">
          <div className="text-sm text-gray-500">إجمالي التقدم</div>
          <div className="text-3xl font-bold text-amber-600">{calcTotalProgress(student)}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
        {(['stage1', 'stage2', 'stage3', 'stage4'] as const).map(key => {
          const stage = student[key];
          return (
            <StageEditorCard key={key} stage={stage} onUpdate={(sectionId, status) => updateSectionStatus(key, sectionId, status)} />
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl card-shadow p-6">
          <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">📝 تسجيل الحفظ اليومي</h3>
          <div className="space-y-3">
            <div><label className="block text-sm font-semibold text-gray-700 mb-1">مقدار الحفظ اليومي</label><input className="input-field" placeholder="مثلاً: 5 آيات" value={logMemo} onChange={e => setLogMemo(e.target.value)} /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-1">حالة المراجعة</label>
              <select className="input-field" value={logReview} onChange={e => setLogReview(e.target.value as any)}><option>جيدة</option><option>متوسطة</option><option>تحتاج متابعة</option></select>
            </div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-1">ملاحظات المعلمة</label><textarea className="input-field" rows={2} value={logNote} onChange={e => setLogNote(e.target.value)} /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-1">درجة التقييم: <span className="text-amber-700 font-bold">{logGrade}</span></label><input type="range" min={0} max={100} value={logGrade} onChange={e => setLogGrade(+e.target.value)} className="w-full" /></div>
            <button onClick={addLog} className="w-full btn-primary">➕ إضافة سجل يومي</button>
          </div>
        </div>

        <div className="bg-white rounded-2xl card-shadow p-6">
          <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">📈 سجل درجات التقييم</h3>
          {recentChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={recentChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis domain={[0, 100]} stroke="#64748b" />
                <Tooltip />
                <Line type="monotone" dataKey="grade" stroke="#0f766e" strokeWidth={3} dot={{ fill: '#c9a227', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="text-center text-gray-400 py-12">لا توجد سجلات تقييم بعد</div>}

          <h3 className="text-lg font-bold text-teal-800 mb-3 mt-6 flex items-center gap-2">📚 السجلات اليومية</h3>
          <div className="max-h-60 overflow-y-auto space-y-2">
            {student.dailyLogs.length === 0 && <div className="text-center text-gray-400 py-4">لا توجد سجلات بعد</div>}
            {student.dailyLogs.map(l => (
              <div key={l.id} className="border border-gray-200 rounded-lg p-3 text-sm flex justify-between items-start gap-2">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-bold text-teal-700">{l.date}</span>
                    <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs">🔖 {l.memorized}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${l.reviewStatus === 'جيدة' ? 'bg-emerald-100 text-emerald-700' : l.reviewStatus === 'متوسطة' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>مراجعة: {l.reviewStatus}</span>
                    <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-xs font-bold">⭐ {l.grade}</span>
                  </div>
                  {l.note && <div className="text-gray-600 text-xs">{l.note}</div>}
                </div>
                <button onClick={() => deleteLog(l.id)} className="text-red-500 hover:bg-red-50 p-1 rounded text-xs">🗑️</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl card-shadow p-6">
        <h3 className="text-lg font-bold text-teal-800 mb-3 flex items-center gap-2">📝 ملاحظات المعلمة العامة</h3>
        <textarea className="input-field" rows={3} placeholder="اكتبي ملاحظات عامة حول هذه الطالبة..." value={student.notes || ''} onChange={e => updateNotes(e.target.value)} />
      </div>
    </div>
  );
}

function StageEditorCard({ stage, onUpdate }: { stage: Stage; onUpdate: (sectionId: number, status: SectionStatus) => void }) {
  const progress = calcStageProgress(stage);
  return (
    <div className="bg-white rounded-2xl card-shadow p-5 hover:shadow-lg transition-all">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-teal-800">{stage.title.split(':')[0]}</h3>
          <p className="text-xs text-gray-500">{stage.subtitle}</p>
        </div>
        <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full text-xs font-bold">{progress}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3"><div className="h-full teal-gradient" style={{ width: `${progress}%` }} /></div>
      <div className="space-y-2">
        {stage.sections.map((sec: StageSection) => (
          <div key={sec.id} className="border border-gray-200 rounded-lg p-2.5">
            <div className="flex justify-between items-center mb-2">
              <div>
                <div className="font-semibold text-xs text-gray-800">{sec.name}</div>
                <div className="text-[10px] text-gray-500">{sec.description}</div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${statusBg(sec.status)}`}>{statusLabel(sec.status)}</span>
            </div>
            <div className="flex gap-1">
              {(['not-started', 'in-progress', 'mastered'] as SectionStatus[]).map(st => (
                <button key={st} onClick={() => onUpdate(sec.id, st)}
                  className={`flex-1 text-[10px] py-1.5 rounded transition-all ${sec.status === st ? `${statusColor(st)} text-white font-bold` : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {statusLabel(st)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- STAGE VIEWS ---------------- */
type StageKey = 'stage1' | 'stage2' | 'stage3' | 'stage4';

function StageView({ title, subtitle, students, setStudents, stageKey }: { title: string; subtitle: string; students: Student[]; setStudents: (s: Student[]) => void; stageKey: StageKey }) {
  const [sortBy, setSortBy] = useState<'progress' | 'name'>('progress');
  const [editing, setEditing] = useState<Student | null>(null);

  const sorted = [...students].sort((a, b) => sortBy === 'progress'
    ? calcStageProgress(b[stageKey]) - calcStageProgress(a[stageKey])
    : a.name.localeCompare(b.name));

  const avg = Math.round(students.reduce((sum, s) => sum + calcStageProgress(s[stageKey]), 0) / (students.length || 1));
  const completed = students.filter(s => calcStageProgress(s[stageKey]) === 100).length;

  return (
    <div className="space-y-6 animate-fadeIn">
      <Header title={title} subtitle={subtitle} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon="📚" label="إجمالي الطالبات" value={students.length} color="teal" />
        <StatCard icon="✅" label="المكتملات" value={completed} color="emerald" />
        <StatCard icon="📊" label="متوسط التقدم" value={avg} color="amber" />
      </div>
      <div className="bg-white rounded-2xl card-shadow p-4 flex flex-wrap gap-3 items-center">
        <span className="font-semibold text-gray-700">ترتيب حسب:</span>
        <button onClick={() => setSortBy('progress')} className={sortBy === 'progress' ? 'btn-primary' : 'btn-outline'}>نسبة التقدم</button>
        <button onClick={() => setSortBy('name')} className={sortBy === 'name' ? 'btn-primary' : 'btn-outline'}>الاسم</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map(s => {
          const stage = s[stageKey];
          return (
            <div key={s.id} className="bg-white rounded-2xl card-shadow p-5 hover:shadow-lg transition-all cursor-pointer" onClick={() => setEditing(s)}>
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-full teal-gradient flex items-center justify-center text-white font-bold">{s.name.charAt(0)}</div>
                <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full text-xs font-bold">{calcStageProgress(stage)}%</span>
              </div>
              <h3 className="font-bold text-gray-800 mb-1">{s.name}</h3>
              <p className="text-xs text-gray-500 mb-3">{s.grade} - شعبة {s.section}</p>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-2"><div className="h-full gold-gradient" style={{ width: `${calcStageProgress(stage)}%` }} /></div>
              <div className="space-y-1.5">
                {stage.sections.map(sec => (
                  <div key={sec.id} className="flex items-center gap-2 text-xs">
                    <span className={`w-2.5 h-2.5 rounded-full ${statusColor(sec.status)}`} />
                    <span className="flex-1 text-gray-600">{sec.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBg(sec.status)}`}>{statusLabel(sec.status)}</span>
                  </div>
                ))}
              </div>
              <div className="text-xs text-center text-teal-700 font-semibold mt-3">انقر للتعديل السريع</div>
            </div>
          );
        })}
      </div>
      {editing && <QuickEditModal student={editing} stageKey={stageKey} onClose={() => setEditing(null)} onSave={(s) => { setStudents(students.map(x => x.id === s.id ? s : x)); setEditing(null); }} />}
    </div>
  );
}

function QuickEditModal({ student, stageKey, onClose, onSave }: { student: Student; stageKey: StageKey; onClose: () => void; onSave: (s: Student) => void }) {
  const [local, setLocal] = useState<Student>(JSON.parse(JSON.stringify(student)));
  const updateStatus = (sectionId: number, status: SectionStatus) => {
    const stage = local[stageKey];
    const updatedStage: Stage = { ...stage, sections: stage.sections.map(sec => sec.id === sectionId ? { ...sec, status, date: status !== 'not-started' ? todayStr() : undefined } : sec) };
    setLocal({ ...local, [stageKey]: updatedStage });
  };
  const stage = local[stageKey];
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 my-8 animate-fadeIn" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold text-teal-800 mb-2 font-quran">تعديل سريع - {student.name}</h3>
        <p className="text-sm text-gray-600 mb-4">{stage.subtitle}</p>
        <div className="space-y-2">
          {stage.sections.map((sec: StageSection) => (
            <div key={sec.id} className="border rounded-lg p-3 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="font-semibold text-sm">{sec.name}</div>
                <div className="text-xs text-gray-500">{sec.description}{sec.date ? ` • ${sec.date}` : ''}</div>
              </div>
              <div className="flex gap-1">
                {(['not-started', 'in-progress', 'mastered'] as SectionStatus[]).map(st => (
                  <button key={st} onClick={() => updateStatus(sec.id, st)}
                    className={`text-xs px-3 py-1.5 rounded transition-all ${sec.status === st ? `${statusColor(st)} text-white font-bold` : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    {statusLabel(st)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-6"><button onClick={() => onSave(local)} className="flex-1 btn-primary">حفظ التغييرات</button><button onClick={onClose} className="flex-1 btn-outline">إلغاء</button></div>
      </div>
    </div>
  );
}

/* ---------------- ATTENDANCE ---------------- */
function AttendanceView({ students, setStudents }: { students: Student[]; setStudents: (s: Student[]) => void }) {
  const [date, setDate] = useState(todayStr());
  const [quick, setQuick] = useState<Record<string, boolean>>({});

  const toggleAttendance = (studentId: string) => {
    const isPresent = quick[studentId] !== undefined ? !quick[studentId] : true;
    setQuick({ ...quick, [studentId]: isPresent });
  };

  const applyAll = () => {
    setStudents(students.map(s => {
      const existing = s.attendance.find(a => a.date === date);
      let attendance = s.attendance;
      if (quick[s.id] !== undefined) {
        if (existing) attendance = attendance.map(a => a.date === date ? { ...a, present: quick[s.id] } : a);
        else attendance = [...attendance, { date, present: quick[s.id] }];
      }
      return { ...s, attendance };
    }));
    setQuick({});
    alert('تم تسجيل الحضور بنجاح ✅');
  };

  const attendanceCount = (s: Student) => ({
    total: s.attendance.length,
    present: s.attendance.filter(a => a.present).length,
    absent: s.attendance.filter(a => !a.present).length,
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      <Header title="الحضور والمتابعة" subtitle="تسجيل ومتابعة حضور الطالبات يومياً" />
      <div className="bg-white rounded-2xl card-shadow p-5 flex flex-wrap items-center gap-4">
        <label className="font-semibold text-gray-700">التاريخ:</label>
        <input type="date" className="input-field max-w-[200px]" value={date} onChange={e => setDate(e.target.value)} />
        <div className="flex-1 text-sm text-gray-500">استخدمي الأزرار أدناه لتسجيل الحضور ثم اضغطي "تطبيق"</div>
        <button onClick={applyAll} className="btn-primary">💾 تطبيق جميع التغييرات</button>
      </div>

      <div className="bg-white rounded-2xl card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="teal-gradient text-white">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-bold">#</th>
                <th className="px-4 py-3 text-right text-sm font-bold">الطالبة</th>
                <th className="px-4 py-3 text-right text-sm font-bold">الصف</th>
                <th className="px-4 py-3 text-center text-sm font-bold">حضور اليوم</th>
                <th className="px-4 py-3 text-center text-sm font-bold">أيام الحضور</th>
                <th className="px-4 py-3 text-center text-sm font-bold">أيام الغياب</th>
                <th className="px-4 py-3 text-center text-sm font-bold">آخر غياب</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => {
                const c = attendanceCount(s);
                const todayAtt = s.attendance.find(a => a.date === date);
                const status = quick[s.id] !== undefined ? quick[s.id] : todayAtt?.present;
                const lastAbsent = [...s.attendance].reverse().find(a => !a.present);
                return (
                  <tr key={s.id} className="border-b border-gray-100 hover:bg-teal-50/50">
                    <td className="px-4 py-3 text-sm text-gray-500">{i + 1}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">{s.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{s.grade}</td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => toggleAttendance(s.id)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${status === true ? 'bg-emerald-500 text-white' : status === false ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                        {status === true ? '✓ حاضرة' : status === false ? '✗ غائبة' : 'غير محدد'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center"><span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold">{c.present}</span></td>
                    <td className="px-4 py-3 text-center"><span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">{c.absent}</span></td>
                    <td className="px-4 py-3 text-center text-xs text-gray-500">{lastAbsent?.date || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- REPORTS ---------------- */
function ReportsView({ students }: { students: Student[] }) {
  const buildReport = () => {
    let html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>تقرير مسابقة القرآن الكريم</title>
    <style>
      body { font-family: 'Tajawal', sans-serif; padding: 30px; color: #1a2e2a; }
      h1 { color: #0f766e; text-align: center; border-bottom: 3px solid #c9a227; padding-bottom: 15px; }
      h2 { color: #c9a227; margin-top: 25px; }
      table { width: 100%; border-collapse: collapse; margin-top: 15px; }
      th, td { border: 1px solid #d4d4d4; padding: 10px; text-align: right; font-size: 13px; }
      th { background: #0f766e; color: white; }
      tr:nth-child(even) { background: #f9fafb; }
      .header-info { text-align: center; margin-bottom: 20px; }
      .progress { background: #e5e7eb; height: 8px; border-radius: 4px; overflow:hidden;}
      .progress-fill { background: linear-gradient(135deg, #c9a227, #e5c85e); height: 100%; }
    </style></head><body>
    <div class="header-info"><div style="font-size:40px">📖</div>
    <h1>مدرسة سمية - مسابقة حفظ القرآن الكريم</h1>
    <p>تقرير شامل للتقدم والحصيلة</p></div>
    <p><b>تاريخ التقرير:</b> ${new Date().toLocaleDateString('ar-EG')}</p>
    <p><b>إجمالي الطالبات:</b> ${students.length}</p>`;

    (['stage1', 'stage2', 'stage3', 'stage4'] as StageKey[]).forEach(key => {
      const titles: Record<string, string> = { stage1: 'المرحلة الأولى: سورة آل عمران', stage2: 'المرحلة الثانية: الجزء السادس والعشرون', stage3: 'المرحلة الثالثة: الجزء السابع والعشرون', stage4: 'المرحلة الرابعة: الجزء الثامن والعشرون' };
      const sample = students[0]?.[key];
      const headers = sample ? sample.sections.map(s => s.name) : [];
      html += `<h2>${titles[key]}</h2><table><thead><tr><th>#</th><th>الاسم</th><th>الصف</th>${headers.map(h => `<th>${h}</th>`).join('')}<th>النسبة</th></tr></thead><tbody>`;
      students.forEach((s, i) => {
        const stage = s[key];
        html += `<tr><td>${i + 1}</td><td>${s.name}</td><td>${s.grade}</td>${stage.sections.map(sec => `<td>${statusLabel(sec.status)}</td>`).join('')}<td><div class="progress"><div class="progress-fill" style="width:${calcStageProgress(stage)}%"></div></div>${calcStageProgress(stage)}%</td></tr>`;
      });
      html += `</tbody></table>`;
    });

    html += `<h2>الإجمالي</h2><table><thead><tr><th>#</th><th>الاسم</th><th>الصف</th><th>آل عمران</th><th>الجزء 26</th><th>الجزء 27</th><th>الجزء 28</th><th>الإجمالي</th></tr></thead><tbody>`;
    students.forEach((s, i) => {
      html += `<tr><td>${i + 1}</td><td>${s.name}</td><td>${s.grade}</td>
        <td>${calcStageProgress(s.stage1)}%</td><td>${calcStageProgress(s.stage2)}%</td><td>${calcStageProgress(s.stage3)}%</td><td>${calcStageProgress(s.stage4)}%</td>
        <td><b style="color:#c9a227">${calcTotalProgress(s)}%</b></td></tr>`;
    });
    html += `</tbody></table></body></html>`;
    return html;
  };

  const exportPDF = () => {
    const w = window.open('', '_blank');
    if (!w) return alert('يرجى السماح بالنوافذ المنبثقة');
    w.document.write(buildReport());
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(students, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `backup_students_${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const headers = ['الاسم', 'الصف', 'الشعبة', 'تاريخ الانضمام', 'آل عمران %', 'الجزء 26 %', 'الجزء 27 %', 'الجزء 28 %', 'الإجمالي %'];
    const rows = students.map(s => [s.name, s.grade, s.section, s.joinDate, calcStageProgress(s.stage1), calcStageProgress(s.stage2), calcStageProgress(s.stage3), calcStageProgress(s.stage4), calcTotalProgress(s)]);
    const csv = '\uFEFF' + [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `students_report_${todayStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const printStudentCards = () => {
    let html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>بطاقات الطالبات</title>
    <style>body{font-family:Tajawal,sans-serif;padding:20px;color:#1a2e2a;}
    .card{border:2px solid #0f766e;border-radius:12px;padding:18px;margin-bottom:15px;page-break-inside:avoid;}
    h2{color:#0f766e;margin:0 0 8px;}
    .info{display:flex;justify-content:space-between;border-bottom:1px dashed #c9a227;padding-bottom:8px;margin-bottom:8px;}
    .bar{background:#e5e7eb;height:8px;border-radius:4px;overflow:hidden;}
    .fill{background:linear-gradient(135deg,#0f766e,#14b8a6);height:100%;}
    .stage{margin-top:8px;}
    </style></head><body><h1 style="text-align:center;color:#0f766e;border-bottom:3px solid #c9a227;padding-bottom:15px;">بطاقات تقدم الطالبات</h1>`;
    students.forEach(s => {
      html += `<div class="card"><div class="info"><div><h2>${s.name}</h2><div>${s.grade} - شعبة ${s.section}</div></div><div style="text-align:left"><div style="font-size:24px;color:#c9a227;font-weight:bold">${calcTotalProgress(s)}%</div><div>الإجمالي</div></div></div>
      ${(['stage1', 'stage2', 'stage3', 'stage4'] as StageKey[]).map(k => {
        const st = s[k];
        return `<div class="stage"><div><b>${st.title.split(':')[0]}:</b> ${calcStageProgress(st)}%</div><div class="bar"><div class="fill" style="width:${calcStageProgress(st)}%"></div></div><div style="margin-top:4px;font-size:13px">${st.sections.map(sec => `${sec.name}: ${statusLabel(sec.status)}`).join(' | ')}</div></div>`;
      }).join('')}
      ${s.notes ? `<div class="stage"><b>ملاحظات المعلمة:</b> ${s.notes}</div>` : ''}</div>`;
    });
    html += '</body></html>';
    const w = window.open('', '_blank');
    if (!w) return alert('يرجى السماح بالنوافذ المنبثقة');
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <Header title="التقارير والتصدير" subtitle="استخراج وطباعة تقارير تقدم الطالبات" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button onClick={exportPDF} className="bg-white rounded-2xl card-shadow p-6 hover:shadow-lg transition-all hover:scale-[1.02] text-center">
          <div className="text-5xl mb-3">📄</div>
          <div className="font-bold text-teal-800 mb-1">تقرير PDF شامل</div>
          <div className="text-xs text-gray-500">تقرير كامل لجميع المراحل جاهز للطباعة</div>
        </button>
        <button onClick={printStudentCards} className="bg-white rounded-2xl card-shadow p-6 hover:shadow-lg transition-all hover:scale-[1.02] text-center">
          <div className="text-5xl mb-3">🪪</div>
          <div className="font-bold text-teal-800 mb-1">بطاقات الطالبات</div>
          <div className="text-xs text-gray-500">بطاقة تقدم منفصلة لكل طالبة</div>
        </button>
        <button onClick={exportCSV} className="bg-white rounded-2xl card-shadow p-6 hover:shadow-lg transition-all hover:scale-[1.02] text-center">
          <div className="text-5xl mb-3">📊</div>
          <div className="font-bold text-teal-800 mb-1">تصدير CSV</div>
          <div className="text-xs text-gray-500">جدول بيانات قابل للفتح في Excel</div>
        </button>
        <button onClick={exportJSON} className="bg-white rounded-2xl card-shadow p-6 hover:shadow-lg transition-all hover:scale-[1.02] text-center">
          <div className="text-5xl mb-3">💾</div>
          <div className="font-bold text-teal-800 mb-1">نسخة احتياطية JSON</div>
          <div className="text-xs text-gray-500">حفظ كامل لجميع البيانات</div>
        </button>
      </div>

      <div className="bg-white rounded-2xl card-shadow p-6">
        <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">📑 بطاقات معاينة سريعة - جاهزة للطباعة</h3>
        <div className="space-y-4">
          {students.slice(0, 3).map(s => (
            <div key={s.id} className="border-2 border-teal-600/30 rounded-xl p-5">
              <div className="flex justify-between items-start mb-3 border-b border-amber-400/30 pb-3">
                <div>
                  <h4 className="font-bold text-teal-800 text-lg">{s.name}</h4>
                  <p className="text-sm text-gray-600">{s.grade} - شعبة {s.section}</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-600">{calcTotalProgress(s)}%</div>
                  <div className="text-xs text-gray-500">الإجمالي</div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
                {(['stage1', 'stage2', 'stage3', 'stage4'] as StageKey[]).map(k => {
                  const st = s[k];
                  return (
                    <div key={k}>
                      <div className="font-semibold text-gray-700 mb-1">{st.title.split(':')[0]}</div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-1"><div className="h-full teal-gradient" style={{ width: `${calcStageProgress(st)}%` }} /></div>
                      <div className="text-xs text-gray-500">{st.sections.map(sec => statusLabel(sec.status)).join(' • ')}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {students.length > 3 && <p className="text-center text-sm text-gray-500">... و {students.length - 3} طالبة أخرى</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- SETTINGS ---------------- */
function SettingsView({ credentials, setCredentials, students, setStudents }: any) {
  const [username, setUsername] = useState(credentials.username);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [msg, setMsg] = useState('');

  const changePassword = () => {
    if (oldPass !== credentials.password) return setMsg('❌ كلمة المرور الحالية غير صحيحة');
    if (!newPass || newPass.length < 4) return setMsg('❌ كلمة المرور الجديدة قصيرة جداً');
    if (newPass !== confirmPass) return setMsg('❌ عدم تطابق في كلمة المرور الجديدة');
    setCredentials({ username, password: newPass });
    setMsg('✅ تم تغيير كلمة المرور بنجاح');
    setOldPass(''); setNewPass(''); setConfirmPass('');
  };

  const changeUsername = () => {
    if (!username.trim()) return;
    setCredentials({ ...credentials, username });
    setMsg('✅ تم تحديث اسم المستخدم');
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(String(ev.target?.result));
        if (Array.isArray(data)) {
          if (window.confirm('سيتم استبدال البيانات الحالية بالنسخة الاحتياطية. الاستمرار؟')) {
            setStudents(data);
            setMsg('✅ تم استعادة البيانات بنجاح');
          }
        } else setMsg('❌ ملف غير صالح');
      } catch { setMsg('❌ خطأ في قراءة الملف'); }
    };
    reader.readAsText(file);
  };

  const resetData = () => {
    if (window.confirm('⚠️ سيتم حذف جميع البيانات واستعادة البيانات التجريبية. تأكدي؟')) {
      setStudents(seedStudents());
      setMsg('✅ تم إعادة ضبط البيانات');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <Header title="الإعدادات والأمان" subtitle="تغيير بيانات الدخول وإدارة البيانات والنسخ الاحتياطي" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl card-shadow p-6">
          <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">🔐 بيانات الدخول الموحدة للمعلمات</h3>
          {msg && <div className="bg-teal-50 text-teal-700 border border-teal-200 rounded-lg p-3 text-sm mb-4">{msg}</div>}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">اسم المستخدم</label>
              <div className="flex gap-2">
                <input className="input-field flex-1" value={username} onChange={e => setUsername(e.target.value)} />
                <button onClick={changeUsername} className="btn-primary">تحديث</button>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-4">
              <h4 className="font-bold text-gray-800 mb-3 text-sm">تغيير كلمة المرور</h4>
              <div className="space-y-3">
                <input type="password" className="input-field" placeholder="كلمة المرور الحالية" value={oldPass} onChange={e => setOldPass(e.target.value)} />
                <input type="password" className="input-field" placeholder="كلمة المرور الجديدة" value={newPass} onChange={e => setNewPass(e.target.value)} />
                <input type="password" className="input-field" placeholder="تأكيد كلمة المرور" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} />
                <button onClick={changePassword} className="w-full btn-primary">🔑 تغيير كلمة المرور</button>
              </div>
            </div>
          </div>
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
            💡 جميع المعلمات يستخدمن نفس بيانات الدخول. يتم حفظ البيانات محلياً في المتصفح بشكل آمن.
          </div>
        </div>

        <div className="bg-white rounded-2xl card-shadow p-6">
          <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">💽 إدارة البيانات والنسخ الاحتياطي</h3>
          <div className="space-y-3">
            <div className="p-4 border-2 border-dashed border-teal-300 rounded-xl text-center bg-teal-50/50">
              <div className="text-3xl mb-2">📦</div>
              <div className="font-bold text-teal-800 mb-1">حالة التخزين</div>
              <div className="text-sm text-gray-600 mb-3">عدد الطالبات: <b>{students.length}</b> | آخر تحديث: {new Date().toLocaleDateString('ar-EG')}</div>
            </div>
            <button onClick={() => {
              const blob = new Blob([JSON.stringify(students, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = `backup_${todayStr()}.json`; a.click();
              URL.revokeObjectURL(url);
            }} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-semibold transition-all">⬇️ إنشاء نسخة احتياطية JSON</button>
            <label className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 rounded-lg font-semibold transition-all cursor-pointer block text-center">
              ⬆️ استعادة نسخة احتياطية
              <input type="file" accept=".json" className="hidden" onChange={importBackup} />
            </label>
            <button onClick={resetData} className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition-all">⚠️ إعادة ضبط البيانات</button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl card-shadow p-6">
        <h3 className="text-lg font-bold text-teal-800 mb-4 flex items-center gap-2">📖 دليل الاستخدام السريع</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 bg-teal-50 rounded-xl border border-teal-100"><div className="text-3xl mb-2">1️⃣</div><h4 className="font-bold text-teal-800 mb-1">إدارة الطالبات</h4><p className="text-gray-700">إضافة طالبات جديدة (عاشر، حادي عشر، ثاني عشر، شعبة 1-11).</p></div>
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-100"><div className="text-3xl mb-2">2️⃣</div><h4 className="font-bold text-amber-800 mb-1">متابعة الأجزاء</h4><p className="text-gray-700">متابعة آل عمران، الجزء 26، 27، و28 بنفس طريقة الأقسام الثلاث (لم يبدأ، جارٍ الحفظ، تم الإتقان).</p></div>
          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100"><div className="text-3xl mb-2">3️⃣</div><h4 className="font-bold text-emerald-800 mb-1">التقارير والطباعة</h4><p className="text-gray-700">تصدير PDF، طباعة البطاقات، جداول CSV، ونسخ احتياطية JSON.</p></div>
        </div>
      </div>
    </div>
  );
}
