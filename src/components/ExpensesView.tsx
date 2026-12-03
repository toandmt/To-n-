import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { ExpenseCategory, ExpenseRecord, PaymentMethod } from '../types/life';
import { formatVND, validateTransactionInput } from '../utils/lifeLogic';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Ăn uống',
  'Học tập',
  'Đi lại',
  'Mua sắm',
  'Giải trí',
  'Sinh hoạt',
  'Sức khỏe',
  'Chi phí khác',
];

const PAYMENT_METHODS: PaymentMethod[] = [
  'Tiền mặt',
  'Chuyển khoản',
  'Ví điện tử',
  'Thẻ ngân hàng',
];

interface ExpensesViewProps {
  expenses: ExpenseRecord[];
  todayISO: string;
  onSaveExpense: (item: Omit<ExpenseRecord, 'id'>, existingId?: string) => void;
  onDeleteExpense: (item: ExpenseRecord) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function ExpensesView({
  expenses,
  todayISO,
  onSaveExpense,
  onDeleteExpense,
  onNotify,
}: ExpensesViewProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO);
  const [category, setCategory] = useState<ExpenseCategory>('Ăn uống');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Ví điện tử');
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<ExpenseCategory | 'Tất cả'>('Tất cả');
  const [monthFilter, setMonthFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...expenses]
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
  }, [expenses, search, catFilter, monthFilter]);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, e) => sum + e.amount, 0),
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
    onSaveExpense(
      {
        title: title.trim(),
        amount: numericAmount,
        date,
        category,
        paymentMethod,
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
            Quản lý chi tiêu
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Ghi lại từng khoản chi hằng ngày theo danh mục và phương thức thanh toán.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tổng chi theo bộ lọc</p>
          <p className="font-mono text-lg font-bold text-rose-600 dark:text-rose-400">
            -{formatVND(filteredTotal)}
          </p>
        </div>
      </div>

      {/* Add / Edit Expense Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Chỉnh sửa khoản chi' : 'Ghi khoản chi tiêu mới'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label htmlFor="exp-title" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tên khoản chi
            </label>
            <input
              id="exp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Ăn trưa văn phòng, Đổ xăng"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="exp-amount" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Số tiền (VNĐ)
            </label>
            <input
              id="exp-amount"
              type="number"
              min={1000}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="85000"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="exp-cat" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Danh mục
            </label>
            <select
              id="exp-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="exp-method" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Thanh toán
            </label>
            <select
              id="exp-method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="exp-date" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ngày chi
            </label>
            <input
              id="exp-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-9">
            <label htmlFor="exp-note" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ghi chú (tùy chọn)
            </label>
            <input
              id="exp-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Cửa hàng, hóa đơn hoặc chi tiết thêm..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex items-end gap-2 sm:col-span-3">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Lưu khoản chi' : 'Thêm chi tiêu'}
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
              placeholder="Tìm khoản chi..."
              aria-label="Tìm khoản chi"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Lọc theo danh mục chi tiêu"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as ExpenseCategory | 'Tất cả')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Tất cả">Tất cả danh mục</option>
              {EXPENSE_CATEGORIES.map((c) => (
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
            Chưa có khoản chi tiêu nào khớp với bộ lọc.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Ngày chi</th>
                  <th className="px-4 py-3">Tên khoản chi</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Phương thức</th>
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
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      {item.paymentMethod}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-rose-600 dark:text-rose-400">
                      -{formatVND(item.amount)}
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
                            setPaymentMethod(item.paymentMethod);
                            setNote(item.note ?? '');
                          }}
                          aria-label={`Sửa khoản chi "${item.title}"`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(item)}
                          aria-label={`Xóa khoản chi "${item.title}"`}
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
