import { Search, X, ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { LifeManagerData, PageId } from '../types/life';
import { formatVND } from '../utils/lifeLogic';

interface GlobalSearchModalProps {
  open: boolean;
  data: LifeManagerData;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
}

interface SearchHit {
  id: string;
  title: string;
  meta: string;
  section: string;
  page: PageId;
}

export function GlobalSearchModal({ open, data, onClose, onNavigate }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits: SearchHit[] = [];

    for (const s of data.schedules) {
      if (s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)) {
        hits.push({
          id: `s-${s.id}`,
          title: s.title,
          meta: `${s.date} · ${s.startTime} - ${s.endTime} · ${s.category}`,
          section: 'Thời gian biểu',
          page: 'schedule',
        });
      }
    }
    for (const t of data.tasks) {
      if (t.title.toLowerCase().includes(q) || (t.description ?? '').toLowerCase().includes(q)) {
        hits.push({
          id: `t-${t.id}`,
          title: t.title,
          meta: `Hạn: ${t.dueDate} · Ưu tiên: ${t.priority} · ${t.status}`,
          section: 'Công việc',
          page: 'tasks',
        });
      }
    }
    for (const h of data.habits) {
      if (h.name.toLowerCase().includes(q)) {
        hits.push({
          id: `h-${h.id}`,
          title: h.name,
          meta: `Mục tiêu ${h.targetPerWeek} ngày/tuần`,
          section: 'Thói quen',
          page: 'habits',
        });
      }
    }
    for (const inc of data.incomes) {
      if (inc.title.toLowerCase().includes(q) || inc.category.toLowerCase().includes(q)) {
        hits.push({
          id: `i-${inc.id}`,
          title: inc.title,
          meta: `+${formatVND(inc.amount)} · ${inc.date} · ${inc.category}`,
          section: 'Thu nhập',
          page: 'income',
        });
      }
    }
    for (const exp of data.expenses) {
      if (exp.title.toLowerCase().includes(q) || exp.category.toLowerCase().includes(q)) {
        hits.push({
          id: `e-${exp.id}`,
          title: exp.title,
          meta: `-${formatVND(exp.amount)} · ${exp.date} · ${exp.category}`,
          section: 'Chi tiêu',
          page: 'expenses',
        });
      }
    }
    for (const n of data.notes) {
      if (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `n-${n.id}`,
          title: n.title || 'Ghi chú không tiêu đề',
          meta: `${n.category} · Cập nhật ${n.updatedAt}`,
          section: 'Ghi chú',
          page: 'notes',
        });
      }
    }
    for (const c of data.checklist) {
      if (c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)) {
        hits.push({
          id: `c-${c.id}`,
          title: c.title,
          meta: `${c.category}${c.dueDate ? ` · ${c.dueDate}` : ''}`,
          section: 'Những điều cần nhớ',
          page: 'checklist',
        });
      }
    }

    return hits.slice(0, 20);
  }, [query, data]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-16 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm toàn bộ dữ liệu"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm lịch sinh hoạt, công việc, thu chi, ghi chú, việc cần nhớ..."
            aria-label="Từ khóa tìm kiếm toàn hệ thống"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3">
          {!query.trim() ? (
            <p className="px-3 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Nhập từ khóa để tìm nhanh trên toàn bộ 3 hệ thống quản lý của bạn.
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Không tìm thấy dữ liệu nào khớp với &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.map((hit) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(hit.page);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {hit.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {hit.section} · {hit.meta}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
