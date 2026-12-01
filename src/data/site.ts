/**
 * Single source of truth for identity, links and navigation.
 * Only verified information lives here. Leave a field null rather than guessing:
 * components hide any action whose value is null.
 */
export interface Person {
  fullName: string
  displayName: string
  role: string
  organization: string
  headline: string
  identity: string[]
  years: string
  location: string | null
}

export interface Links {
  github: string
  linkedin: string
  /** Public email address. Not found in any verified project file, so it stays null until approved. */
  email: string | null
  /** Path or URL to a public résumé PDF (e.g. "./resume.pdf" in /public). Null hides every résumé action. */
  resume: string | null
}

export const person: Person = {
  fullName: 'Lakshman Atresh Somayajula',
  displayName: 'Atresh',
  role: 'Senior Manager, IT Engineer – BI',
  organization: 'Otsuka Pharmaceuticals',
  headline: 'Data & AI Engineering Leader',
  identity: ['Data & AI Engineering Leader', 'Cloud Data Architect', 'BI Engineering Specialist'],
  years: '10+',
  location: null,
}

export const links: Links = {
  github: 'https://github.com/atreshsoma',
  linkedin: 'https://www.linkedin.com/in/atresh/',
  email: null,
  resume: null,
}

export const hero = {
  greeting: "HI, I'M ATRESH.",
  headline: person.headline,
  body: 'I architect cloud data platforms on Microsoft Azure and Fabric — from PySpark and ADF pipelines to governed lakehouses, Power BI semantic models, and AI workflows.',
  credentials: ['10+ Years of Engineering Experience', 'Enterprise Data Architecture', 'Microsoft Azure, Fabric & Databricks', 'Power BI, Semantic Models & AI'],
  /** The statement that resolves when the portrait has become the data architecture. */
  sequence: {
    lead: 'Raw data in.',
    emphasis: 'Trusted decisions',
    tail: 'out.',
    note: 'The platform I design and build: from source systems to lakehouse tables, semantic models, dashboards and AI.',
  },
}

export const about = {
  lead: 'Over ten years in data and analytics engineering — turning fragile pipelines into governed cloud lakehouses on Azure and Microsoft Fabric, and building the semantic models and AI tools teams rely on daily.',
  pillars: [
    {
      title: 'Platforms that scale',
      body: 'Medallion lakehouses across Azure, ADLS Gen2, Databricks, Synapse, and Microsoft Fabric — anchored on one governed copy of the data.',
    },
    {
      title: 'Performance that shows',
      body: 'Slow Spark jobs, extractors, and semantic models re-engineered with Delta Lake layout tuning, incremental loads, and disciplined DAX.',
    },
    {
      title: 'Intelligence people trust',
      body: 'Enterprise Power BI reporting with dynamic RLS, automated freshness monitoring, and AI assistants grounded in governed semantic models.',
    },
  ],
}

export const contact = {
  heading: "Let's Build Something Meaningful.",
  body: 'Whether you are scaling an enterprise data platform, modernizing onto Microsoft Fabric, strengthening Power BI governance, or shipping an AI product — let’s talk.',
  topics: [
    'Enterprise Data Architecture',
    'Azure & Microsoft Fabric Modernization',
    'Power BI & Semantic Governance',
    'AI Workflows & Product Engineering',
  ],
}

export const footer = `© ${new Date().getFullYear()} ${person.fullName}. Designed with purpose. Engineered with precision.`

export interface NavItem {
  id: string
  label: string
  /** Extra section ids that should light up this nav item while in view. */
  also?: string[]
}

export const nav: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'expertise', label: 'Expertise', also: ['platform'] },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]
