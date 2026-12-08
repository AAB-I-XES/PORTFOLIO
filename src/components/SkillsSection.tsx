import { SKILLS_CATEGORIES } from "../data";

export default function SkillsSection() {
  return (
    <section
      id="skills"
      aria-label="Capabilities and skills"
      className="agency-section relative w-full px-[clamp(20px,4vw,56px)] py-[12vh] font-[family-name:var(--font-grotesk)] text-[#f1f3f6]"
    >
      <header className="mb-10 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#f1f3f6]/12 pb-5">
        <h2 className="m-0 text-[15px] font-medium text-[#8b95a3]">Capabilities</h2>
        <span className="text-[14px] text-[#8b95a3]">Engineering, interfaces &amp; illustration</span>
      </header>

      <div className="grid gap-y-16 lg:grid-cols-3 lg:gap-x-12">
        {SKILLS_CATEGORIES.map((category, categoryIndex) => (
          <article key={category.title} className="flex flex-col">
            <div className="mb-6">
              <span className="text-[13px] font-medium tabular-nums text-[#8b95a3]">
                0{categoryIndex + 1}
              </span>
              <h3 className="mt-2 text-[clamp(24px,2.5vw,34px)] font-bold leading-[1.06] tracking-[-0.035em] text-[#f1f3f6]">
                {category.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.55] text-[#8b95a3]">
                {category.description}
              </p>
            </div>

            <ul className="mt-auto">
              {category.skills.map((skill, skillIndex) => (
                <li
                  key={skill.name}
                  className={`border-t border-[#f1f3f6]/12 py-4 ${
                    skillIndex === category.skills.length - 1 ? "border-b border-[#f1f3f6]/12" : ""
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h4 className="text-[16px] font-medium text-[#f1f3f6]">{skill.name}</h4>
                    <span className="shrink-0 text-[12px] tabular-nums text-[#8b95a3]">
                      {skill.level > 0 ? `${skill.level}/5` : "Exploring"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-[1.5] text-[#8b95a3]">
                    {skill.description}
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