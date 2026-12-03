import { Bell, BellOff, Edit3, Plus, Target, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type {
  LifestyleReminder,
  LifestyleReminderType,
  PersonalGoal,
} from '../types/life';
import { calculateGoalsProgress, formatVND } from '../utils/lifeLogic';

const REMINDER_TYPES: LifestyleReminderType[] = [
  'Thức dậy',
  'Học tập & làm việc',
  'Ăn uống',
  'Nghỉ ngơi',
  'Cá nhân',
];

interface LifestyleViewProps {
  reminders: LifestyleReminder[];
  goals: PersonalGoal[];
  onSaveReminder: (item: Omit<LifestyleReminder, 'id'>, existingId?: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (item: LifestyleReminder) => void;
  onSaveGoal: (item: Omit<PersonalGoal, 'id'>, existingId?: string) => void;
  onDeleteGoal: (item: PersonalGoal) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function LifestyleView({
  reminders,
  goals,
  onSaveReminder,
  onToggleReminder,
  onDeleteReminder,
  onSaveGoal,
  onDeleteGoal,
  onNotify,
}: LifestyleViewProps) {
  const [remTitle, setRemTitle] = useState('');
  const [remType, setRemType] = useState<LifestyleReminderType>('Học tập & làm việc');
  const [remTime, setRemTime] = useState('07:30');
  const [remDays, setRemDays] = useState('Hằng ngày');
  const [editingRemId, setEditingRemId] = useState<string | null>(null);

  const [goalTitle, setGoalTitle] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('0');
  const [goalTarget, setGoalTarget] = useState('10');
  const [goalUnit, setGoalUnit] = useState('lần');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);

  const overallGoalProgress = calculateGoalsProgress(goals);

  const handleReminderSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) {
      onNotify('error', 'Vui lòng nhập nội dung nhắc nhở sinh hoạt.');
      return;
    }
    onSaveReminder(
      {
        title: remTitle.trim(),
        type: remType,
        time: remTime,
        enabled: true,
        daysLabel: remDays.trim() || 'Hằng ngày',
      },
      editingRemId ?? undefined
    );
    setRemTitle('');
    setEditingRemId(null);
  };

  const handleGoalSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cur = Number(goalCurrent);
    const tgt = Number(goalTarget);
    if (!goalTitle.trim()) {
      onNotify('error', 'Vui lòng nhập tên mục tiêu cá nhân.');
      return;
    }
    if (!Number.isFinite(tgt) || tgt <= 0 || !Number.isFinite(cur) || cur < 0) {
      onNotify('error', 'Giá trị mục tiêu phải lớn hơn 0 và tiến độ hiện tại không âm.');
      return;
    }
    onSaveGoal(
      {
        title: goalTitle.trim(),
        currentValue: cur,
        targetValue: tgt,
        unit: goalUnit.trim() || 'đơn vị',
      },
      editingGoalId ?? undefined
    );
    setGoalTitle('');
    setGoalCurrent('0');
    setGoalTarget('10');
    setEditingGoalId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Sinh hoạt cá nhân & Nhắc nhở
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Tùy chỉnh khung giờ nhắc nhở thức dậy, học tập, ăn uống, nghỉ ngơi và theo dõi mục tiêu cá nhân.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Nhắc nhở sinh hoạt */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Nhắc nhở sinh hoạt hằng ngày
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {reminders.filter((r) => r.enabled).length}/{reminders.length} đang bật
            </span>
          </div>

          <form onSubmit={handleReminderSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="rem-title" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Nội dung nhắc nhở
              </label>
              <input
                id="rem-title"
                type="text"
                value={remTitle}
                onChange={(e) => setRemTitle(e.target.value)}
                placeholder="Ví dụ: Uống nước & đứng dậy vận động"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="rem-type" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Nhóm sinh hoạt
              </label>
              <select
                id="rem-type"
                value={remType}
                onChange={(e) => setRemType(e.target.value as LifestyleReminderType)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {REMINDER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="rem-time" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Giờ nhắc
              </label>
              <input
                id="rem-time"
                type="time"
                value={remTime}
                onChange={(e) => setRemTime(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="flex items-end sm:col-span-2">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {editingRemId ? 'Lưu' : 'Thêm'}
              </button>
            </div>
            <div className="sm:col-span-12">
              <label htmlFor="rem-days" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Chu kỳ lặp lại
              </label>
              <input
                id="rem-days"
                type="text"
                value={remDays}
                onChange={(e) => setRemDays(e.target.value)}
                placeholder="Hằng ngày / Thứ 2 – Thứ 6"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </form>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {reminders.map((rem) => (
              <li key={rem.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-sm font-medium ${
                      rem.enabled
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {rem.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                      {rem.time}
                    </span>{' '}
                    · {rem.type} · {rem.daysLabel} · {rem.enabled ? 'Đang bật' : 'Đã tắt'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(rem.id)}
                    aria-label={`${rem.enabled ? 'Tắt' : 'Bật'} nhắc nhở "${rem.title}"`}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      rem.enabled
                        ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                        : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400'
                    }`}
                  >
                    {rem.enabled ? (
                      <span className="inline-flex items-center gap-1">
                        <Bell className="h-3.5 w-3.5" aria-hidden="true" /> Bật
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <BellOff className="h-3.5 w-3.5" aria-hidden="true" /> Tắt
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRemId(rem.id);
                      setRemTitle(rem.title);
                      setRemType(rem.type);
                      setRemTime(rem.time);
                      setRemDays(rem.daysLabel);
                    }}
                    aria-label={`Chỉnh sửa nhắc nhở "${rem.title}"`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(rem)}
                    aria-label={`Xóa nhắc nhở "${rem.title}"`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Mục tiêu cá nhân */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Mục tiêu cá nhân
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
              Trung bình {overallGoalProgress}%
            </span>
          </div>

          <form onSubmit={handleGoalSubmit} className="space-y-3">
            <div>
              <label htmlFor="goal-title" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Tên mục tiêu
              </label>
              <input
                id="goal-title"
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Ví dụ: Đọc 12 cuốn sách chuyên ngành"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="goal-cur" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Hiện tại
                </label>
                <input
                  id="goal-cur"
                  type="number"
                  min={0}
                  value={goalCurrent}
                  onChange={(e) => setGoalCurrent(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="goal-tgt" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Mục tiêu
                </label>
                <input
                  id="goal-tgt"
                  type="number"
                  min={1}
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="goal-unit" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Đơn vị
                </label>
                <input
                  id="goal-unit"
                  type="text"
                  value={goalUnit}
                  onChange={(e) => setGoalUnit(e.target.value)}
                  placeholder="cuốn / ₫"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              {editingGoalId ? 'Cập nhật mục tiêu' : 'Thêm mục tiêu mới'}
            </button>
          </form>

          <ul className="space-y-3 pt-2">
            {goals.map((g) => {
              const pct =
                g.targetValue > 0
                  ? Math.min(100, Math.round((g.currentValue / g.targetValue) * 100))
                  : 0;
              const displayCurrent = g.unit === '₫' ? formatVND(g.currentValue) : `${g.currentValue} ${g.unit}`;
              const displayTarget = g.unit === '₫' ? formatVND(g.targetValue) : `${g.targetValue} ${g.unit}`;
              return (
                <li
                  key={g.id}
                  className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {g.title}
                    </p>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGoalId(g.id);
                          setGoalTitle(g.title);
                          setGoalCurrent(String(g.currentValue));
                          setGoalTarget(String(g.targetValue));
                          setGoalUnit(g.unit);
                        }}
                        aria-label={`Sửa mục tiêu "${g.title}"`}
                        className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(g)}
                        aria-label={`Xóa mục tiêu "${g.title}"`}
                        className="rounded p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">
                      {displayCurrent} / {displayTarget}
                    </span>
                    <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-teal-700 dark:bg-teal-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
