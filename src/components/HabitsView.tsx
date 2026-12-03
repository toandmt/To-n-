import { Check, Edit3, Flame, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HabitItem } from '../types/life';
import { addDaysISO, calculateHabitStats } from '../utils/lifeLogic';

interface HabitsViewProps {
  habits: HabitItem[];
  todayISO: string;
  onSaveHabit: (item: { name: string; targetPerWeek: number }, existingId?: string) => void;
  onToggleHabitDate: (id: string, dateISO: string) => void;
  onDeleteHabit: (item: HabitItem) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function HabitsView({
  habits,
  todayISO,
  onSaveHabit,
  onToggleHabitDate,
  onDeleteHabit,
  onNotify,
}: HabitsViewProps) {
  const [name, setName] = useState('');
  const [targetPerWeek, setTargetPerWeek] = useState('6');
  const [editingId, setEditingId] = useState<string | null>(null);

  const last7Days = useMemo(() => {
    const days: string[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      days.push(addDaysISO(todayISO, -i));
    }
    return days;
  }, [todayISO]);

  const chartData = useMemo(() => {
    const points: Array<{ day: string; rate: number; done: number }> = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = addDaysISO(todayISO, -i);
      const done = habits.filter((h) => h.completedDates.includes(d)).length;
      const rate = habits.length > 0 ? Math.round((done / habits.length) * 100) : 0;
      points.push({
        day: `${d.slice(8, 10)}/${d.slice(5, 7)}`,
        rate,
        done,
      });
    }
    return points;
  }, [habits, todayISO]);

  const summary = useMemo(() => {
    if (habits.length === 0) return { todayDone: 0, avgWeekly: 0, avgMonthly: 0, bestStreak: 0 };
    const allStats = habits.map((h) => calculateHabitStats(h, todayISO));
    return {
      todayDone: allStats.filter((s) => s.completedToday).length,
      avgWeekly: Math.round(allStats.reduce((s, x) => s + x.weeklyRate, 0) / habits.length),
      avgMonthly: Math.round(allStats.reduce((s, x) => s + x.monthlyRate, 0) / habits.length),
      bestStreak: Math.max(...allStats.map((s) => s.streak)),
    };
  }, [habits, todayISO]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = Number(targetPerWeek);
    if (!name.trim()) {
      onNotify('error', 'Vui lòng nhập tên thói quen.');
      return;
    }
    if (!Number.isFinite(target) || target < 1 || target > 7) {
      onNotify('error', 'Mục tiêu số ngày/tuần phải từ 1 đến 7.');
      return;
    }
    onSaveHabit({ name: name.trim(), targetPerWeek: target }, editingId ?? undefined);
    setName('');
    setTargetPerWeek('6');
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Quản lý thói quen hằng ngày
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Duy trì chuỗi ngày kỷ luật và theo dõi tỷ lệ hoàn thành theo tuần, tháng.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Hoàn thành hôm nay</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {summary.todayDone}/{habits.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tỷ lệ hoàn thành 7 ngày</p>
          <p className="mt-1 font-mono text-2xl font-bold text-teal-700 dark:text-teal-400">
            {summary.avgWeekly}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tỷ lệ hoàn thành 30 ngày</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {summary.avgMonthly}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Chuỗi ngày dài nhất</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
            {summary.bestStreak} ngày
          </p>
        </div>
      </div>

      {/* Add Habit Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Chỉnh sửa thói quen' : 'Thêm thói quen tốt mới'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label htmlFor="hab-name" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tên thói quen
            </label>
            <input
              id="hab-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Uống đủ 2 lít nước, Thiền 10 phút..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="hab-target" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ngày / tuần
            </label>
            <input
              id="hab-target"
              type="number"
              min={1}
              max={7}
              value={targetPerWeek}
              onChange={(e) => setTargetPerWeek(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex items-end gap-2 sm:col-span-3">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Lưu' : 'Thêm thói quen'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName('');
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Habit Check-in Grid */}
      <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3">Thói quen</th>
              {last7Days.map((d) => (
                <th key={d} className="px-2 py-3 text-center font-mono">
                  {d === todayISO ? 'Hôm nay' : `${d.slice(8, 10)}/${d.slice(5, 7)}`}
                </th>
              ))}
              <th className="px-4 py-3 text-right">Chuỗi</th>
              <th className="px-4 py-3 text-right">Tuần / Tháng</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {habits.map((habit) => {
              const stats = calculateHabitStats(habit, todayISO);
              return (
                <tr key={habit.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900 dark:text-slate-100">{habit.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Mục tiêu {habit.targetPerWeek} ngày/tuần
                    </p>
                  </td>
                  {last7Days.map((d) => {
                    const checked = habit.completedDates.includes(d);
                    return (
                      <td key={d} className="px-2 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleHabitDate(habit.id, d)}
                          aria-label={`Đánh dấu "${habit.name}" ngày ${d}`}
                          className={`mx-auto flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                            checked
                              ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500'
                              : 'border-slate-200 bg-white hover:border-teal-500 dark:border-slate-700 dark:bg-slate-800'
                          }`}
                        >
                          {checked && <Check className="h-4 w-4" aria-hidden="true" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      {stats.streak}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                    {stats.weeklyRate}% / {stats.monthlyRate}%
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(habit.id);
                          setName(habit.name);
                          setTargetPerWeek(String(habit.targetPerWeek));
                        }}
                        aria-label={`Sửa thói quen "${habit.name}"`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteHabit(habit)}
                        aria-label={`Xóa thói quen "${habit.name}"`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Recharts 14-Day Progress Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Biểu đồ tiến độ duy trì thói quen (14 ngày gần nhất)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tỷ lệ % số thói quen được hoàn thành mỗi ngày
            </p>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip
                formatter={(value: unknown) => [`${String(value)}%`, 'Hoàn thành']}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontSize: '12px',
                }}
              />
              <Bar isAnimationActive={false} dataKey="rate" fill="#0f766e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
