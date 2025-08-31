import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/tauri';
import TimerDisplay from './components/TimerDisplay';
import SettingsPanel from './components/SettingsPanel';
import WeeklyStatsPanel from './components/WeeklyStatsPanel';
import NotificationResponse from './components/NotificationResponse';
import { useBackgroundTimer } from './hooks/useBackgroundTimer';
import { loadSettings, saveSettings } from './utils/storage';
import { requestNotificationPermission, showNotification, handleNotificationAction } from './utils/notifications';
import { getWeeklyStats, getTodayStats, cleanupOldStats } from './utils/stats';
import { applyTheme, getCurrentTheme, watchSystemTheme } from './utils/theme';
import { ReminderSettings, WeeklyStats, NotificationAction } from './types';

function App() {
  const [settings, setSettings] = useState<ReminderSettings>(loadSettings());
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats | null>(null);
  
  // 通知响应弹窗状态
  const [showNotificationResponse, setShowNotificationResponse] = useState(false);
  const [currentNotification, setCurrentNotification] = useState<{
    title: string;
    message: string;
    type: 'sitting' | 'drinking';
  } | null>(null);

  // 处理通知响应弹窗
  const handleNotificationResponse = (title: string, body: string, type: 'sitting' | 'drinking') => {
    setCurrentNotification({ title, message: body, type });
    setShowNotificationResponse(true);
    
    // 将窗口置于前台（如果窗口被最小化了）
    try {
      invoke('restore_from_tray').then(() => {
        // 恢复窗口后同步计时器状态
        syncTimerState();
      });
    } catch (error) {
      console.error('无法恢复窗口:', error);
    }
  };
  
  const {
    timerState,
    startTimer,
    pauseTimer,
    resetSittingTimer,
    resetDrinkingTimer,
    resetAllTimers,
    syncTimerState,
  } = useBackgroundTimer(settings, handleNotificationResponse);

  // 初始化通知权限
  useEffect(() => {
    const initNotifications = async () => {
      await requestNotificationPermission();
    };
    initNotifications();
  }, []);

  // 初始化主题
  useEffect(() => {
    const currentTheme = getCurrentTheme(settings.darkMode);
    applyTheme(currentTheme);
    
    // 监听系统主题变化（仅在auto模式下）
    if (settings.darkMode === 'auto') {
      const cleanup = watchSystemTheme((systemTheme) => {
        applyTheme(systemTheme);
      });
      return cleanup;
    }
  }, [settings.darkMode]);

  // 初始化统计数据和清理
  useEffect(() => {
    // 清理旧数据
    cleanupOldStats();
    
    // 加载今日统计
    getTodayStats();
  }, []);

  // 窗口可见性变化时同步计时器状态
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // 窗口重新可见时同步后台计时器状态
        console.log('窗口重新可见，同步计时器状态...');
        syncTimerState();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [syncTimerState]);

  const handleSettingsChange = (newSettings: ReminderSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    
    // 更新主题
    const currentTheme = getCurrentTheme(newSettings.darkMode);
    applyTheme(currentTheme);
  };

  const showWeeklyStats = () => {
    const stats = getWeeklyStats();
    setWeeklyStats(stats);
    setShowStats(true);
  };

  const handleQuickAction = (action: NotificationAction) => {
    handleNotificationAction(action);
    
    if (action === 'complete') {
      // 不需要额外提示，只记录统计
      console.log('用户标记为完成');
    } else if (action === 'snooze') {
      // 设置10分钟后再次提醒
      console.log('用户选择稍后提醒');
      // 这里可以实现稍后提醒的逻辑
    }
  };

  const testNotification = async () => {
    console.log('=== 测试通知按钮被点击 ===');
    console.log('当前时间:', new Date().toLocaleTimeString());
    
    try {
      console.log('开始调用showNotification函数...');
      console.log('通知内容: 标题="测试通知", 内容="这是一个测试通知，如果您看到了，说明通知功能正常！"');
      
      const result = await showNotification('测试通知', '这是一个测试通知，如果您看到了，说明通知功能正常！');
      console.log('showNotification调用完成, 返回结果:', result);
      
      // 给用户提示
      alert('✅ 通知发送完成！\n\n如果您没有看到系统通知，请检查：\n\n1️⃣ 系统设置 → 通知与专注模式\n2️⃣ 确保应用有通知权限\n3️⃣ 检查是否开启了勿扰模式\n4️⃣ 检查通知中心设置\n\n更多详情请查看控制台日志。');
    } catch (error) {
      console.error('测试通知失败:', error);
      console.error('错误堆栈:', (error as Error).stack);
      alert('❌ 通知测试失败！\n\n错误信息: ' + ((error as Error)?.message || error) + '\n\n请查看控制台获取更多详情。');
    }
    
    console.log('=== 测试通知函数执行完成 ===');
  };

  const toggleTimer = () => {
    if (timerState.isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  };

  const minimizeToTray = async () => {
    try {
      await invoke('minimize_to_tray');
    } catch (error) {
      console.error('最小化到托盘失败:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* 头部 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
            久坐喝水提醒
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            保持健康的工作习惯，定时提醒久坐和喝水
          </p>
        </div>

        {/* 主要控制面板 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button
                onClick={toggleTimer}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  timerState.isRunning
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-primary-500 hover:bg-primary-600 text-white'
                }`}
              >
                {timerState.isRunning ? '⏸️ 暂停' : '▶️ 开始'}
              </button>
              
              <button
                onClick={resetAllTimers}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                🔄 重置全部
              </button>

              <button
                onClick={showWeeklyStats}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/40 rounded-lg transition-colors"
                title="查看本周统计"
              >
                📊 周报
              </button>

              <button
                onClick={(e) => {
                  console.log('按钮点击事件触发', e);
                  testNotification();
                }}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-yellow-100 dark:bg-yellow-900/20 hover:bg-yellow-200 dark:hover:bg-yellow-900/40 rounded-lg transition-colors"
                title="测试通知功能"
              >
                🔔 测试通知
              </button>

              <button
                onClick={minimizeToTray}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                title="最小化到系统托盘"
              >
                📥 托盘
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                ⚙️ 设置
              </button>
            </div>
          </div>

          {/* 状态指示 */}
          <div className="text-center">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
              timerState.isRunning
                ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                timerState.isRunning ? 'bg-green-500' : 'bg-gray-400'
              }`} />
              {timerState.isRunning ? '运行中' : '已暂停'}
            </div>
          </div>
        </div>

        {/* 计时器显示 */}
        <div className="grid md:grid-cols-2 gap-6">
          <TimerDisplay
            label="久坐提醒"
            timeLeft={timerState.sittingTimeLeft}
            enabled={settings.sittingEnabled}
            onReset={resetSittingTimer}
            icon="🪑"
          />
          
          <TimerDisplay
            label="喝水提醒"
            timeLeft={timerState.drinkingTimeLeft}
            enabled={settings.drinkingEnabled}
            onReset={resetDrinkingTimer}
            icon="💧"
          />
        </div>

        {/* 使用说明 */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">使用说明</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300">
            <div>
              <h4 className="font-medium text-gray-800 dark:text-white mb-2">🎯 功能特点</h4>
              <ul className="space-y-1">
                <li>• 自定义提醒间隔（15分钟-8小时）</li>
                <li>• 可独立开启/关闭不同提醒</li>
                <li>• 原生系统通知支持</li>
                <li>• 周报统计与分析</li>
                <li>• 深色模式支持</li>
                <li>• 轻量Tauri框架，资源占用极少</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-800 dark:text-white mb-2">💡 使用技巧</h4>
              <ul className="space-y-1">
                <li>• 建议久坐提醒设置为45-60分钟</li>
                <li>• 喝水提醒可设置为90-120分钟</li>
                <li>• 点击"完成"按钮记录健康行动</li>
                <li>• 点击"稍后"按钮延迟10分钟提醒</li>
                <li>• 查看周报了解您的健康习惯</li>
                <li>• 支持跟随系统自动切换主题</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 设置面板 */}
      {showSettings && (
        <SettingsPanel
          settings={settings}
          onSettingsChange={handleSettingsChange}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* 周报统计面板 */}
      {showStats && weeklyStats && (
        <WeeklyStatsPanel
          weeklyStats={weeklyStats}
          onClose={() => setShowStats(false)}
        />
      )}

      {/* 通知响应弹窗 */}
      {showNotificationResponse && currentNotification && (
        <NotificationResponse
          title={currentNotification.title}
          message={currentNotification.message}
          type={currentNotification.type}
          onAction={handleQuickAction}
          onClose={() => {
            setShowNotificationResponse(false);
            setCurrentNotification(null);
          }}
        />
      )}
    </div>
  );
}

export default App;