import { invoke } from '@tauri-apps/api/tauri';

export const requestNotificationPermission = async (): Promise<boolean> => {
  // Tauri 中通知权限由系统管理，默认已授权
  return true;
};

export const showNotification = async (title: string, body: string): Promise<void> => {
  try {
    await invoke('show_notification', { title, body });
  } catch (error) {
    console.error('显示通知失败:', error);
  }
};

export const getSittingReminders = (): string[] => [
  '起来走走吧，别让腰椎替你加班！🚶‍♂️',
  '该站起来活动活动啦～身体是革命的本钱！💪',
  '久坐伤身，起身伸个懒腰吧！🙆‍♀️',
  '工作很重要，但健康更重要哦！⏰',
  '站起来，做个简单的拉伸运动吧！🧘‍♂️',
];

export const getDrinkingReminders = (): string[] => [
  '喝口水，代码不会跑～💧',
  '补充水分，保持大脑清醒！🧠',
  '该喝水啦，别等渴了才想起来！🥤',
  '水是生命之源，记得多喝水哦！💦',
  '来杯温水，暖胃又健康！☕',
];

export const getRandomReminder = (reminders: string[]): string => {
  return reminders[Math.floor(Math.random() * reminders.length)];
};