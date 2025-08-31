import React from 'react';
import { formatTime } from '../utils/storage';

interface TimerDisplayProps {
  label: string;
  timeLeft: number;
  enabled: boolean;
  onReset: () => void;
  icon: string;
}

const TimerDisplay: React.FC<TimerDisplayProps> = ({
  label,
  timeLeft,
  enabled,
  onReset,
  icon,
}) => {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 ${!enabled ? 'opacity-50' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{label}</h3>
        </div>
        <button
          onClick={onReset}
          disabled={!enabled}
          className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:hover:bg-gray-100 dark:disabled:hover:bg-gray-700 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
        >
          重置
        </button>
      </div>
      
      <div className="text-center">
        <div className={`text-4xl font-mono font-bold mb-2 ${
          timeLeft <= 300 ? 'text-red-500' : 'text-primary-600 dark:text-primary-400'
        }`}>
          {formatTime(timeLeft)}
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {enabled ? '剩余时间' : '已禁用'}
        </div>
      </div>

      {/* 进度条 */}
      {enabled && (
        <div className="mt-4">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-1000 ${
                timeLeft <= 300 ? 'bg-red-500' : 'bg-primary-500'
              }`}
              style={{
                width: `${Math.max(0, Math.min(100, (timeLeft / (label.includes('久坐') ? 3600 : 7200)) * 100))}%`
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TimerDisplay;