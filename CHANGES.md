# UI/UX pass: official-site layout, compact text, scroll + upload fixes

## Kilichorekebishwa (bugs)
- **Modal haikuscroll** (`components/ui/modal.jsx`): `!overflow-visible` ilizima `form-scroll`, kwa hiyo
  fomu ndefu (Project, Blog, Media) zilikatwa na vitufe vya Upload/Save havikufikika.
  Sasa: header inabaki juu, sehemu ya maudhui tu ndiyo inascroll (`max-h` kwa `dvh`), bottom-sheet kwenye simu.
- **Scroll lock iliyoharibika**: kila component ilihifadhi/kurudisha `body.overflow` yenyewe, kufunga modals
  nje ya mpangilio kuliacha ukurasa `overflow:hidden` milele. Mpya: `utils/scrollLock.js` (counter) inatumika na
  Modal, useDialog, Navbar menu, CommandPalette.
- **Admin Sidebar** haikuscroll kwenye skrini fupi (Logout/vitu vya chini vilikatwa): nav sasa `overflow-y-auto`,
  urefu kwa `dvh`, drawer ya simu ina `max-h`.
- **Uploads**: hakuna tena `Content-Type: multipart/form-data` ya mkono (browser iweke boundary yenyewe);
  makosa ya upload (413, 401/403, mtandao) sasa yanaonekana kama toast badala ya kushindwa kimya;
  file input inareset ili uweze kuchagua faili ile ile tena; input iliyofichwa ndani ya label inabaki clickable kwenye simu.

## UI/UX (official website)
- Header full-width yenye mstari wa chini (si pill inayoelea), urefu 60px -> 48px ukiscroll, active link = underline ya accent.
- Maandishi yamepunguzwa: body 15-16px (ilikuwa 17-18), vichwa na hero vimepungua (`tokens.css` + `tailwind.config.js`);
  Hero, SectionHeader, menu ya simu, Admin titles vimebanwa.
- Spacing ya sehemu imepunguzwa (~9rem -> ~5.5rem), container 1200px, mistari ya hairline kati ya sections,
  radius ndogo zaidi (6/10/14/18), scrollbar nyembamba, `scrollbar-gutter: stable` (hakuna kuruka ukurasa).

## Faili
Angalia zip: `frontend/src/**`, `frontend/tailwind.config.js`, `GIT-RESUME.md`.
Imethibitishwa: `vite build`, `npm run check:design`, `eslint` (0 errors).
