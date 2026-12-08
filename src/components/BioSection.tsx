import { useEffect, useMemo, useRef } from "react";

const ABOUT_STATEMENT =
  "Some people build. Some people draw. I never saw the point of choosing. I’m a creative developer and illustrator from Assam, making polished web and mobile experiences, visual interfaces and open source projects.";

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
      const top = section.getBoundingClientRect().top;
      const height = section.offsetHeight;
      const maxScroll = Math.max(1, height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -top / maxScroll));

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
      className="agency-section relative h-[260vh] w-full px-[clamp(20px,4vw,56px)] text-[#f1f3f6]"
    >
      <div className="sticky top-0 flex h-screen min-h-[100svh] items-center">
        <p className="m-0 max-w-[21em] font-[family-name:var(--font-grotesk)] text-[clamp(20px,2.9vw,46px)] font-extrabold leading-[1.08] tracking-[-0.025em] uppercase text-[#f1f3f6] drop-shadow-[0_2px_20px_rgba(0,0,0,0.85)]">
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
      </div>
    </section>
  );
}
