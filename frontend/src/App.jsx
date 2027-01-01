import { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import SiteChrome from '@/components/layout/SiteChrome';
import ScrollToTop from '@/components/layout/ScrollToTop';
import PageViewTracker from '@/components/layout/PageViewTracker';
import PageLoader from '@/components/layout/PageLoader';
import { lazyWithRetry } from '@/utils/lazyWithRetry';

// Every route is loaded on demand instead of being bundled into the
// initial JS payload. This is what actually fixes the "chunk larger
// than 500kB" warning: for example react-markdown gets its own
// chunk that only downloads when a route needs it. The admin console (/admin) is a
// separate app: see admin/ and src/admin/AdminApp.jsx.
//
// lazyWithRetry (instead of React.lazy) auto-recovers when a chunk
// 404s because a new deploy shipped after the visitor's tab/cache
// picked up the previous build's index.html — see utils/lazyWithRetry.js.
const HomePage = lazyWithRetry(() => import('@/pages/HomePage'));
const AboutPage = lazyWithRetry(() => import('@/pages/AboutPage'));
const ProjectsPage = lazyWithRetry(() => import('@/pages/ProjectsPage'));
const ProjectDetailPage = lazyWithRetry(() => import('@/pages/ProjectDetailPage'));
const BlogPage = lazyWithRetry(() => import('@/pages/BlogPage'));
const BlogDetailPage = lazyWithRetry(() => import('@/pages/BlogDetailPage'));
const ResumePage = lazyWithRetry(() => import('@/pages/ResumePage'));
const ContactsPage = lazyWithRetry(() => import('@/pages/ContactsPage'));
const SearchPage = lazyWithRetry(() => import('@/pages/SearchPage'));
const NewsletterStatusPage = lazyWithRetry(() => import('@/pages/NewsletterStatusPage'));
const NotFoundPage = lazyWithRetry(() => import('@/pages/NotFoundPage'));

// Developer-only component gallery. Vite replaces import.meta.env.DEV with
// `false` in production builds, so this import (and the page) never ships.
const StyleguidePage = import.meta.env.DEV
  ? lazyWithRetry(() => import('@/pages/dev/StyleguidePage'))
  : null;

export default function App() {
  return (
    <SiteChrome>
      <ScrollToTop />
      <PageViewTracker />
      <Suspense fallback={<PageLoader />}>
        <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/skills" element={<Navigate to="/about#skills" replace />} />
              <Route path="/experience" element={<Navigate to="/about#experience" replace />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogDetailPage />} />
              <Route path="/resume" element={<ResumePage />} />
              {/* Old URLs keep working: /profile and /contacts moved. */}
              <Route path="/profile" element={<Navigate to="/about" replace />} />
              <Route path="/contact" element={<ContactsPage />} />
              <Route path="/contacts" element={<Navigate to="/contact" replace />} />
              <Route path="/search" element={<SearchPage />} />
              {StyleguidePage && <Route path="/dev/styleguide" element={<StyleguidePage />} />}
              <Route path="/newsletter/confirm" element={<NewsletterStatusPage />} />
              <Route path="/newsletter/unsubscribe" element={<NewsletterStatusPage />} />


              <Route path="*" element={<NotFoundPage />} />
            </Routes>
      </Suspense>
    </SiteChrome>
  );
}
