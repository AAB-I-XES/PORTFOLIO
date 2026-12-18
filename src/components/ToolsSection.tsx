import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  siAndroid,
  siAndroidstudio,
  siArduino,
  siBlender,
  siC,
  siCplusplus,
  siEspressif,
  siFirebase,
  siFigma,
  siFlutter,
  siGooglecloud,
  siJupyter,
  siJavascript,
  siKicad,
  siKotlin,
  siLinux,
  siMqtt,
  siNextdotjs,
  siNodedotjs,
  siOpencv,
  siPytorch,
  siPython,
  siRaspberrypi,
  siReact,
  siRos,
  siRust,
  siScikitlearn,
  siTailwindcss,
  siTensorflow,
  siThreedotjs,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";
import "./ToolsSection.css";

type Tool = {
  name: string;
  icon?: SimpleIcon;
  monogram?: string;
};

const TOOL_GROUPS: Array<{ title: string; columns: number; tools: Tool[] }> = [
  {
    title: "Electronics & Robotics",
    columns: 4,
    tools: [
      { name: "Arduino", icon: siArduino },
      { name: "Raspberry Pi", icon: siRaspberrypi },
      { name: "ESP32", icon: siEspressif },
      { name: "ROS", icon: siRos },
      { name: "KiCad", icon: siKicad },
      { name: "C", icon: siC },
      { name: "C++", icon: siCplusplus },
      { name: "Rust", icon: siRust },
    ],
  },
  {
    title: "IoT & Cloud",
    columns: 2,
    tools: [
      { name: "MQTT", icon: siMqtt },
      { name: "Firebase", icon: siFirebase },
      { name: "Google Cloud", icon: siGooglecloud },
      { name: "Linux", icon: siLinux },
    ],
  },
  {
    title: "Web",
    columns: 4,
    tools: [
      { name: "JavaScript", icon: siJavascript },
      { name: "TypeScript", icon: siTypescript },
      { name: "React", icon: siReact },
      { name: "Next.js", icon: siNextdotjs },
      { name: "Node.js", icon: siNodedotjs },
      { name: "Tailwind", icon: siTailwindcss },
      { name: "Three.js", icon: siThreedotjs },
    ],
  },
  {
    title: "AI",
    columns: 3,
    tools: [
      { name: "Python", icon: siPython },
      { name: "TensorFlow", icon: siTensorflow },
      { name: "PyTorch", icon: siPytorch },
      { name: "OpenCV", icon: siOpencv },
      { name: "scikit-learn", icon: siScikitlearn },
      { name: "Jupyter", icon: siJupyter },
    ],
  },
  {
    title: "Android",
    columns: 2,
    tools: [
      { name: "Android", icon: siAndroid },
      { name: "Android Studio", icon: siAndroidstudio },
      { name: "Kotlin", icon: siKotlin },
      { name: "Flutter", icon: siFlutter },
    ],
  },
  {
    title: "Illustration",
    columns: 2,
    tools: [
      { name: "Figma", icon: siFigma },
      { name: "Blender", icon: siBlender },
      { name: "Illustrator", monogram: "Ai" },
    ],
  },
];

export default function ToolsSection() {
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    const track = trackRef.current;
    const progress = progressRef.current;
    if (!rail || !track || !progress) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)", () => {
      rail.classList.add("is-horizontal");
      const distance = () =>
        Math.max(
          0,
          track.scrollWidth - window.innerWidth + Number.parseFloat(getComputedStyle(rail).paddingLeft),
        );
      const trackTween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: rail,
          pin: true,
          scrub: 0.6,
          start: "top top",
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      gsap.to(progress, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: rail,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      track.querySelectorAll<HTMLElement>(".tools-group").forEach((group) => {
        const scrollTrigger = {
          trigger: group,
          containerAnimation: trackTween,
          start: "left right",
          end: "left 30%",
          scrub: true,
        };
        const heading = group.querySelector<HTMLElement>(".tools-category");
        const tiles = group.querySelectorAll<HTMLElement>(".tools-tile");

        if (heading) {
          gsap.fromTo(
            heading,
            { x: 90 },
            { x: 0, ease: "none", immediateRender: false, scrollTrigger },
          );
        }

        gsap.fromTo(
          tiles,
          {
            x: (index) => [18, 38, -18, 54][index % 4],
            y: (index) => (index % 2 ? 14 : -14),
          },
          {
            x: 0,
            y: 0,
            ease: "none",
            immediateRender: false,
            stagger: 0.012,
            scrollTrigger,
          },
        );
      });

      ScrollTrigger.refresh();
      return () => rail.classList.remove("is-horizontal");
    });

    return () => media.revert();
  }, []);

  return (
    <section id="tools" className="agency-section tools-section" aria-labelledby="tools-title">
      <svg className="tools-defs" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="tools-chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e9eef7" />
            <stop offset="0.35" stopColor="#8a95a8" />
            <stop offset="0.55" stopColor="#d4dbe8" />
            <stop offset="1" stopColor="#5d6676" />
          </linearGradient>
        </defs>
      </svg>

      <div className="tools-content">
        <div className="tools-topline">
          <p>Electronics, robotics, IoT, cloud, web, AI and Android</p>
          <svg className="tools-badge" viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path
                id="tools-badge-ring"
                d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"
              />
            </defs>
            <circle cx="60" cy="60" r="34" fill="none" stroke="rgba(255,255,255,.5)" />
            <text>
              <textPath href="#tools-badge-ring">
                ILLUSTRATOR*CREATIVE*DEVELOPER*ILLUSTRATOR*CREATIVE*DEVELOPER*
              </textPath>
            </text>
          </svg>
        </div>

        <h2 id="tools-title" className="tools-title">
          Tools
        </h2>

      </div>

      <div className="tools-rail" ref={railRef} aria-label="Tools by discipline">
        <div className="tools-track" ref={trackRef}>
          {TOOL_GROUPS.map((group, groupIndex) => (
            <section
              className="tools-group"
              key={group.title}
              aria-labelledby={`tools-category-${groupIndex}`}
            >
              <h3 className="tools-category" id={`tools-category-${groupIndex}`}>
                {group.title}
              </h3>
              <ul className="tools-grid" style={{ "--columns": group.columns } as CSSProperties}>
                {group.tools.map((tool) => (
                  <li
                    className="tools-tile"
                    key={tool.name}
                    onPointerMove={(event) => {
                      const bounds = event.currentTarget.getBoundingClientRect();
                      event.currentTarget.style.setProperty("--x", `${event.clientX - bounds.left}px`);
                      event.currentTarget.style.setProperty("--y", `${event.clientY - bounds.top}px`);
                    }}
                  >
                    {tool.icon ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <path d={tool.icon.path} fill="url(#tools-chrome)" />
                      </svg>
                    ) : (
                      <strong className="tools-monogram" aria-hidden="true">
                        {tool.monogram}
                      </strong>
                    )}
                    <span>{tool.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="tools-bar" ref={progressRef} aria-hidden="true" />
      </div>
    </section>
  );
}
