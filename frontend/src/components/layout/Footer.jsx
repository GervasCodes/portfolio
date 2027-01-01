import { Link, useLocation } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useNavLinks } from '@/hooks/useNavLinks';

/** Turns a stored phone number into a wa.me link, tolerating spaces/dashes/+. */
function toWhatsAppUrl(number) {
  const digits = String(number || '').replace(/[^\d]/g, '');
  return digits ? `https://wa.me/${digits}` : null;
}

const linkClass = 'inline-flex min-h-9 items-center text-muted hover:text-ink hover:underline';

/** Footer: identity, site links and contact links. Unset values are not shown. */
export default function Footer() {
  const profile = useProfile();
  const settings = useSiteSettings();
  const links = useNavLinks();
  const { pathname } = useLocation();
  const name = profile?.full_name || settings?.site_title || '';

  const contacts = [
    { label: 'Email', href: profile?.email && `mailto:${profile.email}` },
    { label: 'GitHub', href: profile?.github_url },
    { label: 'LinkedIn', href: profile?.linkedin_url },
    { label: 'Instagram', href: profile?.instagram_url },
    { label: 'WhatsApp', href: toWhatsAppUrl(profile?.whatsapp_number) },
  ].filter((l) => l.href);

  return (
    <footer className={`border-t border-line bg-surface text-sm ${pathname === '/' ? '' : 'mt-24'}`}>
      <div className="container-page grid gap-8 py-10 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-base font-semibold">{name}</p>
          {profile?.title && <p className="mt-1 text-muted">{profile.title}</p>}
          {profile?.location && <p className="text-muted">{profile.location}</p>}
        </div>
        <nav aria-label="Footer">
          <p className="mb-2 font-semibold">Site</p>
          <ul>{links.map((l) => <li key={l.href}><Link to={l.href} className={linkClass}>{l.label}</Link></li>)}</ul>
        </nav>
        {contacts.length > 0 && (
          <div>
            <p className="mb-2 font-semibold">Contact</p>
            <ul>
              {contacts.map((l) => (
                <li key={l.label}><a href={l.href} target="_blank" rel="noreferrer" className={linkClass}>{l.label}</a></li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <p className="container-page rule py-4 text-xs text-muted">© {new Date().getFullYear()} {name}</p>
    </footer>
  );
}
