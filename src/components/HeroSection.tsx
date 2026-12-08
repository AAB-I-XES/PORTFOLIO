import EmblemModel from "./EmblemModel";

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="agency-section agency-hero relative h-screen min-h-[420px] w-full overflow-hidden bg-black"
      aria-label="3D chrome emblem"
    >
      <EmblemModel />
      <div className="pointer-events-none absolute inset-x-6 top-[17vh] z-10 mx-auto max-w-7xl md:inset-x-12">
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/55 sm:text-[10px]">
          Creative developer / Guwahati, India
        </p>
        <h1 className="mt-5 max-w-4xl font-sans text-[clamp(2.8rem,8vw,7.2rem)] font-normal leading-[0.88] tracking-[-0.075em] text-white">
          Digital ideas,
          <br />
          built to move.
        </h1>
      </div>
    </section>
  );
}
