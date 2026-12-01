/**
 * Career history. Employment dates are intentionally omitted: none were supplied or verified.
 * Achievements are stated at the level of detail the owner approved, with no internal system names.
 * Public wording rule: the Microsoft Finance work was a client engagement. Never state or imply direct
 * Microsoft employment, and never name the engaging firm (tests/content.test.ts enforces both).
 */
export interface Role {
  id: string
  organization: string
  /**
   * How the work was engaged, shown with the organization ("Microsoft Finance — Client Engagement").
   * Used where the work was delivered through a client engagement, so no direct employment is implied.
   */
  engagement?: string
  title: string
  status: 'Current' | 'Previous'
  summary: string
  /** Three things the role is accountable for, drawn from the approved focus areas. */
  highlights: string[]
  focus: string[]
}

export const roles: Role[] = [
  {
    id: 'otsuka',
    organization: 'Otsuka Pharmaceuticals',
    title: 'Senior Manager, IT Engineer – BI',
    status: 'Current',
    summary: 'Leading enterprise BI engineering and analytics platform modernization.',
    highlights: [
      'Sets technical direction for BI engineering and leads delivery across business and technology teams.',
      'Delivers governed Power BI field reporting on shared semantic models.',
      'Modernizes the analytics platform and how reports are built, secured and run.',
    ],
    focus: ['Enterprise BI', 'Power BI field reporting', 'Analytics platform engineering', 'Cross-functional technical leadership', 'Reporting modernization'],
  },
  {
    id: 'microsoft-finance',
    organization: 'Microsoft Finance',
    engagement: 'Client Engagement',
    title: 'Senior Data Engineer',
    status: 'Previous',
    summary: 'Engineered Azure enterprise data platforms within the Microsoft Finance data ecosystem.',
    highlights: [
      'Built Azure enterprise data architecture and scalable ETL/ELT on Databricks, PySpark and Delta Lake.',
      'Drove Microsoft Fabric modernization, Power BI semantic models and dynamic row-level security.',
      'Automated data-freshness monitoring and tuned pipelines for reliability and performance.',
    ],
    focus: ['Azure data architecture', 'ETL/ELT engineering', 'Databricks, PySpark & Delta Lake', 'Microsoft Fabric', 'Semantic models & Dynamic RLS', 'Freshness automation'],
  },
]

/**
 * Anonymized enterprise engineering. No employer data, internal names, screenshots, figures or
 * architecture: outcomes are stated as an overview, by Atresh's choice.
 */
export interface CaseStudy {
  id: 'performance' | 'fabric' | 'freshness' | 'security'
  /** Short label for the selector. */
  label: string
  title: string
  /** The journey stage this work illustrates (see journey.ts); 'ops' is "around every stage". */
  stage: 'transform' | 'lakehouse' | 'semantic' | 'ops'
  problem: string
  approach: string
  result: string
  stack: string[]
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'performance',
    stage: 'transform',
    label: 'Faster pipelines',
    title: 'Spark & Delta Lake performance',
    problem: 'A long-running Spark workload and a slow extractor cycle were squeezing downstream reporting windows.',
    approach: 'Re-engineered the Spark transformations around Delta Lake file layout, and moved extraction to an incremental cadence.',
    result: 'Processing time cut dramatically, so reporting gets fresher data on a faster cycle.',
    stack: ['Apache Spark', 'PySpark', 'Delta Lake', 'Databricks'],
  },
  {
    id: 'fabric',
    stage: 'lakehouse',
    label: 'Fabric modernization',
    title: 'Microsoft Fabric modernization',
    problem: 'Analytics workloads were fragmented across engines and copies of the same data.',
    approach: 'Moved enterprise analytics onto Fabric lakehouses on OneLake, with shared semantic models on top.',
    result: 'One governed copy of the data behind enterprise reporting, and fewer engines to maintain.',
    stack: ['Microsoft Fabric', 'OneLake', 'Lakehouse', 'Semantic Models'],
  },
  {
    id: 'freshness',
    stage: 'ops',
    label: 'Freshness monitoring',
    title: 'Data freshness & operational automation',
    problem: 'Stale data fails silently: dashboards keep rendering long after an upstream pipeline stalls.',
    approach: 'Automated freshness checks against expected arrival, wired to event-driven Logic Apps and Power Automate alerts.',
    result: 'Upstream delays surface early, so engineers act before business users notice.',
    stack: ['Azure', 'Logic Apps', 'Power Automate'],
  },
  {
    id: 'security',
    stage: 'semantic',
    label: 'Security in the model',
    title: 'Semantic modeling & dynamic RLS',
    problem: 'One reporting estate had to serve distinct audiences with strict data-isolation boundaries.',
    approach: 'Dynamic row-level security and shared DAX business logic inside governed Power BI semantic models.',
    result: 'One model serves every audience safely, without duplicated reports or logic.',
    stack: ['Power BI', 'DAX', 'Dynamic RLS'],
  },
]
