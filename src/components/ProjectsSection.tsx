import { useEffect, useMemo, useState } from "react";
import type { Project } from "../types";
import ScrollFloat from "./ScrollFloat";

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

export default function ProjectsSection() {
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [projects, setProjects] = useState<Project[]>(FALLBACK_PROJECTS);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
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

        if (isMounted) {
          setProjects(projectsFromGitHub);
          setIsUsingFallback(false);
        }
      } catch (error) {
        console.warn("Unable to load GitHub repositories; showing the cached project list.", error);
        if (isMounted) {
          setProjects(FALLBACK_PROJECTS);
          setIsUsingFallback(true);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadProjects();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProjects = useMemo(
    () => projects.filter((project) => {
      if (filter === "originals") return !project.isFork;
      if (filter === "forks") return project.isFork;
      return true;
    }),
    [filter, projects],
  );
  const filterOptions: { id: ProjectFilter; label: string }[] = [
    { id: "all", label: "Everything" },
    { id: "originals", label: "Originals" },
    { id: "forks", label: "Forks" },
  ];

  return (
    <section
      id="projects"
      className="agency-section relative w-full border-t border-white/10 px-6 pt-24 pb-20 text-[#f3f3ee] md:px-12 md:pt-28"
    >
      <header className="mx-auto mb-16 flex w-full max-w-7xl flex-col justify-between gap-8 border-b border-white/15 pb-6 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-white">04 / Selected work</span>
          <ScrollFloat containerClassName="mt-5 font-display text-4xl tracking-tight sm:text-5xl">
            A moving archive of work.
          </ScrollFloat>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/45">
            A selection of open-source work and independent projects.
          </p>
        </div>
        <nav aria-label="Filter projects" className="flex flex-wrap gap-x-6 gap-y-2">
          {filterOptions.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
              className={`border-b py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
                filter === id ? "border-white text-white" : "border-transparent text-white/45 hover:text-white"
              }`}
            >
              {label}
              <span className="ml-2 text-white/35">
                {id === "all"
                  ? projects.length
                  : projects.filter((project) => (id === "forks" ? project.isFork : !project.isFork)).length}
              </span>
            </button>
          ))}
        </nav>
      </header>

      {filteredProjects.length > 0 ? (
        <ol className="mx-auto w-full max-w-7xl">
          {filteredProjects.map((project, index) => (
            <li
              key={project.id}
              className="grid gap-4 border-t border-white/15 py-8 md:grid-cols-[5rem_minmax(0,1fr)_minmax(12rem,0.55fr)] md:gap-8"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/35">
                {String(index + 1).padStart(2, "0")}
              </span>
              <article>
                <h3 className="font-display text-2xl leading-tight text-white sm:text-3xl">
                  {project.htmlUrl ? (
                    <a href={project.htmlUrl} target="_blank" rel="noreferrer" className="hover:text-white/65">
                      {project.title}
                    </a>
                  ) : project.title}
                </h3>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-white/60">{project.description}</p>
                <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-white/35">
                  {project.tags.join(" / ")}
                </p>
              </article>
              <p className="flex flex-col gap-2 text-sm text-white/50 md:items-end md:text-right">
                <span>{project.category}</span>
                <span>{project.year} · {project.role}</span>
                {project.homepage && (
                  <a href={project.homepage} target="_blank" rel="noreferrer" className="text-white/75 hover:text-white">
                    Live project
                  </a>
                )}
              </p>
            </li>
          ))}
          {isUsingFallback && (
            <li className="border-t border-white/15 py-5 font-mono text-[9px] uppercase tracking-[0.13em] text-white/35">
              Showing cached project archive
            </li>
          )}
        </ol>
      ) : (
        <p className="mx-auto max-w-7xl py-24 text-sm text-white/45">
          {isLoading ? "Loading project stories…" : "No projects in this collection yet."}
        </p>
      )}
    </section>
  );
}
