const graymat = {
  slug: "graymat",
  metrics: [{ value: '6', label: 'countries served' }, { value: '20+', label: 'background jobs' }],
  title: "Graymat",
  category: "Professional Work / Full Stack / AI",
  year: 2026,
  featured: true,
  logoImg: null,
  thumbnail: "/assets/projects/Graymat/thumbnail.jpg",
  uiScreenshots: [
    "/assets/projects/Graymat/screen-1.webp",
    "/assets/projects/Graymat/screen-2.webp",
    "/assets/projects/Graymat/screen-3.webp",
    "/assets/projects/Graymat/screen-4.webp"
  ],
  demo: { type: "local", url: null },
  liveUrl: "https://graymat.ai/",
  embed: false, // the site refuses to load inside another page
  githubUrl: null,
  linkedinUrl: null,
  technologies: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle ORM", "Node.js", "MCP", "Meta Ads API", "TikTok Ads API"],
  description: "My full-time work at IDM Pakistan: Graymat, the operations platform for cash-on-delivery brands that runs Elyscents across six countries — orders, warehouse, couriers, ads and finance.",
  caseStudy: {
    intro: "Graymat is the operating system behind Elyscents, a perfume brand selling cash-on-delivery in six countries. I work on it as a Full Stack Engineer at IDM Pakistan, shipping features to the live platform every week.",
    problem: "A cash-on-delivery brand runs on dozens of moving parts — orders from several stores, warehouses, local couriers in each country, ad platforms and cash reconciliation. Background work had grown into shared jobs where one client's failure could stall everyone, and ad spend could not be tied back to delivered orders.",
    approach: "Work in small, verifiable changes on a live multi-tenant system: isolate each client's work, run new code in shadow next to the old path before switching, and make every failure visible to the team instead of silent.",
    solution: "Graymat is a multi-tenant platform built with Next.js, TypeScript, PostgreSQL and Drizzle. My work spans the job pipeline, ad attribution, warehouse tooling, courier and POS integrations, and the public graymat.ai website — including an AI-agent setup (MCP) so merchants can connect their store data to Claude or ChatGPT.",
    features: [
      { name: "Per-client job pipeline", description: "Moved 20+ background jobs to a per-client pipeline with shadow runs, locks and failure alerts, so one tenant's problem no longer blocks the others." },
      { name: "Ad attribution", description: "Built Meta and TikTok ad attribution that ties ad spend to real, delivered cash-on-delivery orders." },
      { name: "Warehouse & POS", description: "Warehouse return scanning and point-of-sale flows for day-to-day operations." },
      { name: "Courier integrations", description: "Integrated a Saudi courier into the shipping flow alongside existing carriers." },
      { name: "graymat.ai + MCP", description: "Own the graymat.ai website, including an MCP setup so merchants connect through Claude or ChatGPT." }
    ],
    role: "Full Stack Engineer (IDM Pakistan)",
    challenges: "Challenge: changing core background processing on a live system that real orders depend on, without downtime or lost jobs.\n\nSolution: ran the new per-client pipeline in shadow mode next to the old one, compared results, guarded each job with locks, and added failure alerts before cutting over client by client.",
    outcome: "A more reliable platform running a brand across six countries, with per-client isolation for background work, ad spend tied to delivered orders, and a website merchants can query through AI assistants."
  }
};

