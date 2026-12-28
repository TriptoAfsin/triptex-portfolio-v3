import provision from "./work/provision.json";
import redq from "./work/redq.json";
import notebot from "./work/notebot.json";
import brac from "./work/brac.json";
import edison from "./work/edison.json";
import dh from "./work/dh.json";

export const SITE_URL = "https://www.triptex.me";

export const person = {
  name: "Afshin Nahian Tripto",
  short: "Tripto",
  roles: ["Founder", "Product Engineer", "AI Engineer", "Full-Stack"],
  location: "Dhaka, Bangladesh",
  email: "afsintripto@gmail.com",
  photo: "https://images.ctfassets.net/6t2jvd86tzzx/3L2dcQkfHXJmCWtHhgeAnP/7d84d6caa2fe165cd6a4b1c950850f5e/dev_new.jpg",
  resume: "/cv/afshin-nahian-tripto-resume.pdf",
  social: {
    github: "https://github.com/TriptoAfsin",
    linkedin: "https://www.linkedin.com/in/triptoafsin/",
    x: "https://x.com/Tripto_Afsin",
  },
  mailto: "mailto:afsintripto@gmail.com?subject=Hello%20Afshin",
};

/** Rotating hero headline. The part inside `accent` is highlighted. */
export const headlines: { lead: string; accent: string }[] = [
  // Kept to a similar length on purpose: the box reserves the tallest line, so equal lengths mean no gap.
  { lead: "Built for people.", accent: "Ready for their agents." },
  { lead: "I build products", accent: "that do real work." },
  { lead: "Founder at heart.", accent: "Engineer by trade." },
  { lead: "From idea to launch,", accent: "and beyond." },
  { lead: "Messy operations,", accent: "turned into software." },
  { lead: "AI inside.", accent: "Fast, cheap and right." },
];

export const bio = "I turn messy problems into products people enjoy and their agents can call, then keep them running in production.";

export const facts = [
  { icon: "i-brief", text: "Senior Full Stack Engineer, Provision Capital" },
  { icon: "i-pin", text: "Dhaka, working remotely" },
];

export type WorkDetail = {
  summary?: string;
  projects?: { title: string; ownership?: string; client?: string; period?: string; what?: string; built?: string[]; stack?: string[] }[];
  ai?: string[];
  operations?: string[];
};

export type WorkCard = {
  key: string;
  company: string;
  role: string;
  place: string;
  when: string;
  logo?: string;
  partTime?: boolean;
  blurb: string;
  tags: string[];
  detail?: WorkDetail;
};

export const work: WorkCard[] = [
  { key: "provision", logo: "/logos/provision-capital.png", company: "Provision Capital", role: "Senior Full Stack Engineer", place: "Texas, remote", when: "Apr 2024 – now",
    blurb: "Building the software a real estate investment firm and the organizations it works with run on: investor platforms, learning and operations systems, marketing sites with lead capture, and AI tools. I'm scoping it with the teams, building it, hosting it and keeping it healthy.",
    tags: ["Next.js 16", "PostgreSQL", "BullMQ", "Cloudflare", "Stripe", "AI agents"], detail: provision as WorkDetail },
  { key: "redq", logo: "/logos/redq.png", company: "REDQ Technologies", role: "Software Engineer", place: "Dhaka", when: "Apr 2024 – now",
    blurb: "Leading the AI engines behind TrueBeep, a marketing platform, and PROA, a multi-tenant ERP: building copilots with memory, retrieval over documents, inbox agents, and model routing and caching that keep cost and latency down.",
    tags: ["Python", "FastAPI", "RAG", "Redis", "ChromaDB"], detail: redq as WorkDetail },
  { key: "notebot", logo: "/logos/notebot.jpg", company: "BUTEX NoteBot", role: "Founder", place: "Side project", when: "Sep 2018 – now",
    blurb: "It started as a Messenger bot that sent lecture notes to classmates. I'm still building it into a full study platform, with a web app, an Android app, analytics, an AI-assisted note pipeline and an MCP server, and I run all of it.",
    tags: ["Node.js", "Bun", "PostgreSQL", "Go", "n8n", "MCP"], detail: notebot as WorkDetail },
  { key: "brac", logo: "/logos/brac.svg", company: "BRAC", role: "Frontend Engineer", place: "SDP program", when: "Mar 2023 – May 2025", partTime: true,
    blurb: "A part-time project I took on alongside my full-time roles. I built most of the frontend for a program management platform: roles and designations, project cohorts and branches, donor and area data, and approvals.",
    tags: ["React", "TypeScript", "Docker"], detail: brac as WorkDetail },
  { key: "edison", logo: "/logos/edison.png", company: "Edison Communication", role: "Frontend Developer", place: "Dhaka", when: "Jun 2023 – Apr 2024",
    blurb: "Built WebManza, a drag-and-drop store builder. Moving storefronts to server rendering fixed their SEO, and RTK Query caching cut about 40% of redundant network calls.",
    tags: ["Next.js", "Redux", "RTK Query"], detail: edison as WorkDetail },
  { key: "dh", logo: "/logos/delivery-hobe.ico", company: "Delivery Hobe", role: "JavaScript Developer", place: "Dhaka", when: "Oct 2021 – May 2023",
    blurb: "My first engineering job. I worked heavily on the DeliveryHobe storefront and the React Native app delivery riders use, then moved to AdsHobe and built its ads platform frontend from scratch.",
    tags: ["Next.js", "React Native", "TypeScript"], detail: dh as WorkDetail },
];

