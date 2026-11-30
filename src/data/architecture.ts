/**
 * A generic, vendor-documented reference architecture. It describes how modern Azure / Fabric
 * analytics platforms are commonly built. It is not a diagram of any employer's internal system.
 */
export interface Stage {
  id: string
  label: string
  short: string
  role: string
  tech: string[]
  practice: string
}

export const stages: Stage[] = [
  {
    id: 'sources',
    label: 'Data Sources',
    short: 'Sources',
    role: 'Operational systems, SaaS APIs, files and event streams: the raw signal of the business.',
    tech: ['SQL Server', 'REST APIs', 'Files', 'Events'],
    practice: 'Contract every source: owner, schema, latency expectation and a freshness SLA before the first pipeline is built.',
  },
  {
    id: 'ingest',
    label: 'Ingestion',
    short: 'Ingest',
    role: 'Batch and incremental extraction with change data capture, retries and dependency-aware scheduling.',
    tech: ['Azure Data Factory', 'Fabric Pipelines', 'CDC'],
    practice: 'Load incrementally with watermarks. Full reloads are a fallback, never the default.',
  },
  {
    id: 'lake',
    label: 'Data Lake',
    short: 'Lake',
    role: 'Immutable landing zone that preserves raw history for replay, audit and reprocessing.',
    tech: ['ADLS Gen2', 'OneLake', 'Parquet'],
    practice: 'Keep bronze raw and append-only so any downstream defect can be replayed from source of truth.',
  },
  {
    id: 'transform',
    label: 'Transformation',
    short: 'Transform',
    role: 'Distributed cleansing, conformance and business logic with tested data-quality rules.',
    tech: ['PySpark', 'Databricks', 'Spark SQL'],
    practice: 'Partition, Z-order and compact deliberately: most Spark slowness is a file-layout problem.',
  },
  {
    id: 'lakehouse',
    label: 'Lakehouse',
    short: 'Lakehouse',
    role: 'ACID Delta tables in a medallion layout: one governed copy of the data for BI and AI alike.',
    tech: ['Delta Lake', 'Fabric Lakehouse', 'Unity Catalog'],
    practice: 'Gold tables are products: documented, owned, versioned and monitored for freshness.',
  },
  {
    id: 'semantic',
    label: 'Semantic Model',
    short: 'Semantic',
    role: 'Business definitions, measures and row-level security expressed once and reused everywhere.',
    tech: ['Fabric Semantic Models', 'DAX', 'Direct Lake', 'Dynamic RLS'],
    practice: 'Security belongs in the model, not the report. Dynamic RLS keeps one model serving every audience.',
  },
  {
    id: 'consume',
    label: 'Power BI / AI',
    short: 'BI · AI',
    role: 'Dashboards, field reporting, copilots and agentic workflows built on trusted, governed data.',
    tech: ['Power BI', 'Copilot Studio', 'AI APIs'],
    practice: 'An assistant is only as trustworthy as the semantic model beneath it.',
  },
]
