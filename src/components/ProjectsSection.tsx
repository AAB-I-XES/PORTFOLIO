import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Folder, { type FolderItem } from "./Folder";
import type { Project } from "../types";

type CategoryId = "web" | "mobile" | "systems" | "forks";
type ActiveFilter = CategoryId | "all";

interface GitHubRepository {
  name: string;
  fork: boolean;
  created_at: string;
  language: string | null;
  description: string | null;
  topics: string[];
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
}

interface FolderCategory {
  id: CategoryId;
  label: string;
  subtitle: string;
  folderColor: string;
  tint: string;
  previewItems: FolderItem[];
}

const ROW_TINTS = ["#bcd3ff", "#f0d9b5", "#cdbfff", "#bfe8d8", "#ffc9c0"];

const CATEGORIES: FolderCategory[] = [
  {
    id: "web",
    label: "Web & UI",
    subtitle: "Interactive sites, audio & product tools",
    folderColor: "#384252",
    tint: "#bcd3ff",
    previewItems: [
      { title: "piannaa", description: "TypeScript / Audio" },
      { title: "LUMINIANO", description: "Creative Web" },
      { title: "NATURIO", description: "Visual Experience" },
      { title: "loan-LEDGER", description: "Fintech / Web App" },
      { title: "PORTFOLIO", description: "Web / Three.js" },
    ],
  },
  {
    id: "mobile",
    label: "Mobile",
    subtitle: "Native Android, Kotlin & Compose apps",
    folderColor: "#423d36",
    tint: "#f0d9b5",
    previewItems: [
      { title: "HARMONIC", description: "Kotlin / Android" },
      { title: "DOSEFLOW", description: "Health / Mobile" },
      { title: "JOBEX", description: "Mobile Product" },
      { title: "MUSU", description: "Android / Audio" },
    ],
  },
  {
    id: "systems",
    label: "Systems",
    subtitle: "Architecture, networking & low-level",
    folderColor: "#3c384b",
    tint: "#cdbfff",
    previewItems: [
      { title: "COREDib", description: "Systems / Modules" },
      { title: "MESHCONNECT", description: "Networking" },
      { title: "PX3115", description: "Controller / Code" },
      { title: "practicing-c", description: "C & C++ Studies" },
    ],
  },
  {
    id: "forks",
    label: "Open Source",
    subtitle: "Kernel, framework & upstream forks",
    folderColor: "#33433f",
    tint: "#bfe8d8",
    previewItems: [
      { title: "compose-multiplatform", description: "Kotlin / UI" },
      { title: "linux", description: "C / Kernel" },
      { title: "nowinandroid", description: "Android Sample" },
      { title: "kotlin", description: "Language Fork" },
    ],
  },
];

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: "harmonic",
    title: "HARMONIC",
    category: "Kotlin / Android",
    description: "An open-source music streaming and audio management application built natively with Kotlin.",
    tags: ["Kotlin", "Android", "Audio", "ExoPlayer"],
    role: "Creator & Maintainer",
    year: "2026",
    color: "pink",
    accentColor: "#ffffff",
    isFeatured: true,
    htmlUrl: "https://github.com/AAB-I-XES/HARMONIC",
    stars: 1,
    forks: 0,
    isFork: false,
  },
  {
    id: "piannaa",
    title: "piannaa",
    category: "TypeScript / Audio",
    description: "An interactive digital piano interface built with lightweight audio synthesis and a visual-first layout.",
    tags: ["TypeScript", "Web Audio API", "SVG"],
    role: "Creator & Maintainer",
    year: "2026",
    color: "beige",
    accentColor: "#b8b8b8",
    isFeatured: true,
    htmlUrl: "https://github.com/AAB-I-XES/piannaa",
    stars: 0,
    forks: 0,
    isFork: false,
  },
  {
    id: "luminiano",
    title: "LUMINIANO",
    category: "Creative Web / Interactive",
    description: "An expressive web experience blending interactive motion, visual design, and modern frontend architecture.",
    tags: ["TypeScript", "React", "Motion"],
    role: "Creator & Maintainer",
    year: "2026",
    color: "white",
    accentColor: "#d0d0d0",
    isFeatured: true,
    htmlUrl: "https://github.com/AAB-I-XES/LUMINIANO",
    stars: 0,
    forks: 0,
    isFork: false,
  },
  {
    id: "doseflow",
    title: "DOSEFLOW",
    category: "Health / Mobile & Web",
    description: "A structured dosage tracking and routine companion built around clarity, calm typography, and reliability.",
    tags: ["Kotlin", "Android", "UI Systems"],
    role: "Creator & Maintainer",
    year: "2026",
    color: "dark",
    accentColor: "#a0a0a0",
    isFeatured: true,
    htmlUrl: "https://github.com/AAB-I-XES/DOSEFLOW",
    stars: 0,
    forks: 0,
    isFork: false,
  },
  {
    id: "naturio",
    title: "NATURIO",
    category: "Web / Visual Experience",
    description: "A nature-inspired digital showcase exploring organic layout rhythm and atmospheric storytelling.",
    tags: ["React", "CSS", "Illustration"],
    role: "Creator & Maintainer",
    year: "2026",
    color: "beige",
    accentColor: "#c0c0c0",
    isFeatured: true,
    htmlUrl: "https://github.com/AAB-I-XES/NATURIO",
    stars: 0,
    forks: 0,
    isFork: false,
  },
  {
    id: "coredib",
    title: "COREDib",
    category: "Systems / Architecture",
    description: "Core experimental utilities, creative prototypes, and foundational architectural modules.",
    tags: ["Engineering", "Systems", "Architecture"],
    role: "Creator & Maintainer",
    year: "2026",
    color: "dark",
    accentColor: "#909090",
    isFeatured: true,
    htmlUrl: "https://github.com/AAB-I-XES/COREDib",
    stars: 0,
    forks: 0,
    isFork: false,
  },
  {
    id: "loan-ledger",
    title: "loan-LEDGER",
    category: "Fintech / Web App",
    description: "A clean ledger and repayment tracking interface designed for fast entries and clear financial summaries.",
    tags: ["TypeScript", "Finance", "UX"],
    role: "Creator & Maintainer",
    year: "2026",
    color: "white",
    accentColor: "#d0d0d0",
    isFeatured: false,
    htmlUrl: "https://github.com/AAB-I-XES/loan-LEDGER",
    stars: 0,
    forks: 0,
    isFork: false,
  },
  {
    id: "meshconnect",
    title: "MESHCONNECT",
    category: "Networking / Prototype",
    description: "Peer-oriented connectivity prototype exploring resilient local communication and visual topology.",
    tags: ["Networking", "Systems", "Prototype"],
    role: "Creator & Maintainer",
    year: "2026",
    color: "pink",
    accentColor: "#ffffff",
    isFeatured: false,
    htmlUrl: "https://github.com/AAB-I-XES/MESHCONNECT",
    stars: 0,
    forks: 0,
    isFork: false,
  },
  {
    id: "compose-multiplatform",
    title: "compose-multiplatform",
    category: "Kotlin / UI framework",
    description: "A development fork for exploring declarative UI across Android, iOS, desktop, and web.",
    tags: ["Kotlin", "Compose", "Multiplatform"],
    role: "Contributor · Fork",
    year: "2026",
    color: "white",
    accentColor: "#a0a0a0",
    htmlUrl: "https://github.com/AAB-I-XES/compose-multiplatform",
    stars: 0,
    forks: 0,
    isFork: true,
  },
  {
    id: "linux",
    title: "linux",
    category: "C / Systems",
    description: "A personal development environment for exploring systems programming, drivers, and kernel mechanics.",
    tags: ["C", "Linux", "Systems"],
    role: "Contributor · Fork",
    year: "2026",
    color: "dark",
    accentColor: "#707070",
    htmlUrl: "https://github.com/AAB-I-XES/linux",
    stars: 0,
    forks: 0,
    isFork: true,
  },
  {
    id: "nowinandroid",
    title: "nowinandroid",
    category: "Kotlin / Android",
    description: "A fork of Google's Android sample app for studying modern development practices and Compose UI.",
    tags: ["Kotlin", "Android", "Compose", "Hilt"],
    role: "Contributor · Fork",
    year: "2026",
    color: "pink",
    accentColor: "#b8b8b8",
    htmlUrl: "https://github.com/AAB-I-XES/nowinandroid",
    stars: 0,
    forks: 0,
    isFork: true,
  },
];

