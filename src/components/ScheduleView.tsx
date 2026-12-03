import { Calendar, Check, Edit3, LayoutList, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { ScheduleActivity, ScheduleCategory } from '../types/life';
import {
  addDaysISO,
  formatDateISO,
  sortScheduleByTime,
  validateScheduleInput,
} from '../utils/lifeLogic';

const CATEGORIES: ScheduleCategory[] = [
  'Học tập',
  'Làm việc',
  'Nghỉ ngơi',
  'Ăn uống',
  'Thể thao',
  'Giải trí',
  'Cá nhân',
];

interface ScheduleViewProps {
  schedules: ScheduleActivity[];
  todayISO: string;
  onSaveSchedule: (item: Omit<ScheduleActivity, 'id'>, existingId?: string) => void;
  onToggleComplete: (id: string) => void;
  onDeleteSchedule: (item: ScheduleActivity) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function ScheduleView({
  schedules,
  todayISO,
  onSaveSchedule,
  onToggleComplete,
  onDeleteSchedule,
  onNotify,
}: ScheduleViewProps) {
  const [rangeMode, setRangeMode] = useState<'day' | 'week' | 'month'>('day');
  const [viewMode, setViewMode] = useState<'visual' | 'table'>('visual');
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [categoryFilter, setCategoryFilter] = useState<ScheduleCategory | 'Tất cả'>('Tất cả');

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:30');
  const [category, setCategory] = useState<ScheduleCategory>('Học tập');
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const base = schedules.filter((item) => {
      if (categoryFilter !== 'Tất cả' && item.category !== categoryFilter) return false;
      if (rangeMode === 'day') return item.date === selectedDate;
      if (rangeMode === 'week') {
        const [y, m, d] = selectedDate.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        const diff = dt.getDay() === 0 ? -6 : 1 - dt.getDay();
        const monday = formatDateISO(new Date(y, m - 1, d + diff));
        const sunday = addDaysISO(monday, 6);
        return item.date >= monday && item.date <= sunday;
      }
      return item.date.slice(0, 7) === selectedDate.slice(0, 7);
    });
    return sortScheduleByTime(base);
  }, [schedules, rangeMode, selectedDate, categoryFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateScheduleInput({ title, date, startTime, endTime });
    if (err) {
      onNotify('error', err);
      return;
    }
    onSaveSchedule(
      {
        title: title.trim(),
        date,
        startTime,
        endTime,
        category,
        completed: editingId
          ? (schedules.find((s) => s.id === editingId)?.completed ?? false)
          : false,
        note: note.trim() || undefined,
      },
      editingId ?? undefined
    );
    setTitle('');
    setNote('');
    setEditingId(null);
  };

  const handleEdit = (item: ScheduleActivity) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date);
    setStartTime(item.startTime);
    setEndTime(item.endTime);
    setCategory(item.category);
    setNote(item.note ?? '');
  };

  const groupedByDate = useMemo(() => {
    const map = new Map<string, ScheduleActivity[]>();
    for (const item of filteredItems) {
      const list = map.get(item.date) ?? [];
      list.push(item);
      map.set(item.date, list);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Thời gian biểu cá nhân
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Sắp xếp lịch sinh hoạt theo ngày, tuần hoặc tháng với khung giờ rõ ràng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['day', 'week', 'month'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setRangeMode(m)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  rangeMode === m
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {m === 'day' ? 'Theo ngày' : m === 'week' ? 'Theo tuần' : 'Theo tháng'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('visual')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'visual'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" /> Lịch trực quan
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" aria-hidden="true" /> Dạng bảng
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Activity Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Chỉnh sửa hoạt động' : 'Thêm hoạt động mới'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label htmlFor="sch-title" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tên hoạt động
            </label>
            <input
              id="sch-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Học Tiếng Anh giao tiếp"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="sch-date" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ngày
            </label>
            <input
              id="sch-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="sch-start" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Bắt đầu
            </label>
            <input
              id="sch-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="sch-end" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Kết thúc
            </label>
            <input
              id="sch-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="sch-cat" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Phân loại
            </label>
            <select
              id="sch-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as ScheduleCategory)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-9">
            <label htmlFor="sch-note" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ghi chú thêm (tùy chọn)
            </label>
            <input
              id="sch-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Địa điểm, tài liệu cần chuẩn bị..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex items-end gap-2 sm:col-span-3">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Lưu thay đổi' : 'Thêm hoạt động'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setNote('');
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="sch-filter-date" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Mốc thời gian:
            </label>
            <input
              id="sch-filter-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sch-filter-cat" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Loại hoạt động:
            </label>
            <select
              id="sch-filter-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as ScheduleCategory | 'Tất cả')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Tất cả">Tất cả danh mục</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
          {filteredItems.filter((i) => i.completed).length}/{filteredItems.length} đã hoàn thành
        </p>
      </div>

      {/* Schedule Content */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Không có hoạt động nào trong khoảng thời gian và bộ lọc đã chọn.
          </p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Hoàn thành</th>
                <th className="px-4 py-3">Ngày</th>
                <th className="px-4 py-3">Khung giờ</th>
                <th className="px-4 py-3">Hoạt động</th>
                <th className="px-4 py-3">Phân loại</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onToggleComplete(item.id)}
                      aria-label={`Đánh dấu "${item.title}" ${item.completed ? 'chưa xong' : 'hoàn thành'}`}
                      className={`flex h-5 w-5 items-center justify-center rounded border ${
                        item.completed
                          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {item.completed && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                    {item.date}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                    {item.startTime} – {item.endTime}
                  </td>
                  <td className="px-4 py-3">
                    <p
                      className={`font-medium ${
                        item.completed
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {item.title}
                    </p>
                    {item.note && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.note}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    {item.category}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        aria-label={`Sửa "${item.title}"`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSchedule(item)}
                        aria-label={`Xóa "${item.title}"`}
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
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateKey, items]) => (
            <section
              key={dateKey}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <h3 className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {dateKey === todayISO ? `${dateKey} · Hôm nay` : dateKey}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {items.length} hoạt động
                </span>
              </div>

              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-3 rounded-lg border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                      item.completed
                        ? 'border-slate-100 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30'
                        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(item.id)}
                        aria-label={`Đánh dấu "${item.title}" ${item.completed ? 'chưa xong' : 'hoàn thành'}`}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          item.completed
                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-500'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {item.completed && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            item.completed
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-medium text-teal-700 dark:text-teal-400">
                            {item.startTime} – {item.endTime}
                          </span>{' '}
                          · {item.category}
                          {item.note ? ` · ${item.note}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        aria-label={`Chỉnh sửa "${item.title}"`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSchedule(item)}
                        aria-label={`Xóa "${item.title}"`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
