export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.warn('此浏览器不支持桌面通知');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

export const showNotification = (title: string, body: string, icon?: string): void => {
  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      body,
      icon: icon || '/favicon.ico',
      badge: '/favicon.ico',
      requireInteraction: true,
    });

    // 自动关闭通知
    setTimeout(() => {
      notification.close();
    }, 5000);

    // 点击通知时聚焦窗口
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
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