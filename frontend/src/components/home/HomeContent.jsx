import { Link } from 'react-router-dom';
import Section from './Section';
import Button from '@/components/ui/Buttons';
import { formatMonthYear, formatYear } from '@/utils/homeContent';

/** Skill categories from the CMS, side by side. */
export function Expertise({ categories }) {
  if (!categories.length) return null;
  return (
    <Section id="expertise" title="Areas of work">
      <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c.name} className="border-t-2 border-accent pt-4">
            <h3 className="font-display text-lg font-semibold">{c.name}</h3>
            <ul className="mt-3 text-sm text-muted">
              {c.skills.slice(0, 8).map((s) => <li key={s} className="border-b border-line py-2">{s}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Projects({ projects }) {
  if (!projects.length) return null;
  return (
    <Section id="work" title="Projects" tinted>
      <ul className="grid gap-6 sm:grid-cols-2">
        {projects.map((p) => {
          const meta = [p.category, formatYear(p.created_at)].filter(Boolean).join(' · ');
          const stack = Array.isArray(p.tech_stack) ? p.tech_stack.slice(0, 4).join(', ') : '';
          return (
            <li key={p.id || p.slug}>
              <Link to={`/projects/${p.slug}`} className="card card-lift group flex h-full flex-col bg-bg">
                {p.cover_image_url && (
                  <img src={p.cover_image_url} alt="" width="1600" height="1000" loading="lazy" decoding="async"
                    className="aspect-[16/10] w-full border-b border-line object-cover" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  {meta && <p className="text-xs text-muted">{meta}</p>}
                  <h3 className="mt-2 font-display text-xl font-semibold group-hover:text-accent">{p.title}</h3>
                  {p.summary && <p className="mt-2 line-clamp-3 text-sm text-muted">{p.summary}</p>}
                  {stack && <p className="mt-auto pt-4 text-xs text-muted">{stack}</p>}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-8"><Button href="/projects" variant="secondary">All projects</Button></div>
    </Section>
  );
}

/** "How I work" steps from the settings keys process_step_N_title / _text. */
export function Process({ steps }) {
  if (!steps.length) return null;
  return (
    <Section id="process" title="How I work">
      <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {steps.map((s, i) => (
          <li key={s.title} className="rule pt-4">
            <p className="text-sm font-medium text-accent">Step {i + 1}</p>
            <h3 className="mt-1 font-display text-lg font-semibold">{s.title}</h3>
            {s.text && <p className="mt-2 text-sm text-muted">{s.text}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** A dated record: date column, then title and detail. Used by experience, credentials and writing. */
function Records({ rows }) {
  return (
    <ul className="border-t border-line">
      {rows.map((r) => (
        <li key={r.key} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
          <p className="text-sm text-muted">{r.date}</p>
          <div>
            <h3 className="font-semibold">
              {r.to && <Link to={r.to} className="hover:text-accent hover:underline">{r.title}</Link>}
              {r.href && (
                <a href={r.href} target="_blank" rel="noreferrer" className="hover:text-accent hover:underline">
                  {r.title}<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {!r.to && !r.href && r.title}
            </h3>
            {r.detail && <p className="mt-1 line-clamp-2 text-sm text-muted">{r.detail}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Experience({ items }) {
  if (!items.length) return null;
  const rows = items.map((it, i) => ({
    key: it.id || i,
    date: `${formatMonthYear(it.start_date)} – ${it.is_current ? 'Present' : formatMonthYear(it.end_date) || 'Present'}`,
    title: it.title,
    detail: [it.organization, it.location].filter(Boolean).join(', '),
  }));
  return (
    <Section id="experience" title="Experience" tinted>
      <Records rows={rows} />
      <div className="mt-8"><Button href="/about#experience" variant="secondary">Full experience</Button></div>
    </Section>
  );
}

export function Credentials({ items }) {
  if (!items.length) return null;
  const rows = items.map((it) => ({ key: it.key, date: it.kind, title: it.title, detail: it.meta, href: it.href }));
  return (
    <Section id="credentials" title="Certificates and awards">
      <Records rows={rows} />
    </Section>
  );
}

export function Writing({ posts }) {
  if (!posts.length) return null;
  const rows = posts.map((p) => ({
    key: p.id || p.slug, date: formatMonthYear(p.published_at), title: p.title, detail: p.excerpt, to: `/blog/${p.slug}`,
  }));
  return (
    <Section id="writing" title="Writing" tinted>
      <Records rows={rows} />
      <div className="mt-8"><Button href="/blog" variant="secondary">All posts</Button></div>
    </Section>
  );
}

export function ContactBand({ profile }) {
  const email = profile?.email;
  return (
    <section aria-labelledby="contact-band-title" className="bg-accent text-accent-ink">
      <div className="container-page flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="contact-band-title" className="font-display text-2xl font-semibold">Get in touch</h2>
          {email && <a href={`mailto:${email}`} className="mt-1 inline-block break-all underline underline-offset-4">{email}</a>}
        </div>
        <Link to="/contact" className="inline-flex min-h-11 items-center justify-center rounded-md border border-accent-ink px-5 font-medium hover:bg-accent-ink/10">
          Send a message
        </Link>
      </div>
    </section>
  );
}
