import {
  Archive,
  Bell,
  Check,
  Download,
  Pin,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { NoteCategory, NoteColor, NoteItem } from '../types/life';
import { downloadTextFile } from '../utils/storage';

const NOTE_CATEGORIES: NoteCategory[] = [
  'Ghi chú cá nhân',
  'Ghi chú học tập',
  'Ghi chú công việc',
  'Ghi chú quan trọng',
  'Kế hoạch tương lai',
  'Ý tưởng',
  'Những điều cần nhớ',
];

const COLOR_OPTIONS: Array<{ id: NoteColor; label: string; dotClass: string; borderClass: string }> = [
  { id: 'neutral', label: 'Mặc định', dotClass: 'bg-slate-400', borderClass: 'border-slate-200 dark:border-slate-800' },
  { id: 'teal', label: 'Xanh ngọc', dotClass: 'bg-teal-600', borderClass: 'border-teal-300 dark:border-teal-800' },
  { id: 'amber', label: 'Vàng chú ý', dotClass: 'bg-amber-500', borderClass: 'border-amber-300 dark:border-amber-800' },
  { id: 'rose', label: 'Đỏ quan trọng', dotClass: 'bg-rose-500', borderClass: 'border-rose-300 dark:border-rose-800' },
  { id: 'indigo', label: 'Xanh chàm', dotClass: 'bg-indigo-500', borderClass: 'border-indigo-300 dark:border-indigo-800' },
];

interface NotesViewProps {
  notes: NoteItem[];
  todayISO: string;
  onCreateNote: (note: Omit<NoteItem, 'id' | 'updatedAt'>) => NoteItem;
  onUpdateNote: (id: string, patch: Partial<NoteItem>) => void;
  onDeleteNote: (note: NoteItem) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function NotesView({
  notes,
  todayISO,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onNotify,
}: NotesViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<NoteCategory | 'Tất cả'>('Tất cả');
  const [showArchived, setShowArchived] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [saveNotice, setSaveNotice] = useState('');

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (n.archived !== showArchived) return false;
        if (onlyFavorites && !n.favorite) return false;
        if (categoryFilter !== 'Tất cả' && n.category !== categoryFilter) return false;
        if (
          q &&
          !n.title.toLowerCase().includes(q) &&
          !n.content.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, search, categoryFilter, showArchived, onlyFavorites]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null,
    [notes, selectedId, filteredNotes]
  );

  useEffect(() => {
    if (!saveNotice) return;
    const t = window.setTimeout(() => setSaveNotice(''), 1800);
    return () => window.clearTimeout(t);
  }, [saveNotice]);

  const upcomingReminders = useMemo(
    () =>
      notes.filter(
        (n) => !n.archived && !n.reminderCompleted && n.reminderAt && n.reminderAt.slice(0, 10) >= todayISO
      ),
    [notes, todayISO]
  );

  const handleCreate = () => {
    const created = onCreateNote({
      title: 'Ghi chú mới',
      content: '',
      category: categoryFilter === 'Tất cả' ? 'Ghi chú cá nhân' : categoryFilter,
      color: 'neutral',
      pinned: false,
      favorite: false,
      archived: false,
    });
    setShowArchived(false);
    setSelectedId(created.id);
  };

  const handleExportNotes = () => {
    const lines = notes.map((n) => {
      const flags = [
        n.pinned ? 'Ghim' : '',
        n.favorite ? 'Yêu thích' : '',
        n.archived ? 'Đã lưu trữ' : '',
        n.reminderAt ? `Nhắc nhở: ${n.reminderAt}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      return `# ${n.title || 'Không tiêu đề'}\nDanh mục: ${n.category}${flags ? ` (${flags})` : ''}\nCập nhật: ${n.updatedAt}\n\n${n.content}\n\n---\n`;
    });
    downloadTextFile(`my-life-notes-${todayISO}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
    onNotify('success', 'Đã xuất toàn bộ ghi chú ra tệp Markdown.');
  };

  const patchActive = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    onUpdateNote(activeNote.id, patch);
    setSaveNotice('Đã tự động lưu');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Ghi chú & Thông tin quan trọng
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Lưu giữ ý tưởng, kế hoạch, kiến thức học tập với tự động lưu và đặt lịch nhắc nhở.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportNotes}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" /> Xuất ghi chú
          </button>
          <button
            type="button"
            onClick={handleCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Tạo ghi chú mới
          </button>
        </div>
      </div>

      {/* Upcoming Note Reminders Strip */}
      {upcomingReminders.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span>Nhắc nhở từ ghi chú ({upcomingReminders.length})</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {upcomingReminders.map((rem) => (
              <div
                key={rem.id}
                className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(rem.id)}
                  className="text-left font-medium text-slate-900 hover:text-teal-700 dark:text-slate-100 dark:hover:text-teal-400"
                >
                  {rem.title} · <span className="font-mono text-slate-500">{rem.reminderAt?.replace('T', ' ')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateNote(rem.id, { reminderCompleted: true })}
                  aria-label={`Hoàn thành nhắc nhở "${rem.title}"`}
                  className="rounded border border-slate-200 px-2 py-0.5 font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Xong
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Split Workspace: Notes List + Auto-Saving Editor */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-3 border-b border-slate-200 p-4 dark:border-slate-800">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tiêu đề hoặc nội dung ghi chú..."
                aria-label="Tìm kiếm ghi chú"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Lọc theo nhóm ghi chú"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as NoteCategory | 'Tất cả')}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="Tất cả">Tất cả nhóm</option>
                {NOTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  onlyFavorites
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                Yêu thích
              </button>

              <button
                type="button"
                onClick={() => setShowArchived((v) => !v)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  showArchived
                    ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {showArchived ? 'Đang xem lưu trữ' : 'Kho lưu trữ'}
              </button>
            </div>
          </div>

          <div className="max-h-[32rem] flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredNotes.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Không có ghi chú nào trong mục này.
              </p>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = activeNote?.id === note.id;
                const colorMeta = COLOR_OPTIONS.find((c) => c.id === note.color) ?? COLOR_OPTIONS[0];
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setSelectedId(note.id)}
                    className={`w-full p-4 text-left transition-colors ${
                      isSelected
                        ? 'bg-teal-50/70 dark:bg-teal-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${colorMeta.dotClass}`} />
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {note.title || 'Ghi chú chưa đặt tên'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 text-slate-400">
                        {note.pinned && <Pin className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />}
                        {note.favorite && <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />}
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                      {note.content || 'Chưa có nội dung...'}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                      {note.category} · {note.updatedAt}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Auto-save Editor */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          {!activeNote ? (
            <div className="flex h-80 flex-col items-center justify-center text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chọn một ghi chú bên trái hoặc tạo ghi chú mới để bắt đầu viết.
              </p>
              <button
                type="button"
                onClick={handleCreate}
                className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
              >
                Tạo ghi chú đầu tiên
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Editor Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Phân loại ghi chú"
                    value={activeNote.category}
                    onChange={(e) => patchActive({ category: e.target.value as NoteCategory })}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {NOTE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5" role="group" aria-label="Màu sắc mức độ quan trọng">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => patchActive({ color: c.id })}
                        aria-label={`Chọn màu ${c.label}`}
                        title={c.label}
                        className={`h-5 w-5 rounded-full ${c.dotClass} ${
                          activeNote.color === c.id
                            ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {saveNotice && (
                    <span className="mr-2 inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" /> {saveNotice}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => patchActive({ pinned: !activeNote.pinned })}
                    aria-label={activeNote.pinned ? 'Bỏ ghim ghi chú' : 'Ghim ghi chú lên đầu'}
                    className={`rounded-lg border p-1.5 transition-colors ${
                      activeNote.pinned
                        ? 'border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Pin className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => patchActive({ favorite: !activeNote.favorite })}
                    aria-label={activeNote.favorite ? 'Bỏ yêu thích' : 'Đánh dấu yêu thích'}
                    className={`rounded-lg border p-1.5 transition-colors ${
                      activeNote.favorite
                        ? 'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => patchActive({ archived: !activeNote.archived })}
                    aria-label={activeNote.archived ? 'Khôi phục từ kho lưu trữ' : 'Lưu trữ ghi chú'}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <Archive className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(activeNote)}
                    aria-label={`Xóa ghi chú "${activeNote.title}"`}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="note-title-input" className="sr-only">
                  Tiêu đề ghi chú
                </label>
                <input
                  id="note-title-input"
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => patchActive({ title: e.target.value })}
                  placeholder="Nhập tiêu đề ghi chú..."
                  className="w-full bg-transparent text-xl font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="note-content-input" className="sr-only">
                  Nội dung ghi chú
                </label>
                <textarea
                  id="note-content-input"
                  rows={11}
                  value={activeNote.content}
                  onChange={(e) => patchActive({ content: e.target.value })}
                  placeholder="Viết nội dung ghi chú, danh sách ý tưởng hoặc thông tin cần ghi nhớ (tự động lưu khi bạn gõ)..."
                  className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-100 dark:focus:bg-slate-900"
                />
              </div>

              {/* Reminder Control */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="note-reminder-at" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Đặt nhắc nhở:
                  </label>
                  <input
                    id="note-reminder-at"
                    type="datetime-local"
                    value={activeNote.reminderAt ?? ''}
                    onChange={(e) =>
                      patchActive({
                        reminderAt: e.target.value || undefined,
                        reminderCompleted: false,
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                  {activeNote.reminderAt && (
                    <button
                      type="button"
                      onClick={() =>
                        patchActive({ reminderCompleted: !activeNote.reminderCompleted })
                      }
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        activeNote.reminderCompleted
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {activeNote.reminderCompleted ? 'Đã hoàn thành nhắc nhở' : 'Đánh dấu đã nhắc'}
                    </button>
                  )}
                </div>

                <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                  Cập nhật: {activeNote.updatedAt}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
