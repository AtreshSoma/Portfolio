/**
 * Project metadata. Every capability below was verified against the project's own repository
 * or its live deployment. Screenshots are authentic captures from those projects.
 * JobAgent and QUANTA repositories are private, so no repository link is published for them.
 */
export interface Media {
  /** Path under public/media without width or extension, e.g. "quanta/overview". */
  src: string
  alt: string
  /** Short view name for the switcher, e.g. "Research". */
  label?: string
}

export interface ProjectLink {
  label: string
  href: string
  kind: 'live' | 'code'
}

export interface Project {
  id: string
  number: string
  name: string
  category: string
  tagline: string
  overview: string
  problem: string
  approach: string[]
  stack: string[]
  results: string[]
  media: Media[]
  links: ProjectLink[]
  /** Shown instead of links when a repository is private. */
  availability?: string
  disclaimer?: string
  visible: boolean
}

export const projects: Project[] = [
  {
    id: 'jobagent',
    number: '01',
    name: 'JobAgent',
    category: 'AI & Career Technology',
    tagline: 'It finds the roles, scores the fit, tailors the résumé and fills the form. You click Submit.',
    overview:
      'A local-first job search assistant. It discovers postings from public job-board APIs, scores each one with a deterministic, explainable model, and turns every strong match into a reviewable application packet: a tailored résumé, a cover letter, the detected applicant tracking system and a field-by-field fill plan.',
    problem:
      'Serious job searches drown in repetitive work, and most automation “helps” by inventing résumé claims or submitting applications nobody reviewed.',
    approach: [
      'Search adapters for public ATS APIs plus JSON-LD parsing of public job pages, with deduplication and hard disqualifier filters.',
      'Config-driven weighted scoring to a 0–100 score: the same inputs always give the same number, and every point is explained.',
      'Tailoring reorders and emphasises lines the master résumé already contains. It never adds a skill, title or claim.',
      'Playwright opens the real application, fills confident fields, uploads documents, then stops before the final Submit.',
    ],
    stack: ['Node.js 22', 'Python 3.12', 'SQLite (node:sqlite)', 'Playwright', 'python-docx', 'Chrome extension', 'Optional LLM'],
    results: [
      'Covers Greenhouse, Lever, Ashby, Workday, SmartRecruiters, Rippling, Oracle, iCIMS and more',
      'Search profiles span about 26 occupational families, configured in data rather than code',
      'Dashboard binds to 127.0.0.1 only; profile data stays in gitignored local files',
      'No CAPTCHA solving, login bypass or guessed legal and visa answers',
    ],
    media: [
      { src: 'jobagent/hero-1440-dark', label: 'Overview', alt: 'JobAgent overview: “All the work. Your call.” beside a stack of scored job cards' },
      { src: 'jobagent/tailor-1440-dark', label: 'Tailor', alt: 'JobAgent tailoring view comparing the master résumé with the tailored copy, showing zero added lines' },
      { src: 'jobagent/score-1440-light', label: 'Score', alt: 'JobAgent score breakdown: an 81 out of 100 match with every point explained' },
    ],
    links: [],
    availability: 'Private repository · walkthrough available on request',
    visible: true,
  },
  {
    id: 'quanta',
    number: '02',
    name: 'QUANTA',
    category: 'Financial Intelligence & Analytics',
    tagline: 'An equity research workstation that shows its work, and says what it does not know.',
    overview:
      'A research workstation for US and Indian equities. A local Flask web app (Overview, Discover, Research, Picks, Portfolio) sits on multi-factor screening, risk-first position sizing and walk-forward validation engines, and labels every call with the evidence behind its model.',
    problem:
      'Retail research tools present confident signals with no evidence, and different screens of the same tool often disagree about the same stock.',
    approach: [
      'One Decision object per ticker, built as the engine’s last step, so the web app, CLI, Streamlit desk, MCP server and ledger never disagree.',
      'Walk-forward validation harness with explicit leakage, cost-model and reproducibility guards.',
      'Risk-first sizing: ATR-based stops, a risk budget from the user’s own capital, and calls refused when reward-to-risk fails.',
      'A tamper-evident signal ledger records calls and scores outcomes against the benchmark.',
    ],
    stack: ['Python 3.11+', 'Flask', 'Vanilla JS', 'yfinance', 'SEC EDGAR', 'MCP server', 'pytest', 'Playwright'],
    results: [
      'Four independent engines over a shared decision core and 20 shared service modules',
      'Every call carries an evidence flag stating whether its model was tested out of sample',
      'Four test suites: Python, golden master, JavaScript and Playwright on desktop, tablet and phone',
      'Read-only by design: it places no orders',
    ],
    media: [
      { src: 'quanta/overview', label: 'Overview', alt: 'QUANTA Overview: market mood gauge, index quote board and intraday S&P 500 chart' },
      { src: 'quanta/research', label: 'Research', alt: 'QUANTA Research tear sheet for MSFT with decision, key levels, technical signals and multi-factor scores' },
      { src: 'quanta/discover', label: 'Discover', alt: 'QUANTA Discover: ranked opportunities with street targets, upside and 52-week ranges' },
    ],
    links: [],
    availability: 'Private repository · walkthrough available on request',
    disclaimer: 'Educational software. Not financial advice; no model here has a demonstrated out-of-sample edge, and no returns are claimed.',
    visible: true,
  },
  {
    id: 'playmagic',
    number: '03',
    name: 'PlayMagic',
    category: 'Personal Software Project',
    tagline: 'AETHERIA: a game hub you play with your hands, face and body. Nothing leaves the device.',
    overview:
      'A webcam-controlled hub of motion games built with plain HTML, CSS and ES modules, with no build step. MediaPipe hand, face and pose models run in the browser tab, and every game also works with a mouse, keyboard or touch.',
    problem:
      'Gesture interfaces are usually jittery, tiring and exclusive: they break without a camera and punish small tracking errors.',
    approach: [
      'visionOS-style input: the pointer snaps to targets and a pinch with either hand presses what is in focus.',
      'One-Euro filtering, hysteresis and debounce on every gesture, with all thresholds in a single tuning table.',
      'Camera and fallback input emit the same per-frame state, so every feature works without a camera.',
      'An adaptive quality governor steps resolution and particle density to hold frame rate; WebGL particles fall back to 2D.',
    ],
    stack: ['JavaScript (ES modules)', 'MediaPipe Tasks Vision', 'WebGL', 'Canvas 2D', 'Web Audio API', 'Web Workers'],
    results: [
      '18 games across motion, arcade, puzzle and creative play',
      '19 discoverable gestures tracked in a Spellbook',
      'Camera frames are processed locally and never uploaded',
      'Wonderland Portal: a separate storybook realm for young children',
    ],
    media: [
      { src: 'playmagic/home', label: 'Home', alt: 'AETHERIA Home: a two-column game picker listing 18 motion games' },
      { src: 'playmagic/rally', label: 'Nebula Rally', alt: 'Nebula Rally kart racer on a neon space track' },
      { src: 'playmagic/wonderland', label: 'Wonderland', alt: 'Wonderland Portal home with picture cards for each children’s world' },
    ],
    links: [
      { label: 'Play Live', href: 'https://atreshsoma.github.io/PlayMagic/', kind: 'live' },
      { label: 'Source', href: 'https://github.com/AtreshSoma/PlayMagic', kind: 'code' },
    ],
    visible: true,
  },
  {
    // No AstraLens repository or deployment was found locally or on GitHub (checked 2026-11-30).
    // Kept hidden so nothing is fabricated; fill in and set visible: true once it is public.
    id: 'astralens',
    number: '04',
    name: 'AstraLens',
    category: 'Creative Engineering & Web Experience',
    tagline: '',
    overview: '',
    problem: '',
    approach: [],
    stack: [],
    results: [],
    media: [],
    links: [],
    visible: false,
  },
]