export type Shot = { src: string; alt: string; w: number; h: number };
export type Project = {
  key: string; name: string;
  /** two or three words for the card */
  short: string;
  /** one line under the name in the dialog */
  kind: string;
  /** fallback; the live count comes from GitHub (see getProjects in lib/github) */
  stars: number;
  icon: string | null; url: string; site: string | null; stack: string[]; text: string; features: string[]; shots: Shot[];
};

export const projects: Project[] = [
  {
    key: "plugged", name: "Plugged", short: "Hardware inspector", kind: "Hardware inspector for Windows, macOS and Linux", stars: 802,
    icon: "/projects/app-plugged.webp", url: "https://github.com/TriptoAfsin/plugged", site: "https://plugged.t21.dev", stack: ["Rust","GPUI"],
    text: "See what's plugged into your computer, how it's connected, and whether it runs at full speed. It says in one plain sentence what's wrong and what to try.",
    features: [
      "Shows the speed each link runs at against what it can do",
      "Counts drives that drop out and come back",
      "Finds free USB, PCIe, M.2 and SATA ports",
      "Maps devices to your motherboard",
      "Runs in a terminal too, for scripts and servers",
      "Watches many computers through a shared folder",
    ],
    shots: [
      { src: "/projects/plugged.webp", alt: "Every port and what is on it", w: 2000, h: 1300 },
      { src: "/projects/plugged3.webp", alt: "Problems, explained", w: 2000, h: 1300 },
      { src: "/projects/plugged2.webp", alt: "Lanes from the CPU and chipset", w: 2000, h: 1300 },
      { src: "/projects/plugged5.webp", alt: "Where each device sits", w: 2000, h: 1300 },
    ],
  },
  {
    key: "kitab", name: "Kitab", short: "Desktop reader", kind: "Desktop reader for PDF, books and Markdown", stars: 360,
    icon: "/projects/app-kitab.webp", url: "https://github.com/t21dev/kitab", site: "https://kitab.t21.dev", stack: ["Rust","GPUI","MuPDF"],
    text: "A calm, fast desktop reader written in Rust and drawn on the GPU. MuPDF renders the pages, and there is no browser engine inside.",
    features: [
      "Opens PDF, EPUB and Markdown",
      "Renders math and Mermaid diagrams",
      "Command palette for every action",
      "Runs on Windows, macOS and Linux",
    ],
    shots: [
      { src: "/projects/kitab.webp", alt: "Reading a PDF", w: 1771, h: 1039 },
      { src: "/projects/kitab5.webp", alt: "Mermaid diagrams in Markdown", w: 1773, h: 1041 },
      { src: "/projects/kitab4.webp", alt: "Math in Markdown", w: 1773, h: 1041 },
      { src: "/projects/kitab3.webp", alt: "Command palette", w: 1773, h: 1041 },
    ],
  },
  {
    key: "porter", name: "Porter", short: "Port monitor", kind: "Port monitor for developers", stars: 302,
    icon: "/projects/app-porter.webp", url: "https://github.com/t21dev/porter-app", site: "https://porter.t21.dev", stack: ["Rust","Tauri","React 19","TypeScript"],
    text: "See which process is holding a port and stop it in one click. Click any port to learn what it is likely for and how far it reaches.",
    features: [
      "Lists what other machines can reach, riskiest first",
      "Shows Docker and Podman containers by name",
      "Has a terminal version that runs over SSH",
      "Speaks 12 languages, Bangla included",
    ],
    shots: [
      { src: "/projects/porter.webp", alt: "Dark mode", w: 1050, h: 1352 },
      { src: "/projects/porter2.webp", alt: "Light mode", w: 1050, h: 1352 },
    ],
  },
  {
    key: "turbo", name: "Turbo Reader", short: "RSS reader", kind: "RSS reader for the desktop", stars: 170,
    icon: "/projects/app-turbo.webp", url: "https://github.com/t21dev/turbo-reader", site: null, stack: ["Rust","Tauri 2","React"],
    text: "An RSS reader built to stay small and fast, with a Rust core and a React shell.",
    features: [
      "Light and dark themes",
      "Keyboard shortcuts throughout",
      "Built-in MCP server, so your agent can use it",
      "Runs on Windows, macOS and Linux",
    ],
    shots: [
      { src: "/projects/turbo.webp", alt: "Home", w: 1978, h: 1289 },
      { src: "/projects/turbo2.webp", alt: "Reading an article", w: 2000, h: 1300 },
      { src: "/projects/turbo3.webp", alt: "Light mode", w: 2000, h: 1300 },
      { src: "/projects/turbo4.webp", alt: "Keyboard shortcuts", w: 2000, h: 1300 },
    ],
  },
  {
    key: "notebot", name: "BUTEX NoteBot", short: "Study platform", kind: "Study platform for textile students", stars: 23,
    icon: "/projects/app-notebot.webp", url: "https://github.com/TriptoAfsin/notebot-engine-v1", site: "https://butexnotebot.com", stack: ["Node.js","Bun","PostgreSQL","Go","n8n","MCP"],
    text: "It started as a Messenger bot that sent lecture notes to classmates. Now it's a web app, an Android app and MCP servers, and I run all of it.",
    features: [
      "Notes, lab reports, question banks and syllabus",
      "MCP servers with free keys for students",
      "AI-assisted note pipeline, reviewed by a person",
      "4.7M+ requests served",
    ],
    shots: [
      { src: "/projects/nbweb.webp", alt: "NoteBot Web", w: 2000, h: 1250 },
      { src: "/projects/nbai.webp", alt: "NoteBot MCP", w: 2000, h: 1250 },
    ],
  },
  {
    key: "md", name: "MD View", short: "Markdown viewer", kind: "Markdown viewer that works offline", stars: 23,
    icon: "/projects/app-md.webp", url: "https://github.com/TriptoAfsin/md-viewer-pwa", site: "https://md-viewer.t21.dev", stack: ["TypeScript","React 19","Vite","PWA"],
    text: "Open Markdown files on any device and read them nicely formatted. It installs like an app, and your files never leave the device.",
    features: [
      "Tabs, drag and drop, and paste to preview",
      "Code highlighting with 10 themes",
      "Renders Mermaid diagrams",
      "Exports to PDF or plain text",
    ],
    shots: [
      { src: "/projects/md.webp", alt: "MD View on a phone", w: 2000, h: 2000 },
    ],
  },
  {
    key: "shape", name: "Shapeshifting Software", short: "Essay and design", kind: "Essay and reference design", stars: 12,
    icon: null, url: "https://github.com/TriptoAfsin/shape-shifter", site: null, stack: ["Essay","Architecture"],
    text: "What if you could tell an app what you need, and it reshaped itself to fit? This is the idea and a design for doing it safely.",
    features: [
      "You ask in plain language",
      "Core rules and permissions stay fixed",
      "Every change can be previewed",
      "Changes are versioned and can be undone",
    ],
    shots: [
      { src: "/projects/shape.webp", alt: "The idea on one page", w: 2000, h: 2500 },
      { src: "/projects/shape2.webp", alt: "How it works", w: 2000, h: 1244 },
    ],
  },
  {
    key: "rkey", name: "rKey", short: "Windows hotkeys", kind: "Global hotkeys for Windows", stars: 7,
    icon: "/projects/app-rkey.webp", url: "https://github.com/TriptoAfsin/rKey", site: "https://rkey.t21.dev", stack: ["Rust","GPUI"],
    text: "Press a key anywhere in Windows to launch an app, open a file or page, type text or move a window. A lighter replacement for WinHotKey.",
    features: [
      "Background process of about 1.7 MB",
      "Warns when two hotkeys clash",
      "Hotkeys for one app only",
      "Imports your WinHotKey setup",
    ],
    shots: [
      { src: "/projects/rkey.webp", alt: "All hotkeys in one list", w: 1274, h: 774 },
      { src: "/projects/rkey2.webp", alt: "Which keys are taken", w: 1274, h: 774 },
      { src: "/projects/rkey3.webp", alt: "Editing a hotkey", w: 1274, h: 774 },
    ],
  },
  {
    key: "dev", name: "Dev Cleaner", short: "Disk cleaner", kind: "Disk and memory cleaner for developers", stars: 6,
    icon: "/projects/app-dev.webp", url: "https://github.com/TriptoAfsin/dev-cleaner", site: null, stack: ["Rust","Tauri 2","React"],
    text: "Dev machines fill up with things that can be rebuilt. Dev Cleaner finds them, says what each one is, and removes nothing until you confirm.",
    features: [
      "Knows 110+ developer caches",
      "Draws a map of where your disk went",
      "Finds old build folders and AI models",
      "Cleans with each tool's own command where it has one",
    ],
    shots: [
      { src: "/projects/dev.webp", alt: "Overview", w: 1860, h: 1200 },
      { src: "/projects/dev2.webp", alt: "Where the space went", w: 1860, h: 1200 },
    ],
  },
  {
    key: "printty", name: "Printty", short: "Wi-Fi printing", kind: "Print from any phone on your Wi-Fi", stars: 1,
    icon: "/projects/app-printty.webp", url: "https://github.com/TriptoAfsin/printty", site: "https://printty.t21.dev", stack: ["Go"],
    text: "Makes a home printer wireless. Phones on your Wi-Fi print through a web page, and nothing prints until you approve it.",
    features: [
      "One Go file of about 11 MB",
      "About 4 MB of memory when idle",
      "Telegram alert for each request",
      "Up to 30 photos in one job",
    ],
    shots: [
      { src: "/projects/printty.webp", alt: "How Printty works, from its website", w: 1920, h: 1485 },
    ],
  },
];

