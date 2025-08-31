import { ReminderSettings } from '../types';

const STORAGE_KEY = 'sitting-reminder-settings';

export const defaultSettings: ReminderSettings = {
  sittingEnabled: true,
  drinkingEnabled: true,
  sittingInterval: 60, // 60分钟
  drinkingInterval: 120, // 120分钟
  darkMode: 'auto', // 默认跟随系统
};

export const loadSettings = (): ReminderSettings => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...defaultSettings, ...parsed };
    }
  } catch (error) {
    console.error('加载设置失败:', error);
  }
  return defaultSettings;
};

export const saveSettings = (settings: ReminderSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('保存设置失败:', error);
  }
};

export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};