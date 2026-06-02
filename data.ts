import { Student, Stage, StageSection, SectionStatus } from './types';

// === Stage Builders ===
// Each stage is divided into 5 sections (consistent with آل عمران approach)
export const buildStage = (title: string, subtitle: string, sectionCount: number, baseLabel: string): Stage => {
  const sections: StageSection[] = Array.from({ length: sectionCount }, (_, i) => ({
    id: i + 1,
    name: `القسم ${toArabicOrdinal(i + 1)}`,
    description: `${baseLabel} ${i + 1}`,
    status: 'not-started' as SectionStatus,
  }));
  return { title, subtitle, sections };
};

const toArabicOrdinal = (n: number) => {
  const map = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر'];
  return map[n - 1] || String(n);
};

// Stage 1: سورة آل عمران (200 آية) - 5 أقسام
export const buildStage1 = (): Stage =>
  buildStage('المرحلة الأولى: سورة آل عمران', 'مقسمة إلى 5 أقسام', 5, 'قسم');

// Stage 2: الجزء السادس والعشرون - 5 أقسام
export const buildStage2 = (): Stage =>
  buildStage('المرحلة الثانية: الجزء السادس والعشرون', 'الجزء 26 مقسم إلى 5 أقسام (صفحات)', 5, 'صفحة');

// Stage 3: الجزء السابع والعشرون
export const buildStage3 = (): Stage =>
  buildStage('المرحلة الثالثة: الجزء السابع والعشرون', 'الجزء 27 مقسم إلى 5 أقسام', 5, 'صفحة');

// Stage 4: الجزء الثامن والعشرون
export const buildStage4 = (): Stage =>
  buildStage('المرحلة الرابعة: الجزء الثامن والعشرون', 'الجزء 28 مقسم إلى 5 أقسام', 5, 'صفحة');

export const generateId = () => Math.random().toString(36).slice(2, 10);

export const todayStr = () => new Date().toISOString().slice(0, 10);

// === Sample data ===
export const seedStudents = (): Student[] => {
  const sampleStage1 = (): Stage => {
    const s = buildStage1();
    s.sections[0].status = 'mastered'; s.sections[0].date = '2025-10-05';
    s.sections[1].status = 'mastered'; s.sections[1].date = '2025-10-20';
    s.sections[2].status = 'in-progress';
    return s;
  };
  return [
    {
      id: generateId(),
      name: 'سارة أحمد محمد',
      grade: 'عاشر',
      section: 'أ',
      phone: '0501234567',
      joinDate: '2025-09-01',
      stage1: sampleStage1(),
      stage2: buildStage2(),
      stage3: buildStage3(),
      stage4: buildStage4(),
      dailyLogs: [
        { id: generateId(), date: '2025-11-10', memorized: '5 آيات', reviewStatus: 'جيدة', note: 'ممتازة', grade: 95 },
        { id: generateId(), date: '2025-11-11', memorized: '4 آيات', reviewStatus: 'جيدة', note: 'إتقان رائع', grade: 92 },
      ],
      attendance: [{ date: '2025-11-10', present: true }, { date: '2025-11-11', present: true }],
      notes: 'طالبة مجتهدة',
    },
    {
      id: generateId(),
      name: 'فاطمة خالد العمري',
      grade: 'حادي عشر',
      section: 'ب',
      phone: '0551112233',
      joinDate: '2025-09-05',
      stage1: (() => { const s = buildStage1(); s.sections[0].status = 'mastered'; s.sections[1].status = 'in-progress'; return s; })(),
      stage2: buildStage2(),
      stage3: buildStage3(),
      stage4: buildStage4(),
      dailyLogs: [{ id: generateId(), date: '2025-11-10', memorized: '3 آيات', reviewStatus: 'متوسطة', note: 'تحتاج مراجعة', grade: 75 }],
      attendance: [{ date: '2025-11-10', present: true }, { date: '2025-11-11', present: false, reason: 'مرض' }],
      notes: 'تحتاج متابعة قريبة',
    },
    {
      id: generateId(),
      name: 'مريم عبدالله القحطاني',
      grade: 'ثاني عشر',
      section: 'ج',
      phone: '0505554444',
      joinDate: '2025-09-12',
      stage1: (() => {
        const s = buildStage1();
        s.sections.forEach((sec, i) => { if (i < 4) sec.status = 'mastered'; else sec.status = 'in-progress'; });
        return s;
      })(),
      stage2: (() => { const s = buildStage2(); s.sections[0].status = 'mastered'; s.sections[1].status = 'mastered'; s.sections[2].status = 'in-progress'; return s; })(),
      stage3: buildStage3(),
      stage4: buildStage4(),
      dailyLogs: [
        { id: generateId(), date: '2025-11-10', memorized: '6 آيات', reviewStatus: 'جيدة', note: 'استثنائية', grade: 100 },
        { id: generateId(), date: '2025-11-11', memorized: '5 آيات', reviewStatus: 'جيدة', note: 'إتقان تام', grade: 98 },
      ],
      attendance: [{ date: '2025-11-10', present: true }, { date: '2025-11-11', present: true }],
      notes: 'الرائدة دائماً',
    },
    {
      id: generateId(),
      name: 'ليان حسن الظاهري',
      grade: 'عاشر',
      section: 'أ',
      phone: '0509998888',
      joinDate: '2025-09-20',
      stage1: buildStage1(),
      stage2: buildStage2(),
      stage3: buildStage3(),
      stage4: buildStage4(),
      dailyLogs: [],
      attendance: [],
      notes: 'جديدة',
    },
  ];
};

// === Progress calculations ===
export const calcStageProgress = (stage: Stage): number => {
  const sections = stage.sections;
  if (!sections.length) return 0;
  const total = sections.length * 2; // mastered=2, in-progress=1, not-started=0
  const earned = sections.reduce((sum, s) => sum + (s.status === 'mastered' ? 2 : s.status === 'in-progress' ? 1 : 0), 0);
  return Math.round((earned / total) * 100);
};

export const calcStage1Progress = (student: Student): number => calcStageProgress(student.stage1);

export const calcTotalProgress = (student: Student): number => {
  const s1 = calcStageProgress(student.stage1);
  const s2 = calcStageProgress(student.stage2);
  const s3 = calcStageProgress(student.stage3);
  const s4 = calcStageProgress(student.stage4);
  // weighted: stage1 = 40%, rest 20% each
  return Math.round(s1 * 0.4 + s2 * 0.2 + s3 * 0.2 + s4 * 0.2);
};

export const statusLabel = (s: string) =>
  s === 'mastered' ? 'تم الإتقان' : s === 'in-progress' ? 'جارٍ الحفظ' : 'لم يبدأ';

export const statusColor = (s: string) =>
  s === 'mastered' ? 'bg-emerald-500' : s === 'in-progress' ? 'bg-amber-500' : 'bg-gray-400';

export const statusBg = (s: string) =>
  s === 'mastered' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
  : s === 'in-progress' ? 'bg-amber-50 text-amber-700 border-amber-200'
  : 'bg-gray-50 text-gray-600 border-gray-200';

// === Lists ===
export const GRADE_OPTIONS = ['عاشر', 'حادي عشر', 'ثاني عشر'];
export const SECTION_OPTIONS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك'];
