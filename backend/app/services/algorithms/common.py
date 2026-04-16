from collections import deque
from typing import Dict, List, Optional, Set, Tuple

from app.models.graph import AlgorithmResult, Graph


def build_adjacency(graph: Graph) -> Dict[str, List[str]]:
    adjacency = {vertex.id: [] for vertex in graph.vertices}
    for edge in graph.edges:
        adjacency[edge.source].append(edge.target)
        adjacency[edge.target].append(edge.source)
    return adjacency


def build_weighted_adjacency(graph: Graph) -> Dict[str, List[Tuple[str, float]]]:
    adjacency = {vertex.id: [] for vertex in graph.vertices}
    for edge in graph.edges:
        adjacency[edge.source].append((edge.target, edge.weight))
        adjacency[edge.target].append((edge.source, edge.weight))
    return adjacency


def reconstruct_path(parent: Dict[str, Optional[str]], end_id: str) -> List[str]:
    path: List[str] = []
    current = end_id
    while current is not None:
        path.append(current)
        current = parent.get(current)
    return list(reversed(path))


def convert_distances_to_json(distances: Dict[str, float]) -> Dict[str, Optional[float]]:
    result: Dict[str, Optional[float]] = {}
    for vertex_id, distance in distances.items():
        if distance == float("inf"):
            result[vertex_id] = None
        else:
            result[vertex_id] = distance
    return result


def build_coloring_result(
    graph: Graph,
    colors: Dict[str, int],
    color_groups: Dict[str, List[str]],
    algorithm_name: str,
) -> AlgorithmResult:
    color_groups_labels: Dict[str, List[str]] = {}
    for color, vertex_ids in color_groups.items():
        labels: List[str] = []
        for vertex_id in vertex_ids:
            vertex = next((v for v in graph.vertices if v.id == vertex_id), None)
            if vertex:
                labels.append(vertex.label)
        color_groups_labels[color] = labels

    return AlgorithmResult(
        algorithm=algorithm_name,
        status="Completed",
        path=None,
        visited=None,
        distances=None,
        colors=colors,
        color_groups=color_groups_labels,
        colors_used=len(color_groups),
    )


def is_distance_greater_than(
    adjacency: Dict[str, List[str]],
    v1: str,
    v2: str,
    min_dist: int,
    start_time: float,
    timeout: float,
) -> bool:
    if v1 == v2:
        return False

    if time_elapsed(start_time) > timeout:
        return True

    visited: Set[str] = {v1}
    queue = deque([(v1, 0)])

    while queue:
        current, dist = queue.popleft()

        if time_elapsed(start_time) > timeout:
            return True

        if current == v2:
            return dist > min_dist

        if dist >= min_dist:
            continue

        for neighbor in adjacency.get(current, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append((neighbor, dist + 1))

    return True


def time_elapsed(start_time: float) -> float:
    import time

    return time.time() - start_time
