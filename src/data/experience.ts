/**
 * Career history. Employment dates are intentionally omitted: none were supplied or verified.
 * Achievements are stated at the level of detail the owner approved, with no internal system names.
 */
export interface Role {
  id: string
  organization: string
  client?: string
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
      'Sets technical direction for BI engineering across enterprise reporting estates.',
      'Delivers governed Power BI field reporting on shared semantic models.',
      'Modernizes the analytics platform and how reports are built, secured and run.',
    ],
    focus: ['Enterprise BI', 'Power BI field reporting', 'Analytics platform engineering', 'Technical leadership', 'Reporting modernization'],
  },
  {
    id: 'microsoft',
    organization: 'Microsoft',
    client: 'Finance · Mercury Data Management',
    title: 'Senior Data Engineer',
    status: 'Previous',
    summary: 'Engineered Azure enterprise data platforms for Microsoft Finance.',
    highlights: [
      'Built distributed PySpark and Delta Lake pipelines on Azure enterprise data platforms.',
      'Drove Microsoft Fabric modernization, semantic models and dynamic row-level security.',
      'Tuned pipeline performance and automated data-freshness monitoring.',
    ],
    focus: ['Azure data platforms', 'PySpark & Delta Lake', 'Microsoft Fabric', 'Semantic models & Dynamic RLS', 'Pipeline performance', 'Freshness monitoring'],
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