export interface CaseStudy {
  id: string
  title: string
  problem: string
  approach: string
  stack: string[]
  result: string
  diagram: 'perf' | 'fabric' | 'freshness' | 'security'
}

/** Anonymized enterprise work. No employer data, internal names, screenshots or architecture. */
export const caseStudies: CaseStudy[] = [
  {
    id: 'perf',
    title: 'Spark & Delta Lake performance',
    problem: 'A long-running Spark workload and slow extractor cycle were bottlenecking downstream reporting windows.',
    approach: 'Re-engineered Spark transformations with Delta Lake file-layout optimization alongside incremental extraction cadence.',
    stack: ['Apache Spark', 'PySpark', 'Delta Lake'],
    result: 'Processing time cut dramatically, giving downstream reporting fresher data on a faster cadence.',
    diagram: 'perf',
  },
  {
    id: 'fabric',
    title: 'Microsoft Fabric modernization',
    problem: 'Fragmented enterprise analytics workloads needed consolidation onto a unified, governed lakehouse platform.',
    approach: 'Migrated enterprise analytics workloads onto Microsoft Fabric lakehouses, OneLake storage, and shared semantic models.',
    stack: ['Microsoft Fabric', 'OneLake', 'Semantic Models'],
    result: 'Unified enterprise reporting onto one governed OneLake copy with streamlined engine maintenance.',
    diagram: 'fabric',
  },
  {
    id: 'freshness',
    title: 'Data freshness & operational automation',
    problem: 'Stale data fails silently: executive dashboards keep rendering long after an upstream pipeline stalls.',
    approach: 'Engineered automated freshness checks paired with event-driven Azure Logic Apps and Power Automate alert workflows.',
    stack: ['Azure', 'Logic Apps', 'Power Automate'],
    result: 'Upstream delays surface proactively so engineering teams resolve pipeline issues before business users notice.',
    diagram: 'freshness',
  },
  {
    id: 'security',
    title: 'Semantic modeling & security',
    problem: 'A single enterprise reporting estate needed to serve distinct audiences with strict data-isolation boundaries.',
    approach: 'Implemented dynamic row-level security and shared DAX business logic inside governed Power BI semantic models.',
    stack: ['Power BI', 'DAX', 'Dynamic RLS'],
    result: 'One governed semantic model serves every audience safely without duplicating reports or logic.',
    diagram: 'security',
  },
]
