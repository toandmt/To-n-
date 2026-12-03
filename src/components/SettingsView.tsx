import { Download, Moon, RotateCcw, Sun, Trash2, Upload, User } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { LifeManagerData, ThemeMode, UserProfile } from '../types/life';
import { DEFAULT_AVATAR_URL, downloadTextFile } from '../utils/storage';

interface SettingsViewProps {
  data: LifeManagerData;
  todayISO: string;
  onUpdateProfile: (profile: UserProfile) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onImportBackup: (imported: LifeManagerData) => void;
  onRequestResetSeed: () => void;
  onRequestClearAll: () => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function SettingsView({
  data,
  todayISO,
  onUpdateProfile,
  onChangeTheme,
  onImportBackup,
  onRequestResetSeed,
  onRequestClearAll,
  onNotify,
}: SettingsViewProps) {
  const [name, setName] = useState(data.profile.name);
  const [role, setRole] = useState(data.profile.role);
  const [avatarUrl, setAvatarUrl] = useState(data.profile.avatarUrl);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onNotify('error', 'Tên hiển thị không được để trống.');
      return;
    }
    onUpdateProfile({
      name: name.trim(),
      role: role.trim() || 'Thành viên',
      avatarUrl: avatarUrl || DEFAULT_AVATAR_URL,
    });
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024 * 2) {
      onNotify('error', 'Ảnh đại diện phải nhỏ hơn 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        onUpdateProfile({
          name: name.trim() || data.profile.name,
          role: role.trim() || data.profile.role,
          avatarUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportBackup = () => {
    downloadTextFile(
      `my-life-manager-backup-${todayISO}.json`,
      JSON.stringify(data, null, 2),
      'application/json;charset=utf-8'
    );
    onNotify('success', 'Đã tải xuống bản sao lưu dữ liệu JSON.');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as LifeManagerData;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
          onNotify('error', 'Tệp sao lưu không hợp lệ.');
          return;
        }
        onImportBackup(parsed);
      } catch {
        onNotify('error', 'Không thể đọc tệp JSON sao lưu.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Cài đặt cá nhân & Dữ liệu
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Cập nhật hồ sơ người dùng, giao diện sáng tối và sao lưu hoặc khôi phục dữ liệu an toàn.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile Settings */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <User className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Hồ sơ cá nhân
            </h2>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <img
                src={avatarUrl}
                alt={`Ảnh đại diện của ${name}`}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full border border-slate-200 object-cover dark:border-slate-700"
              />
              <div className="space-y-1.5">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Tải ảnh đại diện mới
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvatarUrl(DEFAULT_AVATAR_URL)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400"
                  >
                    Dùng ảnh mặc định
                  </button>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Hỗ trợ PNG, JPG tối đa 2MB.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Tên hiển thị
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="prof-role" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Vai trò / Nghề nghiệp
                </label>
                <input
                  id="prof-role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Sinh viên, Kỹ sư, Freelancer..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              Lưu thông tin cá nhân
            </button>
          </form>
        </section>

        {/* Theme & Backup */}
        <section className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              Chế độ giao diện
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                  data.theme === 'light'
                    ? 'border-teal-700 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Sun className="h-4 w-4" aria-hidden="true" /> Chế độ sáng
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                  data.theme === 'dark'
                    ? 'border-teal-700 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Moon className="h-4 w-4" aria-hidden="true" /> Chế độ tối
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              Sao lưu & Khôi phục dữ liệu
            </h2>
            <p className="mb-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Dữ liệu được lưu trữ liên tục trong trình duyệt. Bạn có thể xuất tệp sao lưu JSON để chuyển sang thiết bị khác.
            </p>
            <input
              ref={backupInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> Sao lưu JSON
              </button>
              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Upload className="h-4 w-4" aria-hidden="true" /> Khôi phục JSON
              </button>
              <button
                type="button"
                onClick={onRequestResetSeed}
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Đặt lại dữ liệu mẫu
              </button>
              <button
                type="button"
                onClick={onRequestClearAll}
                className="flex items-center justify-center gap-2 rounded-lg border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Xóa trắng dữ liệu
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
