export type SectionStatus = 'not-started' | 'in-progress' | 'mastered';

export interface StageSection {
  id: number;
  name: string;        // e.g. القسم الأول
  description: string; // e.g. صفحات 1 - 4
  status: SectionStatus;
  date?: string;
  note?: string;
}

export interface Stage {
  title: string;
  subtitle: string;
  sections: StageSection[];
}

export interface DailyLog {
  id: string;
  date: string;
  memorized: string;
  reviewStatus: 'جيدة' | 'متوسطة' | 'تحتاج متابعة';
  note: string;
  grade: number;
}

export interface AttendanceRecord {
  date: string;
  present: boolean;
  reason?: string;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  section: string;
  phone?: string;
  joinDate: string;
  stage1: Stage; // سورة آل عمران - 5 أقسام
  stage2: Stage; // الجزء السادس والعشرون
  stage3: Stage; // الجزء السابع والعشرون
  stage4: Stage; // الجزء الثامن والعشرون
  dailyLogs: DailyLog[];
  attendance: AttendanceRecord[];
  notes?: string;
  rank?: number;
}

export interface Stored {
  students: Student[];
  credentials: { username: string; password: string };
}
