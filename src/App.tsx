import { CheckCircle2, Info, Menu, Moon, Search, Sun, X, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { BudgetView } from './components/BudgetView';
import { ChecklistView } from './components/ChecklistView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardView } from './components/DashboardView';
import { ExpensesView } from './components/ExpensesView';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HabitsView } from './components/HabitsView';
import { IncomeView } from './components/IncomeView';
import { LifestyleView } from './components/LifestyleView';
import { NotesView } from './components/NotesView';
import { ScheduleView } from './components/ScheduleView';
import { SettingsView } from './components/SettingsView';
import { NAV_ITEMS, Sidebar } from './components/Sidebar';
import { TasksView } from './components/TasksView';
import type {
  LifeManagerData,
  NoteItem,
  PageId,
  TaskStatus,
  ThemeMode,
  ToastMessage,
} from './types/life';
import { formatDateISO, formatVietnameseDate } from './utils/lifeLogic';
import { createInitialSeedData, loadLifeData, saveLifeData } from './utils/storage';

interface PendingConfirm {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function App() {
  const [data, setData] = useState<LifeManagerData>(() => loadLifeData());
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<PendingConfirm | null>(null);

  const todayISO = useMemo(() => formatDateISO(now), [now]);

  // Persist every change to localStorage
  useEffect(() => {
    saveLifeData(data);
  }, [data]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', data.theme === 'dark');
  }, [data.theme]);

