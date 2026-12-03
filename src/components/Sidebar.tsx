import {
  BarChart3,
  BellRing,
  BookmarkCheck,
  CalendarClock,
  CheckSquare,
  Flame,
  Home,
  NotebookPen,
  PiggyBank,
  Receipt,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { PageId, UserProfile } from '../types/life';

export interface NavItemConfig {
  id: PageId;
  label: string;
  group: 'Tổng quan' | 'Sinh hoạt' | 'Tài chính' | 'Ghi nhớ' | 'Hệ thống';
  icon: ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Trang chủ', group: 'Tổng quan', icon: Home },
  { id: 'lifestyle', label: 'Sinh hoạt cá nhân', group: 'Sinh hoạt', icon: BellRing },
  { id: 'schedule', label: 'Thời gian biểu', group: 'Sinh hoạt', icon: CalendarClock },
  { id: 'tasks', label: 'Công việc', group: 'Sinh hoạt', icon: CheckSquare },
  { id: 'habits', label: 'Thói quen', group: 'Sinh hoạt', icon: Flame },
  { id: 'income', label: 'Thu nhập', group: 'Tài chính', icon: Wallet },
  { id: 'expenses', label: 'Chi tiêu', group: 'Tài chính', icon: Receipt },
  { id: 'budget', label: 'Ngân sách', group: 'Tài chính', icon: PiggyBank },
  { id: 'notes', label: 'Ghi chú', group: 'Ghi nhớ', icon: NotebookPen },
  { id: 'checklist', label: 'Những điều cần nhớ', group: 'Ghi nhớ', icon: BookmarkCheck },
  { id: 'analytics', label: 'Thống kê', group: 'Hệ thống', icon: BarChart3 },
  { id: 'settings', label: 'Cài đặt', group: 'Hệ thống', icon: Settings },
];

interface SidebarProps {
  activePage: PageId;
  profile: UserProfile;
  mobileOpen: boolean;
  onSelectPage: (page: PageId) => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  activePage,
  profile,
  mobileOpen,
  onSelectPage,
  onCloseMobile,
}: SidebarProps) {
  const groups: NavItemConfig['group'][] = [
    'Tổng quan',
    'Sinh hoạt',
    'Tài chính',
    'Ghi nhớ',
    'Hệ thống',
  ];

  const renderContent = () => (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="min-w-0">
          <span className="block truncate text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
            MY LIFE MANAGER
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Đóng thanh điều hướng"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Điều hướng chính"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {groups.map((groupName) => {
          const items = NAV_ITEMS.filter((item) => item.group === groupName);
          return (
            <div key={groupName}>
              <p className="mb-1.5 px-3 text-xs font-semibold text-slate-400 dark:text-slate-500">
                {groupName}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectPage(item.id);
                          onCloseMobile();
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive
                              ? 'text-teal-700 dark:text-teal-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            onSelectPage('settings');
            onCloseMobile();
          }}
          className="flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <img
            src={profile.avatarUrl}
            alt={`Ảnh đại diện của ${profile.name}`}
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200 dark:border-slate-700"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {profile.name}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{profile.role}</p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 lg:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">{renderContent()}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu điều hướng">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] border-r border-slate-200 shadow-xl dark:border-slate-800">
            {renderContent()}
          </div>
        </div>
      )}
    </>
  );
}
