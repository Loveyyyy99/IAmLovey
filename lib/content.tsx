import type { CSSProperties, ReactNode } from "react";
import { Ext } from "@/components/Ext";
import type { ArtName } from "@/components/Art";

/** Everything the page says lives here, so updating the portfolio means editing this file. */

export const site = {
  name: "Lovepreet Bhatia",
  nick: "Lovey",
  place: "Patiala, Punjab",
  email: "lovepreetbhatia178@gmail.com",
  github: "https://github.com/Loveyyyy99",
  linkedin: "https://www.linkedin.com/in/lovepreet-bhatia-16a66838b",
  bio: "Final-year Computer Science student at Thapar Institute, Patiala. I build machine-learning systems and full-stack web apps, from chest X-ray search to a loan CRM.",
};

/** CSS custom properties such as --c can't be typed as plain style keys. */
export const vars = (v: Record<string, string | number>) => v as CSSProperties;

export type LinkButton = { label: string; href: string; primary?: boolean };

export type FeaturedBuild = {
  title: string;
  kind: string;
  year: string;
  blurb: string;
  live: string;
  stop: string;
  c: string;
  c2: string;
  z: number;
  art: ArtName;
};

export const featured: FeaturedBuild[] = [
  {
    title: "AutoNotes",
    kind: "Lecture notes",
    year: "2026",
    blurb: "YouTube lecture in, notes out, in English or Hindi.",
    live: "https://auto-notes-generator.vercel.app",
    stop: "#s-autonotes",
    c: "#c9b8ea",
    c2: "#6f78d8",
    z: 1,
    art: "wave",
  },
  {
    title: "TrustLend",
    kind: "Loan CRM",
    year: "2026",
    blurb: "Lead to disbursement, with approvals that can't be skipped.",
    live: "https://trust-lend-startup.vercel.app/",
    stop: "#s-trustlend",
    c: "#b4b8e6",
    c2: "#4f5bc4",
    z: 2,
    art: "steps",
  },
  {
    title: "XRaySearch",
    kind: "Medical image search",
    year: "2026",
    blurb: "Upload a chest X-ray, find the most similar of 5,600+.",
    live: "https://xraysearch-frontend.vercel.app/",
    stop: "#s-xraysearch",
    c: "#e0bfdc",
    c2: "#7b5bc8",
    z: 3,
    art: "rings",
  },
  {
    title: "CloudVault",
    kind: "Backup and recovery",
    year: "2026",
    blurb: "Every file in two clouds, healed if one fails.",
    live: "https://cloudvault-view.vercel.app/",
    stop: "#s-cloudvault",
    c: "#a9cfe0",
    c2: "#3f6fc0",
    z: 2,
    art: "clouds",
  },
  {
    title: "TOPSIS on PyPI",
    kind: "Python package",
    year: "2026",
    blurb: "Rank any set of options against the ideal one.",
    live: "https://topsis-tr8s.vercel.app",
    stop: "#s-topsis",
    c: "#b4b8e6",
    c2: "#6a5fc0",
    z: 1,
    art: "bars",
  },
];

export type Zone = { type: "zone"; id: string; depth: number; name: string; note: string };
export type Stop = {
  type: "stop";
  id?: string;
  side: "L" | "R";
  feat?: boolean;
  c: string;
  year: string;
  kind: string;
  title: string;
  body?: ReactNode[];
  list?: ReactNode[];
  pip?: string;
  tags?: string[];
  links?: LinkButton[];
};

const code = (href: string): LinkButton => ({ label: "Code", href });

