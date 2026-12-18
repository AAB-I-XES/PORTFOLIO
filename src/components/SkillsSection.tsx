import { SKILLS_CATEGORIES } from "../data";

const DISCIPLINE_TINTS = ["#bcd3ff", "#bfe8d8", "#f0d9b5", "#cdbfff"];

function dispatchEmblemHover(tint: string | null, spin: number) {
  window.dispatchEvent(new CustomEvent("emblem-hover", { detail: { tint, spin } }));
}

export default function SkillsSection() {
  return (
    <section
      id="skills"
      aria-label="Capabilities and skills"
      className="agency-section relative w-full px-[clamp(20px,4vw,56px)] py-[14vh] font-[family-name:var(--font-grotesk)] text-[#f1f3f6]"
      onPointerLeave={() => dispatchEmblemHover(null, 0)}
    >
      <h2 className="m-0 mb-14 text-[15px] font-medium text-[#8b95a3]">
        Capabilities
      </h2>

      <div className="space-y-16 md:space-y-20">
        {SKILLS_CATEGORIES.map((category, categoryIndex) => {
          const tint = DISCIPLINE_TINTS[categoryIndex % DISCIPLINE_TINTS.length];
          return (
            <div
              key={category.title}
              className="grid gap-y-6 md:grid-cols-12 md:gap-x-12"
            >
              <div className="md:col-span-5">
                <h3 className="m-0 text-[clamp(26px,3.1vw,44px)] font-bold leading-[1.06] tracking-[-0.04em] text-[#f1f3f6]">
                  {category.title}
                </h3>
                <p className="mt-3 max-w-[34ch] text-[15px] leading-[1.55] text-[#8b95a3]">
                  {category.description}
                </p>
              </div>

              <ul className="group/list m-0 list-none p-0 md:col-span-7">
                {category.skills.map((skill, skillIndex) => (
                  <li
                    key={skill.name}
                    onPointerEnter={() =>
                      dispatchEmblemHover(tint, (categoryIndex + 1) * 0.4 + skillIndex * 0.15)
                    }
                    className="flex flex-col gap-1.5 border-t border-[#f1f3f6]/12 py-5 transition-[padding,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] last:border-b last:border-[#f1f3f6]/12 group-hover/list:opacity-40 hover:!pl-3 hover:!opacity-100 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
                  >
                    <span className="shrink-0 text-[16px] font-medium tracking-[-0.015em] text-[#f1f3f6]">
                      {skill.name}
                    </span>
                    <span className="max-w-[42ch] text-[14px] leading-[1.5] text-[#8b95a3] sm:text-right">
                      {skill.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}