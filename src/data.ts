import { Project, SkillCategory, JourneyMilestone } from "./types";

export const BIO_SUMMARY = {
  name: "DIBYAJYOTI RABHA",
  title: "ECE Engineer · Robotics, IoT & Cloud, Web, AI & Android",
  tagline: "Connecting electronics, robotics, and IoT cloud systems equally with web, AI, and Android software.",
  availability: "Open to hardware-software collaborations, IoT & AI R&D, and product engineering roles.",
  intro: "I’m an Electronics and Communication Engineering student at Assam Skill University, Mangaldai, Assam. My work focuses on bridging physical hardware—embedded electronics, robotics, and IoT cloud pipelines—equally with modern web applications, applied AI workflows, and native Android engineering.",
  detailedBio: "From microcontrollers, sensor-driven robotic builds, and cloud telemetry backends to React web interfaces, AI integrations, and Kotlin/Jetpack Compose Android apps, I build complete end-to-end systems where hardware, intelligence, and mobile or web interfaces work seamlessly together."
};

export const PROJECTS_DATA: Project[] = [
  {
    id: "aetheria-studio",
    title: "Aetheria Interactive",
    category: "Web Development / Creative Illustration",
    description: "An elegant interactive web gallery showcasing hand-drawn vector illustrations paired with custom responsive layout grids. Designed to feel like a high-end editorial publication that reacts dynamically to scrolling gestures.",
    tags: ["React", "HTML5 Canvas", "Tailwind CSS", "GSAP ScrollTrigger"],
    role: "Lead Creative Technologist & Illustrator",
    year: "2026",
    color: "pink",
    accentColor: "#FADADD",
    isFeatured: true
  },
  {
    id: "kroma-sketch",
    title: "Kroma Sketch Mobile",
    category: "Mobile Application / UX Design",
    description: "A minimal, pressure-sensitive sketching and vector pathing mobile client built for digital artists. Designed with an ultra-clean UI that maximizes drawing surface and features smooth brush engines.",
    tags: ["React Native", "Javascript", "Skia Graphics Engine", "SVG Pathing"],
    role: "Mobile Architect & Product Designer",
    year: "2025",
    color: "beige",
    accentColor: "#E6DFD3",
    isFeatured: true
  },
  {
    id: "aurora-engine",
    title: "Aurora Physics Renderer",
    category: "Systems Programming / Graphic Computing",
    description: "A lightweight cross-platform graphic and physics particle renderer written from scratch to study complex mathematical structures, procedural mesh generation, and low-level optimization.",
    tags: ["C++", "WebGL Integration", "Linear Algebra", "Procedural Math"],
    role: "Core Software Engineer",
    year: "2025",
    color: "dark",
    accentColor: "#111111",
    isFeatured: true
  },
  {
    id: "vesper-notes",
    title: "Vesper Handwritten Notes",
    category: "Mobile Native Client / Algorithms",
    description: "A native notebook application focusing on low-latency ink tracking, hand-drawn circle recognition, and structured notes organisation using cross-platform native modules.",
    tags: ["Kotlin", "Android SDK", "Jetpack Compose", "Custom Canvas API"],
    role: "Android Developer",
    year: "2024",
    color: "white",
    accentColor: "#FFFFFF",
    isFeatured: false
  },
  {
    id: "doodle-space",
    title: "Doodle Space Collaborative",
    category: "Cross-Platform Application",
    description: "A real-time multiplayer sketching board using vector canvas serialization, letting users co-sketch ideas synchronously. Features a retro-futuristic interface with tactile sound feedback.",
    tags: ["Flutter", "Dart", "Websockets Engine", "Bespoke Illustration Design"],
    role: "Fullstack Engineer",
    year: "2024",
    color: "pink",
    accentColor: "#FADADD",
    isFeatured: false
  }
];

