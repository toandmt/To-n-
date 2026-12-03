import { AlertCircle, CheckCircle2, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { TaskItem, TaskPriority, TaskStatus } from '../types/life';
import { addDaysISO, validateTaskInput } from '../utils/lifeLogic';

const PRIORITIES: TaskPriority[] = ['Thấp', 'Trung bình', 'Cao'];
const STATUSES: TaskStatus[] = ['Chưa làm', 'Đang làm', 'Đã hoàn thành'];

interface TasksViewProps {
  tasks: TaskItem[];
  todayISO: string;
  onSaveTask: (item: Omit<TaskItem, 'id' | 'createdAt'>, existingId?: string) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onDeleteTask: (item: TaskItem) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function TasksView({
  tasks,
  todayISO,
  onSaveTask,
  onChangeStatus,
  onDeleteTask,
  onNotify,
}: TasksViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(todayISO);
  const [dueTime, setDueTime] = useState('18:00');
  const [priority, setPriority] = useState<TaskPriority>('Trung bình');
  const [status, setStatus] = useState<TaskStatus>('Chưa làm');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'Tất cả'>('Tất cả');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'Tất cả'>('Tất cả');
  const [search, setSearch] = useState('');

  const twoDaysLater = addDaysISO(todayISO, 2);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Đã hoàn thành').length;
    const inProgress = tasks.filter((t) => t.status === 'Đang làm').length;
    const dueSoon = tasks.filter(
      (t) => t.status !== 'Đã hoàn thành' && t.dueDate <= twoDaysLater
    ).length;
    return { total, completed, inProgress, dueSoon };
  }, [tasks, twoDaysLater]);

  const dueSoonList = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'Đã hoàn thành' && t.dueDate <= twoDaysLater)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [tasks, twoDaysLater]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...tasks]
      .filter((t) => {
        if (statusFilter !== 'Tất cả' && t.status !== statusFilter) return false;
        if (priorityFilter !== 'Tất cả' && t.priority !== priorityFilter) return false;
        if (q && !t.title.toLowerCase().includes(q) && !(t.description ?? '').toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'Đã hoàn thành' && b.status !== 'Đã hoàn thành') return 1;
        if (a.status !== 'Đã hoàn thành' && b.status === 'Đã hoàn thành') return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, statusFilter, priorityFilter, search]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateTaskInput({ title, dueDate });
    if (err) {
      onNotify('error', err);
      return;
    }
    onSaveTask(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate,
        dueTime: dueTime || undefined,
        priority,
        status,
      },
      editingId ?? undefined
    );
    setTitle('');
    setDescription('');
    setStatus('Chưa làm');
    setPriority('Trung bình');
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Quản lý công việc
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Theo dõi thời hạn, mức độ ưu tiên, trạng thái thực hiện và cảnh báo việc sắp đến hạn.
        </p>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tổng công việc</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Đã hoàn thành</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {stats.completed}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Đang thực hiện</p>
          <p className="mt-1 font-mono text-2xl font-bold text-teal-700 dark:text-teal-400">
            {stats.inProgress}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Sắp đến hạn / Quá hạn</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
            {stats.dueSoon}
          </p>
        </div>
      </div>

      {/* Add / Edit Task Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Cập nhật công việc' : 'Thêm công việc mới'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="tsk-title" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tên công việc
            </label>
            <input
              id="tsk-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Hoàn thành báo cáo tuần"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="tsk-date" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Hạn hoàn thành
            </label>
            <input
              id="tsk-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="tsk-time" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Giờ hạn
            </label>
            <input
              id="tsk-time"
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="tsk-prio" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Mức độ ưu tiên
            </label>
            <select
              id="tsk-prio"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-6">
            <label htmlFor="tsk-desc" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Mô tả chi tiết (tùy chọn)
            </label>
            <input
              id="tsk-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú thêm về đầu việc cần thực hiện..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="tsk-status" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Trạng thái
            </label>
            <select
              id="tsk-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-2 sm:col-span-3">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Lưu công việc' : 'Thêm công việc'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle('');
                  setDescription('');
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Auto Due Soon Highlight */}
      {dueSoonList.length > 0 && (
        <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Công việc sắp đến hạn hoặc quá hạn ({dueSoonList.length})</span>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {dueSoonList.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-200/80 bg-white px-3 py-2 dark:border-amber-900/50 dark:bg-slate-900"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="font-mono text-xs text-amber-700 dark:text-amber-400">
                    {item.dueDate < todayISO ? 'Quá hạn' : item.dueDate === todayISO ? 'Hôm nay' : item.dueDate}
                    {item.dueTime ? ` · ${item.dueTime}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeStatus(item.id, 'Đã hoàn thành')}
                  aria-label={`Đánh dấu "${item.title}" hoàn thành`}
                  className="shrink-0 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Xong
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search & Filters + Task List */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm công việc..."
              aria-label="Tìm công việc"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Lọc theo trạng thái"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'Tất cả')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Tất cả">Mọi trạng thái</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="Lọc theo mức độ ưu tiên"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'Tất cả')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Tất cả">Mọi ưu tiên</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  Ưu tiên {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Không tìm thấy công việc phù hợp.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTasks.map((task) => (
              <li key={task.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {task.status === 'Đã hoàn thành' && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    )}
                    <p
                      className={`truncate text-sm font-semibold ${
                        task.status === 'Đã hoàn thành'
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                  </div>
                  {task.description && (
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {task.description}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Hạn: <span className="font-mono">{task.dueDate}</span>
                    {task.dueTime ? <span className="font-mono"> · {task.dueTime}</span> : ''} ·{' '}
                    <span
                      className={
                        task.priority === 'Cao'
                          ? 'font-medium text-rose-600 dark:text-rose-400'
                          : task.priority === 'Trung bình'
                            ? 'font-medium text-amber-600 dark:text-amber-400'
                            : ''
                      }
                    >
                      Ưu tiên {task.priority}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Trạng thái của "${task.title}"`}
                    value={task.status}
                    onChange={(e) => onChangeStatus(task.id, e.target.value as TaskStatus)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(task.id);
                      setTitle(task.title);
                      setDescription(task.description ?? '');
                      setDueDate(task.dueDate);
                      setDueTime(task.dueTime ?? '18:00');
                      setPriority(task.priority);
                      setStatus(task.status);
                    }}
                    aria-label={`Sửa công việc "${task.title}"`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task)}
                    aria-label={`Xóa công việc "${task.title}"`}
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
