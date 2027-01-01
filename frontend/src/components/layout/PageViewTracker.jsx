import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PortfolioAPI } from '@/services/api';

/**
 * Records one page view per route change on the public website. The admin
 * console is a separate app and never mounts this.
 */
export default function PageViewTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    PortfolioAPI.recordPageView(pathname).catch(() => {}); // never block/break navigation
  }, [pathname]);

  return null;
}