/** Small libraries: listed for agents in llms.txt, not on the home page. */
export const libraries = [
  { name: "ts-stats", stack: "TypeScript, npm", url: "https://github.com/TriptoAfsin/ts-stats", text: "Small, typed statistics helpers: mean, median, mode, deviation and more." },
  { name: "simple-messenger-blocks", stack: "Node.js, npm", url: "https://github.com/TriptoAfsin/simple-messenger-blocks", text: "Builds Messenger chatbot blocks (buttons, cards, quick replies) from plain objects. Extracted from NoteBot." },
  { name: "chonkie-pdf", stack: "Python, RAG", url: "https://github.com/TriptoAfsin/chonkie-pdf", text: "Splits large PDFs into clean chunks for retrieval pipelines, from the command line." },
];

/** GitHub accounts whose public repos count towards the star total, and the total to show when GitHub can't be reached (Dec 2026). */
export const starOwners = ["TriptoAfsin", "t21dev"];
export const starsFallback = 1757;

export const log = [
  { t: "Oct 2026", c: "oss", n: "Turbo Reader", d: "Rust core, React shell, Tauri 2. Under 5 MB to install.", ship: true },
  { t: "Oct 2026", c: "notebot", n: "NoteBot MCP", d: "MCP servers for students, with free keys and OAuth.", ship: true },
  { t: "Oct 2026", c: "work", n: "Operations platform", d: "Shipped the first phase of an internal platform as the sole engineer.", ship: true },
  { t: "Oct 2026", c: "oss", n: "Porter", d: "Outgoing connections view and a calmer light theme.", ship: true },
  { t: "Oct 2026", c: "oss", n: "Shapeshifting Software", d: "Published the essay and reference design.", ship: true },
  { t: "Jan 2026", c: "work", n: "ERP copilot", d: "AI engine with memory and document search for a multi-tenant ERP.", ship: true },
  { t: "Jan 2026", c: "edu", n: "IBM certificate", d: "Generative AI Engineering and Fine-Tuning Transformers." },
  { t: "Aug 2025", c: "edu", n: "M.S. Computer Science", d: "Finished at UIU with a 3.97 CGPA." },
  { t: "Nov 2024", c: "work", n: "Marketing copilot", d: "Copilot and inbox agents for a marketing platform.", ship: true },
  { t: "Apr 2024", c: "work", n: "Provision Capital and REDQ", d: "Started both roles in the same month." },
  { t: "Jun 2023", c: "work", n: "Edison Communication", d: "Frontend Developer." },
  { t: "Oct 2021", c: "work", n: "Delivery Hobe", d: "First engineering job." },
  { t: "Sep 2018", c: "notebot", n: "BUTEX NoteBot", d: "Sent the first lecture note over Messenger.", ship: true },
];

export const education = [
  { level: "M.S.", field: "Computer Science", gpa: "3.97", tag: "Graduated while working full time.", degree: "M.S. Computer Science", school: "United International University", when: "2024 – 2025", note: "Graduated with a 3.97 CGPA while working full time." },
  { level: "B.S.", field: "Industrial Engineering", gpa: "3.75", tag: "Where NoteBot started.", degree: "B.S. Industrial Engineering", school: "Bangladesh University of Textiles", when: "2018 – 2023", note: "CGPA 3.75. Where NoteBot started." },
];

export const certifications = [
  { name: "Generative AI Engineering and Fine-Tuning Transformers", issuer: "IBM", year: "2026" },
  { name: "AI Agents Fundamentals", issuer: "Hugging Face", year: "2025" },
  { name: "The AI Engineer Path", issuer: "Scrimba", year: "2024" },
  { name: "Software Architecture Foundations", issuer: "LinkedIn Learning", year: "2024" },
  { name: "Ethical Hacker", issuer: "Cisco", year: "2023" },
  { name: "Introduction to SQL", issuer: "Simplilearn", year: "" },
];
