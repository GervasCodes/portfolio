import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import AdminApp from '@/admin/AdminApp';
import ErrorBoundary from '@/components/layout/ErrorBoundary';
import { ToastProvider } from '@/components/ui/Toast';
import { ThemeProvider } from '@/theme/ThemeProvider';
import '@fontsource-variable/geist/wght.css';
import '@fontsource-variable/geist-mono/wght.css';
import '@/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter basename="/admin">
        <MotionConfig reducedMotion="user">
          <ThemeProvider>
            <ToastProvider>
              <AdminApp />
            </ToastProvider>
          </ThemeProvider>
        </MotionConfig>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
