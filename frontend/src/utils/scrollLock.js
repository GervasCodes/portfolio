/**
 * Reference-counted page scroll lock.
 *
 * Several things can lock scroll at once (a Modal opened from another Modal,
 * the mobile menu, the lightbox...). The old code saved/restored
 * `body.style.overflow` per component, so closing them out of order left the
 * page stuck on `overflow: hidden` and nothing could scroll again.
 * Here the body is only unlocked when the LAST lock is released.
 */
let locks = 0;
let saved = '';

export function lockScroll() {
  if (typeof document === 'undefined') return () => {};
  if (locks === 0) {
    saved = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  locks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) document.body.style.overflow = saved;
  };
}
