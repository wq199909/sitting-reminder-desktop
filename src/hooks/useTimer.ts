import { useState, useEffect, useRef } from 'react';
import { TimerState, ReminderSettings } from '../types';
import { 
  showInteractiveNotification, 
  getSittingReminders, 
  getDrinkingReminders, 
  getRandomReminder 
} from '../utils/notifications';

export const useTimer = (settings: ReminderSettings, onNotificationResponse?: (title: string, body: string, type: 'sitting' | 'drinking') => void) => {
  const [timerState, setTimerState] = useState<TimerState>({
    sittingTimeLeft: settings.sittingInterval * 60,
    drinkingTimeLeft: settings.drinkingInterval * 60,
    isRunning: false,
  });

  const intervalRef = useRef<number | null>(null);
  const lastActiveRef = useRef<number>(Date.now());

  const startTimer = () => {
    setTimerState(prev => ({ ...prev, isRunning: true }));
    lastActiveRef.current = Date.now();
  };

  const pauseTimer = () => {
    setTimerState(prev => ({ ...prev, isRunning: false }));
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const resetSittingTimer = () => {
    setTimerState(prev => ({
      ...prev,
      sittingTimeLeft: settings.sittingInterval * 60,
    }));
  };

  const resetDrinkingTimer = () => {
    setTimerState(prev => ({
      ...prev,
      drinkingTimeLeft: settings.drinkingInterval * 60,
    }));
  };

  const resetAllTimers = () => {
    setTimerState({
      sittingTimeLeft: settings.sittingInterval * 60,
      drinkingTimeLeft: settings.drinkingInterval * 60,
      isRunning: false,
    });
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // 处理页面可见性变化，避免页面隐藏时计时不准确
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 页面隐藏时记录时间
        lastActiveRef.current = Date.now();
      } else if (timerState.isRunning) {
        // 页面重新可见时计算经过的时间
        const elapsed = Math.floor((Date.now() - lastActiveRef.current) / 1000);
        if (elapsed > 0) {
          setTimerState(prev => ({
            ...prev,
            sittingTimeLeft: Math.max(0, prev.sittingTimeLeft - elapsed),
            drinkingTimeLeft: Math.max(0, prev.drinkingTimeLeft - elapsed),
          }));
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [timerState.isRunning]);

  // 主计时器逻辑
  useEffect(() => {
    if (timerState.isRunning) {
      intervalRef.current = setInterval(() => {
        setTimerState(prev => {
          const newState = { ...prev };
          
          if (settings.sittingEnabled && newState.sittingTimeLeft > 0) {
            newState.sittingTimeLeft -= 1;
            if (newState.sittingTimeLeft === 0) {
              const reminder = getRandomReminder(getSittingReminders());
              console.log('久坐提醒触发:', reminder);
              showInteractiveNotification('久坐提醒', reminder, 'sitting', onNotificationResponse).then(() => {
                console.log('久坐提醒发送成功');
              }).catch(error => {
                console.error('久坐提醒发送失败:', error);
              });
              newState.sittingTimeLeft = settings.sittingInterval * 60; // 重置计时器
            }
          }

          // 喝水提醒计时
          if (settings.drinkingEnabled && newState.drinkingTimeLeft > 0) {
            newState.drinkingTimeLeft -= 1;
            if (newState.drinkingTimeLeft === 0) {
              const reminder = getRandomReminder(getDrinkingReminders());
              console.log('喝水提醒触发:', reminder);
              showInteractiveNotification('喝水提醒', reminder, 'drinking', onNotificationResponse).then(() => {
                console.log('喝水提醒发送成功');
              }).catch(error => {
                console.error('喝水提醒发送失败:', error);
              });
              newState.drinkingTimeLeft = settings.drinkingInterval * 60; // 重置计时器
            }
          }

          return newState;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState.isRunning, settings]);

  // 当设置改变时更新计时器
  useEffect(() => {
    setTimerState(prev => ({
      ...prev,
      sittingTimeLeft: settings.sittingInterval * 60,
      drinkingTimeLeft: settings.drinkingInterval * 60,
    }));
  }, [settings.sittingInterval, settings.drinkingInterval]);

  return {
    timerState,
    startTimer,
    pauseTimer,
    resetSittingTimer,
    resetDrinkingTimer,
    resetAllTimers,
  };
};