const chotaBoss = {
  slug: "chota-boss-os",
  metrics: [{ value: '393', label: 'automated tests' }, { value: '46', label: 'database models' }, { value: '8', label: 'Shopify webhooks' }, { value: '5', label: 'user roles' }],
  title: "Chota Boss OS",
  category: "Full Stack / Business Software / AI",
  year: 2026,
  featured: true,
  logoImg: null,
  thumbnail: "/assets/projects/ChotaBoss/thumbnail.jpg",
  uiScreenshots: [
    "/assets/projects/ChotaBoss/screen-1.webp",
    "/assets/projects/ChotaBoss/screen-2.webp",
    "/assets/projects/ChotaBoss/screen-3.webp",
    "/assets/projects/ChotaBoss/screen-4.webp",
    "/assets/projects/ChotaBoss/screen-5.webp",
    "/assets/projects/ChotaBoss/screen-6.webp",
    "/assets/projects/ChotaBoss/screen-7.webp",
    "/assets/projects/ChotaBoss/screen-8.webp",
    "/assets/projects/ChotaBoss/screen-9.webp"
  ],
  demo: { type: "local", url: null },
  liveUrl: null,
  githubUrl: null,
  linkedinUrl: null,
  technologies: ["React", "TypeScript", "Node.js", "Express.js", "Prisma", "PostgreSQL", "Gemini AI", "Shopify API", "WhatsApp Cloud API", "Vitest"],
  description: "A complete internal operating system for a trading company: sales, inventory, procurement, finance, team and reports with role-based access, an AI executive assistant, Shopify and WhatsApp integrations, and a luxury storefront.",
  caseStudy: {
    intro: "Chota Boss OS is the full back-office software for Chota Boss Trading Co., a (fictional) retailer and wholesaler of accessories and gadgets with a head office in Lahore and a fulfilment hub in Karachi. Every number on screen comes from real records in the database.",
    problem: "Small and mid-sized Pakistani trading businesses run sales, stock, suppliers and cash across WhatsApp chats, spreadsheets and a Shopify admin. Nobody has one honest view of today's sales, low stock, unpaid orders or pending expenses.",
    approach: "Designed it as a modular monolith with a written PRD, architecture, database design and API contract first, then built each department as its own module behind session-cookie auth and a permission matrix. I directed the build with an AI-agent workflow (backend and frontend agents working against the same contract) and reviewed, audited and tested every phase.",
    solution: "A REST API (Express, Prisma, PostgreSQL) with a React + TypeScript dashboard covering orders (capture → confirm → pack → ship → deliver, returns and COD payments), products with variants and per-warehouse stock, suppliers and goods receipts, expenses with approvals, invoices and a simple journal, team tasks and reports. A separate luxury storefront sells through the same backend.",
    features: [
      { name: "Role-based access", description: "Owner, Manager, Sales, Inventory and Finance roles with a full permission matrix and an audit log." },
      { name: "Boss AI", description: "A Gemini-powered executive assistant that answers questions from authorised backend data using read-only tools, and never writes without confirmation." },
      { name: "Shopify integration", description: "Live-verified Shopify connection: catalog and 60-day order import, location mapping and 8 webhooks, with write actions kept in dry-run until the owner approves." },
      { name: "WhatsApp agent", description: "WhatsApp Business Cloud API integration for order and customer conversations." },
      { name: "Luxury storefront", description: "A React storefront with GSAP scroll motion, Lenis, an English ↔ Roman Urdu toggle and checkout connected to the OS's public store API." },
      { name: "Tested & audited", description: "393 automated tests, isolated integration tests on real PostgreSQL, a least-privilege database role, and documented security audits." }
    ],
    role: "Full Stack Developer & Product Owner",
    challenges: "Challenge: keeping a large system — 46 database models across 10+ modules — consistent while two AI agents built the backend and frontend in parallel.\n\nSolution: a single API contract as the source of truth, phase-by-phase audits and remediation reports, and guarded scripts that refuse to touch a database that isn't the expected one.",
    outcome: "A realistic, working business operating system — dashboard, storefront, AI assistant and integrations — built as the software for a short-form video series about building software for \"Chota Boss\"."
  }
};

const tandemBridge = {
  slug: "tandembridge",
  metrics: [{ value: '5', label: 'AI coding agents' }, { value: '4–7', label: 'steps per plan' }, { value: '2', label: 'review fix rounds' }],
  title: "TandemBridge",
  category: "AI / Developer Tools",
  year: 2026,
  featured: true,
  logoImg: null,
  thumbnail: "/assets/projects/TandemBridge/logo-mark.svg",
  uiScreenshots: [
    "/assets/projects/TandemBridge/how-it-works.svg",
    "/assets/projects/TandemBridge/step-lifecycle.svg",
    "/assets/projects/TandemBridge/watch-terminal.svg"
  ],
  demo: { type: "local", url: null },
  liveUrl: null,
  githubUrl: "https://github.com/AhmedRaza186/TandemBridge",
  linkedinUrl: null,
  technologies: ["Node.js", "SQLite", "MCP", "Claude Code", "Codex", "Gemini CLI", "Antigravity", "Git"],
  description: "A local orchestrator that turns one project description into a working app, built by a team of AI coding agents — plan, build, review and commit, with live progress and phone alerts.",
  caseStudy: {
    intro: "TandemBridge lets you describe an app once and have a team of AI coding agents you already use — Claude Code, Antigravity, Codex, Copilot, Gemini CLI — build it step by step on your own computer.",
    problem: "One AI agent working alone on a whole app drifts: it forgets the API it wrote an hour ago, rewrites files it should not touch, says \"done\" when the build is broken, and burns through a plan's limits.",
    approach: "Split the work into small steps with a clear owner, a list of files each step may change, and commands that must pass before anything is committed. Agents talk through a shared API contract, not through memory.",
    solution: "A manager agent turns the idea into a 4–7 step plan you approve. The orchestrator writes the project's rule files (API contract, backend rules, design and craft rules), hands each step to a builder agent, runs the verify commands itself, commits each finished step to its own git branch, and sends review defects back for up to two fix rounds.",
    features: [
      { name: "Multi-agent workflow", description: "Backend, frontend and reviewer agents work against one API contract and can ask each other questions." },
      { name: "Guard rails", description: "Folder ownership per step, limited commands per agent, its own bridge/<id> branch, and verify commands run by the orchestrator — never pushes or deploys." },
      { name: "Live watch terminal", description: "Every step streams like a chat: what the agent says, files read and written, commands, time and tokens, plus a VS Code / Antigravity side panel." },
      { name: "Alerts", description: "Phone alerts via ntfy, Telegram, email or WhatsApp when work is done, a question needs you, a limit is hit or the battery is low." },
      { name: "Shared memory over MCP", description: "Agents coordinate through a local SQLite mailbox exposed over MCP." }
    ],
    role: "Creator",
    challenges: "Challenge: making agents from different vendors, with different sandboxes and CLIs, follow the same rules and not overwrite each other's work.\n\nSolution: per-agent command allow-lists, file ownership enforced at commit time, and checks the agents cannot skip because the orchestrator — not the agent — runs them.",
    outcome: "An open-source tool I use to build real projects (including Chota Boss OS) with several AI agents at once, with every change reviewable on its own branch."
  }
};

