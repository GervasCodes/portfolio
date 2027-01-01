import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PageLoader from '@/components/layout/PageLoader';
import SkipToContent from '@/components/layout/SkipToContent';
import { lazyWithRetry } from '@/utils/lazyWithRetry';

const page = (load) => lazyWithRetry(load);
const Login = page(() => import('@/pages/admin/AdminLoginPage'));

// Each page guards itself with useAdminAuth; the dashboard relies on the API's
// 401 handling in services/api.js, which sends an expired session to /login.
const ROUTES = [
  ['/', page(() => import('@/pages/admin/AdminDashboardPage'))],
  ['/profile', page(() => import('@/pages/admin/AdminProfilePage'))],
  ['/skills', page(() => import('@/pages/admin/AdminSkillsPage'))],
  ['/experience', page(() => import('@/pages/admin/AdminExperiencePage'))],
  ['/projects', page(() => import('@/pages/admin/AdminProjectsPage'))],
  ['/blog', page(() => import('@/pages/admin/AdminBlogPage'))],
  ['/certificates', page(() => import('@/pages/admin/AdminCertificatesPage'))],
  ['/achievements', page(() => import('@/pages/admin/AdminAchievementsPage'))],
  ['/subscribers', page(() => import('@/pages/admin/AdminSubscribersPage'))],
  ['/settings', page(() => import('@/pages/admin/AdminSettingsPage'))],
];

export default function AdminApp() {
  return (
    <>
      <SkipToContent />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-background focus:outline-none">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            {ROUTES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}