  // Live clock tick every second
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Global keyboard shortcut Ctrl/Cmd + K for search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const notify = useCallback((type: ToastMessage['type'], message: string) => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const activeNavItem = useMemo(
    () => NAV_ITEMS.find((item) => item.id === activePage) ?? NAV_ITEMS[0],
    [activePage]
  );

  const toggleTheme = () => {
    const next: ThemeMode = data.theme === 'dark' ? 'light' : 'dark';
    setData((prev) => ({ ...prev, theme: next }));
    notify('info', next === 'dark' ? 'Đã chuyển sang chế độ tối.' : 'Đã chuyển sang chế độ sáng.');
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activePage={activePage}
        profile={data.profile}
        mobileOpen={mobileMenuOpen}
        onSelectPage={setActivePage}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu điều hướng"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {activeNavItem.label}
              </p>
              <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
                {formatVietnameseDate(now)} ·{' '}
                <span className="font-mono">
                  {now.toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Tìm kiếm toàn hệ thống</span>
              <span className="sm:hidden">Tìm kiếm</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={data.theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {data.theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activePage === 'dashboard' && (
                <DashboardView
                  data={data}
                  now={now}
                  onNavigate={setActivePage}
                  onToggleScheduleComplete={(id) => {
                    setData((prev) => ({
                      ...prev,
                      schedules: prev.schedules.map((s) =>
                        s.id === id ? { ...s, completed: !s.completed } : s
                      ),
                    }));
                    notify('success', 'Đã cập nhật trạng thái lịch sinh hoạt.');
                  }}
                  onCycleTaskStatus={(id, nextStatus: TaskStatus) => {
                    setData((prev) => ({
                      ...prev,
                      tasks: prev.tasks.map((t) =>
                        t.id === id ? { ...t, status: nextStatus } : t
                      ),
                    }));
                    notify('success', `Đã chuyển công việc sang "${nextStatus}".`);
                  }}
                  onToggleHabitToday={(id) => {
                    setData((prev) => ({
                      ...prev,
                      habits: prev.habits.map((h) => {
                        if (h.id !== id) return h;
                        const exists = h.completedDates.includes(todayISO);
                        return {
                          ...h,
                          completedDates: exists
                            ? h.completedDates.filter((d) => d !== todayISO)
                            : [...h.completedDates, todayISO],
                        };
                      }),
                    }));
                    notify('success', 'Đã cập nhật tiến độ thói quen hôm nay.');
                  }}
                  onToggleChecklistComplete={(id) => {
                    setData((prev) => ({
                      ...prev,
                      checklist: prev.checklist.map((c) =>
                        c.id === id ? { ...c, completed: !c.completed } : c
                      ),
                    }));
                    notify('success', 'Đã cập nhật mục cần nhớ.');
                  }}
                />
              )}

              {activePage === 'lifestyle' && (
                <LifestyleView
                  reminders={data.reminders}
                  goals={data.goals}
                  onSaveReminder={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      reminders: existingId
                        ? prev.reminders.map((r) => (r.id === existingId ? { ...item, id: existingId } : r))
                        : [...prev.reminders, { ...item, id: makeId('rem') }],
                    }));
                    notify('success', existingId ? 'Đã cập nhật nhắc nhở.' : 'Đã thêm nhắc nhở mới.');
                  }}
                  onToggleReminder={(id) => {
                    setData((prev) => ({
                      ...prev,
                      reminders: prev.reminders.map((r) =>
                        r.id === id ? { ...r, enabled: !r.enabled } : r
                      ),
                    }));
                    notify('info', 'Đã thay đổi trạng thái nhắc nhở.');
                  }}
                  onDeleteReminder={(item) =>
                    setConfirmState({
                      title: 'Xóa nhắc nhở sinh hoạt',
                      description: `Bạn có chắc muốn xóa nhắc nhở "${item.title}"?`,
                      confirmLabel: 'Xóa nhắc nhở',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          reminders: prev.reminders.filter((r) => r.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa nhắc nhở.');
                      },
                    })
                  }
                  onSaveGoal={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      goals: existingId
                        ? prev.goals.map((g) => (g.id === existingId ? { ...item, id: existingId } : g))
                        : [...prev.goals, { ...item, id: makeId('gol') }],
                    }));
                    notify('success', existingId ? 'Đã cập nhật mục tiêu cá nhân.' : 'Đã thêm mục tiêu mới.');
                  }}
                  onDeleteGoal={(item) =>
                    setConfirmState({
                      title: 'Xóa mục tiêu cá nhân',
                      description: `Bạn có chắc muốn xóa mục tiêu "${item.title}"?`,
                      confirmLabel: 'Xóa mục tiêu',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          goals: prev.goals.filter((g) => g.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa mục tiêu cá nhân.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'schedule' && (
                <ScheduleView
                  schedules={data.schedules}
                  todayISO={todayISO}
                  onSaveSchedule={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      schedules: existingId
                        ? prev.schedules.map((s) => (s.id === existingId ? { ...item, id: existingId } : s))
                        : [...prev.schedules, { ...item, id: makeId('sch') }],
                    }));
                    notify('success', existingId ? 'Đã cập nhật hoạt động.' : 'Đã thêm hoạt động vào thời gian biểu.');
                  }}
                  onToggleComplete={(id) => {
                    setData((prev) => ({
                      ...prev,
                      schedules: prev.schedules.map((s) =>
                        s.id === id ? { ...s, completed: !s.completed } : s
                      ),
                    }));
                    notify('success', 'Đã cập nhật trạng thái hoàn thành.');
                  }}
                  onDeleteSchedule={(item) =>
                    setConfirmState({
                      title: 'Xóa hoạt động khỏi lịch',
                      description: `Bạn có chắc muốn xóa hoạt động "${item.title}" vào ngày ${item.date}?`,
                      confirmLabel: 'Xóa hoạt động',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          schedules: prev.schedules.filter((s) => s.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa hoạt động.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'tasks' && (
                <TasksView
                  tasks={data.tasks}
                  todayISO={todayISO}
                  onSaveTask={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      tasks: existingId
                        ? prev.tasks.map((t) =>
                            t.id === existingId ? { ...t, ...item, id: existingId } : t
                          )
                        : [...prev.tasks, { ...item, id: makeId('tsk'), createdAt: todayISO }],
                    }));
                    notify('success', existingId ? 'Đã cập nhật công việc.' : 'Đã thêm công việc mới.');
                  }}
                  onChangeStatus={(id, status) => {
                    setData((prev) => ({
                      ...prev,
                      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
                    }));
                    notify('success', `Đã cập nhật trạng thái thành "${status}".`);
                  }}
                  onDeleteTask={(item) =>
                    setConfirmState({
                      title: 'Xóa công việc',
                      description: `Bạn có chắc muốn xóa công việc "${item.title}"?`,
                      confirmLabel: 'Xóa công việc',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          tasks: prev.tasks.filter((t) => t.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa công việc.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'habits' && (
                <HabitsView
                  habits={data.habits}
                  todayISO={todayISO}
                  onSaveHabit={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      habits: existingId
                        ? prev.habits.map((h) =>
                            h.id === existingId ? { ...h, ...item } : h
                          )
                        : [
                            ...prev.habits,
                            {
                              id: makeId('hab'),
                              name: item.name,
                              targetPerWeek: item.targetPerWeek,
                              completedDates: [],
                              createdAt: todayISO,
                            },
                          ],
                    }));
                    notify('success', existingId ? 'Đã cập nhật thói quen.' : 'Đã thêm thói quen mới.');
                  }}
                  onToggleHabitDate={(id, dateISO) => {
                    setData((prev) => ({
                      ...prev,
                      habits: prev.habits.map((h) => {
                        if (h.id !== id) return h;
                        const exists = h.completedDates.includes(dateISO);
                        return {
                          ...h,
                          completedDates: exists
                            ? h.completedDates.filter((d) => d !== dateISO)
                            : [...h.completedDates, dateISO],
                        };
                      }),
                    }));
                  }}
                  onDeleteHabit={(item) =>
                    setConfirmState({
                      title: 'Xóa thói quen',
                      description: `Xóa thói quen "${item.name}" sẽ mất toàn bộ lịch sử chuỗi ngày của thói quen này.`,
                      confirmLabel: 'Xóa thói quen',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          habits: prev.habits.filter((h) => h.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa thói quen.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'income' && (
                <IncomeView
                  incomes={data.incomes}
                  todayISO={todayISO}
                  onSaveIncome={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      incomes: existingId
                        ? prev.incomes.map((i) => (i.id === existingId ? { ...item, id: existingId } : i))
                        : [...prev.incomes, { ...item, id: makeId('inc') }],
                    }));
                    notify('success', existingId ? 'Đã cập nhật khoản thu.' : 'Đã thêm khoản thu nhập.');
                  }}
                  onDeleteIncome={(item) =>
                    setConfirmState({
                      title: 'Xóa khoản thu nhập',
                      description: `Bạn có chắc muốn xóa khoản thu "${item.title}"?`,
                      confirmLabel: 'Xóa khoản thu',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          incomes: prev.incomes.filter((i) => i.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa khoản thu nhập.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'expenses' && (
                <ExpensesView
                  expenses={data.expenses}
                  todayISO={todayISO}
                  onSaveExpense={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      expenses: existingId
                        ? prev.expenses.map((e) => (e.id === existingId ? { ...item, id: existingId } : e))
                        : [...prev.expenses, { ...item, id: makeId('exp') }],
                    }));
                    notify('success', existingId ? 'Đã cập nhật khoản chi.' : 'Đã ghi khoản chi tiêu.');
                  }}
                  onDeleteExpense={(item) =>
                    setConfirmState({
                      title: 'Xóa khoản chi tiêu',
                      description: `Bạn có chắc muốn xóa khoản chi "${item.title}"?`,
                      confirmLabel: 'Xóa khoản chi',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          expenses: prev.expenses.filter((e) => e.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa khoản chi tiêu.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'budget' && (
                <BudgetView
                  budgets={data.budgets}
                  expenses={data.expenses}
                  todayISO={todayISO}
                  onSaveBudget={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      budgets: existingId
                        ? prev.budgets.map((b) => (b.id === existingId ? { ...item, id: existingId } : b))
                        : [...prev.budgets, { ...item, id: makeId('bud') }],
                    }));
                    notify('success', existingId ? 'Đã cập nhật ngân sách.' : 'Đã thiết lập ngân sách mới.');
                  }}
                  onDeleteBudget={(item) =>
                    setConfirmState({
                      title: 'Xóa ngân sách',
                      description: `Bạn có chắc muốn xóa ngân sách "${item.name}"?`,
                      confirmLabel: 'Xóa ngân sách',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          budgets: prev.budgets.filter((b) => b.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa ngân sách.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'notes' && (
                <NotesView
                  notes={data.notes}
                  todayISO={todayISO}
                  onCreateNote={(noteInput) => {
                    const created: NoteItem = {
                      ...noteInput,
                      id: makeId('not'),
                      updatedAt: todayISO,
                    };
                    setData((prev) => ({
                      ...prev,
                      notes: [created, ...prev.notes],
                    }));
                    notify('success', 'Đã tạo ghi chú mới.');
                    return created;
                  }}
                  onUpdateNote={(id, patch) => {
                    setData((prev) => ({
                      ...prev,
                      notes: prev.notes.map((n) =>
                        n.id === id ? { ...n, ...patch, updatedAt: todayISO } : n
                      ),
                    }));
                  }}
                  onDeleteNote={(note) =>
                    setConfirmState({
                      title: 'Xóa ghi chú',
                      description: `Bạn có chắc muốn xóa ghi chú "${note.title || 'Không tiêu đề'}"?`,
                      confirmLabel: 'Xóa ghi chú',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          notes: prev.notes.filter((n) => n.id !== note.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa ghi chú.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'checklist' && (
                <ChecklistView
                  checklist={data.checklist}
                  onSaveItem={(item, existingId) => {
                    setData((prev) => ({
                      ...prev,
                      checklist: existingId
                        ? prev.checklist.map((c) => (c.id === existingId ? { ...item, id: existingId } : c))
                        : [...prev.checklist, { ...item, id: makeId('chk') }],
                    }));
                    notify('success', existingId ? 'Đã cập nhật mục cần nhớ.' : 'Đã thêm mục cần nhớ mới.');
                  }}
                  onToggleComplete={(id) => {
                    setData((prev) => ({
                      ...prev,
                      checklist: prev.checklist.map((c) =>
                        c.id === id ? { ...c, completed: !c.completed } : c
                      ),
                    }));
                  }}
                  onDeleteItem={(item) =>
                    setConfirmState({
                      title: 'Xóa mục cần nhớ',
                      description: `Bạn có chắc muốn xóa "${item.title}" khỏi danh sách?`,
                      confirmLabel: 'Xóa mục',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          checklist: prev.checklist.filter((c) => c.id !== item.id),
                        }));
                        setConfirmState(null);
                        notify('success', 'Đã xóa mục cần nhớ.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}

              {activePage === 'analytics' && (
                <AnalyticsView
                  incomes={data.incomes}
                  expenses={data.expenses}
                  todayISO={todayISO}
                  onNotify={notify}
                />
              )}

              {activePage === 'settings' && (
                <SettingsView
                  data={data}
                  todayISO={todayISO}
                  onUpdateProfile={(profile) => {
                    setData((prev) => ({ ...prev, profile }));
                    notify('success', 'Đã cập nhật hồ sơ cá nhân.');
                  }}
                  onChangeTheme={(theme) => {
                    setData((prev) => ({ ...prev, theme }));
                    notify('info', theme === 'dark' ? 'Đã bật chế độ tối.' : 'Đã bật chế độ sáng.');
                  }}
                  onImportBackup={(imported) => {
                    setData(imported);
                    notify('success', 'Đã khôi phục dữ liệu từ bản sao lưu thành công.');
                  }}
                  onRequestResetSeed={() =>
                    setConfirmState({
                      title: 'Khôi phục dữ liệu mẫu ban đầu',
                      description:
                        'Thao tác này sẽ thay thế dữ liệu hiện tại bằng bộ dữ liệu mẫu khởi tạo. Bạn nên sao lưu JSON trước khi tiếp tục.',
                      confirmLabel: 'Đặt lại dữ liệu mẫu',
                      onConfirm: () => {
                        setData(createInitialSeedData());
                        setConfirmState(null);
                        notify('success', 'Đã đặt lại về dữ liệu mẫu.');
                      },
                    })
                  }
                  onRequestClearAll={() =>
                    setConfirmState({
                      title: 'Xóa toàn bộ dữ liệu đã lưu',
                      description:
                        'Toàn bộ lịch sinh hoạt, công việc, thói quen, thu chi, ngân sách và ghi chú sẽ bị xóa sạch khỏi trình duyệt.',
                      confirmLabel: 'Xóa tất cả',
                      onConfirm: () => {
                        setData((prev) => ({
                          ...prev,
                          schedules: [],
                          tasks: [],
                          habits: [],
                          reminders: [],
                          goals: [],
                          incomes: [],
                          expenses: [],
                          budgets: [],
                          notes: [],
                          checklist: [],
                        }));
                        setConfirmState(null);
                        notify('info', 'Đã xóa toàn bộ dữ liệu cá nhân.');
                      },
                    })
                  }
                  onNotify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Global Search Modal */}
      <GlobalSearchModal
        open={searchOpen}
        data={data}
        onClose={() => setSearchOpen(false)}
        onNavigate={setActivePage}
      />

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-sm shadow-lg ${
              toast.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200'
                : toast.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {toast.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate text-xs font-medium">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              aria-label="Đóng thông báo"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