const oralMax = {
  slug: "oral-max",
  title: "Oral Max",
  category: "Frontend / Creative Web",
  year: 2026,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/OralMax/thumbnail.jpg",
  uiScreenshots: [
    "/assets/projects/OralMax/screen-1.webp",
    "/assets/projects/OralMax/screen-2.webp",
    "/assets/projects/OralMax/screen-3.webp",
    "/assets/projects/OralMax/screen-4.webp"
  ],
  demo: { type: "local", url: null },
  liveUrl: "https://oralmax.vercel.app/",
  githubUrl: "https://github.com/AhmedRaza186/OralMax-Redesign",
  linkedinUrl: null,
  technologies: ["React", "Three.js", "React Three Fiber", "GSAP", "Lenis", "Motion", "Vite"],
  description: "A cinematic product site redesign for the Oral Max Sonic PRO toothbrush, with 3D scenes, scroll-driven storytelling and a mobile-optimised experience.",
  caseStudy: {
    intro: "A redesign of the Oral Max product website, built to make a Pakistani oral-care brand feel as premium as the international ones.",
    problem: "The product needed a site that explains why a sonic toothbrush is worth it — and still loads and runs smoothly on the mid-range phones most customers use.",
    approach: "Tell the product story through scroll: hero, 3D product, how-to-use steps and shop, with heavy 3D on desktop and lighter assets on mobile.",
    solution: "A React site with React Three Fiber scenes, GSAP scroll motion, Lenis smooth scrolling, a canvas frame-sequence scrubber for video-like product moments, and safe WebGL context recovery.",
    features: [
      { name: "3D product scenes", description: "React Three Fiber and drei for the Sonic PRO in 3D." },
      { name: "Scroll storytelling", description: "GSAP-driven sections that walk through the product and its routine." },
      { name: "Mobile-first performance", description: "Canvas frame sequences and mobile-optimised 3D assets instead of heavy video." },
      { name: "Resilient WebGL", description: "Recovers safely when the browser drops the WebGL context." }
    ],
    role: "Frontend Developer",
    challenges: "Challenge: keeping 3D and scroll animation smooth on low-end Android phones.\n\nSolution: swapped heavy scenes for canvas frame sequences and lighter models on mobile, and added WebGL context recovery.",
    outcome: "A fast, cinematic product site that presents a local brand at an international level."
  }
};

const picThroughCode = {
  slug: "picthroughcode",
  title: "PicThroughCode",
  category: "Frontend / Creative Tools",
  year: 2026,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/PicThroughCode/thumbnail.jpg",
  uiScreenshots: [
    "/assets/projects/PicThroughCode/screen-1.webp",
    "/assets/projects/PicThroughCode/screen-2.webp"
  ],
  demo: { type: "local", url: null },
  liveUrl: "https://picthroughcode.vercel.app/",
  githubUrl: "https://github.com/AhmedRaza186/picthroughcode",
  linkedinUrl: null,
  technologies: ["JavaScript", "Canvas", "WebCodecs", "Web Audio API", "HTML", "CSS"],
  description: "Turns your photo into a living ASCII portrait that blinks and follows your cursor, then exports it as one HTML file or a 9:16 reel — free, no AI, runs fully in the browser.",
  caseStudy: {
    intro: "A free browser tool that makes your photo out of code: a coloured ASCII portrait that builds itself from particles, blinks and follows the cursor.",
    problem: "Developers wanted a fun \"made of code\" portrait for their profiles and reels, but existing tools were paid, server-based or needed AI.",
    approach: "Do everything on the device: no server, no AI, and the photo never leaves the browser.",
    solution: "A custom ASCII portrait engine renders the photo into a character grid and only redraws what moves. A reel studio composes an IDE intro, glitch transition, captions, music and the portrait on a 1080×1920 canvas and renders an MP4 frame by frame with WebCodecs.",
    features: [
      { name: "Living portrait", description: "Particles assemble the image; mark the eyes and chin to make it blink and follow the cursor." },
      { name: "Get the code", description: "Exports one self-contained HTML file with the photo embedded." },
      { name: "Reel studio", description: "Renders a 1080×1920, 30 fps MP4 in the browser with captions and synthesized sound." }
    ],
    role: "Creator",
    challenges: "Challenge: exporting a smooth video entirely in the browser.\n\nSolution: offline frame-by-frame rendering with WebCodecs H.264 + AAC and an MP4 muxer, falling back to MediaRecorder where WebCodecs is missing.",
    outcome: "A free, privacy-friendly tool people use to make code-themed portraits and reels."
  }
};

const perfumeAI = {
  slug: "perfume-ai-assistant",
  title: "Perfume AI Assistant",
  category: "AI / Full Stack",
  year: 2026,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/PerfumeAI/thumbnail.jpg",
  uiScreenshots: [
    "/assets/projects/PerfumeAI/screen-1.webp"
  ],
  demo: { type: "local", url: null },
  liveUrl: "https://perfume-ai-assistant.vercel.app/",
  githubUrl: "https://github.com/AhmedRaza186/perfume-ai-assistant",
  linkedinUrl: null,
  technologies: ["Next.js", "PostgreSQL", "Neon", "AI"],
  description: "An AI shopping assistant for a perfume store: customers chat in English or Roman Urdu to find a fragrance, with an admin panel behind it.",
  caseStudy: {
    intro: "A chat-first shopping assistant that helps customers find the right perfume the way they would ask a salesperson.",
    problem: "Customers struggle to choose a fragrance online and usually ask the same questions on WhatsApp.",
    approach: "Put a conversational assistant on top of the store's real catalog, in the language customers actually use.",
    solution: "A Next.js app with server routes and Postgres (Neon) that powers a customer chat and an admin panel.",
    features: [
      { name: "Fragrance finder chat", description: "Suggests perfumes, gift options and delivery details in conversation." },
      { name: "Roman Urdu support", description: "Customers can ask in English or Roman Urdu." },
      { name: "Admin panel", description: "Store staff manage the assistant behind the scenes." }
    ],
    role: "Full Stack Developer",
    challenges: null,
    outcome: "A working AI shopping assistant prototype for e-commerce."
  }
};

