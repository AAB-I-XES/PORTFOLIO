export const SEO_CONFIG = {
  siteName: "Dibyajyoti Rabha",
  siteUrl: "https://dibrab.vercel.app",
  title: "Dibyajyoti Rabha — ECE Engineer · Electronics, Robotics, IoT Cloud, Web, AI & Android",
  description:
    "Dibyajyoti Rabha is a B.Tech ECE student building electronics, robotics, and IoT cloud systems equally alongside web applications, AI workflows, and Android apps from Assam, India.",
  locale: "en_IN",
  image: "/og-image.svg",
} as const;

export const SOCIAL_PROFILES = [
  "https://github.com/AAB-I-XES",
  "https://www.linkedin.com/in/dibyajyoti-rabha-250671391",
  "https://x.com/RabhaDibya77515",
] as const;

export const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Dibyajyoti Rabha",
  url: "https://dibrab.vercel.app/",
  description:
    "Engineering portfolio of Dibyajyoti Rabha covering electronics, robotics, IoT and cloud architecture, web development, AI systems, and Android apps.",
  inLanguage: "en-IN",
  publisher: {
    "@type": "Person",
    name: "Dibyajyoti Rabha",
    url: "https://dibrab.vercel.app/",
  },
};

export const PERSON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Dibyajyoti Rabha",
  url: "https://dibrab.vercel.app/",
  sameAs: [...SOCIAL_PROFILES],
  description:
    "Electronics and Communication Engineering student building electronics, robotics, and IoT cloud systems equally with web, AI, and Android software.",
  knowsAbout: [
    "Electronics & Embedded Systems",
    "Robotics",
    "IoT & Cloud Architecture",
    "Web Development",
    "Applied AI",
    "Android Development",
  ],
};
