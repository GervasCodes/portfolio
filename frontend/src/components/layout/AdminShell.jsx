import { useLayoutEffect } from 'react';
import Sidebar from './Sidebar';

/** Shared dashboard shell (Sidebar + content area) for every admin page except /admin/login. */
export default function AdminShell({ title, description, children }) {
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-admin', '');
    return () => document.documentElement.removeAttribute('data-admin');
  }, []);

  return (
    <div className="admin-spotlight min-h-[100dvh] p-3 md:p-5 flex flex-col md:flex-row gap-5 items-start">
      <Sidebar />
      <div className="flex-1 min-w-0 w-full">
        {(title || description) && (
          <div className="mb-5 pb-4 border-b border-ink/5">
            {title && <h1 className="font-display text-xl font-semibold tracking-tight">{title}</h1>}
            {description && <p className="text-sm text-muted mt-1">{description}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
