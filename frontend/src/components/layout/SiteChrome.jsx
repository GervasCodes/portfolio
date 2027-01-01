import { Suspense, useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import SkipToContent from './SkipToContent';
import { CommandPaletteProvider, useCommandPalette } from '@/hooks/useCommandPalette';
import { lazyWithRetry } from '@/utils/lazyWithRetry';

// The palette is downloaded the first time it is opened, not with the home page.
const CommandPalette = lazyWithRetry(() => import('./CommandPalette'));

function PaletteHost() {
  const { open } = useCommandPalette();
  const [everOpened, setEverOpened] = useState(false);
  useEffect(() => { if (open) setEverOpened(true); }, [open]);
  if (!everOpened) return null;
  return (
    <Suspense fallback={null}>
      <CommandPalette />
    </Suspense>
  );
}

/** Public website chrome: header, footer and command palette. The admin console is a separate app. */
export default function SiteChrome({ children }) {
  return (
    <CommandPaletteProvider>
      <SkipToContent />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="min-h-screen focus:outline-none">{children}</main>
      <Footer />
      <PaletteHost />
    </CommandPaletteProvider>
  );
}
