import { AlertTriangle, CheckCircle2, Edit3, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { BudgetItem, BudgetPeriod, ExpenseCategory, ExpenseRecord } from '../types/life';
import { calculateBudgetProgress, formatVND, validateBudgetInput } from '../utils/lifeLogic';
import { EXPENSE_CATEGORIES } from './ExpensesView';

const PERIODS: BudgetPeriod[] = ['Ngày', 'Tuần', 'Tháng'];

interface BudgetViewProps {
  budgets: BudgetItem[];
  expenses: ExpenseRecord[];
  todayISO: string;
  onSaveBudget: (item: Omit<BudgetItem, 'id'>, existingId?: string) => void;
  onDeleteBudget: (item: BudgetItem) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function BudgetView({
  budgets,
  expenses,
  todayISO,
  onSaveBudget,
  onDeleteBudget,
  onNotify,
}: BudgetViewProps) {
  const [name, setName] = useState('');
  const [period, setPeriod] = useState<BudgetPeriod>('Tháng');
  const [category, setCategory] = useState<ExpenseCategory | 'Tất cả'>('Ăn uống');
  const [limit, setLimit] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const statuses = useMemo(
    () => budgets.map((b) => calculateBudgetProgress(b, expenses, todayISO)),
    [budgets, expenses, todayISO]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numLimit = Number(limit);
    const err = validateBudgetInput({ name, limit: numLimit });
    if (err) {
      onNotify('error', err);
      return;
    }
    onSaveBudget(
      {
        name: name.trim(),
        period,
        category,
        limit: numLimit,
      },
      editingId ?? undefined
    );
    setName('');
    setLimit('');
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Quản lý ngân sách
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Đặt giới hạn chi tiêu theo ngày, tuần, tháng và nhận cảnh báo khi sắp chạm hoặc vượt ngưỡng.
        </p>
      </div>

      {/* Add / Edit Budget Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Chỉnh sửa ngân sách' : 'Thiết lập hạn mức ngân sách mới'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label htmlFor="bud-name" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tên ngân sách
            </label>
            <input
              id="bud-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Giới hạn ăn uống tháng"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="bud-period" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Chu kỳ
            </label>
            <select
              id="bud-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as BudgetPeriod)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {PERIODS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="bud-cat" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Danh mục
            </label>
            <select
              id="bud-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory | 'Tất cả')}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Tất cả">Tất cả</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="bud-limit" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Hạn mức (VNĐ)
            </label>
            <input
              id="bud-limit"
              type="number"
              min={10000}
              step={10000}
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="2500000"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex items-end gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Lưu' : 'Thiết lập'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName('');
                  setLimit('');
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Budget Cards Grid */}
      {statuses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Chưa có ngân sách nào được thiết lập. Hãy thêm hạn mức ở phía trên để theo dõi chi tiêu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {statuses.map(({ budget, spent, remaining, percentage, state }) => {
            const barWidth = Math.min(100, percentage);
            const barClass =
              state === 'exceeded'
                ? 'bg-rose-600 dark:bg-rose-500'
                : state === 'warning'
                  ? 'bg-amber-500 dark:bg-amber-400'
                  : 'bg-teal-700 dark:bg-teal-500';
            return (
              <section
                key={budget.id}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {budget.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Chu kỳ: {budget.period} · Danh mục: {budget.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(budget.id);
                        setName(budget.name);
                        setPeriod(budget.period);
                        setCategory(budget.category);
                        setLimit(String(budget.limit));
                      }}
                      aria-label={`Chỉnh sửa ngân sách "${budget.name}"`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBudget(budget)}
                      aria-label={`Xóa ngân sách "${budget.name}"`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Đã chi</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {formatVND(spent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Hạn mức</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {formatVND(budget.limit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Còn lại</p>
                    <p
                      className={`mt-0.5 font-mono text-sm font-semibold ${
                        remaining < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {formatVND(remaining)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all ${barClass}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs">
                  {state === 'exceeded' ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      Đã vượt ngân sách ({percentage}%)
                    </span>
                  ) : state === 'warning' ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      Cảnh báo: sắp đạt giới hạn ({percentage}%)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Trong tầm kiểm soát ({percentage}%)
                    </span>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
