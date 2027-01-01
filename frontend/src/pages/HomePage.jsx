import { useEffect, useState } from 'react';
import Masthead from '@/components/home/Masthead';
import { Expertise, Projects, Process, Experience, Credentials, Writing, ContactBand } from '@/components/home/HomeContent';
import { HeroSkeleton, BelowFoldSkeleton } from '@/components/sections/HomeSkeletons';
import Seo from '@/components/seo/Seo';
import { PortfolioAPI } from '@/services/api';
import { useProfile } from '@/hooks/useProfile';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { truncate, resolveImage } from '@/utils/seo';
import { topCategories, getProcessSteps, latestWork, recognitionItems } from '@/utils/homeContent';

// Landing page. Everything shown comes from the CMS; a section with nothing to
// show is left out. The masthead needs only the profile, so it renders first;
// the sections under it load together so they never shift piece by piece.
export default function HomePage() {
  const profile = useProfile(); // shared cache with the footer: one /profile request
  const settings = useSiteSettings();
  const [below, setBelow] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [projects, posts, skills, work, certificates, achievements] = await Promise.all([
        PortfolioAPI.getFeaturedProjects(4),
        PortfolioAPI.getPosts({ page: 1, limit: 3 }),
        PortfolioAPI.getSkills(),
        PortfolioAPI.getExperience('work'),
        PortfolioAPI.getCertificates(),
        PortfolioAPI.getAchievements(),
      ]);
      if (!mounted) return;
      setBelow({
        projects: (projects.data || []).slice(0, 4),
        posts: (posts.data || []).slice(0, 3),
        categories: topCategories(skills.data || {}, 3),
        work: latestWork(work.data || [], 3),
        credentials: recognitionItems(certificates.data || [], achievements.data || [], 5),
      });
    })();
    return () => { mounted = false; };
  }, []);

  const siteTitle =
    settings?.site_title ||
    (profile?.full_name && profile?.title ? `${profile.full_name} — ${profile.title}` : 'Portfolio');

  return (
    <>
      <Seo
        title={siteTitle}
        description={truncate(settings?.site_description || profile?.tagline || profile?.bio || 'Portfolio and case studies.')}
        path="/"
        image={resolveImage(profile?.avatar_url)}
        siteName={settings?.site_title || profile?.full_name}
      />
      {profile === null ? <HeroSkeleton /> : <Masthead profile={profile} siteTitle={settings?.site_title} />}
      {!below ? (
        <BelowFoldSkeleton />
      ) : (
        <>
          <Expertise categories={below.categories} />
          <Projects projects={below.projects} />
          <Process steps={getProcessSteps(settings)} />
          <Experience items={below.work} />
          <Credentials items={below.credentials} />
          <Writing posts={below.posts} />
          <ContactBand profile={profile} />
        </>
      )}
    </>
  );
}
