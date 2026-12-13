import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { lockScroll } from '@/utils/scrollLock';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-2xl' }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const previouslyFocused = useRef(null);

  // Escape closes; Tab/Shift+Tab are trapped inside the dialog.
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') {
        onClose?.();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!items.length) {
        e.preventDefault();
        dialogRef.current.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Move focus into the dialog when it opens, lock page scroll behind it, and
  // restore focus to whatever triggered it once the dialog closes.
  useEffect(() => {
    if (!open) return undefined;
    previouslyFocused.current = document.activeElement;
    dialogRef.current?.focus();
    const unlock = lockScroll();
    return () => {
      unlock();
      previouslyFocused.current?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="absolute inset-0 bg-scrim/60" onClick={onClose} aria-hidden="true" />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`relative flex w-full ${maxWidth} flex-col card card-raised max-h-[100dvh] sm:max-h-[calc(100dvh-2rem)] rounded-b-none sm:rounded-b-[var(--radius-3)] shadow-overlay`}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-3 md:px-6">
              {title && <h3 id={titleId} className="font-display text-lg font-semibold tracking-tight">{title}</h3>}
              <button
                type="button"
                onClick={onClose}
                className="ml-auto w-10 h-10 -mr-2 inline-flex items-center justify-center rounded-full text-muted hover:text-ink hover:bg-ink/10 transition-colors duration-fast"
                aria-label="Close"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {/* Only this region scrolls: header stays pinned, so the Upload/Save buttons are always reachable. */}
            <div className="modal-body min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 pb-8 md:px-6">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
