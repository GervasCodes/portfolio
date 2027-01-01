/**
 * Plain panel shown where there is no picture yet: a flat tint with thin ruled
 * lines. `seed` is accepted so callers do not change.
 */
export default function PlaceholderArt({ className = '', label }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className}
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
      <rect width="100" height="100" fill="rgb(var(--surface-2))" />
      {[40, 50, 60].map((y) => (
        <line key={y} x1="30" x2="70" y1={y} y2={y} stroke="rgb(var(--text))" strokeOpacity="0.12" />
      ))}
    </svg>
  );
}
