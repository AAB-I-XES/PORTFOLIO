import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

const HERO_NAME = "Dibyajyoti Rabha";

export default function HeroSection() {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const chars = title.querySelectorAll<HTMLElement>(".hero-char-inner");
    const ctx = gsap.context(() => {
      gsap.from(chars, {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.035,
        ease: "power4.out",
        delay: 0.35,
      });
    }, title);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      className="agency-section agency-hero relative flex h-screen min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-transparent px-[clamp(20px,4vw,56px)] pb-[clamp(16px,3vh,36px)] mix-blend-difference"
      aria-label="Dibyajyoti Rabha — 3D chrome emblem"
    >
      <div className="pointer-events-none relative w-full">
        <div className="mb-[clamp(8px,2vh,22px)] flex items-end justify-between font-[family-name:var(--font-grotesk)] text-[15px] leading-[1.4] text-[#8b95a3] sm:text-[17px]">
          <span>
            Creative developer
            <br />
            and illustrator
          </span>
          <span>Scroll</span>
        </div>

        <h1
          ref={titleRef}
          aria-label={HERO_NAME}
          className="m-0 font-[family-name:var(--font-grotesk)] text-[clamp(36px,10.4vw,190px)] font-bold leading-[0.88] tracking-[-0.055em] whitespace-nowrap text-white max-[760px]:text-[11vw]"
        >
          <span className="sr-only">{HERO_NAME}</span>
          <span aria-hidden="true">
            {Array.from(HERO_NAME).map((char, index) =>
              char === " " ? (
                " "
              ) : (
                <span
                  key={`${char}-${index}`}
                  className="inline-block overflow-hidden pb-[0.06em] align-top"
                >
                  <span className="hero-char-inner inline-block">{char}</span>
                </span>
              ),
            )}
          </span>
        </h1>
      </div>
    </section>
  );
}
