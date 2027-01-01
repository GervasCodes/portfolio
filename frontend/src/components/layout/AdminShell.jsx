import Sidebar from './Sidebar';
import ThemeToggle from '@/components/ui/ThemeToggle';

const SITE_URL = import.meta.env.VITE_SITE_URL;

/** Console layout (sidebar, title bar, content) for every admin page except sign in. */
export default function AdminShell({ title, description, children }) {
  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row md:items-start">
      <Sidebar />
      <div className="flex-1 min-w-0 w-full">
        <div className="page-band flex flex-wrap items-center justify-between gap-3 border-t-4 border-t-accent px-4 py-3 md:px-6">
          <div>
            {title && <h1 className="font-display text-xl font-semibold tracking-tight">{title}</h1>}
            {description && <p className="text-sm text-muted">{description}</p>}
          </div>
          <div className="flex items-center gap-3">
            {SITE_URL && (
              <a href={SITE_URL} target="_blank" rel="noreferrer" className="text-sm text-accent underline underline-offset-4">
                View website
              </a>
            )}
            <ThemeToggle />
          </div>
        </div>
        <div className="p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