export const SKILLS_CATEGORIES: SkillCategory[] = [
  {
    title: "Electronics & Robotics",
    description: "Embedded hardware prototyping, sensor fusion, circuit design, and electro-mechanical control rooted in ECE.",
    skills: [
      {
        name: "Embedded Microcontrollers & Firmware",
        level: 4,
        iconName: "Cpu",
        description: "ESP32, Arduino, STM32, C/C++ firmware, PWM, ADC, and I2C / SPI / UART communication."
      },
      {
        name: "Robotics & Autonomous Control",
        level: 4,
        iconName: "Bot",
        description: "Motor drivers, PID closed-loop tuning, IMU/ultrasonic sensing, and kinematics."
      },
      {
        name: "Circuit Design & Signal Systems",
        level: 4,
        iconName: "CircuitBoard",
        description: "Analog/digital interfacing, power regulation, schematic design, and hardware debugging."
      }
    ]
  },
  {
    title: "IoT & Cloud Architecture",
    description: "Connected edge-to-cloud pipelines linking physical devices with real-time telemetry and remote orchestration.",
    skills: [
      {
        name: "IoT Protocols & Edge Telemetry",
        level: 4,
        iconName: "Radio",
        description: "MQTT brokers, WebSockets, BLE GATT streams, and reliable sensor node ingestion."
      },
      {
        name: "Cloud Infrastructure & APIs",
        level: 4,
        iconName: "Cloud",
        description: "Scalable REST/realtime services, device state persistence, OTA updates, and cloud functions."
      },
      {
        name: "Connected Dashboards & Monitoring",
        level: 4,
        iconName: "Activity",
        description: "Live control consoles, device diagnostics, alerts, and remote actuation interfaces."
      }
    ]
  },
  {
    title: "Web & Applied AI",
    description: "Full-featured web applications, spatial browser experiences, and practical AI systems built for real interaction.",
    skills: [
      {
        name: "Modern Web Engineering (React / TS)",
        level: 4,
        iconName: "Code2",
        description: "Type-safe frontend architecture, responsive layouts, Three.js/WebGL graphics, and performance."
      },
      {
        name: "Applied AI & Intelligent Workflows",
        level: 4,
        iconName: "Sparkles",
        description: "LLM integrations, multimodal APIs, edge inference pipelines, and smart automation."
      },
      {
        name: "UI Architecture & Visual Craft",
        level: 4,
        iconName: "Palette",
        description: "Editorial typography, custom vector graphics, and interactive product design."
      }
    ]
  },
  {
    title: "Android Native & Mobile",
    description: "Native Android apps and mobile clients engineered for hardware control, AI utilities, and everyday speed.",
    skills: [
      {
        name: "Kotlin & Jetpack Compose",
        level: 4,
        iconName: "SmartphoneCharging",
        description: "Declarative native UI, clean MVVM architecture, background services, and custom Canvas APIs."
      },
      {
        name: "BLE & Connected Mobile Clients",
        level: 4,
        iconName: "Bluetooth",
        description: "Wireless robot controllers, IoT device provisioning, and real-time telemetry companions."
      },
      {
        name: "React Native & Cross-Platform",
        level: 3,
        iconName: "Smartphone",
        description: "Fluid touch gestures, offline-first sync, and shared mobile product experiences."
      }
    ]
  }
];

export const JOURNEY_TIMELINE: JourneyMilestone[] = [
  {
    year: "2025 — PRESENT",
    title: "ECE Engineer · Robotics, IoT Cloud, Web, AI & Android",
    role: "Assam Skill University · Independent Builder",
    description: "Building embedded electronics and robotics prototypes wired to IoT cloud telemetry alongside modern React web apps, applied AI tools, and native Android companions.",
    tags: ["ESP32", "Robotics", "IoT Cloud", "Web & AI", "Kotlin"]
  },
  {
    year: "2024 — 2025",
    title: "Android Native & Connected Hardware Systems",
    role: "Mobile & Embedded Developer",
    description: "Developed native Android apps in Kotlin and Jetpack Compose alongside cross-platform mobile utilities, BLE device bridges, and low-latency drawing pipelines.",
    tags: ["Kotlin", "Jetpack Compose", "BLE", "React Native"]
  },
  {
    year: "2023 — 2024",
    title: "Web Interfaces & Core Systems Foundations",
    role: "Frontend & Systems Developer",
    description: "Focused on TypeScript, interactive web layouts, WebGL experiments, and C/C++ foundations bridging hardware logic with polished digital experiences.",
    tags: ["TypeScript", "Three.js", "C/C++", "HTML/CSS"]
  }
];
