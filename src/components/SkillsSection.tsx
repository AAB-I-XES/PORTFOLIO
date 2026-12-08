import { SKILLS_CATEGORIES } from "../data";
import ScrollFloat from "./ScrollFloat";

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="agency-section relative isolate w-full overflow-hidden border-t border-white/10 bg-[#101318] px-6 py-28 text-[#f3f3ee] md:px-12 md:py-32"
    >
      <header className="relative mx-auto mb-16 flex w-full max-w-7xl items-end justify-between border-b border-white/15 pb-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-white">
            03 / Capabilities
          </span>
          <ScrollFloat containerClassName="mt-4 max-w-2xl font-display text-4xl tracking-tight sm:text-5xl">
            A toolkit for ideas that move.
          </ScrollFloat>
        </div>
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-white/35 md:block">
          Skills &amp; practice
        </span>
      </header>

      <div className="mx-auto grid w-full max-w-7xl gap-x-14 gap-y-16 md:grid-cols-2 xl:grid-cols-3">
        {SKILLS_CATEGORIES.map((category, categoryIndex) => (
          <article key={category.title}>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
              Discipline 0{categoryIndex + 1}
            </p>
            <h3 className="mt-3 font-display text-2xl leading-tight text-white sm:text-3xl">
              {category.title}
            </h3>
            <p className="mt-4 text-sm leading-6 text-white/55">{category.description}</p>
            <ul className="mt-7">
              {category.skills.map((skill) => (
                <li key={skill.name} className="border-t border-white/15 py-4">
                  <h4 className="text-base text-white">{skill.name}</h4>
                  <p className="mt-2 text-sm leading-6 text-white/55">{skill.description}</p>
                  <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">
                    {skill.level > 0 ? `Level ${skill.level} of 5` : "Exploring"}
                  </p>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}