import React, { useState } from 'react';
import { ReminderSettings } from '../types';
import { ThemeMode } from '../utils/theme';

interface SettingsPanelProps {
  settings: ReminderSettings;
  onSettingsChange: (settings: ReminderSettings) => void;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onSettingsChange,
  onClose,
}) => {
  const [localSettings, setLocalSettings] = useState<ReminderSettings>(settings);

  const handleSave = () => {
    onSettingsChange(localSettings);
    onClose();
  };

  const handleIntervalChange = (type: 'sitting' | 'drinking', value: number) => {
    const newValue = Math.max(15, Math.min(480, value)); // 15分钟到8小时
    setLocalSettings(prev => ({
      ...prev,
      [type === 'sitting' ? 'sittingInterval' : 'drinkingInterval']: newValue,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">提醒设置</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-100 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          {/* 久坐提醒设置 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <span className="text-xl">🪑</span>
                久坐提醒
              </label>
              <button
                onClick={() => setLocalSettings(prev => ({ 
                  ...prev, 
                  sittingEnabled: !prev.sittingEnabled 
                }))}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  localSettings.sittingEnabled ? 'bg-primary-500' : 'bg-gray-300'
                }`}
              >
                <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                  localSettings.sittingEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
            
            {localSettings.sittingEnabled && (
              <div className="ml-7">
                <label className="block text-sm text-gray-600 mb-2">
                  提醒间隔: {localSettings.sittingInterval} 分钟
                </label>
                <input
                  type="range"
                  min="15"
                  max="480"
                  step="15"
                  value={localSettings.sittingInterval}
                  onChange={(e) => handleIntervalChange('sitting', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>15分钟</span>
                  <span>8小时</span>
                </div>
              </div>
            )}
          </div>

          {/* 喝水提醒设置 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <span className="text-xl">💧</span>
                喝水提醒
              </label>
              <button
                onClick={() => setLocalSettings(prev => ({ 
                  ...prev, 
                  drinkingEnabled: !prev.drinkingEnabled 
                }))}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  localSettings.drinkingEnabled ? 'bg-primary-500' : 'bg-gray-300'
                }`}
              >
                <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                  localSettings.drinkingEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
            
            {localSettings.drinkingEnabled && (
              <div className="ml-7">
                <label className="block text-sm text-gray-600 mb-2">
                  提醒间隔: {localSettings.drinkingInterval} 分钟
                </label>
                <input
                  type="range"
                  min="15"
                  max="480"
                  step="15"
                  value={localSettings.drinkingInterval}
                  onChange={(e) => handleIntervalChange('drinking', parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>15分钟</span>
                  <span>8小时</span>
                </div>
              </div>
            )}
          </div>

          {/* 深色模式设置 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <span className="text-xl">🌙</span>
                深色模式
              </label>
            </div>
            
            <div className="ml-7">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'auto', label: '跟随系统', icon: '🔄' },
                  { value: 'light', label: '浅色', icon: '☀️' },
                  { value: 'dark', label: '深色', icon: '🌙' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setLocalSettings(prev => ({ 
                      ...prev, 
                      darkMode: option.value as ThemeMode
                    }))}
                    className={`p-2 rounded-lg text-sm transition-colors ${
                      localSettings.darkMode === option.value
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-lg mb-1">{option.icon}</div>
                      <div>{option.label}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 text-white bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;