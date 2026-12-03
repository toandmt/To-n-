import type { LifeManagerData } from '../types/life';
import { addDaysISO, formatDateISO } from './lifeLogic';

export const STORAGE_KEY = 'my_life_manager_data_v1';
export const DEFAULT_AVATAR_URL = '/src/assets/images/avatar_user_profile_1796000340042.jpg';

export function createInitialSeedData(): LifeManagerData {
  const today = formatDateISO(new Date());
  const yesterday = addDaysISO(today, -1);
  const twoDaysAgo = addDaysISO(today, -2);
  const threeDaysAgo = addDaysISO(today, -3);
  const fourDaysAgo = addDaysISO(today, -4);
  const tomorrow = addDaysISO(today, 1);
  const twoDaysLater = addDaysISO(today, 2);
  const monthStart = `${today.slice(0, 7)}-01`;
  const monthFifth = `${today.slice(0, 7)}-05`;

  return {
    profile: {
      name: 'Minh Anh',
      role: 'Sinh viên & Thiết kế tự do',
      avatarUrl: DEFAULT_AVATAR_URL,
    },
    theme: 'light',
    schedules: [
      {
        id: 'sch-1',
        title: 'Thức dậy, tập giãn cơ & uống nước ấm',
        date: today,
        startTime: '06:30',
        endTime: '07:00',
        category: 'Thể thao',
        completed: true,
        note: 'Khởi động nhẹ 15 phút',
      },
      {
        id: 'sch-2',
        title: 'Ăn sáng & đọc tin tức công nghệ',
        date: today,
        startTime: '07:00',
        endTime: '07:45',
        category: 'Ăn uống',
        completed: true,
      },
      {
        id: 'sch-3',
        title: 'Học chuyên đề Thiết kế hệ thống & React',
        date: today,
        startTime: '08:30',
        endTime: '11:30',
        category: 'Học tập',
        completed: false,
        note: 'Hoàn thành bài tập thực hành chương 4',
      },
      {
        id: 'sch-4',
        title: 'Nghỉ trưa & ăn trưa lành mạnh',
        date: today,
        startTime: '12:00',
        endTime: '13:30',
        category: 'Nghỉ ngơi',
        completed: false,
      },
      {
        id: 'sch-5',
        title: 'Làm dự án giao diện cho khách hàng',
        date: today,
        startTime: '14:00',
        endTime: '17:00',
        category: 'Làm việc',
        completed: false,
      },
      {
        id: 'sch-6',
        title: 'Chạy bộ công viên',
        date: today,
        startTime: '17:30',
        endTime: '18:30',
        category: 'Thể thao',
        completed: false,
      },
      {
        id: 'sch-7',
        title: 'Ôn luyện tiếng Anh giao tiếp',
        date: tomorrow,
        startTime: '09:00',
        endTime: '10:30',
        category: 'Học tập',
        completed: false,
      },
    ],
    tasks: [
      {
        id: 'tsk-1',
        title: 'Nộp báo cáo tiến độ đồ án tuần này',
        description: 'Tổng hợp số liệu khảo sát và biểu đồ kết quả.',
        dueDate: today,
        dueTime: '20:00',
        priority: 'Cao',
        status: 'Đang làm',
        createdAt: threeDaysAgo,
      },
      {
        id: 'tsk-2',
        title: 'Hoàn thiện bộ slide thuyết trình nhóm',
        description: 'Kiểm tra lại font chữ và bảng số liệu chi phí.',
        dueDate: tomorrow,
        dueTime: '14:00',
        priority: 'Cao',
        status: 'Chưa làm',
        createdAt: twoDaysAgo,
      },
      {
        id: 'tsk-3',
        title: 'Gửi hóa đơn thanh toán freelance tháng này',
        dueDate: twoDaysLater,
        dueTime: '17:00',
        priority: 'Trung bình',
        status: 'Chưa làm',
        createdAt: yesterday,
      },
      {
        id: 'tsk-4',
        title: 'Sắp xếp lại thư mục tài liệu học tập',
        dueDate: yesterday,
        dueTime: '21:00',
        priority: 'Thấp',
        status: 'Đã hoàn thành',
        createdAt: fourDaysAgo,
      },
    ],
    habits: [
      {
        id: 'hab-1',
        name: 'Thức dậy đúng giờ',
        targetPerWeek: 7,
        completedDates: [today, yesterday, twoDaysAgo, threeDaysAgo, fourDaysAgo],
        createdAt: monthStart,
      },
      {
        id: 'hab-2',
        name: 'Uống đủ nước (2 lít/ngày)',
        targetPerWeek: 7,
        completedDates: [today, yesterday, twoDaysAgo, fourDaysAgo],
        createdAt: monthStart,
      },
      {
        id: 'hab-3',
        name: 'Đọc sách 20 phút',
        targetPerWeek: 5,
        completedDates: [yesterday, twoDaysAgo, threeDaysAgo],
        createdAt: monthStart,
      },
      {
        id: 'hab-4',
        name: 'Học tập mỗi ngày',
        targetPerWeek: 6,
        completedDates: [today, yesterday, threeDaysAgo],
        createdAt: monthStart,
      },
      {
        id: 'hab-5',
        name: 'Tập thể dục',
        targetPerWeek: 4,
        completedDates: [yesterday, threeDaysAgo],
        createdAt: monthStart,
      },
      {
        id: 'hab-6',
        name: 'Dọn dẹp phòng',
        targetPerWeek: 3,
        completedDates: [twoDaysAgo],
        createdAt: monthStart,
      },
      {
        id: 'hab-7',
        name: 'Đi ngủ đúng giờ (trước 23h)',
        targetPerWeek: 6,
        completedDates: [yesterday, twoDaysAgo, threeDaysAgo],
        createdAt: monthStart,
      },
    ],
    reminders: [
      {
        id: 'rem-1',
        title: 'Báo thức buổi sáng & giãn cơ',
        type: 'Thức dậy',
        time: '06:30',
        enabled: true,
        daysLabel: 'Hằng ngày',
      },
      {
        id: 'rem-2',
        title: 'Khung giờ tập trung học tập & làm việc sâu',
        type: 'Học tập & làm việc',
        time: '08:30',
        enabled: true,
        daysLabel: 'Thứ 2 – Thứ 6',
      },
      {
        id: 'rem-3',
        title: 'Nghỉ ăn trưa và thư giãn mắt',
        type: 'Ăn uống',
        time: '12:00',
        enabled: true,
        daysLabel: 'Hằng ngày',
      },
      {
        id: 'rem-4',
        title: 'Tạm dừng màn hình, nghỉ ngơi buổi chiều',
        type: 'Nghỉ ngơi',
        time: '15:30',
        enabled: true,
        daysLabel: 'Hằng ngày',
      },
      {
        id: 'rem-5',
        title: 'Tổng kết nhật ký ngày & chuẩn bị đồ cho ngày mai',
        type: 'Cá nhân',
        time: '21:30',
        enabled: true,
        daysLabel: 'Hằng ngày',
      },
    ],
    goals: [
      {
        id: 'gol-1',
        title: 'Đọc 12 cuốn sách kỹ năng & chuyên ngành trong năm',
        currentValue: 9,
        targetValue: 12,
        unit: 'cuốn',
        deadline: `${today.slice(0, 4)}-12-31`,
      },
      {
        id: 'gol-2',
        title: 'Quỹ tiết kiệm dự phòng cá nhân',
        currentValue: 15000000,
        targetValue: 20000000,
        unit: '₫',
        deadline: `${today.slice(0, 4)}-12-31`,
      },
      {
        id: 'gol-3',
        title: 'Hoàn thành 40 buổi chạy bộ rèn luyện sức khỏe',
        currentValue: 28,
        targetValue: 40,
        unit: 'buổi',
      },
    ],
    incomes: [
      {
        id: 'inc-1',
        title: 'Lương thực tập & trợ lý dự án',
        amount: 9500000,
        date: monthFifth,
        category: 'Tiền lương',
        note: 'Chuyển khoản đầu tháng',
      },
      {
        id: 'inc-2',
        title: 'Thiết kế bộ nhận diện thương hiệu (Freelance)',
        amount: 4200000,
        date: threeDaysAgo,
        category: 'Tiền làm thêm',
        note: 'Thanh toán đợt 2',
      },
      {
        id: 'inc-3',
        title: 'Gia đình hỗ trợ sinh hoạt phí',
        amount: 3000000,
        date: monthStart,
        category: 'Tiền được gia đình cho',
      },
      {
        id: 'inc-4',
        title: 'Thưởng hoàn thành sprint sớm',
        amount: 1200000,
        date: yesterday,
        category: 'Tiền thưởng',
      },
    ],
    expenses: [
      {
        id: 'exp-1',
        title: 'Tiền thuê phòng & điện nước tháng này',
        amount: 3800000,
        date: monthStart,
        category: 'Sinh hoạt',
        paymentMethod: 'Chuyển khoản',
        note: 'Đã bao gồm internet tốc độ cao',
      },
      {
        id: 'exp-2',
        title: 'Đi siêu thị thực phẩm tuần',
        amount: 640000,
        date: threeDaysAgo,
        category: 'Ăn uống',
        paymentMethod: 'Ví điện tử',
      },
      {
        id: 'exp-3',
        title: 'Mua sách Thiết kế trải nghiệm người dùng',
        amount: 320000,
        date: twoDaysAgo,
        category: 'Học tập',
        paymentMethod: 'Thẻ ngân hàng',
      },
      {
        id: 'exp-4',
        title: 'Đổ xăng & gửi xe tuần',
        amount: 165000,
        date: yesterday,
        category: 'Đi lại',
        paymentMethod: 'Tiền mặt',
      },
      {
        id: 'exp-5',
        title: 'Cơm trưa văn phòng & cà phê',
        amount: 115000,
        date: today,
        category: 'Ăn uống',
        paymentMethod: 'Ví điện tử',
      },
      {
        id: 'exp-6',
        title: 'Khám răng định kỳ & vitamin',
        amount: 450000,
        date: fourDaysAgo,
        category: 'Sức khỏe',
        paymentMethod: 'Thẻ ngân hàng',
      },
    ],
    budgets: [
      {
        id: 'bud-1',
        name: 'Ngân sách tổng chi tiêu tháng',
        period: 'Tháng',
        category: 'Tất cả',
        limit: 9000000,
      },
      {
        id: 'bud-2',
        name: 'Ngân sách ăn uống tháng',
        period: 'Tháng',
        category: 'Ăn uống',
        limit: 2500000,
      },
      {
        id: 'bud-3',
        name: 'Ngân sách học tập & sách',
        period: 'Tháng',
        category: 'Học tập',
        limit: 1000000,
      },
      {
        id: 'bud-4',
        name: 'Giới hạn chi tiêu tuần này',
        period: 'Tuần',
        category: 'Tất cả',
        limit: 1500000,
      },
    ],
    notes: [
      {
        id: 'not-1',
        title: 'Kế hoạch học tập & phát triển kỹ năng tháng tới',
        content:
          '1. Hoàn thành khóa học TypeScript nâng cao.\n2. Xây dựng 2 dự án thực tế cho portfolio cá nhân.\n3. Duy trì thói quen đọc 20 trang sách chuyên ngành mỗi tối trước khi ngủ.',
        category: 'Ghi chú học tập',
        color: 'teal',
        pinned: true,
        favorite: true,
        archived: false,
        reminderAt: `${tomorrow}T08:30`,
        reminderCompleted: false,
        updatedAt: today,
      },
      {
        id: 'not-2',
        title: 'Lưu ý quan trọng khi bàn giao dự án khách hàng',
        content:
          '- Kiểm tra lại toàn bộ responsive trên màn hình điện thoại.\n- Xuất file tài liệu hướng dẫn sử dụng tiếng Việt rõ ràng.\n- Nhắc khách hàng xác nhận nghiệm thu trước thứ Sáu.',
        category: 'Ghi chú quan trọng',
        color: 'amber',
        pinned: true,
        favorite: false,
        archived: false,
        reminderAt: `${today}T16:30`,
        reminderCompleted: false,
        updatedAt: today,
      },
      {
        id: 'not-3',
        title: 'Ý tưởng ứng dụng theo dõi dinh dưỡng cho sinh viên',
        content:
          'Gợi ý thực đơn tiết kiệm dưới 50.000đ/ngày, tính lượng calo tự động và danh sách đi chợ thông minh theo tuần.',
        category: 'Ý tưởng',
        color: 'indigo',
        pinned: false,
        favorite: true,
        archived: false,
        updatedAt: yesterday,
      },
    ],
    checklist: [
      {
        id: 'chk-1',
        title: 'Gia hạn thẻ thư viện & vé gửi xe tháng mới',
        category: 'Việc cần làm',
        dueDate: tomorrow,
        dueTime: '09:00',
        important: true,
        completed: false,
      },
      {
        id: 'chk-2',
        title: 'Mua nước giặt, giấy ăn và cà phê rang xay',
        category: 'Đồ dùng cần mua',
        dueDate: today,
        important: false,
        completed: false,
      },
      {
        id: 'chk-3',
        title: 'Chuẩn bị hồ sơ bản cứng & laptop cho buổi bảo vệ',
        category: 'Những thứ cần chuẩn bị',
        dueDate: twoDaysLater,
        dueTime: '08:00',
        important: true,
        completed: false,
      },
      {
        id: 'chk-4',
        title: 'Hẹn cafe trao đổi dự án với anh Tuấn',
        category: 'Lịch hẹn',
        dueDate: tomorrow,
        dueTime: '18:00',
        important: false,
        completed: false,
      },
      {
        id: 'chk-5',
        title: 'Sinh nhật mẹ - chuẩn bị quà và đặt bàn ăn tối',
        category: 'Những ngày quan trọng',
        dueDate: addDaysISO(today, 5),
        important: true,
        completed: false,
      },
    ],
  };
}

export function loadLifeData(): LifeManagerData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<LifeManagerData>;
    const seed = createInitialSeedData();
    return {
      ...seed,
      ...parsed,
      profile: { ...seed.profile, ...(parsed.profile ?? {}) },
      schedules: Array.isArray(parsed.schedules) ? parsed.schedules : seed.schedules,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
      habits: Array.isArray(parsed.habits) ? parsed.habits : seed.habits,
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : seed.reminders,
      goals: Array.isArray(parsed.goals) ? parsed.goals : seed.goals,
      incomes: Array.isArray(parsed.incomes) ? parsed.incomes : seed.incomes,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : seed.expenses,
      budgets: Array.isArray(parsed.budgets) ? parsed.budgets : seed.budgets,
      notes: Array.isArray(parsed.notes) ? parsed.notes : seed.notes,
      checklist: Array.isArray(parsed.checklist) ? parsed.checklist : seed.checklist,
    };
  } catch {
    return createInitialSeedData();
  }
}

export function saveLifeData(data: LifeManagerData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
