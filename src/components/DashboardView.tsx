import {
  AlertCircle,
  ArrowRight,
  BookmarkCheck,
  CalendarClock,
  Check,
  CheckSquare,
  Flame,
  NotebookPen,
  Pin,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useMemo } from 'react';
import type { LifeManagerData, PageId, TaskStatus } from '../types/life';
import {
  calculateBudgetProgress,
  calculateFinancialSummary,
  calculateGoalsProgress,
  calculateHabitStats,
  formatDateISO,
  formatVND,
  formatVietnameseDate,
  getDueSoonItems,
  getVietnameseGreeting,
  sortScheduleByTime,
} from '../utils/lifeLogic';

interface DashboardViewProps {
  data: LifeManagerData;
  now: Date;
  onNavigate: (page: PageId) => void;
  onToggleScheduleComplete: (id: string) => void;
  onCycleTaskStatus: (id: string, nextStatus: TaskStatus) => void;
  onToggleHabitToday: (id: string) => void;
  onToggleChecklistComplete: (id: string) => void;
}

export function DashboardView({
  data,
  now,
  onNavigate,
  onToggleScheduleComplete,
  onCycleTaskStatus,
  onToggleHabitToday,
  onToggleChecklistComplete,
}: DashboardViewProps) {
  const todayISO = formatDateISO(now);
  const currentMonth = todayISO.slice(0, 7);
  const greeting = getVietnameseGreeting(now.getHours());
  const dateString = formatVietnameseDate(now);
  const timeString = now.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const financial = useMemo(
    () => calculateFinancialSummary(data.incomes, data.expenses, currentMonth),
    [data.incomes, data.expenses, currentMonth]
  );

  const todaySchedule = useMemo(
    () => sortScheduleByTime(data.schedules.filter((s) => s.date === todayISO)),
    [data.schedules, todayISO]
  );

  const pendingTasks = useMemo(
    () =>
      data.tasks
        .filter((t) => t.status !== 'Đã hoàn thành')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 5),
    [data.tasks]
  );

  const dueAlerts = useMemo(
    () => getDueSoonItems(data.tasks, data.notes, data.checklist, now),
    [data.tasks, data.notes, data.checklist, now]
  );

  const budgetAlerts = useMemo(
    () =>
      data.budgets
        .map((b) => calculateBudgetProgress(b, data.expenses, todayISO))
        .filter((b) => b.state !== 'normal'),
    [data.budgets, data.expenses, todayISO]
  );

  const pinnedNotes = useMemo(
    () => data.notes.filter((n) => !n.archived && (n.pinned || n.favorite)).slice(0, 4),
    [data.notes]
  );

  const pendingChecklist = useMemo(
    () => data.checklist.filter((c) => !c.completed).slice(0, 5),
    [data.checklist]
  );

  const goalsProgress = useMemo(() => calculateGoalsProgress(data.goals), [data.goals]);

  const completedHabitsToday = useMemo(
    () => data.habits.filter((h) => h.completedDates.includes(todayISO)).length,
    [data.habits, todayISO]
  );

  const nextTaskStatus = (current: TaskStatus): TaskStatus => {
    if (current === 'Chưa làm') return 'Đang làm';
    if (current === 'Đang làm') return 'Đã hoàn thành';
    return 'Chưa làm';
  };

  return (
    <div className="space-y-6">
      {/* Hero Greeting Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
              {dateString} · <span className="font-mono">{timeString}</span>
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              {greeting}, {data.profile.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Hôm nay bạn có {todaySchedule.filter((s) => !s.completed).length} hoạt động chưa xong,{' '}
              {pendingTasks.length} công việc đang mở và {dueAlerts.length} nhắc nhở sắp đến hạn.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Xem lịch hôm nay
            </button>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              Ghi chi tiêu nhanh
            </button>
          </div>
        </div>
      </section>

      {/* 4-column Financial & Goal KPI Strip */}
      <section aria-label="Chỉ số tổng quan trong tháng" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tổng thu nhập tháng này</span>
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {formatVND(financial.monthlyIncome)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tích lũy toàn kỳ: <span className="font-mono">{formatVND(financial.totalIncome)}</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tổng chi tiêu tháng này</span>
            <TrendingDown className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {formatVND(financial.monthlyExpense)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tích lũy toàn kỳ: <span className="font-mono">{formatVND(financial.totalExpense)}</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Số tiền còn lại (Số dư)</span>
            <Wallet className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          </div>
          <p
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              financial.balance >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatVND(financial.balance)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Dư tháng này: <span className="font-mono">{formatVND(financial.monthlyBalance)}</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tiến độ mục tiêu cá nhân</span>
            <Target className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
            {goalsProgress}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-teal-700 transition-all dark:bg-teal-500"
              style={{ width: `${goalsProgress}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main 2-column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 columns: Schedule + Tasks + Habits */}
        <div className="space-y-6 lg:col-span-7">
          {/* Lịch sinh hoạt hôm nay */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <CalendarClock className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Lịch sinh hoạt hôm nay
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Quản lý lịch <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {todaySchedule.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Chưa có hoạt động nào được lên lịch cho hôm nay.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('schedule')}
                  className="mt-3 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
                >
                  Thêm hoạt động
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {todaySchedule.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleScheduleComplete(item.id)}
                        aria-label={`Đánh dấu "${item.title}" ${item.completed ? 'chưa hoàn thành' : 'đã hoàn thành'}`}
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          item.completed
                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500'
                            : 'border-slate-300 bg-white hover:border-teal-600 dark:border-slate-600 dark:bg-slate-800'
                        }`}
                      >
                        {item.completed && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`truncate text-sm font-medium ${
                            item.completed
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono">
                            {item.startTime} – {item.endTime}
                          </span>{' '}
                          · {item.category}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Công việc cần làm */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <CheckSquare className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Công việc cần làm
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Tất cả công việc <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {pendingTasks.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Tuyệt vời! Bạn đã hoàn thành toàn bộ công việc hiện có.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingTasks.map((task) => {
                  const priorityColor =
                    task.priority === 'Cao'
                      ? 'text-rose-600 dark:text-rose-400'
                      : task.priority === 'Trung bình'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400';
                  return (
                    <li key={task.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Hạn: <span className="font-mono">{task.dueDate}</span> ·{' '}
                          <span className={priorityColor}>Ưu tiên {task.priority}</span> ·{' '}
                          <span>{task.status}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCycleTaskStatus(task.id, nextTaskStatus(task.status))}
                        className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Chuyển: {nextTaskStatus(task.status)}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Tiến độ thói quen */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Tiến độ thói quen hôm nay ({completedHabitsToday}/{data.habits.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Chi tiết thói quen <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {data.habits.map((habit) => {
                const stats = calculateHabitStats(habit, todayISO);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onToggleHabitToday(habit.id)}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                      stats.completedToday
                        ? 'border-teal-200 bg-teal-50/70 dark:border-teal-800 dark:bg-teal-950/40'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {habit.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Chuỗi <span className="font-mono">{stats.streak}</span> ngày · Tuần{' '}
                        <span className="font-mono">{stats.weeklyRate}%</span>
                      </p>
                    </div>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        stats.completedToday
                          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {stats.completedToday && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right 5 columns: Due Alerts + Pinned Notes + Checklist */}
        <div className="space-y-6 lg:col-span-5">
          {/* Thông báo sắp đến hạn & Ngân sách */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Thông báo sắp đến hạn
                </h2>
              </div>
              <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                {dueAlerts.length + budgetAlerts.length} mục
              </span>
            </div>

            {dueAlerts.length === 0 && budgetAlerts.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Không có hạn chót hay cảnh báo ngân sách nào trong 48 giờ tới.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {budgetAlerts.map((b) => (
                  <li key={b.budget.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('budget')}
                      className="flex w-full items-start justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {b.budget.name}
                        </p>
                        <p
                          className={`mt-0.5 text-xs font-medium ${
                            b.state === 'exceeded'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {b.state === 'exceeded' ? 'Đã vượt ngân sách' : 'Gần đạt giới hạn'} ·{' '}
                          <span className="font-mono">{b.percentage}%</span>
                        </p>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  </li>
                ))}
                {dueAlerts.slice(0, 6).map((alert) => (
                  <li key={alert.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(alert.targetPage)}
                      className="flex w-full items-start justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {alert.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span
                            className={
                              alert.urgency === 'overdue'
                                ? 'font-medium text-rose-600 dark:text-rose-400'
                                : alert.urgency === 'today'
                                  ? 'font-medium text-amber-600 dark:text-amber-400'
                                  : 'text-teal-700 dark:text-teal-400'
                            }
                          >
                            {alert.urgency === 'overdue'
                              ? 'Quá hạn'
                              : alert.urgency === 'today'
                                ? 'Hạn hôm nay'
                                : 'Sắp đến hạn'}
                          </span>{' '}
                          · <span className="font-mono">{alert.dueLabel}</span>
                        </p>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Ghi chú được ghim */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <NotebookPen className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Ghi chú quan trọng & được ghim
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Mở ghi chú <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {pinnedNotes.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Chưa có ghi chú nào được ghim hoặc đánh dấu yêu thích.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {pinnedNotes.map((note) => (
                  <li key={note.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('notes')}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {note.title || 'Ghi chú không tiêu đề'}
                        </p>
                        {note.pinned && (
                          <Pin className="h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {note.content}
                      </p>
                      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                        {note.category} · {note.updatedAt}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Những việc cần nhớ */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <BookmarkCheck className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Những việc cần nhớ
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('checklist')}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Xem danh sách <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {pendingChecklist.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Danh sách việc cần nhớ hiện đang trống.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingChecklist.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleChecklistComplete(item.id)}
                      aria-label={`Đánh dấu "${item.title}" đã hoàn thành`}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 bg-white hover:border-teal-600 dark:border-slate-600 dark:bg-slate-800"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.category}
                        {item.dueDate ? ` · ${item.dueDate}` : ''}
                        {item.important ? ' · Quan trọng' : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