function classifyProject(project: Project): CategoryId {
  if (project.isFork) return "forks";

  const haystack = `${project.title} ${project.category} ${project.tags.join(" ")}`.toLowerCase();

  if (
    /(kotlin|android|compose|flutter|dart|swift|mobile|harmonic|doseflow|musu|jobex|mcare)/.test(
      haystack,
    )
  ) {
    return "mobile";
  }

  if (
    /(\bc\b|\bc\+\+\b|rust|shell|bash|assembly|makefile|coredib|mesh|px3115|pux|arch|ryoku|system|controller|kernel|network|practicing-c)/.test(
      haystack,
    )
  ) {
    return "systems";
  }

  return "web";
}

function isRepository(value: unknown): value is GitHubRepository {
  if (!value || typeof value !== "object") return false;
  const repo = value as Record<string, unknown>;
  return typeof repo.name === "string"
    && typeof repo.fork === "boolean"
    && typeof repo.created_at === "string"
    && (typeof repo.language === "string" || repo.language === null)
    && (typeof repo.description === "string" || repo.description === null)
    && typeof repo.html_url === "string"
    && (typeof repo.homepage === "string" || repo.homepage === null)
    && typeof repo.stargazers_count === "number"
    && typeof repo.forks_count === "number"
    && Array.isArray(repo.topics)
    && repo.topics.every((topic) => typeof topic === "string");
}

