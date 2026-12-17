import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './index.css';

import { ToastContainer } from 'react-toastify';

import AppRouter from './routes/AppRouter';
import { NotificationProvider } from './providers/NotificationProvider';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <NotificationProvider>
      <AppRouter />
    </NotificationProvider>

    <ToastContainer
      position="bottom-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnHover={false}
      draggable
    />
  </StrictMode>,
);
