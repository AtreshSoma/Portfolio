/**
 * Expertise as one record's journey through the platform. Order 48213 is an illustrative example:
 * the payloads, paths and code show how this kind of platform is built, not any employer's data,
 * systems or architecture. Services per stage come from toolkit.ts; each stage's rule from
 * architecture.ts.
 *
 * Artifact lines use a tiny markup: segments of [text, tone?], where tone is
 *   k  keyword (cobalt)   s  string / value   g  the record (gold)   c  comment (muted)
 */
export type Tone = 'k' | 's' | 'g' | 'c'
export type Segment = string | [string, Tone]

export interface Step {
  /** Matches a stage id in architecture.ts and toolkit.ts. */
  id: string
  title: string
  body: string
  /** Where the artifact comes from, shown in the console header. */
  source: string
  /** What this stage is engineered for: the decisions a reviewer should notice. */
  focus: string[]
  /** Code-style artifact. Step 07 renders a dashboard tile and an assistant answer instead. */
  lines: Segment[][]
}

export const RECORD = '48213'

export const steps: Step[] = [
  {
    id: 'sources',
    title: 'The raw signal',
    body: 'An order changes in a sales system. Operational databases, SaaS APIs, files and event streams are where every number begins.',
    source: 'REST API · response',
    focus: ['Source contracts', 'Freshness SLA'],
    lines: [
      [['GET', 'k'], ' /v2/orders?updated_since=', ['2026-11-29T23:00Z', 's']],
      [['200 OK', 'k'], ['  · 1,284 changed orders', 'c']],
      ['{'],
      ['  "order_id": ', [RECORD, 'g'], ','],
      ['  "region": ', ['"West"', 's'], ',  "currency": ', ['"EUR"', 's'], ','],
      ['  "amount": ', ['1249.00', 's'], ','],
      ['  "updated_at": ', ['"2026-11-30T05:58:12Z"', 's']],
      ['}'],
    ],
  },
  {
    id: 'ingest',
    title: 'Only what changed',
    body: 'A metadata-driven pipeline copies just the delta since the last watermark, with retries and dependency-aware scheduling. Full reloads are the fallback.',
    source: 'Azure Data Factory · run',
    focus: ['CDC', 'Orchestration', 'Retries'],
    lines: [
      [['pipeline ', 'k'], ' pl_orders_incremental'],
      [['activity ', 'k'], ' Copy · REST → ADLS Gen2'],
      [['mode     ', 'k'], ' CDC · change tracking on sales.orders'],
      [['source   ', 'k'], ' updated_at > ', ["'2026-11-29T23:00Z'", 's']],
      [['retry    ', 'k'], ' 3 × exponential backoff'],
      [['after    ', 'k'], ' pl_customers ', ['(dependency)', 'c']],
      [['status   ', 'k'], ' ✓ Succeeded · 1,284 rows · order ', [RECORD, 'g']],
      [['watermark', 'k'], ' → ', ["'2026-11-30T05:58Z'", 's']],
    ],
  },
  {
    id: 'lake',
    title: 'Land it raw, keep it forever',
    body: 'The payload lands append-only in the bronze zone, partitioned by date, so any defect downstream can be replayed from the source of truth.',
    source: 'ADLS Gen2 · bronze',
    focus: ['Replayable', 'Partitioned'],
    lines: [
      [['abfss://', 'k'], 'bronze@lake.dfs.core.windows.net/'],
      ['  orders/'],
      ['    ingest_date=', ['2026-11-30', 's'], '/'],
      ['      part-00000.snappy.parquet  ', ['append-only', 'c']],
      [''],
      [['schema ', 'k'], ' order_id:long  region:string  amount:decimal(12,2)'],
      [['rows   ', 'k'], ' 1,284  ', ['· contains ', 'c'], [RECORD, 'g']],
    ],
  },
  {
    id: 'transform',
    title: 'Make it trustworthy',
    body: 'Spark removes duplicates, converts currency and applies tested quality rules at scale. Most slowness here is a file-layout problem, so layout is designed, not inherited.',
    source: 'Databricks · PySpark',
    focus: ['Data quality', 'Performance'],
    lines: [
      ['silver = (bronze'],
      ['  .', ['dropDuplicates', 'k'], '([', ['"order_id"', 's'], '])'],
      ['  .', ['join', 'k'], '(fx_rates, ', ['"currency"', 's'], ')'],
      ['  .', ['withColumn', 'k'], '(', ['"amount_usd"', 's'], ', F.col(', ['"amount"', 's'], ') * F.col(', ['"rate"', 's'], '))'],
      ['  .', ['filter', 'k'], '(F.col(', ['"amount_usd"', 's'], ') > 0)'],
      ['  .', ['repartition', 'k'], '(', ['"ingest_date"', 's'], '))  ', ['# right-sized files', 'c']],
      [['# ', 'c'], ['order ', 'c'], [RECORD, 'g'], ['  West  1249.00 EUR × 1.09 = ', 'c'], ['1361.41 USD', 's']],
    ],
  },
  {
    id: 'lakehouse',
    title: 'One governed copy',
    body: 'An ACID MERGE upserts the order into a gold Delta table: versioned, compacted and Z-ordered, so BI and AI read the same governed copy.',
    source: 'Delta Lake · gold',
    focus: ['ACID', 'Governance', 'Scale'],
    lines: [
      [['MERGE INTO', 'k'], ' gold.fact_orders t'],
      [['USING', 'k'], ' silver_orders s ', ['ON', 'k'], ' t.order_id = s.order_id'],
      [['WHEN MATCHED THEN', 'k'], ' UPDATE SET *'],
      [['WHEN NOT MATCHED THEN', 'k'], ' INSERT *;'],
      [''],
      [['OPTIMIZE', 'k'], ' gold.fact_orders ', ['ZORDER BY', 'k'], ' (region);'],
      [['-- version 412 · order ', 'c'], [RECORD, 'g'], [' upserted · time travel on', 'c']],
      [['-- idempotent: re-running the batch changes nothing', 'c']],
    ],
  },
  {
    id: 'semantic',
    title: 'Define it once, secure it once',
    body: 'A measure defines revenue once for every report. Dynamic row-level security in the model decides who may see the West region, so one model serves every audience.',
    source: 'Semantic model · DAX',
    focus: ['Security', 'One definition'],
    lines: [
      [['Revenue', 'g'], ' := ', ['SUM', 'k'], ' ( fact_orders[amount_usd] )'],
      [''],
      [['-- role "Regional Manager": dynamic RLS', 'c']],
      ['[region] = ', ['LOOKUPVALUE', 'k'], ' ('],
      ['    dim_user[region],'],
      ['    dim_user[upn], ', ['USERPRINCIPALNAME', 'k'], ' () )'],
      [['-- order ', 'c'], [RECORD, 'g'], [' → visible to West managers only', 'c']],
      [['-- Direct Lake on OneLake: Delta read in place, no import copy', 'c']],
    ],
  },
  {
    id: 'consume',
    title: 'A decision, with evidence',
    body: 'The order is now part of a number a manager acts on, and an assistant can explain it from the same governed model rather than guessing.',
    source: 'Power BI · Copilot',
    focus: ['Adoption', 'Grounded AI'],
    lines: [],
  },
]