/** The dive: depth zones and the stops between them, top to bottom. Stops alternate sides (L/R) on wide screens. */
export const dive: (Zone | Stop)[] = [
  { type: "zone", id: "z-sun", depth: 20, name: "Sunlight zone", note: "0–200 m · where it started" },
  {
    type: "stop",
    side: "R",
    c: "#a6d9ec",
    year: "2021",
    kind: "School",
    title: "Mount Carmel School, Garhshankar",
    body: ["Class X. The first splash."],
  },
  {
    type: "stop",
    side: "L",
    c: "#a6d9ec",
    year: "2023",
    kind: "School",
    title: "Doaba Public School, Parowal",
    body: ["Class XII, Science stream with physics, chemistry and maths."],
  },

  { type: "zone", id: "z-twi", depth: 200, name: "Twilight zone", note: "200–1,000 m · college and first experiments" },
  {
    type: "stop",
    side: "R",
    c: "#a9b6ff",
    year: "2023",
    kind: "College",
    title: "Thapar Institute of Engineering & Technology",
    body: [
      "B.E. in Computer Science Engineering in Patiala, now in my final year. Coursework includes data structures and algorithms, DBMS, operating systems, SDLC, machine learning and cloud computing.",
    ],
  },
  {
    type: "stop",
    side: "L",
    c: "#c6b0ff",
    year: "2023 → now",
    kind: "Side quests",
    title: "Problems, fests and people",
    list: [
      "400+ problems solved on LeetCode, Code360 and CodeChef",
      "Discipline team at Saturnalia, coordinating on-ground operations for 10,000+ participants",
      "Point of contact for publicity and participation at Technobyte, the technical society of NIT Kurukshetra",
    ],
  },
  {
    type: "stop",
    side: "R",
    c: "#a9b6ff",
    year: "2026",
    kind: "Lab work",
    title: "ML lab season",
    list: [
      <>
        <Ext href="https://github.com/Loveyyyy99/Text-Summarization-TOPSIS">Text summarization models</Ext>, ranked
        against each other with TOPSIS
      </>,
      <>
        <Ext href="https://github.com/Loveyyyy99/GAN-PDF-Estimation-NO2">
          A GAN that estimates the probability density
        </Ext>{" "}
        of NO₂ readings
      </>,
      <>
        <Ext href="https://mashup-assignment-xi.vercel.app">Mashup generator</Ext>: name an artist, it pulls YouTube
        clips, trims and merges the audio, and emails you a ZIP (
        <Ext href="https://github.com/Loveyyyy99/MashupAssignment">code</Ext>)
      </>,
      <>
        Notebooks on <Ext href="https://github.com/Loveyyyy99/Sampling_Assignment">sampling</Ext>,{" "}
        <Ext href="https://github.com/Loveyyyy99/TimeSeries-102303335">time series</Ext>,{" "}
        <Ext href="https://github.com/Loveyyyy99/assignment_predictive-analysis">predictive analysis</Ext> and{" "}
        <Ext href="https://github.com/Loveyyyy99/UCS761__Deep_Learning">deep learning</Ext>
      </>,
    ],
    tags: ["Python", "Jupyter", "Flask", "yt-dlp", "FFmpeg"],
  },
  {
    type: "stop",
    side: "L",
    c: "#c6b0ff",
    year: "2026",
    kind: "Certified",
    title: "Two LLM certificates",
    list: [
      <>
        <Ext href="https://drive.google.com/file/d/1FyYsM__9mxP_pGJ2N01m7_GBC9laUGsv/view?usp=sharing">
          LLM Engineer&apos;s Handbook
        </Ext>
        , Coursera
      </>,
      <>
        <Ext href="https://drive.google.com/file/d/1cdWOpQ6ubWK77IRDjnB3y5AKWvnu05-3/view?usp=sharing">
          NVIDIA: Large Language Models and Generative AI Deployment
        </Ext>
        , Coursera
      </>,
    ],
  },

  {
    type: "zone",
    id: "z-mid",
    depth: 1000,
    name: "Midnight zone",
    note: "1,000–4,000 m · most animals down here make their own light, and so do these",
  },
  {
    type: "stop",
    id: "s-topsis",
    side: "R",
    c: "#a6d9ec",
    year: "2026",
    kind: "Open source",
    title: "TOPSIS, published on PyPI",
    body: [
      "My first Python package. Give it options, weights and impacts, and it ranks each option by how close it sits to the ideal. The web app takes a CSV or XLSX and hands back the ranked file.",
    ],
    pip: "pip install topsis-lovepreet-102303335",
    links: [
      { label: "Try it live", href: "https://topsis-tr8s.vercel.app", primary: true },
      code("https://github.com/Loveyyyy99/topsis"),
    ],
  },
  {
    type: "stop",
    id: "s-autonotes",
    side: "L",
    c: "#e7b4e0",
    year: "2026",
    kind: "Build",
    title: "AutoNotes",
    body: [
      "Paste a YouTube lecture and get notes back. Whisper transcribes; BART and mBART write abstractive, extractive and hybrid summaries in English or Hindi. A FastAPI server wraps the pipeline and a Next.js app shows the results.",
    ],
    tags: ["Whisper", "BART", "mBART", "FastAPI", "Next.js", "TypeScript"],
    links: [
      { label: "Live demo", href: "https://auto-notes-generator.vercel.app", primary: true },
      code("https://github.com/Loveyyyy99/Auto-Notes-Generator"),
    ],
  },
  {
    type: "stop",
    side: "R",
    c: "#c6b0ff",
    year: "2026",
    kind: "Build",
    title: "ChurnLens",
    body: [
      "A retention dashboard for subscription and SaaS teams: trend charts for retention and churn, customer risk segments, and a detail view for every customer.",
    ],
    tags: ["Next.js", "JavaScript", "Tailwind CSS"],
    links: [
      { label: "Live demo", href: "https://churnlens-lovat.vercel.app", primary: true },
      code("https://github.com/Loveyyyy99/churnlens"),
    ],
  },
  {
    type: "stop",
    id: "s-trustlend",
    side: "L",
    feat: true,
    c: "#a9b6ff",
    year: "2026",
    kind: "Featured build · live",
    title: "TrustLend",
    body: [
      "A loan CRM that runs the whole lead-to-disbursement journey for agents, partners and admins. A server-enforced approval state machine means no stage can be skipped or reversed, with Red/Yellow/Green verification at each step.",
      "Firebase Auth with session-cookie checks, role-based access for four roles, automatic payouts on disbursement, and a Zod-validated REST API over Firestore.",
    ],
    tags: ["Next.js", "TypeScript", "Firebase", "Tailwind CSS", "TanStack Query", "Zod"],
    links: [
      { label: "Live demo", href: "https://trust-lend-startup.vercel.app/", primary: true },
      code("https://github.com/Loveyyyy99/TrustLend"),
    ],
  },
  {
    type: "stop",
    id: "s-xraysearch",
    side: "R",
    feat: true,
    c: "#e7b4e0",
    year: "2026",
    kind: "Featured build · live",
    title: "XRaySearch",
    body: [
      "Semantic search for chest X-rays: upload a scan and get the most similar ones from 5,600+ NIH ChestX-ray14 images. A chest X-ray Vision Transformer turns each image into a 768-dimension embedding, hnswlib finds neighbours by cosine similarity, and SQLite metadata filters narrow the results.",
      "FastAPI backend with one-time indexing of the full dataset; a Next.js dashboard with sign-in, upload and label filters.",
    ],
    tags: ["Python", "FastAPI", "Vision Transformer", "hnswlib", "Next.js", "TypeScript"],
    links: [
      { label: "Live demo", href: "https://xraysearch-frontend.vercel.app/", primary: true },
      code("https://github.com/Loveyyyy99/xraysearch-project"),
    ],
  },
  {
    type: "stop",
    id: "s-cloudvault",
    side: "L",
    feat: true,
    c: "#a6d9ec",
    year: "2026",
    kind: "Featured build",
    title: "CloudVault",
    body: [
      "Backup and disaster recovery across two clouds. Every file is stored in both Backblaze B2 and Supabase Storage, verified with SHA-256 and deduplicated by hash. If one provider fails, restore switches to the healthy one and repairs the broken copy from the survivor.",
      "Flask API with Supabase JWT auth, Postgres row-level security and upload quotas; a React dashboard with monitoring and failure simulation; GitHub Actions for CI/CD plus an integrity re-check every six hours.",
    ],
    tags: ["Python", "Flask", "React", "Supabase", "Backblaze B2", "GitHub Actions"],
    links: [
      { label: "Live demo", href: "https://cloudvault-view.vercel.app/", primary: true },
      code("https://github.com/Loveyyyy99/CloudVault"),
    ],
  },
  {
    type: "stop",
    side: "R",
    c: "#a9b6ff",
    year: "2026",
    kind: "Build",
    title: "Airbnb clone",
    body: [
      "A working stay-booking marketplace: search by where, when and who, filters, bookings and separate hosting pages, dark mode by default. Next.js and TypeScript up front, FastAPI behind, Postgres on Neon, both halves deployed on Vercel.",
    ],
    tags: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Vercel"],
    links: [
      { label: "Live demo", href: "https://airbnb-clone-eight-ashy.vercel.app/", primary: true },
      code("https://github.com/Loveyyyy99/airbnb-clone"),
    ],
  },
  {
    type: "stop",
    side: "L",
    c: "#e7b4e0",
    year: "Now",
    kind: "You are here",
    title: "Next stop: your team?",
    body: ["Final year, and open to software engineering and ML roles."],
    links: [{ label: "Send a signal", href: "#contact", primary: true }],
  },
];

