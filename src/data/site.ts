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
  headline: person.headline,
  /** The professional identity, shown above the name. */
  eyebrow: person.headline,
  /** The disciplines, in one line under the headline. */
  focus: ['Enterprise Data Architecture', 'Microsoft Azure', 'Microsoft Fabric', 'Business Intelligence', 'AI & Automation'],
  body: 'I architect scalable enterprise data platforms, modernize analytics ecosystems, and build intelligent solutions that transform complex information into actionable business insights.',
  /**
   * Four areas of practice, each with the tools that back it. No figures: the owner chose to show
   * expertise through architecture and outcomes, never runtime numbers or invented metrics.
   */
  proof: [
    { area: 'Enterprise Data Architecture', detail: 'Azure · Fabric · governed lakehouses' },
    { area: 'Cloud & Lakehouse Engineering', detail: 'Databricks · PySpark · Delta Lake' },
    { area: 'BI & Analytics Leadership', detail: 'Power BI · semantic models · RLS' },
    { area: 'AI & Product Engineering', detail: 'JobAgent · QUANTA · PlayMagic' },
  ],
  /** The statement that resolves when the portrait has become the data architecture. */
  sequence: {
    lead: 'Raw data in.',
    emphasis: 'Trusted decisions',
    tail: 'out.',
    note: 'The platform I design and build: from source systems to lakehouse tables, semantic models, dashboards and AI.',
  },
}

export const about = {
  lead: 'Over ten years of turning fragile pipelines into governed cloud platforms. I previously supported Microsoft Finance through a client engagement, engineering Azure and Spark data platforms. At Otsuka I lead the BI engineering behind governed Power BI field reporting.',
}

export const contact = {
  heading: "Let's Build Something Meaningful.",
  body: 'Scaling an enterprise data platform, moving onto Microsoft Fabric, tightening Power BI governance or shipping an AI product? I am glad to compare notes.',
}

export const footer = `© ${new Date().getFullYear()} ${person.fullName}.`

export interface NavItem {
  id: string
  label: string
  /** Extra section ids that should light up this nav item while in view. */
  also?: string[]
}

export const nav: NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]
