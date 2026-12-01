/**
 * The Azure & Fabric platform, organised by the same seven stages as the hero's architecture.
 * Every service below comes from the technology lists Atresh supplied; each "use" line describes
 * the capability he listed (pipelines, CDC, incremental loads, semantic models, RLS...), with no
 * invented metrics, clients or scale.
 */
export interface Service {
  symbol: string
  name: string
  use: string
}

export interface Column {
  id: string
  num: string
  stage: string
  /** 0 raw data … 1 decisions: drives the cobalt → gold colour ramp shared with the hero. */
  along: number
  services: Service[]
}

export const platform: Column[] = [
  {
    id: 'sources',
    num: '01',
    stage: 'Sources',
    along: 0,
    services: [
      { symbol: 'Sq', name: 'Azure SQL', use: 'Operational and warehouse sources modelled for change capture and incremental extraction.' },
      { symbol: 'Ap', name: 'REST APIs', use: 'SaaS and service APIs brought in on schedule, with paging, retries and schema checks.' },
    ],
  },
  {
    id: 'ingest',
    num: '02',
    stage: 'Ingest',
    along: 1 / 6,
    services: [
      { symbol: 'Df', name: 'Azure Data Factory', use: 'Parameterised, metadata-driven pipelines: incremental and CDC loads, dependency-aware scheduling and retries.' },
      { symbol: 'Fp', name: 'Fabric Pipelines', use: 'Orchestration inside Microsoft Fabric as estates modernise onto OneLake.' },
    ],
  },
  {
    id: 'lake',
    num: '03',
    stage: 'Lake',
    along: 2 / 6,
    services: [
      { symbol: 'Dl', name: 'ADLS Gen2', use: 'Hierarchical, append-only landing zones that keep raw history for replay and audit.' },
      { symbol: 'Ol', name: 'OneLake', use: 'One copy of the data for every Fabric workload, with no duplication between engines.' },
    ],
  },
  {
    id: 'transform',
    num: '04',
    stage: 'Transform',
    along: 3 / 6,
    services: [
      { symbol: 'Ps', name: 'PySpark', use: 'Distributed cleansing, conformance and business logic, tested with data-quality rules.' },
      { symbol: 'Db', name: 'Databricks', use: 'Spark compute for heavy transformation, tuned for file layout, partitioning and cost.' },
      { symbol: 'Py', name: 'Python', use: 'Ingestion frameworks, automation and the glue between services.' },
      { symbol: 'Sl', name: 'SQL', use: 'Set-based transformation, modelling and the reconciliation queries that prove numbers right.' },
    ],
  },
  {
    id: 'lakehouse',
    num: '05',
    stage: 'Lakehouse',
    along: 4 / 6,
    services: [
      { symbol: 'De', name: 'Delta Lake', use: 'ACID tables in a medallion layout, tuned so heavy Spark workloads finish in a fraction of the time.' },
      { symbol: 'Sy', name: 'Synapse Analytics', use: 'Enterprise warehousing and SQL analytics over the lake.' },
      { symbol: 'Fb', name: 'Microsoft Fabric', use: 'Lakehouse and warehouse modernisation: moving enterprise analytics onto Fabric.' },
      { symbol: 'Fw', name: 'Fabric Warehouse', use: 'T-SQL warehousing on the same OneLake Delta tables, for SQL-first teams and workloads.' },
      { symbol: 'Uc', name: 'Unity Catalog', use: 'Governance: ownership, lineage and access managed in one place.' },
    ],
  },
  {
    id: 'semantic',
    num: '06',
    stage: 'Semantic',
    along: 5 / 6,
    services: [
      { symbol: 'Sm', name: 'Semantic Models', use: 'Business definitions and measures written once and reused by every report.' },
      { symbol: 'Dx', name: 'DAX', use: 'Measures that stay fast and correct under real filter contexts.' },
      { symbol: 'Dk', name: 'Direct Lake', use: 'Power BI reading Delta tables directly: import speed without import copies.' },
      { symbol: 'Rl', name: 'Dynamic RLS', use: 'Security in the model, not the report: one model that serves every audience safely.' },
      { symbol: 'Ir', name: 'Incremental Refresh', use: 'Refresh only what changed, so large models stay fresh within their windows.' },
    ],
  },
  {
    id: 'consume',
    num: '07',
    stage: 'BI · AI',
    along: 1,
    services: [
      { symbol: 'Pb', name: 'Power BI', use: 'Enterprise and field reporting people actually use to decide, built on governed models.' },
      { symbol: 'Cs', name: 'Copilot Studio', use: 'Assistants grounded in trusted, governed data rather than guesswork.' },
      { symbol: 'Ai', name: 'AI APIs', use: 'Agentic workflows and AI features wired into data products.' },
    ],
  },
]

/** The services that keep the platform running and shipping, across every stage. */
export const operations: Service[] = [
  { symbol: 'Fn', name: 'Azure Functions', use: 'Event-driven compute for the small jobs pipelines should not do: validation, hooks, notifications.' },
  { symbol: 'La', name: 'Logic Apps', use: 'Workflow automation and integration for operational processes, approvals and alerts.' },
  { symbol: 'Pa', name: 'Power Automate', use: 'Business-side automation that removes manual operational steps.' },
  { symbol: 'Do', name: 'Azure DevOps', use: 'Repos, pipelines and releases for data and BI assets.' },
  { symbol: 'Gh', name: 'GitHub', use: 'Version control and CI for personal products and tooling.' },
]

/**
 * A compact, recruiter-friendly index of the same stack, grouped by what each tool does. Every entry
 * appears elsewhere in this file, architecture.ts or expertise.ts.
 */
export const techIndex: { group: string; items: string[] }[] = [
  { group: 'Ingestion & orchestration', items: ['Azure Data Factory', 'Fabric Pipelines', 'CDC & incremental loads', 'Logic Apps', 'Azure Functions'] },
  { group: 'Storage & lakehouse', items: ['ADLS Gen2', 'OneLake', 'Delta Lake', 'Fabric Lakehouse', 'Fabric Warehouse', 'Synapse Analytics'] },
  { group: 'Processing', items: ['Databricks', 'PySpark', 'Spark SQL', 'Python', 'SQL'] },
  { group: 'Semantic models & BI', items: ['Power BI', 'DAX', 'Semantic models', 'Direct Lake', 'Dynamic RLS', 'Incremental refresh'] },
  { group: 'Governance & DevOps', items: ['Unity Catalog', 'Azure DevOps', 'GitHub', 'Power Automate', 'Freshness monitoring'] },
  { group: 'AI & product', items: ['Copilot Studio', 'AI APIs', 'React', 'TypeScript', 'Flask'] },
]
