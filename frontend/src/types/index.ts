export interface Vertex {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  weight: number;
  color: string;
}

export interface Graph {
  id: string;
  name: string;
  vertices: Vertex[];
  edges: Edge[];
}

export type AlgorithmType = 'bfs' | 'dfs' | 'dijkstra' | 'ordered_coloring' | 'packing_coloring' | 'normal_coloring' | 'b_coloring' | 'domination' | 'total_domination';

export interface AlgorithmRequest {
  graph: Graph;
  algorithm: AlgorithmType;
  start_vertex: string;
  end_vertex: string | null;
}

export interface AlgorithmResult {
  algorithm: string;
  status: string;
  path: string[] | null;
  visited: string[] | null;
  distances: Record<string, number | null> | null;
  colors: Record<string, number> | null;
  color_groups: Record<string, string[]> | null;
  colors_used: number | null;
}

export interface SimulationStep {
  visited: string[];
  current: string | null;
  path: string[] | null;
}
