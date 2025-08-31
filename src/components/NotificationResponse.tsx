import React from 'react';
import { NotificationAction } from '../types';

interface NotificationResponseProps {
  title: string;
  message: string;
  type: 'sitting' | 'drinking';
  onAction: (action: NotificationAction) => void;
  onClose: () => void;
}

const NotificationResponse: React.FC<NotificationResponseProps> = ({
  title,
  message,
  type,
  onAction,
  onClose,
}) => {
  const handleAction = (action: NotificationAction) => {
    onAction(action);
    onClose();
  };

  const icon = type === 'sitting' ? '🪑' : '💧';
  const bgColor = type === 'sitting' ? 'from-blue-500 to-blue-600' : 'from-green-500 to-green-600';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-md w-full mx-4 animate-pulse">
        {/* 头部 */}
        <div className={`bg-gradient-to-r ${bgColor} rounded-lg p-4 mb-4 text-white text-center`}>
          <div className="text-4xl mb-2">{icon}</div>
          <h2 className="text-xl font-bold">{title}</h2>
        </div>

        {/* 消息内容 */}
        <div className="text-center mb-6">
          <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
            {message}
          </p>
        </div>

        {/* 操作按钮 */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleAction('complete')}
            className="px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <span>✅</span>
            <span>完成了</span>
          </button>
          
          <button
            onClick={() => handleAction('snooze')}
            className="px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <span>⏰</span>
            <span>稍后提醒</span>
          </button>
        </div>

        {/* 忽略按钮 */}
        <button
          onClick={() => handleAction('dismiss')}
          className="w-full mt-3 px-4 py-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-sm transition-colors"
        >
          忽略这次提醒
        </button>

        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 text-xl"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default NotificationResponse;