import { Check, Edit3, Flag, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { ChecklistCategory, ChecklistItem } from '../types/life';

const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  'Việc cần làm',
  'Đồ dùng cần mua',
  'Những thứ cần chuẩn bị',
  'Lịch hẹn',
  'Những ngày quan trọng',
  'Các mục tiêu cá nhân',
];

interface ChecklistViewProps {
  checklist: ChecklistItem[];
  onSaveItem: (item: Omit<ChecklistItem, 'id'>, existingId?: string) => void;
  onToggleComplete: (id: string) => void;
  onDeleteItem: (item: ChecklistItem) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function ChecklistView({
  checklist,
  onSaveItem,
  onToggleComplete,
  onDeleteItem,
  onNotify,
}: ChecklistViewProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ChecklistCategory>('Việc cần làm');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [important, setImportant] = useState(false);
  const [note, setNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [catFilter, setCatFilter] = useState<ChecklistCategory | 'Tất cả'>('Tất cả');
  const [showCompleted, setShowCompleted] = useState(true);

  const filtered = useMemo(() => {
    return checklist
      .filter((item) => {
        if (catFilter !== 'Tất cả' && item.category !== catFilter) return false;
        if (!showCompleted && item.completed) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (a.important !== b.important) return a.important ? -1 : 1;
        return (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31');
      });
  }, [checklist, catFilter, showCompleted]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('error', 'Vui lòng nhập nội dung cần nhớ.');
      return;
    }
    onSaveItem(
      {
        title: title.trim(),
        category,
        dueDate: dueDate || undefined,
        dueTime: dueTime || undefined,
        important,
        completed: editingId
          ? (checklist.find((c) => c.id === editingId)?.completed ?? false)
          : false,
        note: note.trim() || undefined,
      },
      editingId ?? undefined
    );
    setTitle('');
    setDueDate('');
    setDueTime('');
    setImportant(false);
    setNote('');
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Những điều cần nhớ
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Checklist các đồ dùng cần mua, lịch hẹn, ngày quan trọng và việc cần chuẩn bị.
        </p>
      </div>

      {/* Add / Edit Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Chỉnh sửa mục cần nhớ' : 'Thêm điều cần nhớ mới'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="chk-title" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Nội dung cần nhớ
            </label>
            <input
              id="chk-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Mang theo thẻ sinh viên, mua quà sinh nhật..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="chk-cat" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Phân loại
            </label>
            <select
              id="chk-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as ChecklistCategory)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {CHECKLIST_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="chk-date" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ngày nhắc
            </label>
            <input
              id="chk-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="chk-time" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Giờ nhắc
            </label>
            <input
              id="chk-time"
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-7">
            <label htmlFor="chk-note" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Ghi chú (tùy chọn)
            </label>
            <input
              id="chk-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Địa điểm, số lượng hoặc lưu ý thêm..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex items-end sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={important}
                onChange={(e) => setImportant(e.target.checked)}
                className="h-4 w-4 accent-teal-700"
              />
              <span>Quan trọng</span>
            </label>
          </div>
          <div className="flex items-end gap-2 sm:col-span-3">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Lưu' : 'Thêm vào danh sách'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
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

      {/* Filter & Checklist */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Lọc theo danh mục cần nhớ"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as ChecklistCategory | 'Tất cả')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Tất cả">Tất cả nhóm</option>
              {CHECKLIST_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowCompleted((v) => !v)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {showCompleted ? 'Ẩn mục đã xong' : 'Hiện mục đã xong'}
            </button>
          </div>

          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {checklist.filter((c) => c.completed).length}/{checklist.length} đã hoàn thành
          </span>
        </div>

        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Danh sách cần nhớ trống.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 p-4">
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
                    <div className="flex items-center gap-2">
                      <p
                        className={`text-sm font-medium ${
                          item.completed
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.title}
                      </p>
                      {item.important && (
                        <Flag className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.category}
                      {item.dueDate ? ` · ${item.dueDate}` : ''}
                      {item.dueTime ? ` ${item.dueTime}` : ''}
                      {item.note ? ` · ${item.note}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setTitle(item.title);
                      setCategory(item.category);
                      setDueDate(item.dueDate ?? '');
                      setDueTime(item.dueTime ?? '');
                      setImportant(item.important);
                      setNote(item.note ?? '');
                    }}
                    aria-label={`Sửa mục "${item.title}"`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item)}
                    aria-label={`Xóa mục "${item.title}"`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
