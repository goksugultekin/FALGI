import React, { useState, useEffect } from 'react';
import { notificationManager } from '../../utils/notifications';
import type { Notification } from '../../utils/notifications';
import { FaTimes, FaInfoCircle, FaCheckCircle, FaExclamationTriangle, FaExclamationCircle } from 'react-icons/fa';

const NotificationContainer: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const unsubscribe = notificationManager.subscribe(setNotifications);
    return unsubscribe;
  }, []);

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return <FaInfoCircle className="text-blue-400" />;
      case 'success':
        return <FaCheckCircle className="text-green-400" />;
      case 'warning':
        return <FaExclamationTriangle className="text-yellow-400" />;
      case 'error':
        return <FaExclamationCircle className="text-red-400" />;
    }
  };

  const getBgColor = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return 'bg-blue-900/80 border-blue-500/50';
      case 'success':
        return 'bg-green-900/80 border-green-500/50';
      case 'warning':
        return 'bg-yellow-900/80 border-yellow-500/50';
      case 'error':
        return 'bg-red-900/80 border-red-500/50';
    }
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`${getBgColor(notification.type)} backdrop-blur-md border rounded-lg p-4 shadow-lg transform transition-all duration-300 animate-slideInRight`}
        >
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 mt-0.5">
              {getIcon(notification.type)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-white mb-1">
                {notification.title}
              </h4>
              <p className="text-sm text-gray-200">
                {notification.message}
              </p>
            </div>
            <button
              onClick={() => notificationManager.remove(notification.id)}
              className="flex-shrink-0 text-gray-400 hover:text-white transition-colors"
            >
              <FaTimes className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationContainer;
