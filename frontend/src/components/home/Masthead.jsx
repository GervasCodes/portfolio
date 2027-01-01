import Button from '@/components/ui/Buttons';

/** Opening block. Every line comes from Admin → Profile; an unset value is left out. */
export default function Masthead({ profile, siteTitle }) {
  const name = profile?.full_name || siteTitle || 'Portfolio';
  const years = Number(profile?.years_experience) > 0 ? Number(profile.years_experience) : 0;
  const facts = [
    ['Role', profile?.title],
    ['Location', profile?.location],
    ['Experience', years ? `${years} ${years === 1 ? 'year' : 'years'}` : ''],
    ['Availability', profile?.available_for_work ? 'Open to new work' : ''],
  ].filter(([, value]) => value);

  return (
    <section aria-labelledby="home-title" className="page-band" style={{ paddingTop: 'var(--navbar-h)' }}>
      <div className="container-page grid items-center gap-10 py-section md:grid-cols-12">
        <div className={profile?.avatar_url ? 'md:col-span-8' : 'md:col-span-10'}>
          {profile?.title && <p className="mb-3 font-medium text-accent">{profile.title}</p>}
          <h1 id="home-title" className="font-display text-5xl font-semibold tracking-tight text-balance break-words md:text-6xl">
            {name}
          </h1>
          {profile?.tagline && <p className="mt-5 max-w-2xl text-lg text-muted">{profile.tagline}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact">Contact me</Button>
            <Button href="/projects" variant="secondary">View projects</Button>
            <Button href={profile?.resume_url || '/resume'} variant="ghost">Résumé</Button>
          </div>
        </div>
        {profile?.avatar_url && (
          <div className="w-full max-w-[15rem] md:col-span-4 md:max-w-[18rem] md:justify-self-end">
            <img
              src={profile.avatar_url}
              alt={`Portrait of ${name}`}
              width="800"
              height="1000"
              decoding="async"
              {...{ fetchpriority: 'high' }}
              className="aspect-[4/5] w-full rounded-lg border border-line object-cover object-top"
            />
          </div>
        )}
      </div>
      {facts.length > 0 && (
        <dl className="container-page grid grid-cols-2 gap-px pb-8 lg:flex">
          {facts.map(([label, value]) => (
            <div key={label} className="rule py-4 pr-6 lg:flex-1">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
