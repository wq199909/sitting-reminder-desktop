export interface ReminderSettings {
  sittingEnabled: boolean;
  drinkingEnabled: boolean;
  sittingInterval: number; // 分钟
  drinkingInterval: number; // 分钟
  darkMode: 'auto' | 'light' | 'dark'; // 深色模式设置
}

export interface TimerState {
  sittingTimeLeft: number; // 秒
  drinkingTimeLeft: number; // 秒
  isRunning: boolean;
}

// 统计数据类型
export interface ReminderStats {
  date: string; // YYYY-MM-DD
  sittingReminders: number;
  drinkingReminders: number;
  completedActions: number; // 标记完成的次数
  snoozeCount: number; // 稍后提醒的次数
}

// 周报数据类型
export interface WeeklyStats {
  weekStart: string; // YYYY-MM-DD
  totalSittingReminders: number;
  totalDrinkingReminders: number;
  totalCompletedActions: number;
  totalSnoozeCount: number;
  dailyStats: ReminderStats[];
}

// 通知动作类型
export type NotificationAction = 'snooze' | 'complete' | 'dismiss';