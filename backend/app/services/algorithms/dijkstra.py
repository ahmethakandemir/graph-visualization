import heapq
from typing import Dict, Optional

from app.models.graph import AlgorithmResult, Graph

from .common import build_weighted_adjacency, convert_distances_to_json, reconstruct_path


def dijkstra(graph: Graph, start_id: str, end_id: Optional[str] = None) -> AlgorithmResult:
    adjacency = build_weighted_adjacency(graph)

    if start_id not in adjacency:
        return AlgorithmResult(
            algorithm="Dijkstra",
            status="Path not found",
            path=None,
            visited=[],
            distances={},
        )

    distances: Dict[str, float] = {vertex.id: float("inf") for vertex in graph.vertices}
    distances[start_id] = 0
    parent = {start_id: None}
    visited = []

    pq = [(0, start_id)]

    while pq:
        current_dist, current = heapq.heappop(pq)

        if current in visited:
            continue

        visited.append(current)

        if end_id and current == end_id:
            path = reconstruct_path(parent, end_id)
            json_distances = convert_distances_to_json(distances)
            return AlgorithmResult(
                algorithm="Dijkstra",
                status="Path found",
                path=path,
                visited=visited,
                distances=json_distances,
            )

        for neighbor, weight in adjacency.get(current, []):
            new_dist = current_dist + weight
            if new_dist < distances.get(neighbor, float("inf")):
                distances[neighbor] = new_dist
                parent[neighbor] = current
                heapq.heappush(pq, (new_dist, neighbor))

    json_distances = convert_distances_to_json(distances)

    if end_id and end_id not in visited:
        return AlgorithmResult(
            algorithm="Dijkstra",
            status="Path not found",
            path=None,
            visited=visited,
            distances=json_distances,
        )

    return AlgorithmResult(
        algorithm="Dijkstra",
        status="Traversal completed",
        path=None,
        visited=visited,
        distances=json_distances,
    )
