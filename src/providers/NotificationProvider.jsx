import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';

import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const NotificationContext = createContext(null);

const notificationConfig = {
  success: {
    title: '¡Operación exitosa!',
    icon: CheckCircleIcon,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    button: 'bg-emerald-600 hover:bg-emerald-700',
    progress: 'bg-emerald-500',
    duration: 2000,
  },

  info: {
    title: 'Información',
    icon: InformationCircleIcon,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    button: 'bg-blue-600 hover:bg-blue-700',
    progress: 'bg-blue-500',
    duration: 2000,
  },

  warning: {
    title: 'Atención',
    icon: ExclamationTriangleIcon,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    button: 'bg-amber-600 hover:bg-amber-700',
    progress: 'bg-amber-500',
    duration: 5000,
  },

  error: {
    title: '¡Ha ocurrido un error!',
    icon: ExclamationCircleIcon,
    color: 'text-red-600',
    bg: 'bg-red-50',
    button: 'bg-red-600 hover:bg-red-700',
    progress: 'bg-red-500',
    duration: null,
  },
};

// MODAL DE NOTIFICACIÓN
function NotificationModal({ notification, onClose }) {
  const config = notificationConfig[notification.type];
  const Icon = config.icon;

  useEffect(() => {
    if (!config.duration) return;

    const timer = setTimeout(() => {
      onClose(notification.id);
    }, config.duration);

    return () => clearTimeout(timer);
  }, [notification.id, config.duration, onClose]);

  return (
    <div
      className="fixed inset-0 z-200 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (notification.type === 'success' || notification.type === 'info') {
          onClose(notification.id);
        }
      }}
    >
      <div
        role={notification.type === 'error' ? 'alertdialog' : 'status'}
        aria-modal="true"
        aria-labelledby="notification-title"
        aria-describedby="notification-message"
        onClick={(e) => e.stopPropagation()}
        className="notification-modal w-full max-w-sm overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl"
      >
        <div className="p-6">
          {/* ICONO */}
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${config.bg}`}
          >
            <Icon className={`h-9 w-9 ${config.color}`} />
          </div>

          {/* MENSAJE */}
          <div className="mt-4 text-center">
            <h2
              id="notification-title"
              className="text-lg font-bold text-gray-900"
            >
              {notification.title || config.title}
            </h2>

            <p
              id="notification-message"
              className="mt-2 text-sm leading-relaxed text-gray-600"
            >
              {notification.message}
            </p>
          </div>

          {/* BOTÓN SOLO PARA ERROR */}
          {notification.type === 'error' && (
            <button
              type="button"
              autoFocus
              onClick={() => onClose(notification.id)}
              className={`mt-6 w-full rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98] ${config.button}`}
            >
              Entendido
            </button>
          )}
        </div>

        {/* BARRA DE TIEMPO */}
        {config.duration && (
          <div className="h-1 w-full bg-gray-100">
            <div
              className={`notification-progress h-full ${config.progress}`}
              style={{
                animationDuration: `${config.duration}ms`,
              }}
            />
          </div>
        )}

        {!config.duration && <div className="h-1 w-full bg-red-500" />}
      </div>
    </div>
  );
}

// PROVIDER GLOBAL
export function NotificationProvider({ children }) {
  const [notification, setNotification] = useState(null);
  const counter = useRef(0);

  const showNotification = useCallback((type, message, title) => {
    const id = ++counter.current;

    setNotification({
      id,
      type,
      message,
      title,
    });
  }, []);

  const closeNotification = useCallback((id) => {
    setNotification((current) => (current?.id === id ? null : current));
  }, []);

  const notify = {
    success: (message, title) => showNotification('success', message, title),

    info: (message, title) => showNotification('info', message, title),

    warning: (message, title) => showNotification('warning', message, title),

    error: (message, title) => showNotification('error', message, title),

    close: () => setNotification(null),
  };

  return (
    <NotificationContext.Provider value={notify}>
      {children}

      {notification && (
        <NotificationModal
          key={notification.id}
          notification={notification}
          onClose={closeNotification}
        />
      )}
    </NotificationContext.Provider>
  );
}

// HOOK
export function useNotification() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      'useNotification debe utilizarse dentro de NotificationProvider',
    );
  }

  return context;
}
