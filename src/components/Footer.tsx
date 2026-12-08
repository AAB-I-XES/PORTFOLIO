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
    <footer className="agency-section relative w-full border-t border-[#f1f3f6]/12 px-[clamp(20px,4vw,56px)] py-10 font-[family-name:var(--font-grotesk)] text-[#f1f3f6]">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <p className="text-[14px] text-[#8b95a3]">
          © 2026 Dibyajyoti Rabha · Creative developer and illustrator from Assam
        </p>
        <nav aria-label="Footer links" className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-[#8b95a3]">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-[#f1f3f6]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onScrollToTop}
            className="text-[#f1f3f6] transition hover:text-[#8b95a3]"
          >
            Back to top ↑
          </button>
        </nav>
      </div>
    </footer>
  );
}
