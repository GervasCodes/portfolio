/** Landing page band: heading column on the left, content on the right. */
export default function Section({ id, title, intro, tinted = false, children }) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={`scroll-mt-20 ${tinted ? 'page-band' : 'border-b border-line'}`}>
      <div className="container-page grid gap-8 py-section lg:grid-cols-12">
        <div className="lg:col-span-3">
          <h2 id={headingId} className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
          <span aria-hidden="true" className="mt-3 block h-0.5 w-10 bg-accent" />
          {intro && <p className="mt-4 text-sm text-muted">{intro}</p>}
        </div>
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}
