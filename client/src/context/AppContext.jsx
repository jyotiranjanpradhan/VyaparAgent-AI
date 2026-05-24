import { createContext, useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => {
      const found = prev.find((n) => n.id === id);
      if (found && found.toastId) {
        try {
          toast.dismiss(found.toastId);
        } catch (e) {
          // ignore
        }
      }
      return prev.filter((n) => n.id !== id);
    });
  }, []);

  const addNotification = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now();
    let toastId;

    try {
      switch (type) {
        case 'success':
          toastId = toast.success(message, { duration });
          break;
        case 'error':
          toastId = toast.error(message, { duration });
          break;
        case 'loading':
          toastId = toast.loading(message, { duration });
          break;
        default:
          toastId = toast(message, { duration });
      }
    } catch (e) {
      // fallback to console
      console.log('Toast error', e);
    }

    setNotifications((prev) => [...prev, { id, toastId, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, duration + 200);
    }

    return id;
  }, [removeNotification]);

  const value = {
    user,
    setUser,
    notifications,
    addNotification,
    removeNotification,
    loading,
    setLoading,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
