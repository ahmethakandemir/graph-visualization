from collections import deque
from typing import Optional

from app.models.graph import AlgorithmResult, Graph

from .common import build_adjacency, reconstruct_path


def bfs(graph: Graph, start_id: str, end_id: Optional[str] = None) -> AlgorithmResult:
    adjacency = build_adjacency(graph)

    if start_id not in adjacency:
        return AlgorithmResult(
            algorithm="BFS",
            status="Path not found",
            path=None,
            visited=[],
        )

    visited = []
    queue = deque([start_id])
    parent = {start_id: None}

    while queue:
        current = queue.popleft()
        if current not in visited:
            visited.append(current)

            if end_id and current == end_id:
                path = reconstruct_path(parent, end_id)
                return AlgorithmResult(
                    algorithm="BFS",
                    status="Path found",
                    path=path,
                    visited=visited,
                )

            for neighbor in adjacency.get(current, []):
                if neighbor not in visited and neighbor not in parent:
                    parent[neighbor] = current
                    queue.append(neighbor)

    if end_id:
        return AlgorithmResult(
            algorithm="BFS",
            status="Path not found",
            path=None,
            visited=visited,
        )

    return AlgorithmResult(
        algorithm="BFS",
        status="Traversal completed",
        path=None,
        visited=visited,
    )
