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
  focus: string[]
}

export const roles: Role[] = [
  {
    id: 'otsuka',
    organization: 'Otsuka Pharmaceuticals',
    title: 'Senior Manager, IT Engineer – BI',
    status: 'Current',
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
    focus: [
      'Microsoft Finance Mercury Data Management',
      'Azure-based enterprise data platforms',
      'Distributed data engineering',
      'Microsoft Fabric modernization',
      'Semantic models and enterprise reporting',
      'Data pipeline performance optimization',
      'Automation and intelligent monitoring',
    ],
  },
]

/** Outcomes, stated as an overview (no figures on the public page, by Atresh's choice). */
export interface Impact {
  id: 'performance' | 'fabric' | 'security' | 'freshness'
  label: string
  detail: string
}

export const impact: Impact[] = [
  { id: 'performance', label: 'Faster pipelines', detail: 'Heavy Spark and extraction workloads optimized with Delta Lake, so data lands in a fraction of the time.' },
  { id: 'fabric', label: 'Fabric modernization', detail: 'Enterprise analytics moved onto Microsoft Fabric, on one governed copy of the data.' },
  { id: 'security', label: 'Security-aware reporting', detail: 'Dynamic row-level security, so one model safely serves every audience.' },
  { id: 'freshness', label: 'Always-fresh data', detail: 'Freshness monitoring and automated workflows that catch issues before people do.' },
]
