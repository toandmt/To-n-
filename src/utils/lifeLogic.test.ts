import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysISO,
  buildFinancialChartSeries,
  calculateBudgetProgress,
  calculateFinancialSummary,
  calculateGoalsProgress,
  calculateHabitStats,
  getDueSoonItems,
  getVietnameseGreeting,
  validateBudgetInput,
  validateScheduleInput,
  validateTransactionInput,
} from './lifeLogic';
import type {
  BudgetItem,
  ChecklistItem,
  ExpenseRecord,
  HabitItem,
  IncomeRecord,
  NoteItem,
  TaskItem,
} from '../types/life';

test('getVietnameseGreeting maps hours accurately', () => {
  assert.equal(getVietnameseGreeting(7), 'Chào buổi sáng');
  assert.equal(getVietnameseGreeting(12), 'Chào buổi trưa');
  assert.equal(getVietnameseGreeting(15), 'Chào buổi chiều');
  assert.equal(getVietnameseGreeting(20), 'Chào buổi tối');
  assert.equal(getVietnameseGreeting(2), 'Chúc bạn đêm muộn an lành');
});

test('calculateFinancialSummary computes exact totals, balance, max expense, and top category', () => {
  const incomes: IncomeRecord[] = [
    { id: 'i1', title: 'Lương tháng 11', amount: 15000000, date: '2026-11-05', category: 'Tiền lương' },
    { id: 'i2', title: 'Làm thêm', amount: 3000000, date: '2026-11-12', category: 'Tiền làm thêm' },
    { id: 'i3', title: 'Thưởng tháng 10', amount: 2000000, date: '2026-10-25', category: 'Tiền thưởng' },
  ];
  const expenses: ExpenseRecord[] = [
    { id: 'e1', title: 'Tiền trọ', amount: 4500000, date: '2026-11-02', category: 'Sinh hoạt', paymentMethod: 'Chuyển khoản' },
    { id: 'e2', title: 'Ăn trưa', amount: 150000, date: '2026-11-15', category: 'Ăn uống', paymentMethod: 'Tiền mặt' },
    { id: 'e3', title: 'Mua sách', amount: 350000, date: '2026-10-20', category: 'Học tập', paymentMethod: 'Ví điện tử' },
  ];

  const summary = calculateFinancialSummary(incomes, expenses, '2026-11');
  assert.equal(summary.totalIncome, 20000000);
  assert.equal(summary.totalExpense, 5000000);
  assert.equal(summary.balance, 15000000);
  assert.equal(summary.monthlyIncome, 18000000);
  assert.equal(summary.monthlyExpense, 4650000);
  assert.equal(summary.monthlyBalance, 13350000);
  assert.equal(summary.highestExpense?.id, 'e1');
  assert.equal(summary.topExpenseCategory?.category, 'Sinh hoạt');
  assert.equal(summary.topExpenseCategory?.amount, 4500000);
});

test('calculateBudgetProgress detects normal, warning (>=80%), and exceeded (>=100%) states', () => {
  const expenses: ExpenseRecord[] = [
    { id: 'e1', title: 'Cơm trưa', amount: 850000, date: '2026-11-29', category: 'Ăn uống', paymentMethod: 'Tiền mặt' },
    { id: 'e2', title: 'Cafe', amount: 200000, date: '2026-11-28', category: 'Ăn uống', paymentMethod: 'Ví điện tử' },
  ];

  const normalBudget: BudgetItem = { id: 'b1', name: 'Ăn uống tháng', period: 'Tháng', category: 'Ăn uống', limit: 2000000 };
  const warnBudget: BudgetItem = { id: 'b2', name: 'Ăn uống ngày', period: 'Ngày', category: 'Ăn uống', limit: 1000000 };
  const exceededBudget: BudgetItem = { id: 'b3', name: 'Ăn uống tuần', period: 'Tuần', category: 'Ăn uống', limit: 1000000 };

  assert.equal(calculateBudgetProgress(normalBudget, expenses, '2026-11-29').state, 'normal');
  assert.equal(calculateBudgetProgress(warnBudget, expenses, '2026-11-29').state, 'warning');
  const exceeded = calculateBudgetProgress(exceededBudget, expenses, '2026-11-29');
  assert.equal(exceeded.state, 'exceeded');
  assert.equal(exceeded.remaining, -50000);
});