const autoQA = {
  slug: "auto-qa",
  title: "Auto-QA",
  category: "AI / Developer Tools",
  year: 2026,
  featured: true,
  logoImg: null,
  thumbnail: "/assets/projects/AutoQA/autoQA-logo.svg",
  // Dark lettering: keep it on a light panel in dark mode
  thumbOnLight: true,
  uiScreenshots: [
    "/assets/projects/AutoQA/localhost_3000_.webp",
    "/assets/projects/AutoQA/auto-qa-rouge.vercel.app_workspace.png",
    "/assets/projects/AutoQA/auto-qa-rouge.vercel.app_workspace (1).webp",
    "/assets/projects/AutoQA/autoqa2.png",
    "/assets/projects/AutoQA/localhost_3000_workspace_github=connected.webp"
  ],
  demo: {
    type: "local",
    url: null
  },
  liveUrl: "https://auto-qa-rouge.vercel.app/",
  githubUrl: "https://github.com/AhmedRaza186/Auto-QA",
  linkedinUrl: null,
  technologies: [
    "Next.js",
    "React",
    "TypeScript",
    "Drizzle",
    "PostgreSQL/Neon",
    "Gemini AI",
    "GitHub OAuth",
    "Stripe",
    "Clerk",
    "Playwright"
  ],
  description: "AI-powered testing platform that analyzes GitHub repositories, generates intelligent test cases, creates Playwright automation scripts, executes them, and turns execution logs into human-readable reports.",
  caseStudy: {
    intro: "An intelligent testing platform designed to eliminate manual QA overhead by analyzing repositories and generating executable tests.",
    problem: "Quality assurance processes often bottleneck development cycles, requiring significant manual effort to write, maintain, and execute regression tests across rapidly changing codebases.",
    approach: "I integrated Gemini AI to parse and understand codebase logic, bridging it with Playwright to generate structured, repeatable end-to-end testing scripts automatically.",
    solution: "Auto-QA is an autonomous testing tool that connects to GitHub, analyzes the codebase structure, and generates full Playwright test suites. The platform executes these tests in the cloud and compiles the results into readable, actionable reports.",
    features: [
      { name: "Repository Analysis", description: "Automatically fetches and parses GitHub repositories to map out core architecture." },
      { name: "AI Test Generation", description: "Leverages Gemini AI to generate intelligent, context-aware Playwright test scripts." },
      { name: "Cloud Execution", description: "Executes generated tests securely and reliably in the cloud." },
      { name: "Human-Readable Reports", description: "Translates raw execution logs into clear, actionable QA reports." }
    ],
    role: "Full Stack Developer",
    challenges: "Challenge: Handling the unpredictability of AI-generated code while ensuring the Playwright scripts were executable.\n\nSolution: Implemented strict validation middleware and enforced robust JSON schema parsing on the backend API. I built a multi-pass validation logic to structurally verify AI outputs before cloud execution.",
    outcome: "A fully functional MVP that successfully connects to GitHub and generates valid test cases, reducing initial test-writing time by an estimated 70%."
  }
};

const tradeSift = {
  slug: "tradesift",
  title: "TradeSift",
  category: "AI / Automation / Commerce",
  year: 2026,
  featured: true,
  logoImg: null,
  thumbnail: "/assets/projects/TradeSift/TradeSift-logo.png",
  // Dark lettering: keep it on a light panel in dark mode
  thumbOnLight: true,
  uiScreenshots: [
    "/assets/projects/TradeSift/Dashboard.webp",
    "/assets/projects/TradeSift/humanReview.webp",
    "/assets/projects/TradeSift/ImportGateIn.webp",
    "/assets/projects/TradeSift/ReviewExtraction.webp"
  ],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7494384936393605121/?originTrackingId=4py4SkekQ9GD%2BexrAnOOyA%3D%3D"
  },
  liveUrl: null,
  githubUrl: null,
  linkedinUrl: null,
  technologies: null,
  description: "AI-powered trade compliance platform focused on verifying and cross-checking information across trade documents before data entry.",
  caseStudy: {
    intro: "A specialized automation tool designed to streamline trade compliance processes by cross-checking complex documents.",
    problem: "Trade compliance involves verifying vast amounts of information across disjointed documents, a process that is traditionally highly manual, error-prone, and time-consuming.",
    approach: "We focused on leveraging AI to handle data extraction and reconciliation before human operators needed to perform manual data entry.",
    solution: "TradeSift provides a unified dashboard where trade documents are ingested, scanned, and cross-referenced by AI to flag discrepancies and ensure compliance before the data is committed to the main system.",
    features: [
      { name: "Document Ingestion", description: "Accepts various formats of trade documents for processing." },
      { name: "AI Cross-Referencing", description: "Automatically compares data points across different documents to ensure consistency." },
      { name: "Discrepancy Flagging", description: "Highlights potential errors and compliance risks for human review." }
    ],
    role: "Full Stack Developer",
    challenges: null,
    outcome: "A robust automation pipeline that significantly reduces the time required for document verification and data entry."
  }
};

