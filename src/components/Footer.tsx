interface FooterProps {
  onScrollToTop: () => void;
}

const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/AAB-I-XES" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/dibyajyoti-rabha-250671391" },
  { label: "X", href: "https://x.com/RabhaDibya77515" },
];

export default function Footer({ onScrollToTop }: FooterProps) {
  return (
    <footer className="agency-section w-full border-t border-white/10 px-6 py-12 text-[#f3f3ee] md:px-12 md:py-16">
      <header className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 md:flex-row md:items-end">
        <p className="max-w-xl font-display text-2xl leading-relaxed text-white/75 sm:text-3xl">
          Engineering, illustration, and thoughtful details — brought together on the web.
        </p>
        <nav aria-label="Footer links" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/50">
          {SOCIAL_LINKS.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className="hover:text-white">
              {link.label}
            </a>
          ))}
          <button type="button" onClick={onScrollToTop} className="text-white/75 hover:text-white">
            Back to top
          </button>
        </nav>
      </header>
      <p className="mx-auto mt-12 flex w-full max-w-7xl flex-col justify-between gap-3 border-t border-white/15 pt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/35 sm:flex-row">
        <span>© 2026 Dibyajyoti Rabha</span>
        <span>Made in Guwahati, Assam</span>
      </p>
    </footer>
  );
}
