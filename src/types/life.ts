export type PageId =
  | 'dashboard'
  | 'lifestyle'
  | 'schedule'
  | 'tasks'
  | 'habits'
  | 'income'
  | 'expenses'
  | 'budget'
  | 'notes'
  | 'checklist'
  | 'analytics'
  | 'settings';

export type ScheduleCategory =
  | 'Học tập'
  | 'Làm việc'
  | 'Nghỉ ngơi'
  | 'Ăn uống'
  | 'Thể thao'
  | 'Giải trí'
  | 'Cá nhân';

export interface ScheduleActivity {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: ScheduleCategory;
  completed: boolean;
  note?: string;
}

export type TaskPriority = 'Thấp' | 'Trung bình' | 'Cao';
export type TaskStatus = 'Chưa làm' | 'Đang làm' | 'Đã hoàn thành';

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
}

export interface HabitItem {
  id: string;
  name: string;
  targetPerWeek: number;
  completedDates: string[]; // array of YYYY-MM-DD
  createdAt: string;
}

export type LifestyleReminderType =
  | 'Thức dậy'
  | 'Học tập & làm việc'
  | 'Ăn uống'
  | 'Nghỉ ngơi'
  | 'Cá nhân';

export interface LifestyleReminder {
  id: string;
  title: string;
  type: LifestyleReminderType;
  time: string; // HH:mm
  enabled: boolean;
  daysLabel: string;
}

export interface PersonalGoal {
  id: string;
  title: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  deadline?: string;
}

export type IncomeCategory =
  | 'Tiền được gia đình cho'
  | 'Tiền lương'
  | 'Tiền thưởng'
  | 'Tiền làm thêm'
  | 'Thu nhập khác';

export interface IncomeRecord {
  id: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: IncomeCategory;
  note?: string;
}

export type ExpenseCategory =
  | 'Ăn uống'
  | 'Học tập'
  | 'Đi lại'
  | 'Mua sắm'
  | 'Giải trí'
  | 'Sinh hoạt'
  | 'Sức khỏe'
  | 'Chi phí khác';

export type PaymentMethod = 'Tiền mặt' | 'Chuyển khoản' | 'Ví điện tử' | 'Thẻ ngân hàng';

export interface ExpenseRecord {
  id: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  note?: string;
}

export type BudgetPeriod = 'Ngày' | 'Tuần' | 'Tháng';

export interface BudgetItem {
  id: string;
  name: string;
  period: BudgetPeriod;
  category: ExpenseCategory | 'Tất cả';
  limit: number;
}

export type NoteCategory =
  | 'Ghi chú cá nhân'
  | 'Ghi chú học tập'
  | 'Ghi chú công việc'
  | 'Ghi chú quan trọng'
  | 'Kế hoạch tương lai'
  | 'Ý tưởng'
  | 'Những điều cần nhớ';

export type NoteColor = 'neutral' | 'teal' | 'amber' | 'rose' | 'indigo';

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  color: NoteColor;
  pinned: boolean;
  favorite: boolean;
  archived: boolean;
  reminderAt?: string; // YYYY-MM-DDTHH:mm
  reminderCompleted?: boolean;
  updatedAt: string;
}

export type ChecklistCategory =
  | 'Việc cần làm'
  | 'Đồ dùng cần mua'
  | 'Những thứ cần chuẩn bị'
  | 'Lịch hẹn'
  | 'Những ngày quan trọng'
  | 'Các mục tiêu cá nhân';

export interface ChecklistItem {
  id: string;
  title: string;
  category: ChecklistCategory;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  important: boolean;
  completed: boolean;
  note?: string;
}

export interface UserProfile {
  name: string;
  role: string;
  avatarUrl: string;
}

export type ThemeMode = 'light' | 'dark';

export interface LifeManagerData {
  profile: UserProfile;
  theme: ThemeMode;
  schedules: ScheduleActivity[];
  tasks: TaskItem[];
  habits: HabitItem[];
  reminders: LifestyleReminder[];
  goals: PersonalGoal[];
  incomes: IncomeRecord[];
  expenses: ExpenseRecord[];
  budgets: BudgetItem[];
  notes: NoteItem[];
  checklist: ChecklistItem[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}