function mapRepository(repo: GitHubRepository, index: number): Project {
  const isFork = repo.fork;
  const colors: Project["color"][] = ["pink", "beige", "white", "dark"];
  const category = repo.language ? `${repo.language} repository` : "Open-source repository";

  return {
    id: repo.name.toLowerCase(),
    title: repo.name,
    category: isFork ? `${category} · Fork` : category,
    description: repo.description || `Open-source work from the ${repo.name} repository.`,
    tags: repo.topics.length > 0
      ? repo.topics
      : [repo.language || "Software", isFork ? "Fork" : "Original"],
    role: isFork ? "Contributor · Fork" : "Creator & Maintainer",
    year: new Date(repo.created_at).getFullYear().toString(),
    color: colors[index % colors.length] ?? "dark",
    accentColor: ["#ffffff", "#d0d0d0", "#a0a0a0", "#707070"][index % 4] ?? "#ffffff",
    isFeatured: !isFork && repo.stargazers_count > 0,
    htmlUrl: repo.html_url,
    homepage: repo.homepage || undefined,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    isFork,
  };
}

function dispatchEmblemHover(tint: string | null, spin: number) {
  window.dispatchEvent(new CustomEvent("emblem-hover", { detail: { tint, spin } }));
}

export default function ProjectsSection() {
  const [openCategory, setOpenCategory] = useState<CategoryId | null>(null);
  const [activeFilter, setActiveFilter] = useState<ActiveFilter | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const isMountedRef = useRef(true);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      dispatchEmblemHover(null, 0);
    };
  }, []);

  async function loadProjects() {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    setIsLoading(true);

    try {
      const response = await fetch("https://api.github.com/users/AAB-I-XES/repos?sort=pushed&per_page=100");
      if (!response.ok) throw new Error(`GitHub API returned status ${response.status}`);
      const payload: unknown = await response.json();
      if (!Array.isArray(payload)) throw new Error("GitHub API returned an invalid repository list");

      const repositories = payload.filter(isRepository);
      if (repositories.length !== payload.length) {
        throw new Error("GitHub API returned an invalid repository entry");
      }

      const projectsFromGitHub = repositories
        .filter((repo) => repo.name.toLowerCase() !== "about")
        .map(mapRepository)
        .sort((left, right) => {
          if (left.isFork === right.isFork) return (right.stars ?? 0) - (left.stars ?? 0);
          return left.isFork ? 1 : -1;
        });

      if (isMountedRef.current) {
        setProjects(projectsFromGitHub);
      }
    } catch (error) {
      console.warn("Unable to load GitHub repositories; showing the cached project list.", error);
      if (isMountedRef.current) {
        setProjects(FALLBACK_PROJECTS);
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }

  const projectsByCategory = useMemo(() => {
    const grouped: Record<CategoryId, Project[]> = {
      web: [],
      mobile: [],
      systems: [],
      forks: [],
    };
    projects.forEach((project) => {
      grouped[classifyProject(project)].push(project);
    });
    return grouped;
  }, [projects]);

  const handleFolderToggle = (categoryId: CategoryId, nextOpen: boolean) => {
    if (nextOpen) {
      setOpenCategory(categoryId);
      setActiveFilter(categoryId);
      setExpandedId(null);
      void loadProjects();
    } else {
      setOpenCategory(null);
      setActiveFilter(null);
      setExpandedId(null);
      dispatchEmblemHover(null, 0);
    }
  };

  const handleFolderItemClick = (categoryId: CategoryId, item: FolderItem) => {
    setOpenCategory(categoryId);
    setActiveFilter(categoryId);
    if (typeof item === "object" && item !== null && "title" in item && item.title) {
      const match = projects.find((project) => project.title === item.title);
      if (match) {
        setExpandedId(match.id);
      }
    }
  };

  const displayedProjects = useMemo(() => {
    if (!activeFilter) return [];
    if (activeFilter === "all") return projects;
    return projectsByCategory[activeFilter];
  }, [activeFilter, projects, projectsByCategory]);

  const isRevealed = openCategory !== null || activeFilter === "all";

  return (
    <section
      id="projects"
      aria-label="Selected work"
      className="agency-section relative w-full px-[clamp(20px,4vw,56px)] pt-[14vh] pb-[18vh] font-[family-name:var(--font-grotesk)] text-[#f1f3f6]"
    >
      <header className="mb-12 flex flex-wrap items-baseline justify-between gap-6">
        <h2 className="m-0 text-[15px] font-medium text-[#8b95a3]">
          What comes out of it
        </h2>
        <a
          href="/projects"
          className="text-[13px] font-medium text-[#8b95a3] transition hover:text-[#f1f3f6]"
        >
          Open project index ↗
        </a>

        {projects.length > 0 && isRevealed && (
          <nav aria-label="Filter project categories" className="flex flex-wrap gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => {
                setActiveFilter("all");
                setOpenCategory(null);
                setExpandedId(null);
              }}
              aria-pressed={activeFilter === "all"}
              className={`border-b py-1 text-[14px] font-medium transition ${
                activeFilter === "all"
                  ? "border-[#f1f3f6] text-[#f1f3f6]"
                  : "border-transparent text-[#8b95a3] hover:text-[#f1f3f6]"
              }`}
            >
              Everything
              <span className="ml-1.5 tabular-nums opacity-60">{projects.length}</span>
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  setOpenCategory(category.id);
                  setActiveFilter(category.id);
                  setExpandedId(null);
                }}
                aria-pressed={activeFilter === category.id}
                className={`border-b py-1 text-[14px] font-medium transition ${
                  activeFilter === category.id
                    ? "border-[#f1f3f6] text-[#f1f3f6]"
                    : "border-transparent text-[#8b95a3] hover:text-[#f1f3f6]"
                }`}
              >
                {category.label}
                <span className="ml-1.5 tabular-nums opacity-60">
                  {projectsByCategory[category.id].length}
                </span>
              </button>
            ))}
          </nav>
        )}
      </header>

      <div className="grid grid-cols-1 gap-x-8 gap-y-16 pt-20 pb-8 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((category, index) => {
          const categoryProjects = projectsByCategory[category.id];
          const items: FolderItem[] =
            categoryProjects.length > 0
              ? categoryProjects.slice(0, 8).map((project) => ({
                  title: project.title,
                  description: project.category,
                }))
              : category.previewItems;
          const isOpen = openCategory === category.id;

          return (
            <div
              key={category.id}
              className="flex flex-col items-center text-center"
              onPointerEnter={() => dispatchEmblemHover(category.tint, (index + 1) * 0.45)}
              onPointerLeave={() => {
                if (!isOpen) dispatchEmblemHover(null, 0);
              }}
            >
              <Folder
                label={category.label}
                items={items}
                open={isOpen}
                onOpenChange={(nextOpen) => handleFolderToggle(category.id, nextOpen)}
                onItemClick={(item) => handleFolderItemClick(category.id, item)}
                closeOnOutsideClick={false}
                color={category.folderColor}
                paperColor="#f1f3f6"
                theme="dark"
                size={0.96}
                tabPosition="right"
              />
              <span className="mt-5 text-[14px] font-medium text-[#f1f3f6]">
                {category.label}
                {projects.length > 0 && (
                  <span className="ml-2 text-[#8b95a3] tabular-nums">
                    ({categoryProjects.length})
                  </span>
                )}
              </span>
              <span className="mt-1 max-w-[24ch] text-[13px] leading-[1.4] text-[#8b95a3]">
                {category.subtitle}
              </span>
            </div>
          );
        })}
      </div>

      {!isRevealed && (
        <p className="mt-4 text-center text-[13px] tracking-[0.02em] text-[#8b95a3]">
          Click any category folder to load and view projects
        </p>
      )}

      <AnimatePresence initial={false}>
        {isRevealed && (
          <motion.div
            key={`projects-${activeFilter ?? "open"}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10"
          >
            {displayedProjects.length > 0 ? (
              <ul
                className="group/rows m-0 list-none p-0"
                onPointerLeave={() => dispatchEmblemHover(null, 0)}
              >
                {displayedProjects.map((project, index) => {
                  const isExpanded = expandedId === project.id;
                  const tint = ROW_TINTS[index % ROW_TINTS.length];
                  return (
                    <li
                      key={project.id}
                      className="overflow-hidden border-t border-[#f1f3f6]/12 last:border-b last:border-[#f1f3f6]/12"
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onPointerEnter={() => dispatchEmblemHover(tint, (index + 1) * 0.6)}
                        onFocus={() => dispatchEmblemHover(tint, (index + 1) * 0.6)}
                        onClick={() => setExpandedId(isExpanded ? null : project.id)}
                        className="flex w-full cursor-pointer items-baseline justify-between gap-6 py-[clamp(14px,2.4vw,30px)] text-left transition-[padding,opacity] duration-[450ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/rows:opacity-35 hover:!pl-[clamp(10px,2vw,28px)] hover:!opacity-100 focus-visible:outline-none"
                      >
                        <b className="text-[clamp(24px,5.2vw,84px)] font-extrabold leading-none tracking-[-0.04em] uppercase text-[#f1f3f6]">
                          {project.title}
                        </b>
                        <span className="max-w-[28ch] text-right text-[15px] leading-[1.45] text-[#8b95a3] max-[760px]:hidden">
                          {project.category}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="grid gap-6 border-t border-[#f1f3f6]/10 pt-5 pb-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                          <div>
                            <p className="max-w-2xl text-[16px] leading-[1.6] text-[#f1f3f6]/85">
                              {project.description}
                            </p>
                            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#8b95a3]">
                              <span>{project.year}</span>
                              <span>{project.role}</span>
                              <span>{project.tags.join(" · ")}</span>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-5 text-[15px] font-medium">
                            {project.htmlUrl && (
                              <a
                                href={project.htmlUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="border-b border-[#f1f3f6]/40 pb-1 text-[#f1f3f6] transition hover:border-[#f1f3f6]"
                              >
                                Repository ↗
                              </a>
                            )}
                            {project.homepage && (
                              <a
                                href={project.homepage}
                                target="_blank"
                                rel="noreferrer"
                                className="border-b border-[#8b95a3]/50 pb-1 text-[#8b95a3] transition hover:border-[#f1f3f6] hover:text-[#f1f3f6]"
                              >
                                Live site ↗
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-12 text-center text-[15px] text-[#8b95a3]">
                {isLoading ? "Loading projects…" : "No projects in this folder yet."}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
