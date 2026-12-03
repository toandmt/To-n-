import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { IncomeCategory, IncomeRecord } from '../types/life';
import { formatVND, validateTransactionInput } from '../utils/lifeLogic';

const INCOME_CATEGORIES: IncomeCategory[] = [
  'Tiền được gia đình cho',
  'Tiền lương',
  'Tiền thưởng',
  'Tiền làm thêm',
  'Thu nhập khác',
];

interface IncomeViewProps {
  incomes: IncomeRecord[];
  todayISO: string;
  onSaveIncome: (item: Omit<IncomeRecord, 'id'>, existingId?: string) => void;
  onDeleteIncome: (item: IncomeRecord) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function IncomeView({
  incomes,
  todayISO,
  onSaveIncome,
  onDeleteIncome,
  onNotify,
}: IncomeViewProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO);
  const [category, setCategory] = useState<IncomeCategory>('Tiền lương');
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<IncomeCategory | 'Tất cả'>('Tất cả');
  const [monthFilter, setMonthFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...incomes]
      .filter((item) => {
        if (catFilter !== 'Tất cả' && item.category !== catFilter) return false;
        if (monthFilter && !item.date.startsWith(monthFilter)) return false;
        if (
          q &&
          !item.title.toLowerCase().includes(q) &&
          !(item.note ?? '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [incomes, search, catFilter, monthFilter]);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, i) => sum + i.amount, 0),
    [filtered]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    const err = validateTransactionInput({ title, amount: numericAmount, date });
    if (err) {
      onNotify('error', err);
      return;
    }
    onSaveIncome(
      {
        title: title.trim(),
        amount: numericAmount,
        date,
        category,
        note: note.trim() || undefined,
      },
      editingId ?? undefined
    );
    setTitle('');
    setAmount('');
    setNote('');
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Quản lý thu nhập
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Ghi nhận tiền lương, thưởng, làm thêm, hỗ trợ từ gia đình và các nguồn thu khác.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tổng thu theo bộ lọc</p>
          <p className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-400">
            +{formatVND(filteredTotal)}
          </p>
        </div>
      </div>

      {/* Add / Edit Income Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Chỉnh sửa khoản thu' : 'Thêm khoản thu nhập mới'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label htmlFor="inc-title" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tên khoản thu
            </label>
            <input
              id="inc-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Lương tháng 11, Thưởng dự án"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="inc-amount" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Số tiền (VNĐ)
            </label>
            <input
              id="inc-amount"
              type="number"
              min={1000}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="1500000"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="inc-cat" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Danh mục
            </label>
            <select
              id="inc-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as IncomeCategory)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {INCOME_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="inc-date" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ngày nhận
            </label>
            <input
              id="inc-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-9">
            <label htmlFor="inc-note" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ghi chú (tùy chọn)
            </label>
            <input
              id="inc-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nguồn chuyển khoản, nội dung chi tiết..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex items-end gap-2 sm:col-span-3">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Lưu khoản thu' : 'Thêm thu nhập'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setAmount('');
                  setNote('');
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Filter & Table */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm khoản thu..."
              aria-label="Tìm khoản thu"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Lọc theo danh mục thu nhập"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as IncomeCategory | 'Tất cả')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Tất cả">Tất cả danh mục</option>
              {INCOME_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="month"
              aria-label="Lọc theo tháng"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {monthFilter && (
              <button
                type="button"
                onClick={() => setMonthFilter('')}
                className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                Xóa lọc tháng
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Chưa có khoản thu nhập nào khớp với bộ lọc.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Ngày nhận</th>
                  <th className="px-4 py-3">Tên khoản thu</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3 text-right">Số tiền</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {item.date}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{item.title}</p>
                      {item.note && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.note}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {item.category}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                      +{formatVND(item.amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setTitle(item.title);
                            setAmount(String(item.amount));
                            setDate(item.date);
                            setCategory(item.category);
                            setNote(item.note ?? '');
                          }}
                          aria-label={`Sửa khoản thu "${item.title}"`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteIncome(item)}
                          aria-label={`Xóa khoản thu "${item.title}"`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
