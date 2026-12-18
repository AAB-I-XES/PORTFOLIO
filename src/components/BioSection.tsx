import { useEffect, useMemo, useRef } from "react";

const ABOUT_STATEMENT =
  "Some people wire circuits. Some people ship software. As an ECE student from Assam, I bridge both — building electronics, robotics, and IoT cloud systems equally alongside web platforms, AI workflows, and Android apps.";

export default function BioSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const words = useMemo(() => ABOUT_STATEMENT.split(" "), []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      wordsRef.current.forEach((word) => {
        if (word) word.style.opacity = "1";
      });
      return;
    }

    let frameId = 0;
    const update = () => {
      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const isDesktop = window.innerWidth >= 1024;
      const progress = isDesktop
        ? Math.max(0, Math.min(1, -rect.top / Math.max(1, section.offsetHeight - viewportHeight)))
        : Math.max(
            0,
            Math.min(1, (viewportHeight * 0.85 - rect.top) / Math.max(1, rect.height * 0.45)),
          );

      wordsRef.current.forEach((word, index) => {
        if (!word) return;
        const wordReveal = Math.max(0, Math.min(1, progress * (words.length + 5) * 1.05 - index));
        word.style.opacity = (0.14 + 0.86 * wordReveal).toFixed(2);
      });

      frameId = window.requestAnimationFrame(update);
    };

    frameId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frameId);
  }, [words.length]);

  return (
    <section
      ref={sectionRef}
      id="bio"
      aria-label="About Dibyajyoti Rabha"
      className="agency-section relative w-full px-[clamp(20px,4vw,56px)] py-[12vh] text-[#f1f3f6] lg:h-[260vh] lg:py-0"
    >
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:min-h-[100svh] lg:items-center">
        <div className="w-full max-w-[66ch]">
          <p className="m-0 mb-5 font-[family-name:var(--font-grotesk)] text-[13px] font-medium tracking-[0.06em] text-[#8b95a3]">
            About · B.Tech ECE · Assam Skill University
          </p>

          <p className="m-0 max-w-[22em] font-[family-name:var(--font-grotesk)] text-[clamp(20px,2.85vw,45px)] font-extrabold leading-[1.08] tracking-[-0.025em] uppercase text-[#f1f3f6] drop-shadow-[0_2px_20px_rgba(0,0,0,0.85)]">
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                <span
                  ref={(element) => {
                    wordsRef.current[index] = element;
                  }}
                  className="inline-block opacity-[0.14] transition-opacity duration-200"
                >
                  {word}
                </span>
                {index < words.length - 1 ? " " : ""}
              </span>
            ))}
          </p>

          <div className="mt-10 grid max-w-[54ch] gap-6 border-t border-[#f1f3f6]/12 pt-6 font-[family-name:var(--font-grotesk)] sm:grid-cols-2">
            <div>
              <p className="m-0 text-[11px] font-medium tracking-[0.08em] text-[#8b95a3]">
                Hardware &amp; Cloud
              </p>
              <p className="mt-1.5 mb-0 text-[14px] font-semibold tracking-[0.02em] text-[#f1f3f6]">
                Electronics · Robotics · IoT &amp; Cloud
              </p>
            </div>
            <div>
              <p className="m-0 text-[11px] font-medium tracking-[0.08em] text-[#8b95a3]">
                Software &amp; Intelligence
              </p>
              <p className="mt-1.5 mb-0 text-[14px] font-semibold tracking-[0.02em] text-[#f1f3f6]">
                Web Engineering · AI · Android Apps
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
