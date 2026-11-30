export interface Expertise {
  id: string
  number: string
  title: string
  summary: string
  tech: string[]
  /** Stages of the reference data architecture this discipline owns (see architecture.ts). */
  stages: string[]
}

export const expertise: Expertise[] = [
  {
    id: 'data-engineering',
    number: '01',
    title: 'Data Engineering',
    summary: 'Scalable ETL/ELT pipelines, distributed processing, ingestion frameworks, CDC, incremental loading, and data quality.',
    tech: ['Python', 'SQL', 'PySpark', 'Apache Spark', 'Azure Data Factory', 'Databricks', 'Delta Lake'],
    stages: ['ingest', 'transform'],
  },
  {
    id: 'cloud-architecture',
    number: '02',
    title: 'Cloud & Data Architecture',
    summary: 'Modern cloud-native architectures, scalable lakehouses, enterprise data warehouses, and optimized storage systems.',
    tech: ['Microsoft Azure', 'ADLS Gen2', 'Azure SQL', 'Azure Synapse Analytics', 'Microsoft Fabric', 'Unity Catalog'],
    stages: ['lake', 'lakehouse'],
  },
  {
    id: 'bi-analytics',
    number: '03',
    title: 'Business Intelligence & Analytics',
    summary: 'Enterprise reporting, semantic modeling, performance optimization, actionable dashboards, and data governance.',
    tech: ['Power BI', 'DAX', 'Direct Lake', 'RLS', 'Dynamic RLS', 'Incremental Refresh', 'Fabric Semantic Models'],
    stages: ['semantic', 'consume'],
  },
  {
    id: 'ai-automation',
    number: '04',
    title: 'AI & Intelligent Automation',
    summary: 'AI-powered applications, workflow automation, intelligent assistants, and operational efficiency.',
    tech: ['Microsoft Copilot Studio', 'Azure Functions', 'Logic Apps', 'Power Automate', 'AI APIs', 'Agentic workflows'],
    stages: ['consume'],
  },
  {
    id: 'product-engineering',
    number: '05',
    title: 'Software & Product Engineering',
    summary: 'Design and development of intelligent software products, modern web applications, automated workflows, and intuitive user experiences.',
    tech: ['React', 'TypeScript', 'Python', 'Flask', 'Astro', 'Git', 'Azure DevOps', 'GitHub'],
    stages: ['sources', 'consume'],
  },
]