test('calculateHabitStats computes streak and weekly/monthly rates', () => {
  const today = '2026-11-29';
  const habit: HabitItem = {
    id: 'h1',
    name: 'Đọc sách',
    targetPerWeek: 7,
    completedDates: [
      today,
      addDaysISO(today, -1),
      addDaysISO(today, -2),
      addDaysISO(today, -4),
    ],
    createdAt: '2026-11-01',
  };

  const stats = calculateHabitStats(habit, today);
  assert.equal(stats.completedToday, true);
  assert.equal(stats.streak, 3);
  assert.equal(stats.weeklyCount, 4);
  assert.equal(stats.weeklyRate, 57);
});

test('getDueSoonItems filters overdue, today, and upcoming within 48h and ignores completed', () => {
  const now = new Date(2026, 10, 29, 10, 0, 0); // 2026-11-29
  const tasks: TaskItem[] = [
    { id: 't1', title: 'Trễ hạn', dueDate: '2026-11-28', priority: 'Cao', status: 'Chưa làm', createdAt: '2026-11-20' },
    { id: 't2', title: 'Đã xong', dueDate: '2026-11-28', priority: 'Cao', status: 'Đã hoàn thành', createdAt: '2026-11-20' },
    { id: 't3', title: 'Xa', dueDate: '2026-12-10', priority: 'Thấp', status: 'Chưa làm', createdAt: '2026-11-20' },
  ];
  const notes: NoteItem[] = [
    {
      id: 'n1',
      title: 'Nhắc họp',
      content: 'Chuẩn bị slide',
      category: 'Ghi chú công việc',
      color: 'teal',
      pinned: true,
      favorite: false,
      archived: false,
      reminderAt: '2026-11-29T15:00',
      reminderCompleted: false,
      updatedAt: '2026-11-29',
    },
  ];
  const checklist: ChecklistItem[] = [
    { id: 'c1', title: 'Mua quà', category: 'Đồ dùng cần mua', dueDate: '2026-11-30', important: true, completed: false },
  ];

  const alerts = getDueSoonItems(tasks, notes, checklist, now);
  assert.equal(alerts.length, 3);
  assert.equal(alerts[0].urgency, 'overdue');
  assert.equal(alerts[1].urgency, 'today');
  assert.equal(alerts[2].urgency, 'upcoming');
});

test('input validation and chart series helpers behave deterministically', () => {
  assert.ok(validateScheduleInput({ title: '', date: '2026-11-29', startTime: '08:00', endTime: '09:00' }));
  assert.ok(validateScheduleInput({ title: 'Học', date: '2026-11-29', startTime: '10:00', endTime: '09:00' }));
  assert.equal(validateScheduleInput({ title: 'Học', date: '2026-11-29', startTime: '08:00', endTime: '09:30' }), null);

  assert.ok(validateTransactionInput({ title: 'Chi', amount: -100, date: '2026-11-29' }));
  assert.ok(validateBudgetInput({ name: 'Tháng', limit: 0 }));

  assert.equal(
    calculateGoalsProgress([
      { id: 'g1', title: 'Đọc sách', currentValue: 5, targetValue: 10, unit: 'cuốn' },
      { id: 'g2', title: 'Tiết kiệm', currentValue: 10, targetValue: 10, unit: 'triệu' },
    ]),
    75
  );

  const series = buildFinancialChartSeries([], [], 'day', '2026-11-29');
  assert.equal(series.length, 7);
});
