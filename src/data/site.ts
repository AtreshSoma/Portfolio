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
  /** Short credibility line above the name. */
  eyebrow: `${person.organization} · ex-Microsoft`,
  body: 'I design and build the cloud data platforms enterprises run on: Azure and Microsoft Fabric lakehouses, PySpark pipelines, governed Power BI semantic models and the AI workflows on top.',
  /** Verifiable facts only: no invented metrics. */
  proof: [
    { value: '10+', label: 'years in data & analytics engineering' },
    { value: 'Microsoft', label: 'Senior Data Engineer, Finance' },
    { value: 'Otsuka', label: 'leads enterprise BI engineering' },
    { value: '3', label: 'products built end to end' },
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
  lead: 'Over ten years of turning fragile pipelines into governed cloud platforms. At Microsoft I engineered Finance data platforms on Azure and Spark. At Otsuka I lead the BI engineering behind governed Power BI field reporting.',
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
