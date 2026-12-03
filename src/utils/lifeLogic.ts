import type {
  BudgetItem,
  BudgetPeriod,
  ChecklistItem,
  ExpenseCategory,
  ExpenseRecord,
  HabitItem,
  IncomeRecord,
  NoteItem,
  PersonalGoal,
  ScheduleActivity,
  TaskItem,
} from '../types/life';

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, deltaDays: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateISO(dt);
}

export function getVietnameseGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Chào buổi sáng';
  if (hour >= 12 && hour < 14) return 'Chào buổi trưa';
  if (hour >= 14 && hour < 18) return 'Chào buổi chiều';
  if (hour >= 18 && hour < 23) return 'Chào buổi tối';
  return 'Chúc bạn đêm muộn an lành';
}

export function formatVietnameseDate(date: Date): string {
  const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  const dayName = days[date.getDay()];
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${dayName}, ${day}/${month}/${year}`;
}

export function formatVND(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('vi-VN').format(rounded);
  return `${formatted} ₫`;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyBalance: number;
  highestExpense: ExpenseRecord | null;
  topExpenseCategory: {
    category: ExpenseCategory;
    amount: number;
    percentage: number;
  } | null;
  categoryTotals: Array<{
    category: ExpenseCategory;
    amount: number;
    percentage: number;
  }>;
}

export function calculateFinancialSummary(
  incomes: IncomeRecord[],
  expenses: ExpenseRecord[],
  monthPrefix?: string // e.g. '2026-11'
): FinancialSummary {
  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpense;

  const targetMonth = monthPrefix ?? formatDateISO(new Date()).slice(0, 7);
  const monthlyIncomes = incomes.filter((i) => i.date.startsWith(targetMonth));
  const monthlyExpenses = expenses.filter((e) => e.date.startsWith(targetMonth));

  const monthlyIncome = monthlyIncomes.reduce((sum, item) => sum + item.amount, 0);
  const monthlyExpense = monthlyExpenses.reduce((sum, item) => sum + item.amount, 0);
  const monthlyBalance = monthlyIncome - monthlyExpense;

  let highestExpense: ExpenseRecord | null = null;
  for (const exp of expenses) {
    if (!highestExpense || exp.amount > highestExpense.amount) {
      highestExpense = exp;
    }
  }

  const byCategory = new Map<ExpenseCategory, number>();
  for (const exp of expenses) {
    byCategory.set(exp.category, (byCategory.get(exp.category) ?? 0) + exp.amount);
  }

  const categoryTotals = Array.from(byCategory.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpense > 0 ? Math.round((amount / totalExpense) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const topExpenseCategory = categoryTotals.length > 0 ? categoryTotals[0] : null;

  return {
    totalIncome,
    totalExpense,
    balance,
    monthlyIncome,
    monthlyExpense,
    monthlyBalance,
    highestExpense,
    topExpenseCategory,
    categoryTotals,
  };
}

export interface BudgetStatus {
  budget: BudgetItem;
  spent: number;
  remaining: number;
  percentage: number;
  state: 'normal' | 'warning' | 'exceeded';
}

export function getPeriodRangeISO(period: BudgetPeriod, referenceISO: string): { start: string; end: string } {
  if (period === 'Ngày') {
    return { start: referenceISO, end: referenceISO };
  }
  if (period === 'Tuần') {
    const [y, m, d] = referenceISO.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayOfWeek = dt.getDay(); // 0=Sun..6=Sat
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(y, m - 1, d + diffToMonday);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    return { start: formatDateISO(monday), end: formatDateISO(sunday) };
  }
  const monthPrefix = referenceISO.slice(0, 7);
  return { start: `${monthPrefix}-01`, end: `${monthPrefix}-31` };
}

export function calculateBudgetProgress(
  budget: BudgetItem,
  expenses: ExpenseRecord[],
  referenceISO: string
): BudgetStatus {
  const { start, end } = getPeriodRangeISO(budget.period, referenceISO);
  const spent = expenses
    .filter((exp) => {
      const inRange = exp.date >= start && exp.date <= end;
      const matchesCat = budget.category === 'Tất cả' || exp.category === budget.category;
      return inRange && matchesCat;
    })
    .reduce((sum, exp) => sum + exp.amount, 0);

  const remaining = budget.limit - spent;
  const percentage = budget.limit > 0 ? Math.round((spent / budget.limit) * 1000) / 10 : 0;
  let state: 'normal' | 'warning' | 'exceeded' = 'normal';
  if (percentage >= 100) {
    state = 'exceeded';
  } else if (percentage >= 80) {
    state = 'warning';
  }

  return { budget, spent, remaining, percentage, state };
}

export interface HabitStats {
  streak: number;
  completedToday: boolean;
  weeklyRate: number; // 0..100
  monthlyRate: number; // 0..100
  weeklyCount: number;
  monthlyCount: number;
}

export function calculateHabitStats(habit: HabitItem, todayISO: string): HabitStats {
  const dateSet = new Set(habit.completedDates);
  const completedToday = dateSet.has(todayISO);

  // Streak counts consecutive days ending today (or yesterday if today is not yet checked)
  let streak = 0;
  let cursor = completedToday ? todayISO : addDaysISO(todayISO, -1);
  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }

  let weeklyCount = 0;
  for (let i = 0; i < 7; i += 1) {
    if (dateSet.has(addDaysISO(todayISO, -i))) weeklyCount += 1;
  }

  let monthlyCount = 0;
  for (let i = 0; i < 30; i += 1) {
    if (dateSet.has(addDaysISO(todayISO, -i))) monthlyCount += 1;
  }

  return {
    streak,
    completedToday,
    weeklyRate: Math.round((weeklyCount / 7) * 100),
    monthlyRate: Math.round((monthlyCount / 30) * 100),
    weeklyCount,
    monthlyCount,
  };
}

export interface DueAlertItem {
  id: string;
  source: 'task' | 'note' | 'checklist';
  title: string;
  dueLabel: string;
  urgency: 'overdue' | 'today' | 'upcoming';
  targetPage: 'tasks' | 'notes' | 'checklist';
}

export function getDueSoonItems(
  tasks: TaskItem[],
  notes: NoteItem[],
  checklist: ChecklistItem[],
  now: Date
): DueAlertItem[] {
  const todayISO = formatDateISO(now);
  const twoDaysLaterISO = addDaysISO(todayISO, 2);
  const alerts: DueAlertItem[] = [];

  for (const task of tasks) {
    if (task.status === 'Đã hoàn thành') continue;
    if (task.dueDate <= twoDaysLaterISO) {
      const urgency: DueAlertItem['urgency'] =
        task.dueDate < todayISO ? 'overdue' : task.dueDate === todayISO ? 'today' : 'upcoming';
      alerts.push({
        id: `task-${task.id}`,
        source: 'task',
        title: task.title,
        dueLabel: `${task.dueDate}${task.dueTime ? ` · ${task.dueTime}` : ''}`,
        urgency,
        targetPage: 'tasks',
      });
    }
  }

  for (const note of notes) {
    if (note.archived || note.reminderCompleted || !note.reminderAt) continue;
    const datePart = note.reminderAt.slice(0, 10);
    const timePart = note.reminderAt.slice(11, 16);
    if (datePart <= twoDaysLaterISO) {
      const urgency: DueAlertItem['urgency'] =
        datePart < todayISO ? 'overdue' : datePart === todayISO ? 'today' : 'upcoming';
      alerts.push({
        id: `note-${note.id}`,
        source: 'note',
        title: note.title || 'Ghi chú có nhắc nhở',
        dueLabel: `${datePart}${timePart ? ` · ${timePart}` : ''}`,
        urgency,
        targetPage: 'notes',
      });
    }
  }

  for (const item of checklist) {
    if (item.completed || !item.dueDate) continue;
    if (item.dueDate <= twoDaysLaterISO) {
      const urgency: DueAlertItem['urgency'] =
        item.dueDate < todayISO ? 'overdue' : item.dueDate === todayISO ? 'today' : 'upcoming';
      alerts.push({
        id: `check-${item.id}`,
        source: 'checklist',
        title: item.title,
        dueLabel: `${item.dueDate}${item.dueTime ? ` · ${item.dueTime}` : ''}`,
        urgency,
        targetPage: 'checklist',
      });
    }
  }

  const order = { overdue: 0, today: 1, upcoming: 2 };
  return alerts.sort((a, b) => order[a.urgency] - order[b.urgency]);
}

export function calculateGoalsProgress(goals: PersonalGoal[]): number {
  if (goals.length === 0) return 0;
  const totalRatio = goals.reduce((sum, g) => {
    const ratio = g.targetValue > 0 ? Math.min(1, Math.max(0, g.currentValue / g.targetValue)) : 0;
    return sum + ratio;
  }, 0);
  return Math.round((totalRatio / goals.length) * 100);
}

export function buildFinancialChartSeries(
  incomes: IncomeRecord[],
  expenses: ExpenseRecord[],
  mode: 'day' | 'week' | 'month',
  referenceISO: string
): Array<{ label: string; thu: number; chi: number }> {
  if (mode === 'day') {
    const points: Array<{ label: string; thu: number; chi: number }> = [];
    for (let i = 6; i >= 0; i -= 1) {
      const dayISO = addDaysISO(referenceISO, -i);
      const thu = incomes.filter((x) => x.date === dayISO).reduce((s, x) => s + x.amount, 0);
      const chi = expenses.filter((x) => x.date === dayISO).reduce((s, x) => s + x.amount, 0);
      points.push({
        label: `${dayISO.slice(8, 10)}/${dayISO.slice(5, 7)}`,
        thu,
        chi,
      });
    }
    return points;
  }

  if (mode === 'week') {
    const points: Array<{ label: string; thu: number; chi: number }> = [];
    for (let w = 3; w >= 0; w -= 1) {
      const endISO = addDaysISO(referenceISO, -w * 7);
      const startISO = addDaysISO(endISO, -6);
      const thu = incomes
        .filter((x) => x.date >= startISO && x.date <= endISO)
        .reduce((s, x) => s + x.amount, 0);
      const chi = expenses
        .filter((x) => x.date >= startISO && x.date <= endISO)
        .reduce((s, x) => s + x.amount, 0);
      points.push({
        label: w === 0 ? 'Tuần này' : `${startISO.slice(8, 10)}/${startISO.slice(5, 7)}`,
        thu,
        chi,
      });
    }
    return points;
  }

  // Last 6 months
  const [y, m] = referenceISO.split('-').map(Number);
  const points: Array<{ label: string; thu: number; chi: number }> = [];
  for (let i = 5; i >= 0; i -= 1) {
    const dt = new Date(y, m - 1 - i, 1);
    const prefix = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const thu = incomes.filter((x) => x.date.startsWith(prefix)).reduce((s, x) => s + x.amount, 0);
    const chi = expenses.filter((x) => x.date.startsWith(prefix)).reduce((s, x) => s + x.amount, 0);
    points.push({
      label: `T${dt.getMonth() + 1}/${String(dt.getFullYear()).slice(2)}`,
      thu,
      chi,
    });
  }
  return points;
}

export function validateScheduleInput(input: {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
}): string | null {
  if (!input.title.trim()) return 'Vui lòng nhập tên hoạt động.';
  if (!input.date) return 'Vui lòng chọn ngày thực hiện.';
  if (!input.startTime || !input.endTime) return 'Vui lòng chọn giờ bắt đầu và kết thúc.';
  if (input.endTime <= input.startTime) return 'Giờ kết thúc phải sau giờ bắt đầu.';
  return null;
}

export function validateTaskInput(input: { title: string; dueDate: string }): string | null {
  if (!input.title.trim()) return 'Vui lòng nhập tên công việc.';
  if (!input.dueDate) return 'Vui lòng chọn thời hạn hoàn thành.';
  return null;
}

export function validateTransactionInput(input: {
  title: string;
  amount: number;
  date: string;
}): string | null {
  if (!input.title.trim()) return 'Vui lòng nhập tên khoản giao dịch.';
  if (!Number.isFinite(input.amount) || input.amount <= 0) return 'Số tiền phải lớn hơn 0.';
  if (!input.date) return 'Vui lòng chọn ngày giao dịch.';
  return null;
}

export function validateBudgetInput(input: { name: string; limit: number }): string | null {
  if (!input.name.trim()) return 'Vui lòng nhập tên ngân sách.';
  if (!Number.isFinite(input.limit) || input.limit <= 0) return 'Hạn mức ngân sách phải lớn hơn 0.';
  return null;
}

export function sortScheduleByTime(items: ScheduleActivity[]): ScheduleActivity[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.startTime.localeCompare(b.startTime);
  });
}
