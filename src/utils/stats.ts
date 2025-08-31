import { ReminderStats, WeeklyStats } from '../types';

// 获取今天的日期字符串
export const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

// 获取本周开始日期（周一）
export const getWeekStartDate = (date: Date = new Date()): string => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // 调整为周一开始
  d.setDate(diff);
  return d.toISOString().split('T')[0];
};

// 获取今日统计数据
export const getTodayStats = (): ReminderStats => {
  const today = getTodayDateString();
  const statsKey = `stats_${today}`;
  const saved = localStorage.getItem(statsKey);
  
  if (saved) {
    return JSON.parse(saved);
  }
  
  return {
    date: today,
    sittingReminders: 0,
    drinkingReminders: 0,
    completedActions: 0,
    snoozeCount: 0,
  };
};

// 保存今日统计数据
export const saveTodayStats = (stats: ReminderStats): void => {
  const statsKey = `stats_${stats.date}`;
  localStorage.setItem(statsKey, JSON.stringify(stats));
};

// 记录提醒触发
export const recordReminder = (type: 'sitting' | 'drinking'): void => {
  const stats = getTodayStats();
  if (type === 'sitting') {
    stats.sittingReminders++;
  } else {
    stats.drinkingReminders++;
  }
  saveTodayStats(stats);
};

// 记录用户动作
export const recordAction = (action: 'complete' | 'snooze'): void => {
  const stats = getTodayStats();
  if (action === 'complete') {
    stats.completedActions++;
  } else {
    stats.snoozeCount++;
  }
  saveTodayStats(stats);
};

// 获取本周统计数据
export const getWeeklyStats = (): WeeklyStats => {
  const weekStart = getWeekStartDate();
  const dailyStats: ReminderStats[] = [];
  
  // 获取本周7天的数据
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    const dateString = date.toISOString().split('T')[0];
    
    const statsKey = `stats_${dateString}`;
    const saved = localStorage.getItem(statsKey);
    
    if (saved) {
      dailyStats.push(JSON.parse(saved));
    } else {
      dailyStats.push({
        date: dateString,
        sittingReminders: 0,
        drinkingReminders: 0,
        completedActions: 0,
        snoozeCount: 0,
      });
    }
  }
  
  // 计算总计
  const totalSittingReminders = dailyStats.reduce((sum, day) => sum + day.sittingReminders, 0);
  const totalDrinkingReminders = dailyStats.reduce((sum, day) => sum + day.drinkingReminders, 0);
  const totalCompletedActions = dailyStats.reduce((sum, day) => sum + day.completedActions, 0);
  const totalSnoozeCount = dailyStats.reduce((sum, day) => sum + day.snoozeCount, 0);
  
  return {
    weekStart,
    totalSittingReminders,
    totalDrinkingReminders,
    totalCompletedActions,
    totalSnoozeCount,
    dailyStats,
  };
};

// 清理旧数据（保留最近30天）
export const cleanupOldStats = (): void => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const cutoffDate = thirtyDaysAgo.toISOString().split('T')[0];
  
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('stats_')) {
      const date = key.replace('stats_', '');
      if (date < cutoffDate) {
        keysToRemove.push(key);
      }
    }
  }
  
  keysToRemove.forEach(key => localStorage.removeItem(key));
};

// 修复重复计数问题 - 为每种提醒类型单独设置冷却机制
let lastRecordTime: { [key: string]: number } = {};
const RECORD_COOLDOWN = 2000; // 2秒冷却时间，防止同一类型提醒的重复触发

export const recordReminderSafely = (type: 'sitting' | 'drinking'): void => {
  const now = Date.now();
  const lastTime = lastRecordTime[type] || 0;
  
  // 检查该类型提醒的冷却时间，防止同一类型的重复记录
  if (now - lastTime < RECORD_COOLDOWN) {
    console.warn(`防止重复记录 ${type} 提醒，距离上次记录仅 ${now - lastTime}ms`);
    return;
  }
  
  try {
    const stats = getTodayStats();
    const beforeCount = type === 'sitting' ? stats.sittingReminders : stats.drinkingReminders;
    
    if (type === 'sitting') {
      stats.sittingReminders++;
    } else {
      stats.drinkingReminders++;
    }
    
    saveTodayStats(stats);
    lastRecordTime[type] = now;
    
    const afterCount = type === 'sitting' ? stats.sittingReminders : stats.drinkingReminders;
    console.log(`成功记录 ${type} 提醒: ${beforeCount} -> ${afterCount}`);
  } catch (error) {
    console.error(`记录 ${type} 提醒失败:`, error);
  }
};