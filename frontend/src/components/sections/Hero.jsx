import { ArrowRight } from 'lucide-react';
import Button from '@/components/ui/Buttons';
import PlaceholderArt from '@/components/ui/PlaceholderArt';
import { useLocalTime } from '@/hooks/useLocalTime';

const STAGGER_MS = 70;

/**
 * Home hero. Everything comes from Admin → Profile; nothing is invented.
 *  - Name: each word rises out of a mask (CSS only).
 *  - Portrait: the real avatar as is. With no avatar, placeholder art is shown.
 *  - Clock: the owner's local time. The place name appears only if the profile has a location.
 *  - Availability: shown only when the profile says available_for_work.
 */
export default function Hero({ profile, siteTitle }) {
  const time = useLocalTime();
  const name = profile?.full_name || siteTitle || 'Portfolio';
  const words = name.trim().split(/\s+/);
  const email = profile?.email;
  const years = Number(profile?.years_experience) > 0 ? Number(profile.years_experience) : 0;

  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
      <div className="glow-hero absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="container-page relative z-[2] grid gap-8 pb-12 lg:min-h-[min(calc(100svh-4rem),38rem)] lg:grid-cols-12 lg:items-center lg:gap-10 lg:pb-16"
        style={{ paddingTop: 'calc(var(--navbar-h) + 1.5rem)' }}
      >
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            {profile?.available_for_work && <span className="text-ink">Available for new projects</span>}
            {time && (
              <span className="tabular-nums">
                {profile?.location ? `${profile.location}, ` : ''}
                <time>{time}</time> EAT
              </span>
            )}
          </div>

          {profile?.title && <p className="section-label mt-5">{profile.title}</p>}

          <h1
            id="hero-title"
            className="font-display mt-4 text-6xl text-balance break-words md:text-7xl"
          >
            {words.map((word, i) => {
              const last = i === words.length - 1;
              return (
                <span key={`${word}-${i}`}>
                  <span className="word-mask">
                    <span className={`word-rise ${last && words.length > 1 ? 'hero-accent pr-1' : ''}`} style={{ animationDelay: `${i * STAGGER_MS}ms` }}>
                      {word}
                    </span>
                  </span>
                  {last ? '' : ' '}
                </span>
              );
            })}
          </h1>

          {profile?.tagline && (
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
              {profile.tagline}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2.5 md:gap-3">
            <Button
              href={email ? `mailto:${email}` : '/contact'}
              size="md"
              icon={<ArrowRight size={18} aria-hidden="true" />}
            >
              Start a project
            </Button>
            <Button href="/projects" variant="secondary" size="md">
              See the work
            </Button>
            <Button href={profile?.resume_url || '/resume'} variant="ghost" size="md">
              Resume
            </Button>
          </div>

        </div>

        <div className="mx-auto w-full max-w-[14rem] sm:max-w-[16rem] lg:col-span-4 lg:max-w-[18rem] lg:justify-self-end">
          <figure className="relative m-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-3xl border border-accent/30 bg-surface-2 shadow-glow">
              {profile?.avatar_url ? (
                <>
                  <img
                    src={profile.avatar_url}
                    alt={`Portrait of ${name}`}
                    width="800"
                    height="1000"
                    decoding="async"
                    {...{ fetchpriority: 'high' }}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                </>
              ) : (
                <>
                  <PlaceholderArt seed={name} className="absolute inset-0 h-full w-full" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center font-display text-5xl text-ink/70"
                  >
                    {words.map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                  </span>
                </>
              )}
            </div>
            {years > 0 && (
              <figcaption className="surface absolute -bottom-4 -left-4 rounded-2xl px-4 py-3 shadow-lift">
                <span className="block font-display text-3xl font-semibold">{years}+</span>
                <span className="text-xs text-muted">{years === 1 ? 'year' : 'years'} building for the web</span>
              </figcaption>
            )}
          </figure>
        </div>
      </div>

    </section>
  );
}
