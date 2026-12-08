import { BIO_SUMMARY } from "../data";
import ScrollFloat from "./ScrollFloat";

export default function BioSection() {
  return (
    <section
      id="bio"
      className="agency-section relative isolate flex min-h-screen w-full flex-col justify-center overflow-hidden border-t border-white/10 bg-[#0b0d10] px-6 py-28 text-[#f3f3ee] md:px-12 md:py-32"
    >
      <header className="mx-auto mb-16 flex w-full max-w-7xl items-end justify-between border-b border-white/15 pb-6">
        <div>
          <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-white">
            02 / About
          </span>
          <p className="mt-2 text-sm text-white/45">A little context</p>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
          Guwahati, India
        </span>
      </header>

      <article className="mx-auto w-full max-w-7xl">
        <p className="mb-5 font-mono text-xs uppercase tracking-[0.22em] text-white/45">
          Engineering meets expression
        </p>
        <ScrollFloat containerClassName="mb-10 max-w-4xl font-display text-4xl leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">
          I build useful things with a human point of view.
        </ScrollFloat>
        <div className="grid gap-8 border-t border-white/15 pt-8 lg:grid-cols-2 lg:gap-16">
          <p className="text-base leading-8 text-white/70 sm:text-lg">{BIO_SUMMARY.intro}</p>
          <p className="text-base leading-8 text-white/70 sm:text-lg">{BIO_SUMMARY.detailedBio}</p>
        </div>
        <dl className="mt-14 grid gap-6 border-y border-white/15 py-6 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Based in</dt>
            <dd className="mt-2 text-sm text-white/80">Assam, India</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Practice</dt>
            <dd className="mt-2 text-sm text-white/80">Identity, illustration, development</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Focus</dt>
            <dd className="mt-2 text-sm text-white/80">Useful digital experiences</dd>
          </div>
        </dl>
      </article>
    </section>
  );
}
