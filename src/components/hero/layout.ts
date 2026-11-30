/**
 * The architecture the portrait becomes: four sources fan in to ingestion, a straight backbone
 * runs through the lake, transformation, lakehouse and semantic model, then fans out to BI and AI.
 * Positions are percentages of the sticky stage, shared by the WebGL engine and the DOM labels.
 * Landscape reads left to right; portrait screens read top to bottom.
 */
export type LabelSide = 'below' | 'left' | 'above' | 'right'

export interface DiagramNode {
  id: string
  /** Position along the pipeline, 0 (raw data) … 1 (decisions). Drives colour and build order. */
  along: number
  /** Relative node size. */
  r: number
  land: { x: number; y: number; side: LabelSide }
  port: { x: number; y: number; side: LabelSide }
  label: string
  /** Stage number shown with the label, for the seven named stages. */
  num?: string
}

export const nodes: DiagramNode[] = [
  { id: 'sql', along: 0, r: 0.62, land: { x: 11, y: 52, side: 'left' }, port: { x: 17, y: 35, side: 'above' }, label: 'SQL' },
  { id: 'api', along: 0, r: 0.62, land: { x: 11, y: 60, side: 'left' }, port: { x: 39, y: 35, side: 'above' }, label: 'APIs' },
  { id: 'files', along: 0, r: 0.62, land: { x: 11, y: 68, side: 'left' }, port: { x: 61, y: 35, side: 'above' }, label: 'Files' },
  { id: 'events', along: 0, r: 0.62, land: { x: 11, y: 76, side: 'left' }, port: { x: 83, y: 35, side: 'above' }, label: 'Events' },
  { id: 'ingest', along: 1 / 6, r: 1, land: { x: 26, y: 64, side: 'below' }, port: { x: 50, y: 45, side: 'right' }, label: 'Ingest', num: '02' },
  { id: 'lake', along: 2 / 6, r: 1, land: { x: 39, y: 64, side: 'below' }, port: { x: 50, y: 53.5, side: 'right' }, label: 'Lake', num: '03' },
  { id: 'transform', along: 3 / 6, r: 1, land: { x: 52, y: 64, side: 'below' }, port: { x: 50, y: 62, side: 'right' }, label: 'Transform', num: '04' },
  { id: 'lakehouse', along: 4 / 6, r: 1.45, land: { x: 65, y: 64, side: 'below' }, port: { x: 50, y: 70.5, side: 'right' }, label: 'Lakehouse', num: '05' },
  { id: 'semantic', along: 5 / 6, r: 1, land: { x: 78, y: 64, side: 'below' }, port: { x: 50, y: 79, side: 'right' }, label: 'Semantic', num: '06' },
  { id: 'bi', along: 1, r: 1.1, land: { x: 90, y: 55, side: 'below' }, port: { x: 33, y: 89, side: 'below' }, label: 'Power BI' },
  { id: 'ai', along: 1, r: 1.1, land: { x: 90, y: 73, side: 'below' }, port: { x: 67, y: 89, side: 'below' }, label: 'AI' },
]

/** Directed edges by node index: fan-in, backbone, fan-out. */
export const edges: [number, number][] = [
  [0, 4],
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [8, 10],
]

/** Group captions for the two ends of the pipeline (landscape only; phones show node names). */
export const groups = [
  { id: 'g-sources', num: '01', label: 'Sources', along: 0, land: { x: 11, y: 45.5 } },
  { id: 'g-consume', num: '07', label: 'BI · AI', along: 1, land: { x: 90, y: 47 } },
]
