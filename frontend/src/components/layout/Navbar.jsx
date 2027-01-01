import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search as SearchIcon, X } from 'lucide-react';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Button from '@/components/ui/Buttons';
import { useNavLinks } from '@/hooks/useNavLinks';
import { useProfile } from '@/hooks/useProfile';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useCommandPalette } from '@/hooks/useCommandPalette';
import { lockScroll } from '@/utils/scrollLock';

/**
 * Official-site header: full-width solid bar with an accent top rule.
 *  - solid bar, fixed height, underline on the active link
 *  - theme toggle + Cmd/Ctrl+K button
 *  - mobile: full-screen menu with staggered links, focus trap, Escape, scroll lock
 */

// Page offset: 12 px gap above the bar + 64 px bar + 4 px breathing room.
// Pages read it as `var(--navbar-h)`; it is fixed so shrinking never moves content.
const NAV_OFFSET = '68px';
const EASE = [0.22, 1, 0.36, 1];
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const listVariants = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } };
const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

export default function Navbar() {
  const { pathname } = useLocation();
  const links = useNavLinks();
  const profile = useProfile();
  const settings = useSiteSettings();
  const { openPalette } = useCommandPalette();

  const headerRef = useRef(null);
  const overlayRef = useRef(null);
  const menuButtonRef = useRef(null);
  const [open, setOpen] = useState(false);

  const name = profile?.full_name || settings?.site_title || 'Portfolio';
  const startHref = profile?.email ? `mailto:${profile.email}` : '/contact';

  useEffect(() => {
    document.documentElement.style.setProperty('--navbar-h', NAV_OFFSET);
  }, []);

  const closeMenu = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) menuButtonRef.current?.focus();
  }, []);

  // Navigating closes the menu (focus is handled by ScrollToTop, not restored here).
  useEffect(() => { setOpen(false); }, [pathname]);

  // The mobile menu only exists below md: close it if the window is widened.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Open menu: lock page scroll, Escape closes, Tab stays inside header + overlay.
  useEffect(() => {
    if (!open) return undefined;
    const unlock = lockScroll();
    overlayRef.current?.querySelector('a[href]')?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') { closeMenu(true); return; }
      if (e.key !== 'Tab') return;
      const items = [
        ...headerRef.current.querySelectorAll(FOCUSABLE),
        ...overlayRef.current.querySelectorAll(FOCUSABLE),
      ].filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unlock();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, closeMenu]);

  return (
    <>
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-50">
        <div className="page-band border-t-4 border-t-accent">
        <div className="container-page">
          <nav
            aria-label="Primary"
            className={`flex items-center justify-between gap-3 h-16`}
          >
            <Link
              to="/"
              aria-label={`${name} — home`}
              className="flex min-h-11 min-w-0 shrink items-center gap-2.5 rounded-md pr-2 text-ink"
            >
              <span className="truncate font-display text-base font-semibold leading-none tracking-tight">{name}</span>
            </Link>

            <ul className="hidden shrink-0 items-center gap-0.5 md:flex">
              {links.map((link) => (
                <li key={link.href}>
                  <NavLink
                    to={link.href}
                    className={({ isActive }) =>
                      `relative inline-flex min-h-10 items-center rounded-md px-3 text-sm transition-colors duration-fast ${
                        isActive ? 'text-ink font-medium' : 'text-muted hover:text-ink'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-0.5 bg-accent" />}
                        <span className="relative">{link.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={openPalette}
                aria-label="Search and commands"
                aria-haspopup="dialog"
                aria-keyshortcuts="Control+K Meta+K"
                className="hidden h-10 w-10 items-center justify-center rounded-md text-muted transition-colors duration-fast hover:text-ink md:inline-flex"
              >
                <SearchIcon size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={openPalette}
                aria-label="Search and commands"
                aria-haspopup="dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-muted transition-colors duration-fast hover:text-ink md:hidden"
              >
                <SearchIcon size={18} aria-hidden="true" />
              </button>
              <ThemeToggle />
              <span className="hidden lg:inline-flex"><Button href="/contact" size="sm">Contact me</Button></span>
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => (open ? closeMenu(true) : setOpen(true))}
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                aria-controls="mobile-nav-menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line text-ink md:hidden"
              >
                {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              </button>
            </div>
          </nav>
        </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={overlayRef}
            id="mobile-nav-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 overflow-y-auto bg-bg md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <div className="container-page flex min-h-full flex-col justify-between pb-10 pt-20">
              <motion.ul variants={listVariants} initial="hidden" animate="show" className="space-y-1">
                {links.map((link) => (
                  <motion.li key={link.href} variants={itemVariants}>
                    <NavLink
                      to={link.href}
                      className={({ isActive }) =>
                        `group flex min-h-12 items-baseline gap-4 border-b border-line py-3 ${
                          isActive ? 'text-ink' : 'text-muted hover:text-ink'
                        }`
                      }
                    >
                      <span className="font-display text-2xl font-semibold leading-none tracking-tight">{link.label}</span>
                    </NavLink>
                  </motion.li>
                ))}
              </motion.ul>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.1 + links.length * 0.06, duration: 0.45, ease: EASE } }}
                className="mt-10 flex flex-wrap items-center gap-3"
              >
                <Button href={startHref} size="md">Contact me</Button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
