export interface ReminderSettings {
  sittingEnabled: boolean;
  drinkingEnabled: boolean;
  sittingInterval: number; // 分钟
  drinkingInterval: number; // 分钟
}

export interface TimerState {
  sittingTimeLeft: number; // 秒
  drinkingTimeLeft: number; // 秒
  isRunning: boolean;
}