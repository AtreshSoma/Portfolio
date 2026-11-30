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
  body: 'I architect scalable data platforms, transform complex information into actionable intelligence, and build intelligent digital experiences that deliver measurable business impact.',
  credentials: ['10+ Years of Engineering Experience', 'Enterprise Data Architecture', 'Microsoft Azure & Fabric', 'Data, Analytics & AI'],
  /** The statement that resolves when the portrait has become the data architecture. */
  sequence: {
    lead: 'Raw data in.',
    emphasis: 'Trusted decisions',
    tail: 'out.',
    note: 'The platform I design and build: from source systems to semantic models, dashboards and AI.',
  },
}

export const about = {
  lead: 'I build the data platforms enterprises run on, and the intelligence on top of them. For more than ten years I have designed cloud lakehouses on Microsoft Azure and Fabric, turned slow, fragile pipelines into fast, reliable ones, and shipped the semantic models and dashboards people use to make decisions.',
  pillars: [
    { title: 'Platforms that scale', body: 'Cloud lakehouses on Azure and Microsoft Fabric, built around one governed copy of the data.' },
    { title: 'Performance that shows', body: 'Slow, fragile pipelines rebuilt into fast, reliable ones, measured in the hours they give back.' },
    { title: 'Intelligence people trust', body: 'Semantic models, dynamic RLS and assistants grounded in governed data, not guesswork.' },
  ],
}

export const contact = {
  heading: "Let's Build Something Meaningful.",
  body: "Interested in data engineering, intelligent applications, enterprise analytics, or innovative digital experiences? Let's connect.",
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