export const gear: { title: string; c: string; items: string[] }[] = [
  { title: "Languages", c: "#a6d9ec", items: ["Python", "C++", "JavaScript", "TypeScript", "SQL", "HTML/CSS"] },
  {
    title: "Frameworks",
    c: "#e7b4e0",
    items: ["Next.js", "React", "Tailwind CSS", "FastAPI", "Flask", "HuggingFace Transformers", "Pandas", "NumPy"],
  },
  {
    title: "ML and AI",
    c: "#a9b6ff",
    items: [
      "NLP",
      "Supervised learning",
      "Vision Transformers",
      "BART",
      "mBART",
      "Whisper",
      "TF-IDF",
      "ROUGE",
      "Vector search",
    ],
  },
  {
    title: "Tools",
    c: "#c6b0ff",
    items: [
      "Git",
      "GitHub Actions",
      "Vercel",
      "Firebase",
      "Supabase",
      "PyPI",
      "Jupyter",
      "VS Code",
      "AutoCAD",
      "SolidWorks",
    ],
  },
];

/** Side index of the dive, by depth. */
export const depthIndex: { label: string; href: string; go?: string }[] = [
  { label: "Surface", href: "#top", go: "top" },
  { label: "Featured", href: "#featured" },
  { label: "Sunlight", href: "#z-sun" },
  { label: "Twilight", href: "#z-twi" },
  { label: "Midnight", href: "#z-mid" },
  { label: "Gear", href: "#gear" },
  { label: "Abyss", href: "#contact" },
];
