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
  focus: string[]
}

export const roles: Role[] = [
  {
    id: 'otsuka',
    organization: 'Otsuka Pharmaceuticals',
    title: 'Senior Manager, IT Engineer – BI',
    status: 'Current',
    summary:
      'Leading enterprise BI engineering and analytics platform modernization — delivering governed Power BI field reporting, semantic modeling, and technical direction across reporting estates.',
    focus: [
      'Enterprise business intelligence',
      'Power BI field reporting',
      'Analytics platform engineering',
      'Technical leadership',
      'Reporting modernization',
    ],
  },
  {
    id: 'microsoft',
    organization: 'Microsoft',
    client: 'Finance — Mercury Data Management',
    title: 'Senior Data Engineer',
    status: 'Previous',
    summary:
      'Engineered Azure-based enterprise data platforms and distributed Spark/Delta Lake pipelines for Microsoft Finance, driving Microsoft Fabric modernization, semantic models, and automated freshness monitoring.',
    focus: [
      'Azure enterprise data platforms',
      'Distributed PySpark & Delta Lake engineering',
      'Microsoft Fabric modernization',
      'Semantic models & Dynamic RLS',
      'Pipeline performance optimization',
      'Freshness monitoring & operational automation',
    ],
  },
]

/** Outcomes, stated as an overview (no figures on the public page, by Atresh's choice). */
export interface Impact {
  id: 'performance' | 'fabric' | 'security' | 'freshness'
  label: string
  detail: string
  tech: string
}

export const impact: Impact[] = [
  {
    id: 'performance',
    label: 'Faster pipelines',
    detail: 'Heavy Spark and extraction workloads optimized with Delta Lake, so data lands in a fraction of the time.',
    tech: 'PySpark · Delta Lake · Databricks',
  },
  {
    id: 'fabric',
    label: 'Fabric modernization',
    detail: 'Enterprise analytics moved onto Microsoft Fabric, built around one governed copy of the data.',
    tech: 'Microsoft Fabric · OneLake · Lakehouse',
  },
  {
    id: 'security',
    label: 'Security-aware reporting',
    detail: 'Dynamic row-level security built into the semantic model, so one model safely serves every audience.',
    tech: 'Power BI · DAX · Dynamic RLS',
  },
  {
    id: 'freshness',
    label: 'Freshness monitoring',
    detail: 'Automated checks flag late data early so engineering teams can investigate upstream delays before reports go stale.',
    tech: 'Azure · Logic Apps · Power Automate',
  },
]