const goldenKeyEstates = {
  slug: "goldenkey-estates",
  title: "GoldenKey Estates",
  category: "Real Estate / Full Stack",
  year: 2026,
  featured: true,
  logoImg: null,
  thumbnail: "/assets/projects/GoldenKey/thumbnail.jpg",
  uiScreenshots: [
    "/assets/projects/GoldenKey/Screenshot 2026-05-15 155820.webp",
    "/assets/projects/GoldenKey/Screenshot 2026-05-15 154512.webp",
    "/assets/projects/GoldenKey/Screenshot 2026-05-14 164846.png",
    "/assets/projects/GoldenKey/Screenshot 2026-05-15 170431.webp",
    "/assets/projects/GoldenKey/Screenshot 2026-05-15 184822.png",
    "/assets/projects/GoldenKey/Screenshot 2026-05-15 190712.webp"
  ],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7462879830749937664/?originTrackingId=0Y7VVCDTRgK9qnq1ZIxfIA%3D%3D"
  },
  liveUrl: "https://golden-key-estates.vercel.app/",
  githubUrl: "https://github.com/AhmedRaza186/GoldenKey-Estates",
  linkedinUrl: null,
  technologies: [
    "React",
    "Node.js",
    "Express.js",
    "MongoDB",
    "Socket.io",
    "Cloudinary"
  ],
  description: "Full-stack real estate platform focused on property discovery, communication, and real-time interaction.",
  caseStudy: {
    intro: "A comprehensive full-stack real estate platform that connects buyers with properties while offering real-time communication tools.",
    problem: "Many real estate platforms lack integrated, real-time communication, forcing users to rely on external tools to negotiate or ask questions about properties.",
    approach: "I built a unified platform where property discovery and client-agent communication happen seamlessly in the same environment, leveraging WebSockets for real-time chat.",
    solution: "GoldenKey Estates is a responsive web application featuring advanced property search, filtering, detailed listings, and an integrated real-time chat system powered by Socket.io to facilitate immediate communication.",
    features: [
      { name: "Property Discovery", description: "Advanced search and filtering capabilities to find specific real estate listings." },
      { name: "Real-Time Chat", description: "Integrated messaging system using Socket.io for instant communication." },
      { name: "Media Management", description: "Cloudinary integration for handling high-quality property images." }
    ],
    role: "Full Stack Developer",
    challenges: "Ensuring reliable real-time messaging performance while handling simultaneous image uploads and complex search queries.",
    outcome: "A fully functional real estate platform demonstrating complex full-stack capabilities including real-time features and third-party API integrations."
  }
};

const userManagementSystem = {
  slug: "user-management-system",
  title: "User Management System",
  category: "Authentication / Full Stack",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: null,
  uiScreenshots: ["/assets/projects/UserManagement/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7452359894923460608/?originTrackingId=eunfc3cBRnSN%2B%2BFz7jAYzw%3D%3D"
  },
  liveUrl: "https://usermanagementsystem26.netlify.app/",
  githubUrl: "https://github.com/AhmedRaza186/UserManagementSystem",
  linkedinUrl: null,
  technologies: [
    "HTML",
    "CSS",
    "JavaScript",
    "Node.js",
    "Express.js",
    "Cloudinary"
  ],
  description: "Full-stack community management application with authentication, OTP verification, profile management, image uploads, search, filtering, and a dynamic member dashboard.",
  caseStudy: {
    intro: "A complete authentication and community management dashboard designed with a focus on security and user profiles.",
    problem: "Managing user access securely while providing a rich, interactive member directory requires robust authentication and flexible profile management.",
    approach: "I implemented a secure, token-based authentication system with OTP verification, alongside a dynamic frontend dashboard for managing user data.",
    solution: "The User Management System provides a secure login flow, OTP email verification, and a comprehensive dashboard where members can update profiles, upload images, and search or filter through the community directory.",
    features: [
      { name: "Secure Authentication", description: "Full login and registration flow with OTP email verification." },
      { name: "Profile Management", description: "Dynamic user profiles with Cloudinary-backed image uploads." },
      { name: "Community Dashboard", description: "Searchable and filterable directory of all registered members." }
    ],
    role: "Full Stack Developer",
    challenges: "Implementing secure token management and ensuring seamless image upload handling between the frontend, backend, and Cloudinary.",
    outcome: "A secure, scalable boilerplate for user authentication and profile management that can be integrated into larger applications."
  }
};

