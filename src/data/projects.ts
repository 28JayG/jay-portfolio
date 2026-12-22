import type { Project } from "./types";

/**
 * Every project, including hidden ones. Order here is display order on the homepage.
 * Read `projects` (visible only) everywhere else.
 */
export const allProjects: Project[] = [
  {
    slug: "paperpilot",
    title: "PaperPilot",
    shortTitle: "PaperPilot",
    category: "AI · RAG · Full-stack",
    status: "active",
    summary:
      "A literature-review assistant built on retrieval-augmented generation. Upload research PDFs, ask questions across all of them, and get streamed, grounded answers with inline citations to the exact paper and page, plus a side panel showing the quoted source.",
    tech: ["Python", "FastAPI", "Postgres + pgvector", "Next.js", "TypeScript", "Tailwind CSS"],
    highlights: [
      "Hybrid search: vectors + full-text, fused with RRF",
      "Streamed answers with inline [n] citations",
      "Tested: CI, Playwright E2E, retrieval eval",
      "Runs locally and free by default",
    ],
    cta: "Explore project",
    featured: true,
    links: [{ label: "Source on GitHub", href: "https://github.com/28JayG/paperpilot" }],
    visual: "screenshot",
    screenshot: {
      src: "/assets/projects/paperpilot/chat-cited-answer.jpg",
      alt: "PaperPilot chat answering a question about self-attention with an inline [1] citation, and a Sources panel showing the cited paper, its page range and the quoted passage.",
      width: 1024,
      height: 768,
    },
  },
  {
    slug: "election-management-system",
    title: "Election Management System",
    shortTitle: "EMS",
    category: "Enterprise Application",
    status: "active",
    confidentiality:
      "Internal product under NDA. Client, domain specifics and screens are generalised.",
    summary:
      "An internal platform that administrators, records staff and operations teams use to run elections end to end: multi-step workflows, voter and records management, granular permissions, and printing and scanning hardware.",
    tech: ["React", "TypeScript", "Keycloak", "React Query", "TanStack Table", "Material UI"],
    highlights: [
      "Role-based access control across routes, actions and data",
      "Large server-driven tables with paging, sorting and filtering",
      "Config-driven forms, reviews and comparisons",
      "Shared, reusable component foundations",
      "Printer and scanner device integrations",
      "Keycloak authentication and authorization",
    ],
    cta: "Explore case study",
    visual: "schematic",
  },
  {
    slug: "ai-timesheet-copilot",
    title: "AI Timesheet Copilot",
    shortTitle: "Copilot",
    category: "AI / Productivity",
    status: "in-development",
    summary:
      "An AI-assisted tool that takes the manual work out of time reporting — tracking time against projects and turning it into structured timesheet entries.",
    tech: ["Vue.js", "Python", "FastAPI", "AI integrations"],
    highlights: [
      "Task and project time tracking",
      "AI-assisted timesheet generation",
      "Structured timesheet output",
      "Office productivity workflow integration",
    ],
    cta: "Explore project",
    // Hidden for now; may return later. Its case study data stays in case-studies/copilot.ts.
    hidden: true,
  },
  {
    slug: "r3-recovery-platform",
    title: "R3 Recovery Platform",
    shortTitle: "R3",
    category: "Healthcare · Product suite",
    status: "active",
    confidentiality:
      "Client work. Brand, people, data and screens are omitted; the suite is described generically.",
    summary:
      "Three connected products for addiction-recovery care: a counselor app for AI-assisted clinical documentation, a client app for assessments and treatment plans, and a rewards API that organisations integrate so their clinics can award points for recovery milestones.",
    tech: ["Next.js", "TypeScript", "NestJS", "MySQL", "Electron", "Twilio", "Chart.js"],
    highlights: [
      "Counselor app — web, desktop and mobile",
      "Client app — assessments, plans, reminders",
      "Rewards API — endpoints organisations integrate",
      "AI notes behind one provider layer",
    ],
    cta: "Explore project",
  },
];

/** Projects shown on the site. Hidden ones get no card, no route and no sitemap entry. */
export const projects: Project[] = allProjects.filter((p) => !p.hidden);

export const getProject = (slug: string): Project | undefined => {
  return projects.find((p) => p.slug === slug);
};
