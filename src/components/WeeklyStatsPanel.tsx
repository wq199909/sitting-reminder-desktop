import React from 'react';
import { WeeklyStats } from '../types';

interface WeeklyStatsProps {
  weeklyStats: WeeklyStats;
  onClose: () => void;
}

const WeeklyStatsPanel: React.FC<WeeklyStatsProps> = ({ weeklyStats, onClose }) => {
  const { dailyStats, totalSittingReminders, totalDrinkingReminders, totalCompletedActions, totalSnoozeCount } = weeklyStats;

  // 获取星期名称
  const getDayName = (dateString: string): string => {
    const date = new Date(dateString);
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[date.getDay()];
  };

  // 计算最大值用于图表缩放
  const maxReminders = Math.max(
    ...dailyStats.map(day => day.sittingReminders + day.drinkingReminders),
    1 // 至少为1，避免除零
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">📊 本周统计报告</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        {/* 总览卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalSittingReminders}</div>
            <div className="text-sm text-blue-700 dark:text-blue-300">久坐提醒</div>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{totalDrinkingReminders}</div>
            <div className="text-sm text-green-700 dark:text-green-300">喝水提醒</div>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{totalCompletedActions}</div>
            <div className="text-sm text-purple-700 dark:text-purple-300">已完成</div>
          </div>
          <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{totalSnoozeCount}</div>
            <div className="text-sm text-orange-700 dark:text-orange-300">稍后提醒</div>
          </div>
        </div>

        {/* 每日统计图表 */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">📈 每日提醒趋势</h3>
          <div className="space-y-3">
            {dailyStats.map((day) => {
              const totalDay = day.sittingReminders + day.drinkingReminders;
              
              return (
                <div key={day.date} className="flex items-center space-x-3">
                  <div className="w-12 text-sm text-gray-600 dark:text-gray-400">
                    {getDayName(day.date)}
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-6 relative overflow-hidden">
                      {/* 久坐提醒 */}
                      <div 
                        className="bg-blue-500 h-full absolute left-0 transition-all duration-300"
                        style={{ 
                          width: `${maxReminders > 0 ? (day.sittingReminders / maxReminders) * 100 : 0}%` 
                        }}
                      />
                      {/* 喝水提醒 */}
                      <div 
                        className="bg-green-500 h-full absolute transition-all duration-300"
                        style={{ 
                          left: `${maxReminders > 0 ? (day.sittingReminders / maxReminders) * 100 : 0}%`,
                          width: `${maxReminders > 0 ? (day.drinkingReminders / maxReminders) * 100 : 0}%`
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
                        {totalDay > 0 && `${totalDay}`}
                      </div>
                    </div>
                  </div>
                  <div className="w-16 text-sm text-gray-600 dark:text-gray-400 text-right">
                    {day.date.split('-')[2]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 图例 */}
        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">久坐提醒</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-600 dark:text-gray-400">喝水提醒</span>
          </div>
        </div>

        {/* 建议 */}
        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <h4 className="font-medium text-gray-800 dark:text-white mb-2">💡 健康建议</h4>
          <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
            {totalCompletedActions > 0 && (
              <p>• 很棒！您完成了 {totalCompletedActions} 次健康行动</p>
            )}
            {totalSittingReminders > 35 && (
              <p>• 本周久坐提醒较多，建议增加活动频率</p>
            )}
            {totalDrinkingReminders < 14 && (
              <p>• 建议适当增加喝水提醒频率，保持水分补充</p>
            )}
            {totalSnoozeCount > totalCompletedActions && (
              <p>• 尝试减少"稍后提醒"，立即行动对健康更有益</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyStatsPanel;