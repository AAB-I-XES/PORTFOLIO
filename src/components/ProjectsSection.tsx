import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Folder, { type FolderItem } from "./Folder";
import type { Project } from "../types";

type ProjectFilter = "all" | "originals" | "forks";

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

const ROW_TINTS = ["#bcd3ff", "#f0d9b5", "#cdbfff", "#bfe8d8", "#ffc9c0"];
const INITIAL_VISIBLE_COUNT = 6;

const FALLBACK_PROJECTS: Project[] = [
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
    tags: ["TypeScript", "UI Systems", "Product"],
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
    tags: ["Engineering", "Architecture", "Tools"],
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

const FOLDER_PREVIEW_ITEMS: FolderItem[] = FALLBACK_PROJECTS.slice(0, 6).map((project) => ({
  title: project.title,
  description: project.category,
}));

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
  const [isFolderOpen, setIsFolderOpen] = useState(false);
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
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
      const response = await fetch("https://api.github.com/users/AAB-I-XES/repos?sort=pushed&per_page=30");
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

  const handleFolderOpenChange = (nextOpen: boolean) => {
    setIsFolderOpen(nextOpen);
    if (nextOpen) {
      void loadProjects();
    } else {
      dispatchEmblemHover(null, 0);
    }
  };

  const folderItems = useMemo<FolderItem[]>(() => {
    if (projects.length === 0) return FOLDER_PREVIEW_ITEMS;
    return projects.slice(0, 6).map((project) => ({
      title: project.title,
      description: project.category,
    }));
  }, [projects]);

  const handleFolderItemClick = (item: FolderItem) => {
    if (typeof item === "object" && item !== null && "title" in item && item.title) {
      const match = projects.find((project) => project.title === item.title);
      if (match) {
        setFilter("all");
        setExpandedId(match.id);
        const matchIndex = projects.findIndex((project) => project.id === match.id);
        if (matchIndex >= INITIAL_VISIBLE_COUNT) {
          setShowAll(true);
        }
      }
    }
  };

  const filteredProjects = useMemo(
    () =>
      projects.filter((project) => {
        if (filter === "originals") return !project.isFork;
        if (filter === "forks") return project.isFork;
        return true;
      }),
    [filter, projects],
  );

  const visibleProjects = useMemo(
    () => (showAll ? filteredProjects : filteredProjects.slice(0, INITIAL_VISIBLE_COUNT)),
    [filteredProjects, showAll],
  );

  const filterOptions: { id: ProjectFilter; label: string }[] = [
    { id: "all", label: "Everything" },
    { id: "originals", label: "Originals" },
    { id: "forks", label: "Forks" },
  ];

  return (
    <section
      id="projects"
      aria-label="Selected work"
      className="agency-section relative w-full px-[clamp(20px,4vw,56px)] pt-[14vh] pb-[18vh] font-[family-name:var(--font-grotesk)] text-[#f1f3f6]"
    >
      <header className="mb-10 flex flex-wrap items-baseline justify-between gap-6">
        <h2 className="m-0 text-[15px] font-medium text-[#8b95a3]">
          What comes out of it
        </h2>

        {isFolderOpen && projects.length > 0 && (
          <nav aria-label="Filter projects" className="flex flex-wrap gap-x-6 gap-y-2">
            {filterOptions.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setFilter(id);
                  setExpandedId(null);
                  setShowAll(false);
                }}
                aria-pressed={filter === id}
                className={`border-b py-1 text-[14px] font-medium transition ${
                  filter === id
                    ? "border-[#f1f3f6] text-[#f1f3f6]"
                    : "border-transparent text-[#8b95a3] hover:text-[#f1f3f6]"
                }`}
              >
                {label}
                <span className="ml-1.5 tabular-nums opacity-60">
                  {id === "all"
                    ? projects.length
                    : projects.filter((project) => (id === "forks" ? project.isFork : !project.isFork)).length}
                </span>
              </button>
            ))}
          </nav>
        )}
      </header>

      <div className="flex flex-col items-center justify-center pt-20 pb-12">
        <Folder
          label="Projects"
          items={folderItems}
          open={isFolderOpen}
          onOpenChange={handleFolderOpenChange}
          onItemClick={handleFolderItemClick}
          closeOnOutsideClick={false}
          color="#3a4352"
          paperColor="#f1f3f6"
          theme="dark"
          size={1.2}
          tabPosition="right"
        />
        <p className="mt-7 text-[13px] tracking-[0.02em] text-[#8b95a3]">
          {isFolderOpen ? "Click a card or browse below · Click folder to close" : "Click folder to open projects"}
        </p>
      </div>

      <AnimatePresence initial={false}>
        {isFolderOpen && (
          <motion.div
            key="projects-list"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6"
          >
            {visibleProjects.length > 0 ? (
              <>
                <ul
                  className="group/rows m-0 list-none p-0"
                  onPointerLeave={() => dispatchEmblemHover(null, 0)}
                >
                  {visibleProjects.map((project, index) => {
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
                          <b className="text-[clamp(30px,6.2vw,98px)] font-bold leading-none tracking-[-0.045em] text-[#f1f3f6]">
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

                {filteredProjects.length > INITIAL_VISIBLE_COUNT && (
                  <div className="mt-8 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowAll((prev) => !prev)}
                      className="border-b border-[#f1f3f6]/35 pb-1 text-[14px] font-medium text-[#8b95a3] transition hover:border-[#f1f3f6] hover:text-[#f1f3f6]"
                    >
                      {showAll ? "Show fewer" : `Show all ${filteredProjects.length} projects`}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="py-12 text-center text-[15px] text-[#8b95a3]">
                {isLoading ? "Loading projects…" : "No projects in this collection yet."}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
