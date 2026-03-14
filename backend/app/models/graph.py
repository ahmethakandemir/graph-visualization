from pydantic import BaseModel
from typing import List, Dict, Optional, Tuple
from enum import Enum


class Vertex(BaseModel):
    id: str
    label: str
    x: float
    y: float
    color: str = "#1976d2"


class Edge(BaseModel):
    id: str
    source: str
    target: str
    weight: float = 1.0
    color: str = "#666666"


class Graph(BaseModel):
    id: str
    name: str
    vertices: List[Vertex]
    edges: List[Edge]


class AlgorithmType(str, Enum):
    BFS = "bfs"
    DFS = "dfs"
    DIJKSTRA = "dijkstra"


class AlgorithmRequest(BaseModel):
    graph: Graph
    algorithm: AlgorithmType
    start_vertex: str
    end_vertex: Optional[str] = None


class AlgorithmResult(BaseModel):
    algorithm: str
    status: str
    path: Optional[List[str]] = None
    visited: Optional[List[str]] = None
    distances: Optional[Dict[str, float]] = None
