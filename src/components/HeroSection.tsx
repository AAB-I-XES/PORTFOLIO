import BlurText from "./BlurText";

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="agency-section agency-hero relative h-screen min-h-[420px] w-full overflow-hidden bg-black"
      aria-label="3D chrome emblem"
    >
      <div className="pointer-events-none absolute inset-x-6 top-[17vh] z-10 mx-auto max-w-7xl md:inset-x-12">
        <BlurText
          text="Creative developer / Guwahati, India"
          className="font-hero-label text-[9px] font-normal not-italic uppercase tracking-[0.3em] text-white/55 sm:text-[10px]"
          delay={25}
        />
        <h1 className="mt-5 max-w-4xl font-hero text-[clamp(2.8rem,8vw,7.2rem)] font-normal not-italic leading-[1.08] tracking-[-0.055em] text-white">
          Digital ideas,
          <br />
          built to move.
        </h1>
      </div>
    </section>
  );
}
