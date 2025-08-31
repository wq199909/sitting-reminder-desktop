import { useState, useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/tauri';
import { listen } from '@tauri-apps/api/event';
import { TimerState, ReminderSettings } from '../types';
import { recordReminderSafely } from '../utils/stats';

export const useBackgroundTimer = (
  settings: ReminderSettings, 
  onNotificationResponse?: (title: string, body: string, type: 'sitting' | 'drinking') => void
) => {
  const [timerState, setTimerState] = useState<TimerState>({
    sittingTimeLeft: settings.sittingInterval * 60,
    drinkingTimeLeft: settings.drinkingInterval * 60,
    isRunning: false,
  });

  const isInitializedRef = useRef(false);
  const onNotificationResponseRef = useRef(onNotificationResponse);
  
  // 使用ref保存回调函数，避免重复设置事件监听器
  useEffect(() => {
    onNotificationResponseRef.current = onNotificationResponse;
  }, [onNotificationResponse]);

  // 监听后台计时器事件
  useEffect(() => {
    console.log('设置后台计时器事件监听器...');
    
    const setupListeners = async () => {
      // 监听计时器状态更新
      const unlistenTimerUpdate = await listen('timer-update', (event: any) => {
        const payload = event.payload;
        console.log('收到计时器更新:', payload);
        
        setTimerState(prev => ({
          ...prev,
          sittingTimeLeft: payload.sitting_time_left || 0,
          drinkingTimeLeft: payload.drinking_time_left || 0,
        }));
      });

      // 监听久坐提醒
      const unlistenSittingReminder = await listen('sitting-reminder', () => {
        console.log('收到久坐提醒事件');
        recordReminderSafely('sitting');
        
        if (onNotificationResponseRef.current) {
          onNotificationResponseRef.current(
            '久坐提醒', 
            '起来走走吧，别让腰椎替你加班！🚶‍♂️', 
            'sitting'
          );
        }
      });

      // 监听喝水提醒
      const unlistenDrinkingReminder = await listen('drinking-reminder', () => {
        console.log('收到喝水提醒事件');
        recordReminderSafely('drinking');
        
        if (onNotificationResponseRef.current) {
          onNotificationResponseRef.current(
            '喝水提醒', 
            '喝口水，代码不会跑～💧', 
            'drinking'
          );
        }
      });

      return () => {
        unlistenTimerUpdate();
        unlistenSittingReminder();
        unlistenDrinkingReminder();
      };
    };

    setupListeners().then((cleanup) => {
      // 返回清理函数
      return () => {
        if (cleanup) cleanup();
      };
    });
  }, []); // 移除依赖项，避免重复设置事件监听器

  // 同步获取后台计时器状态
  const syncTimerState = async () => {
    try {
      const state = await invoke('get_timer_state') as any;
      console.log('同步后台计时器状态:', state);
      
      setTimerState(prev => ({
        ...prev,
        isRunning: state.is_running || false,
        sittingTimeLeft: state.sitting_time_left || settings.sittingInterval * 60,
        drinkingTimeLeft: state.drinking_time_left || settings.drinkingInterval * 60,
      }));
    } catch (error) {
      console.error('同步计时器状态失败:', error);
    }
  };

  // 启动计时器
  const startTimer = async () => {
    console.log('启动后台计时器...');
    try {
      await invoke('start_background_timer', {
        sittingInterval: settings.sittingInterval,
        drinkingInterval: settings.drinkingInterval,
        sittingEnabled: settings.sittingEnabled,
        drinkingEnabled: settings.drinkingEnabled,
      });
      
      setTimerState(prev => ({ ...prev, isRunning: true }));
      console.log('后台计时器启动成功');
    } catch (error) {
      console.error('启动后台计时器失败:', error);
    }
  };

  // 停止计时器
  const pauseTimer = async () => {
    console.log('停止后台计时器...');
    try {
      await invoke('stop_background_timer');
      setTimerState(prev => ({ ...prev, isRunning: false }));
      console.log('后台计时器已停止');
    } catch (error) {
      console.error('停止后台计时器失败:', error);
    }
  };

  // 重置久坐计时器
  const resetSittingTimer = () => {
    setTimerState(prev => ({
      ...prev,
      sittingTimeLeft: settings.sittingInterval * 60,
    }));
  };

  // 重置喝水计时器
  const resetDrinkingTimer = () => {
    setTimerState(prev => ({
      ...prev,
      drinkingTimeLeft: settings.drinkingInterval * 60,
    }));
  };

  // 重置所有计时器
  const resetAllTimers = async () => {
    await pauseTimer();
    setTimerState({
      sittingTimeLeft: settings.sittingInterval * 60,
      drinkingTimeLeft: settings.drinkingInterval * 60,
      isRunning: false,
    });
  };

  // 初始化时同步状态
  useEffect(() => {
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      syncTimerState();
    }
  }, []);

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
    syncTimerState,
  };
};