const vipSetup = {
  slug: "vip-setup",
  title: "VIP Setup",
  category: "Frontend / Creative Web",
  year: 2026,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/VipSetup/vipsetup-logo.jpg",
  uiScreenshots: [
    "/assets/projects/VipSetup/Screenshot 2026-08-20 004541.webp",
    "/assets/projects/VipSetup/Screenshot 2026-08-20 004716.webp",
    "/assets/projects/VipSetup/Screenshot 2026-08-20 004901.webp",
    "/assets/projects/VipSetup/Screenshot 2026-08-20 005016.webp",
    "/assets/projects/VipSetup/Screenshot 2026-08-20 005043.webp",
    "/assets/projects/VipSetup/vip-setup-demo.vercel.app_.webp"
  ],
  demo: {
    type: "local",
    url: null
  },
  liveUrl: "https://vip-setup-demo.vercel.app/",
  githubUrl: null,
  linkedinUrl: null,
  technologies: [
    "React",
    "GSAP",
    "Tailwind CSS",
    "Vite"
  ],
  description: "A premium portfolio/demo project showcasing highly interactive frontend architecture and smooth animations.",
  caseStudy: {
    intro: "A premium portfolio/demo project showcasing highly interactive frontend architecture and smooth animations.",
    problem: null,
    approach: null,
    solution: "A premium portfolio/demo project showcasing highly interactive frontend architecture and smooth animations.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const noirCafe = {
  slug: "noir-cafe",
  title: "Noir Cafe & Pizzeria",
  category: "Frontend / Creative Web",
  year: 2026,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Noir/Noir-logo.jpg",
  uiScreenshots: [
    "/assets/projects/Noir/noir-demo-self.vercel.app_.webp",
    "/assets/projects/Noir/NoirGallery.webp",
    "/assets/projects/Noir/NoirHero.webp",
    "/assets/projects/Noir/NoirLocation.webp",
    "/assets/projects/Noir/NoirSippinBag.webp"
  ],
  demo: {
    type: "local",
    url: null
  },
  liveUrl: "https://noir-demo-self.vercel.app/",
  githubUrl: null,
  linkedinUrl: null,
  technologies: [
    "React",
    "Three.js",
    "GSAP",
    "Tailwind CSS",
    "Vite"
  ],
  description: "An immersive, highly animated web experience designed for a premium cafe and pizzeria using 3D elements and advanced scrolling.",
  caseStudy: {
    intro: "An immersive, highly animated web experience designed for a premium cafe and pizzeria using 3D elements and advanced scrolling.",
    problem: null,
    approach: null,
    solution: "An immersive, highly animated web experience designed for a premium cafe and pizzeria using 3D elements and advanced scrolling.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const quizify = {
  slug: "quizify",
  title: "Quizify",
  category: "Full Stack",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Quizify/quizify-logo.jpg",
  uiScreenshots: ["/assets/projects/Quizify/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7457085885537280002/?originTrackingId=G3rBrVuXQkmTXKipB7ES4g%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/Quizify/",
  githubUrl: "https://github.com/AhmedRaza186/Quizify",
  linkedinUrl: null,
  technologies: [
    "HTML",
    "CSS",
    "JavaScript",
    "Firebase"
  ],
  description: "Built a stateful quiz engine featuring robust Firebase authentication, secure real-time score synchronization, and a custom responsive UI architecture.",
  caseStudy: {
    intro: "An interactive quiz application with user authentication, score tracking, and real-time feedback.",
    problem: null,
    approach: null,
    solution: "An interactive quiz application with user authentication, score tracking, and real-time feedback.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const healthMate = {
  slug: "healthmate",
  title: "HealthMate",
  category: "Full Stack",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Healthmate/healthmate-logo.jpg",
  uiScreenshots: ["/assets/projects/Healthmate/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7429524809665110016/?originTrackingId=ztXzZ7piQ9u9eFCgKxiaOg%3D%3D"
  },
  liveUrl: "https://health-mate12.netlify.app/",
  githubUrl: "https://github.com/AhmedRaza186/HealthMate",
  linkedinUrl: null,
  technologies: [
    "HTML",
    "CSS",
    "JavaScript",
    "Firebase"
  ],
  description: "A health tracking web app to monitor daily habits, BMI, and wellness goals.",
  caseStudy: {
    intro: "A health tracking web app to monitor daily habits, BMI, and wellness goals.",
    problem: null,
    approach: null,
    solution: "A health tracking web app to monitor daily habits, BMI, and wellness goals.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const rollClash = {
  slug: "roll-clash",
  title: "Roll Clash",
  category: "Games",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Rollclash/rollclash-logo.jpg",
  uiScreenshots: ["/assets/projects/Rollclash/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7396530695965208576/?originTrackingId=z5%2BzP%2FtnTXSBGXzTTXSgKw%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/Roll-Clash/",
  githubUrl: "https://github.com/AhmedRaza186/Roll-Clash",
  linkedinUrl: null,
  technologies: [
    "JavaScript",
    "CSS",
    "HTML"
  ],
  description: "A 2-player dice game with score tracking, animations, and a leaderboard using HTML, CSS & JS.",
  caseStudy: {
    intro: "A 2-player dice game with score tracking, animations, and a leaderboard using HTML, CSS & JS.",
    problem: null,
    approach: null,
    solution: "A 2-player dice game with score tracking, animations, and a leaderboard using HTML, CSS & JS.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const guessMyNumber = {
  slug: "guess-my-number",
  title: "Guess My Number",
  category: "Games",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Guessmynumber/guessmynumber-logo.jpg",
  uiScreenshots: ["/assets/projects/Guessmynumber/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7402336069133733888/?originTrackingId=kyr5DSssTCmMeNztfOhj6Q%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/guessTheNumber/",
  githubUrl: "https://github.com/AhmedRaza186/guessTheNumber",
  linkedinUrl: null,
  technologies: [
    "JavaScript",
    "HTML",
    "CSS"
  ],
  description: "\"Guess My Number\" is a fun, interactive number guessing game where you try to guess a randomly generated number and earn points for each round.",
  caseStudy: {
    intro: "\"Guess My Number\" is a fun, interactive number guessing game where you try to guess a randomly generated number and earn points for each round.",
    problem: null,
    approach: null,
    solution: "\"Guess My Number\" is a fun, interactive number guessing game where you try to guess a randomly generated number and earn points for each round.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const ticTacToe = {
  slug: "tic-tac-toe",
  title: "Tic Tac Toe",
  category: "Games",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Tictactoe/tictactoe-log.jpg",
  uiScreenshots: ["/assets/projects/Tictactoe/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7374767817335808001/?originTrackingId=V84RUI2STiSQWJOajDQVXw%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/My-Tic-Tac-Toe-game/",
  githubUrl: "https://github.com/AhmedRaza186/My-Tic-Tac-Toe-game",
  linkedinUrl: null,
  technologies: [
    "JavaScript",
    "HTML",
    "CSS"
  ],
  description: "A lightweight Tic Tac Toe game made with HTML, CSS, and JS featuring player vs player, player vs computer, and popup-based results.",
  caseStudy: {
    intro: "A lightweight Tic Tac Toe game made with HTML, CSS, and JS featuring player vs player, player vs computer, and popup-based results.",
    problem: null,
    approach: null,
    solution: "A lightweight Tic Tac Toe game made with HTML, CSS, and JS featuring player vs player, player vs computer, and popup-based results.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const eatUCrave = {
  slug: "eat-u-crave",
  title: "Eat U Crave",
  category: "Frontend",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Eatyoucrave/eatyoucrave-logo.jpg",
  uiScreenshots: ["/assets/projects/Eatyoucrave/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7391783898428448768/?originTrackingId=%2Bx%2BCt%2FadQ5u3GJdm5A3V3w%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/Eat-You-Crave/",
  githubUrl: "https://github.com/AhmedRaza186/Eat-You-Crave",
  linkedinUrl: null,
  technologies: [
    "HTML",
    "CSS",
    "JavaScript"
  ],
  description: "A modern ecommerce storefront for food lovers - discover what you prefer and order with ease.",
  caseStudy: {
    intro: "A modern ecommerce storefront for food lovers - discover what you prefer and order with ease.",
    problem: null,
    approach: null,
    solution: "A modern ecommerce storefront for food lovers - discover what you prefer and order with ease.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const buyYouWant = {
  slug: "buy-you-want",
  title: "Buy You Want",
  category: "Frontend",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Buyyouwant/buyyouwant-logo.jpg",
  uiScreenshots: ["/assets/projects/Buyyouwant/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7385610773785636864/?originTrackingId=qI3TLHaOSbWKi32%2F4kcWrw%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/Buy-You-Want/",
  githubUrl: "https://github.com/AhmedRaza186/Buy-You-Want",
  linkedinUrl: null,
  technologies: [
    "HTML",
    "CSS",
    "JavaScript"
  ],
  description: "Buy You Want is a responsive e-commerce website built using HTML, CSS, and JavaScript. It features a dynamic add-to-cart system with real-time updates and automatic price calculations.",
  caseStudy: {
    intro: "Buy You Want is a responsive e-commerce website built using HTML, CSS, and JavaScript. It features a dynamic add-to-cart system with real-time updates and automatic price calculations.",
    problem: null,
    approach: null,
    solution: "Buy You Want is a responsive e-commerce website built using HTML, CSS, and JavaScript. It features a dynamic add-to-cart system with real-time updates and automatic price calculations.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const linkUp = {
  slug: "linkup",
  title: "LinkUp",
  category: "Frontend",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Linkup/linkup-logo.jpg",
  uiScreenshots: ["/assets/projects/Linkup/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7398170873117032448/?originTrackingId=s39Ac2%2F7RZeG5EZOBIn%2F4w%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/LinkUp/",
  githubUrl: "https://github.com/AhmedRaza186/LinkUp",
  linkedinUrl: null,
  technologies: [
    "HTML",
    "CSS",
    "JavaScript"
  ],
  description: "Engineered a comprehensive local-storage state management system with full CRUD operations, mock authentication workflows, and dynamic theme switching.",
  caseStudy: {
    intro: "LinkUp is a social media web app built during the Saylani Mini Hackathon. It includes authentication, post creation, editing, liking, filtering, and theme switching - all powered by localStorage.",
    problem: null,
    approach: null,
    solution: "LinkUp is a social media web app built during the Saylani Mini Hackathon. It includes authentication, post creation, editing, liking, filtering, and theme switching - all powered by localStorage.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const luxurs = {
  slug: "luxurs",
  title: "Luxurs.",
  category: "Frontend",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Luxurs/luxurs-logo.jpg",
  uiScreenshots: ["/assets/projects/Luxurs/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7388855999979261954/?originTrackingId=9OKMGzrTRquk%2F0u5CNLfjQ%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/Luxurs./",
  githubUrl: "https://github.com/AhmedRaza186/Luxurs.",
  linkedinUrl: null,
  technologies: [
    "HTML",
    "CSS",
    "JavaScript"
  ],
  description: "Luxurs. represents luxury, power, and motion in one seamless experience. Built to showcase premium car brands with cinematic visuals and immersive effects.",
  caseStudy: {
    intro: "Luxurs. represents luxury, power, and motion in one seamless experience. Built to showcase premium car brands with cinematic visuals and immersive effects.",
    problem: null,
    approach: null,
    solution: "Luxurs. represents luxury, power, and motion in one seamless experience. Built to showcase premium car brands with cinematic visuals and immersive effects.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const fakeStore = {
  slug: "fakestore",
  title: "FakeStore",
  category: "API Projects",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Fakestore/fakestore-logo.jpg",
  uiScreenshots: ["/assets/projects/Fakestore/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7420051573294166016/?originTrackingId=UCUm3ETyTb2ZsEWMHRNy7A%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/FakeStore-API-project/",
  githubUrl: "https://github.com/AhmedRaza186/FakeStore-API-project",
  linkedinUrl: null,
  technologies: [
    "JavaScript",
    "API",
    "HTML",
    "CSS"
  ],
  description: "A modern e-commerce web app built using Fake Store API, featuring dynamic product loading, a localStorage-based cart system, and quantity management.",
  caseStudy: {
    intro: "A modern e-commerce web app built using Fake Store API, featuring dynamic product loading, a localStorage-based cart system, and quantity management.",
    problem: null,
    approach: null,
    solution: "A modern e-commerce web app built using Fake Store API, featuring dynamic product loading, a localStorage-based cart system, and quantity management.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const forkify = {
  slug: "forkify",
  title: "Forkify",
  category: "API Projects",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Forkify/forkify-logo.jpg",
  uiScreenshots: ["/assets/projects/Forkify/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7418260292884836352/?originTrackingId=H0YOEYPhSFai%2B%2Fie%2BUP%2FXw%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/forkify/",
  githubUrl: "https://github.com/AhmedRaza186/Forkify",
  linkedinUrl: null,
  technologies: [
    "JavaScript",
    "API",
    "HTML",
    "CSS"
  ],
  description: "Forkify is a responsive recipe finder web app that allows users to search and explore over 1M recipes using an API with detailed recipe views and smooth navigation.",
  caseStudy: {
    intro: "Forkify is a responsive recipe finder web app that allows users to search and explore over 1M recipes using an API with detailed recipe views and smooth navigation.",
    problem: null,
    approach: null,
    solution: "Forkify is a responsive recipe finder web app that allows users to search and explore over 1M recipes using an API with detailed recipe views and smooth navigation.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const newsWave = {
  slug: "newswave",
  title: "NewsWave",
  category: "API Projects",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Newswave/newswave-logo.jpg",
  uiScreenshots: ["/assets/projects/Newswave/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7417123938578755586/?originTrackingId=cUaDO8RqQMG2bDFJsU73gQ%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/NewsWave/",
  githubUrl: "https://github.com/AhmedRaza186/NewsWave",
  linkedinUrl: null,
  technologies: [
    "JavaScript",
    "API",
    "HTML",
    "CSS"
  ],
  description: "A dynamic news web app built with JavaScript and APIs, featuring real-time news fetching, category-based filtering, search functionality, and a fully responsive UI.",
  caseStudy: {
    intro: "A dynamic news web app built with JavaScript and APIs, featuring real-time news fetching, category-based filtering, search functionality, and a fully responsive UI.",
    problem: null,
    approach: null,
    solution: "A dynamic news web app built with JavaScript and APIs, featuring real-time news fetching, category-based filtering, search functionality, and a fully responsive UI.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

const atmos = {
  slug: "atmos",
  title: "Atmos",
  category: "API Projects",
  year: 2025,
  featured: false,
  logoImg: null,
  thumbnail: "/assets/projects/Atmos/atmos-logo.jpg",
  uiScreenshots: ["/assets/projects/Atmos/screen-1.webp"],
  demo: {
    type: "linkedin",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7415374400100925440/?originTrackingId=yXqB5EowRx%2BcInkMb5Q7Sg%3D%3D"
  },
  liveUrl: "https://ahmedraza186.github.io/Atmos---The-weather-App/",
  githubUrl: "https://github.com/AhmedRaza186/Atmos---The-weather-App",
  linkedinUrl: null,
  technologies: [
    "JavaScript",
    "API",
    "HTML",
    "CSS"
  ],
  description: "A mini weather app built using the OpenWeather API that fetches real-time data, handles API errors, and displays live weather updates.",
  caseStudy: {
    intro: "A mini weather app built using the OpenWeather API that fetches real-time data, handles API errors, and displays live weather updates.",
    problem: null,
    approach: null,
    solution: "A mini weather app built using the OpenWeather API that fetches real-time data, handles API errors, and displays live weather updates.",
    features: [],
    role: "Frontend Developer",
    challenges: null,
    outcome: null
  }
};

export const projects = [
  graymat,
  chotaBoss,
  tandemBridge,
  autoQA,
  tradeSift,
  goldenKeyEstates,
  oralMax,
  picThroughCode,
  perfumeAI,
  userManagementSystem,
  vipSetup,
  noirCafe,
  quizify,
  healthMate,
  rollClash,
  guessMyNumber,
  ticTacToe,
  eatUCrave,
  buyYouWant,
  linkUp,
  luxurs,
  fakeStore,
  forkify,
  newsWave,
  atmos
];
