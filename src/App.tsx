import React, { useState, useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LoadingScreen from "./components/LoadingScreen";
import BrandLogo from "./components/BrandLogo";
import StaggeredMenu, { type StaggeredMenuItem } from "./components/StaggeredMenu";
import EmblemModel from "./components/EmblemModel";
import Noise from "./components/Noise";
import HeroSection from "./components/HeroSection";
import BioSection from "./components/BioSection";
import SkillsSection from "./components/SkillsSection";
import ProjectsSection from "./components/ProjectsSection";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import { motion, useReducedMotion } from "motion/react";
import aboutMenuImage from "../assets/pic3.jpg";
import skillsMenuImage from "../assets/Firefly_Gemini Flash_remove the person statue here 336738.png";
import projectsMenuImage from "../assets/bg-im2.png";
import contactMenuImage from "../assets/bg-im3.png";
import { SEO_CONFIG, PERSON_SCHEMA, WEBSITE_SCHEMA } from "./seo/config";

const navigationItems: StaggeredMenuItem[] = [
  { label: "Home", ariaLabel: "Go to home", link: "#hero" },
  { label: "About", ariaLabel: "Read about Dibyajyoti", link: "#bio", image: aboutMenuImage },
  { label: "Skills", ariaLabel: "View skills and expertise", link: "#skills", image: skillsMenuImage },
  { label: "Projects", ariaLabel: "Browse selected projects", link: "/projects", image: projectsMenuImage },
  { label: "Contact", ariaLabel: "Go to contact section", link: "#contact", image: contactMenuImage },
];

const socialItems = [
  { label: "GitHub", link: "https://github.com/AAB-I-XES" },
  { label: "Email", link: "mailto:rabhadibyajyoti05@gmail.com" },
];

export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExitingLoader, setIsExitingLoader] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Scroll to targeted element with custom smooth offset handling
  const handleScrollToSection = (targetId: string) => {
    const target = document.getElementById(targetId);
    if (target) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { immediate: Boolean(prefersReducedMotion) });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      }
    }
  };
  const handleMenuItemSelect = (item: StaggeredMenuItem) => {
    if (item.link.startsWith("/")) {
      window.location.assign(item.link);
      return;
    }
    handleScrollToSection(item.link.replace(/^#/, ""));
  };
  // Scroll back to the very top (Hero)
  const handleScrollToTop = () => {
    handleScrollToSection("hero");
  };

  // Prevent scrolling during active initial loading sequence or open menu state
  useEffect(() => {
    if (isLoading || isMenuOpen) {
      document.body.style.overflow = "hidden";
      lenisRef.current?.stop();
    } else {
      document.body.style.overflow = "unset";
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isLoading, isMenuOpen]);

  useEffect(() => {
    if (isLoading || prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onLenisScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isLoading, prefersReducedMotion]);

  useEffect(() => {
    if (isLoading) return;

    let rafId = 0;
    let pointerX = -100;
    let pointerY = -100;
    let cursorX = -100;
    let cursorY = -100;
    let isLarge = false;

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      const target = event.target instanceof Element ? event.target : null;
      const interactive = Boolean(target?.closest("a, button"));
      if (interactive !== isLarge) {
        isLarge = interactive;
        cursorRef.current?.classList.toggle("is-large", interactive);
      }
    };

    const tick = () => {
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleY(${ratio})`;
      }

      if (!prefersReducedMotion && cursorRef.current) {
        cursorX += (pointerX - cursorX) * 0.2;
        cursorY += (pointerY - cursorY) * 0.2;
        cursorRef.current.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [isLoading, prefersReducedMotion]);

  useEffect(() => {
    document.title = SEO_CONFIG.title;

    const metaPairs: Array<[string, string]> = [
      ["description", SEO_CONFIG.description],
      ["og:title", SEO_CONFIG.title],
      ["og:description", SEO_CONFIG.description],
      ["og:url", SEO_CONFIG.siteUrl],
      ["og:site_name", SEO_CONFIG.siteName],
      ["og:locale", SEO_CONFIG.locale],
      ["twitter:title", SEO_CONFIG.title],
      ["twitter:description", SEO_CONFIG.description],
    ];

    for (const [name, value] of metaPairs) {
      const selector = name.startsWith("og:") || name.startsWith("twitter:")
        ? `meta[property="${name}"]` + `, meta[name="${name}"]`
        : `meta[name="${name}"]`;
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement("meta");
        if (name.startsWith("og:")) {
          element.setAttribute("property", name);
        } else if (name.startsWith("twitter:")) {
          element.setAttribute("name", name);
        } else {
          element.setAttribute("name", name);
        }
        document.head.appendChild(element);
      }
      element.setAttribute("content", value);
    }

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${SEO_CONFIG.siteUrl}/`);

    const existingScript = document.getElementById("dibrab-structured-data");
    const script = document.createElement("script");
    script.id = "dibrab-structured-data";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify([
      WEBSITE_SCHEMA,
      PERSON_SCHEMA,
    ]);

    if (existingScript) {
      existingScript.replaceWith(script);
    } else {
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip select-none bg-[#030304]">

      {/* 1. Loading Preloader Screen */}
      <LoadingScreen 
        onComplete={() => setIsLoading(false)} 
        onExitStart={() => setIsExitingLoader(true)}
      />

      {/* 2. Main Site Contents (Revealed after loading completes) */}
      {(isExitingLoader || !isLoading) && (
        <>
          <EmblemModel />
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
            fadeOnScroll
            zIndex={2}
          />
          <div ref={progressRef} className="studio-progress" aria-hidden="true" />
          <div ref={cursorRef} className="studio-cursor" aria-hidden="true" />
          <header>
            <div className="pointer-events-none fixed top-0 left-0 z-[105] px-[clamp(20px,4vw,56px)] pt-[clamp(20px,4vw,36px)] max-[720px]:p-[20px]">
              <div className="pointer-events-auto">
                <BrandLogo onClick={handleScrollToTop} />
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
              onMenuOpen={() => setIsMenuOpen(true)}
              onMenuClose={() => setIsMenuOpen(false)}
              onItemSelect={handleMenuItemSelect}
            />
          </header>

          <main id="main-content" className="relative">
            <div id="smooth-wrapper">
              <div id="smooth-content">
                <div
                  className={`relative min-h-screen overflow-x-clip pointer-events-auto origin-center text-[#141414] transition-[transform,border-radius] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isMenuOpen ? "scale-[0.94] translate-y-6 rounded-[28px] shadow-2xl" : ""
                  }`}
                  style={{ backgroundColor: "transparent" }}
                >
                  <div className="relative">
                    <HeroSection />
                  </div>
                  <BioSection />
                  <SkillsSection />
                  <ProjectsSection />
                  <ContactSection />
                  <Footer onScrollToTop={handleScrollToTop} />

                  {isMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.4 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5 }}
                      onClick={() => setIsMenuOpen(false)}
                      className="absolute inset-0 z-50 cursor-pointer pointer-events-auto bg-[#0a0a0a]"
                    />
                  )}
                </div>
              </div>
            </div>
          </main>
        </>
      )}
    </div>
  );
}
