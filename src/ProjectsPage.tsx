import { useEffect, useState } from "react";
import CircularCarousel, { type CircularCarouselItem } from "./components/CircularCarousel";
import BlurText from "./components/BlurText";
import BrandLogo from "./components/BrandLogo";
import { FALLBACK_PROJECTS } from "./components/ProjectsSection";
import Noise from "./components/Noise";
import { SEO_CONFIG } from "./seo/config";
import StaggeredMenu, { type StaggeredMenuItem } from "./components/StaggeredMenu";
import "./projects-page.css";
import coreDibCover from "../assets/01_COREDib.png";
import luminianoCover from "../assets/03_LUMINIANO.png";
import doseflowCover from "../assets/07_DOSEFLOW.png";
import naturioCover from "../assets/09_NATURIO.png";
import piannaaCover from "../assets/11_piannaa.png";
import nowInAndroidCover from "../assets/12_nowinandroid.png";
import linuxCover from "../assets/13_linux.png";
import harmonicCover from "../assets/15_HARMONIC.png";
import composeCover from "../assets/17_compose-multiplatform.png";
import loanLedgerCover from "../assets/21_loan-LEDGER.png";
import meshConnectCover from "../assets/MESHCONNECT.png";

const PROJECT_COVERS: Record<string, string> = {
  coredib: coreDibCover,
  luminiano: luminianoCover,
  doseflow: doseflowCover,
  naturio: naturioCover,
  piannaa: piannaaCover,
  nowinandroid: nowInAndroidCover,
  linux: linuxCover,
  harmonic: harmonicCover,
  "compose-multiplatform": composeCover,
  "loan-ledger": loanLedgerCover,
  meshconnect: meshConnectCover,
};

const PROJECTS = FALLBACK_PROJECTS.filter((project) => PROJECT_COVERS[project.id]);
const CAROUSEL_ITEMS: CircularCarouselItem[] = PROJECTS.map((project) => ({
  src: PROJECT_COVERS[project.id]!,
  alt: `${project.title} project preview`,
  title: project.title,
  subtitle: project.category,
}));

const navigationItems: StaggeredMenuItem[] = [
  { label: "Home", ariaLabel: "Go to home", link: "/" },
  { label: "About", ariaLabel: "Read about Dibyajyoti", link: "/#bio" },
  { label: "Skills", ariaLabel: "View skills and expertise", link: "/#skills" },
  { label: "Projects", ariaLabel: "Browse selected projects", link: "/projects" },
  { label: "Contact", ariaLabel: "Go to contact section", link: "/#contact" },
];

const socialItems = [
  { label: "GitHub", link: "https://github.com/AAB-I-XES" },
  { label: "Email", link: "mailto:rabhadibyajyoti05@gmail.com" },
];

export default function ProjectsPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0]!;
  const projectUrl = activeProject.homepage || activeProject.htmlUrl;

  const handleMenuItemSelect = (item: StaggeredMenuItem) => {
    if (item.link !== "/projects") window.location.assign(item.link);
  };

  useEffect(() => {
    document.title = "Selected Projects — Dibyajyoti Rabha";

    const description = "Selected software, web, mobile, and systems projects by Dibyajyoti Rabha.";
    let metaDescription = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = description;

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `${SEO_CONFIG.siteUrl}/projects`;
  }, []);

  return (
    <main className="projects-gallery-page">
      <Noise
        opacity={0.06}
        size={1}
        fps={24}
        blendMode="screen"
        contrast={0.45}
        dust={0.1}
        scratches={0.05}
        flicker={0.15}
        fixed
        zIndex={3}
      />
      <header className="projects-gallery-header">
        <div className="pointer-events-none fixed top-0 left-0 z-[105] px-[clamp(20px,4vw,56px)] pt-[clamp(20px,4vw,36px)] max-[720px]:p-[20px]">
          <div className="pointer-events-auto">
            <BrandLogo onClick={() => window.location.assign("/")} />
          </div>
        </div>
        <StaggeredMenu
          position="right"
          items={navigationItems}
          socialItems={socialItems}
          displaySocials
          displayItemNumbering
          isFixed
          closeOnClickAway
          colors={["#3a3a3a", "#1d1d1d", "#080808"]}
          menuButtonColor="#ffffff"
          openMenuButtonColor="#ffffff"
          accentColor="#d7d7d7"
          onItemSelect={handleMenuItemSelect}
        />
      </header>

      <section className="projects-gallery-content" aria-labelledby="projects-gallery-title">
        <div className="projects-gallery-heading">
          <div>
            <p className="projects-gallery-eyebrow">
              01 — {String(PROJECTS.length).padStart(2, "0")} / Project archive
            </p>
            <div
              id="projects-gallery-title"
              className="projects-gallery-title"
              role="heading"
              aria-level={1}
            >
              <BlurText
                text="Selected projects"
                className="projects-gallery-blur-title"
                delay={55}
                stepDuration={0.4}
              />
            </div>
          </div>
          <p className="projects-gallery-instructions">Scroll to slide · drag to rotate</p>
        </div>

        <div className="projects-carousel-frame">
          <CircularCarousel
            items={CAROUSEL_ITEMS}
            preset="panorama"
            intro="spin"
            cardWidth={320}
            aspectRatio={1.333}
            speed={10}
            captions
            gap={27}
            tilt={0}
            perspective={1800}
            direction="right"
            wheelStep
            parallax={0.37}
            stretch={0.61}
            cornerRadius={22}
            onChange={setActiveIndex}
          />
        </div>

        <footer className="projects-gallery-footer" aria-live="polite">
          <div>
            <BlurText
              key={activeProject.id}
              text={activeProject.title}
              className="projects-gallery-active"
              delay={24}
              stepDuration={0.32}
            />
            <span className="projects-gallery-category">{activeProject.category}</span>
          </div>
          {projectUrl ? (
            <a href={projectUrl} target="_blank" rel="noreferrer">
              View project <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <span className="projects-gallery-category">Selected work</span>
          )}
        </footer>
      </section>
    </main>
  );
}
