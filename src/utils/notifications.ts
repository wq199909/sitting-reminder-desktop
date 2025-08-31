import { invoke } from '@tauri-apps/api/tauri';
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/api/notification';
import { NotificationAction } from '../types';
import { recordAction } from './stats';

export const requestNotificationPermission = async (): Promise<boolean> => {
  console.log('=== 检查通知权限 ===');
  try {
    let permissionGranted = await isPermissionGranted();
    console.log('当前权限状态:', permissionGranted);
    
    if (!permissionGranted) {
      console.log('权限未授予，正在请求权限...');
      const permission = await requestPermission();
      console.log('请求权限结果:', permission);
      permissionGranted = permission === 'granted';
      
      if (!permissionGranted) {
        console.warn('⚠️ 通知权限被拒绝！请在系统设置中手动开启通知权限');
        alert('⚠️ 通知权限被拒绝！\n\n请按以下步骤开启通知权限：\n1. 打开系统设置\n2. 进入"通知与专注模式"\n3. 找到"久坐喝水提醒"应用\n4. 开启"允许通知"');
      }
    } else {
      console.log('✅ 通知权限已授予');
    }
    
    return permissionGranted;
  } catch (error) {
    console.error('权限检查失败:', error);
    return false; // 发生错误时返回false更安全
  }
};

export const showNotification = async (title: string, body: string): Promise<void> => {
  console.log('=== showNotification函数开始执行 ===');
  console.log('输入参数:', { title, body });
  console.log('当前时间:', new Date().toLocaleTimeString());
  
  // 检查参数是否有效
  if (!title || !body) {
    throw new Error('标题和内容不能为空');
  }
  
  // 检查通知权限
  console.log('检查通知权限...');
  const hasPermission = await requestNotificationPermission();
  console.log('权限检查结果:', hasPermission);
  
  if (!hasPermission) {
    throw new Error('通知权限未授予，无法发送通知');
  }
  
  console.log('参数验证通过，开始发送通知...');
  
  try {
    // 方式1: 使用Tauri内置的通知API
    console.log('方式1: 尝试使用Tauri原生通知API');
    console.log('调用sendNotification前...');
    
    const notificationOptions = { title, body };
    console.log('通知选项:', notificationOptions);
    
    const result = await sendNotification(notificationOptions);
    console.log('sendNotification调用结果:', result);
    
    // 即使返回 undefined，也等待一下看是否有异常
    await new Promise(resolve => setTimeout(resolve, 100));
    
    console.log('原生通知发送完成 - 如果您没有看到通知，请检查系统通知设置');
    
    // 在macOS上还需要检查勿扰模式
    console.log('⚠️ 提示：如果没有看到通知，请检查：');
    console.log('1. 系统设置 -> 通知与专注模式 -> 确保应用有通知权限');
    console.log('2. 检查是否开启了勿扰模式');
    console.log('3. 检查通知中心是否已禁用通知');
    
    return; // 成功则直接返回
  } catch (error) {
    console.error('原生通知失败:', error);
    console.error('错误类型:', typeof error);
    console.error('错误消息:', (error as Error)?.message);
    console.error('错误堆栈:', (error as Error)?.stack);
    
    try {
      // 方式2: 使用自定义的Rust命令
      console.log('方式2: 尝试使用自定义Rust命令');
      console.log('调用invoke前...');
      
      const invokeResult = await invoke('show_notification', { title, body });
      console.log('invoke调用结果:', invokeResult);
      console.log('自定义命令发送成功');
      return; // 成功则直接返回
    } catch (rustError) {
      console.error('自定义命令也失败:', rustError);
      console.error('Rust错误类型:', typeof rustError);
      console.error('Rust错误消息:', (rustError as Error)?.message);
      console.error('Rust错误堆栈:', (rustError as Error)?.stack);
      
      const errorMessage = `所有通知方式都失败: 
原生API错误: ${(error as Error)?.message || error}
Rust命令错误: ${(rustError as Error)?.message || rustError}`;
      console.error('最终错误消息:', errorMessage);
      throw new Error(errorMessage);
    }
  } finally {
    console.log('=== showNotification函数执行完成 ===');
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

// 处理通知动作
export const handleNotificationAction = (action: NotificationAction): void => {
  console.log(`用户选择了动作: ${action}`);
  
  switch (action) {
    case 'complete':
      recordAction('complete');
      console.log('已标记为完成');
      break;
    case 'snooze':
      recordAction('snooze');
      console.log('已设置稍后提醒');
      // 可以在这里设置一个短时间的重新提醒
      break;
    case 'dismiss':
      console.log('已忽略提醒');
      break;
  }
};

// 显示带快捷操作的通知（目前在Tauri中通知API有限，主要记录统计）
export const showInteractiveNotification = async (
  title: string, 
  body: string, 
  type: 'sitting' | 'drinking',
  onShowResponseDialog?: (title: string, body: string, type: 'sitting' | 'drinking') => void
): Promise<void> => {
  // 记录提醒触发
  const { recordReminder } = await import('./stats');
  recordReminder(type);
  
  // 发送系统通知
  await showNotification(title, body);
  
  // 显示应用内响应弹窗（如果提供了回调函数）
  if (onShowResponseDialog) {
    onShowResponseDialog(title, body, type);
  }
  
  console.log(`已发送${type === 'sitting' ? '久坐' : '喝水'}提醒通知`);
};

// 延迟提醒功能
export const snoozeReminder = (minutes: number = 10): Promise<void> => {
  return new Promise((resolve) => {
    console.log(`设置${minutes}分钟后重新提醒`);
    setTimeout(() => {
      console.log('稍后提醒时间到了');
      resolve();
    }, minutes * 60 * 1000);
  });
};