import { Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ExpenseRecord, IncomeRecord } from '../types/life';
import {
  buildFinancialChartSeries,
  calculateFinancialSummary,
  formatVND,
} from '../utils/lifeLogic';
import { downloadTextFile } from '../utils/storage';

const PIE_COLORS = [
  '#0f766e',
  '#0284c7',
  '#d97706',
  '#dc2626',
  '#4f46e5',
  '#059669',
  '#7c3aed',
  '#475569',
];

interface AnalyticsViewProps {
  incomes: IncomeRecord[];
  expenses: ExpenseRecord[];
  todayISO: string;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function AnalyticsView({
  incomes,
  expenses,
  todayISO,
  onNotify,
}: AnalyticsViewProps) {
  const [periodMode, setPeriodMode] = useState<'day' | 'week' | 'month'>('day');
  const [search, setSearch] = useState('');
  const [txType, setTxType] = useState<'Tất cả' | 'Thu nhập' | 'Chi tiêu'>('Tất cả');
  const [monthFilter, setMonthFilter] = useState('');

  const summary = useMemo(
    () => calculateFinancialSummary(incomes, expenses, monthFilter || todayISO.slice(0, 7)),
    [incomes, expenses, monthFilter, todayISO]
  );

  const chartSeries = useMemo(
    () => buildFinancialChartSeries(incomes, expenses, periodMode, todayISO),
    [incomes, expenses, periodMode, todayISO]
  );

  const combinedTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = [
      ...incomes.map((i) => ({
        id: `inc-${i.id}`,
        type: 'Thu nhập' as const,
        title: i.title,
        amount: i.amount,
        date: i.date,
        category: i.category,
        extra: i.note ?? '',
      })),
      ...expenses.map((e) => ({
        id: `exp-${e.id}`,
        type: 'Chi tiêu' as const,
        title: e.title,
        amount: e.amount,
        date: e.date,
        category: e.category,
        extra: e.paymentMethod,
      })),
    ];

    return rows
      .filter((r) => {
        if (txType !== 'Tất cả' && r.type !== txType) return false;
        if (monthFilter && !r.date.startsWith(monthFilter)) return false;
        if (
          q &&
          !r.title.toLowerCase().includes(q) &&
          !r.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [incomes, expenses, search, txType, monthFilter]);

  const handleExportCSV = () => {
    const header = 'Loại,Ngày,Tên giao dịch,Danh mục,Ghi chú/Thanh toán,Số tiền (VNĐ)';
    const lines = combinedTransactions.map((r) => {
      const signed = r.type === 'Thu nhập' ? r.amount : -r.amount;
      const safeTitle = `"${r.title.replace(/"/g, '""')}"`;
      const safeExtra = `"${r.extra.replace(/"/g, '""')}"`;
      return `${r.type},${r.date},${safeTitle},${r.category},${safeExtra},${signed}`;
    });
    const csv = `\uFEFF${header}\n${lines.join('\n')}`;
    downloadTextFile(`bao-cao-tai-chinh-${todayISO}.csv`, csv, 'text/csv;charset=utf-8');
    onNotify('success', 'Đã xuất báo cáo thu chi ra tệp CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Thống kê & Báo cáo tài chính
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Tổng hợp thu chi, số dư thực tế, danh mục chi lớn nhất và lịch sử giao dịch chi tiết.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 whitespace-nowrap dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
        >
          <Download className="h-4 w-4" aria-hidden="true" /> Xuất báo cáo CSV
        </button>
      </div>

      {/* 5 Key Financial Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tổng thu nhập</p>
          <p className="mt-1 font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatVND(summary.totalIncome)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tổng chi tiêu</p>
          <p className="mt-1 font-mono text-xl font-bold text-rose-600 dark:text-rose-400">
            {formatVND(summary.totalExpense)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Số dư hiện tại</p>
          <p
            className={`mt-1 font-mono text-xl font-bold ${
              summary.balance >= 0
                ? 'text-teal-700 dark:text-teal-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatVND(summary.balance)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Khoản chi nhiều nhất</p>
          <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-100">
            {summary.highestExpense ? formatVND(summary.highestExpense.amount) : '0 ₫'}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {summary.highestExpense?.title ?? 'Chưa có dữ liệu'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Danh mục chi nhiều nhất</p>
          <p className="mt-1 truncate text-lg font-bold text-slate-900 dark:text-slate-100">
            {summary.topExpenseCategory?.category ?? 'Chưa có'}
          </p>
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {summary.topExpenseCategory
              ? `${formatVND(summary.topExpenseCategory.amount)} (${summary.topExpenseCategory.percentage}%)`
              : '0%'}
          </p>
        </div>
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Income vs Expense Bar Chart */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Biểu đồ thu nhập và chi tiêu
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                So sánh dòng tiền thực tế theo thời gian
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {(['day', 'week', 'month'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPeriodMode(m)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    periodMode === m
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {m === 'day' ? 'Ngày' : m === 'week' ? 'Tuần' : 'Tháng'}
                </button>
              ))}
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000000)}tr`}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, name: unknown) => [
                    formatVND(Number(value)),
                    name === 'thu' ? 'Thu nhập' : 'Chi tiêu',
                  ]}
                />
                <Bar isAnimationActive={false} dataKey="thu" name="thu" fill="#0f766e" radius={[4, 4, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="chi" name="chi" fill="#e11d48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Expense Allocation Donut */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Phân bổ chi tiêu theo danh mục
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tỷ trọng từng nhóm chi tiêu trong tổng chi
          </p>
          {summary.categoryTotals.length === 0 ? (
            <p className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">
              Chưa có dữ liệu chi tiêu để phân tích.
            </p>
          ) : (
            <div className="mt-2 grid grid-cols-1 items-center gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      isAnimationActive={false}
                      data={summary.categoryTotals}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {summary.categoryTotals.map((entry, idx) => (
                        <Cell key={entry.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#ffffff',
                        color: '#0f172a',
                        fontSize: '12px',
                      }}
                      formatter={(value: unknown) => formatVND(Number(value))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="space-y-2 text-xs">
                {summary.categoryTotals.map((item, idx) => (
                  <li key={item.category} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 truncate text-slate-700 dark:text-slate-300">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="truncate">{item.category}</span>
                    </span>
                    <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                      {item.percentage}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Spending Trend Area Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Biểu đồ xu hướng chi tiêu ({periodMode === 'day' ? '7 ngày gần nhất' : periodMode === 'week' ? '4 tuần gần nhất' : '6 tháng gần nhất'})
        </h2>
        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartSeries} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis
                tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                tick={{ fontSize: 12, fill: '#64748b' }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontSize: '12px',
                }}
                formatter={(value: unknown) => [formatVND(Number(value)), 'Chi tiêu']}
              />
              <Area
                isAnimationActive={false}
                type="monotone"
                dataKey="chi"
                stroke="#0f766e"
                fill="#0f766e"
                fillOpacity={0.15}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Transaction History */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Lịch sử giao dịch tổng hợp
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm giao dịch..."
                aria-label="Tìm lịch sử giao dịch"
                className="rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <select
              aria-label="Lọc loại giao dịch"
              value={txType}
              onChange={(e) => setTxType(e.target.value as 'Tất cả' | 'Thu nhập' | 'Chi tiêu')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Tất cả">Thu & Chi</option>
              <option value="Thu nhập">Chỉ Thu nhập</option>
              <option value="Chi tiêu">Chỉ Chi tiêu</option>
            </select>
            <input
              type="month"
              aria-label="Lọc giao dịch theo tháng"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Ngày</th>
                <th className="px-4 py-3">Loại</th>
                <th className="px-4 py-3">Nội dung</th>
                <th className="px-4 py-3">Danh mục</th>
                <th className="px-4 py-3 text-right">Số tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {combinedTransactions.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                    {row.date}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">
                    <span
                      className={
                        row.type === 'Thu nhập'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }
                    >
                      {row.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                    {row.title}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {row.category}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono font-semibold ${
                      row.type === 'Thu nhập'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {row.type === 'Thu nhập' ? '+' : '-'}
                    {formatVND(row.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
