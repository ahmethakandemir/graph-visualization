import time
from typing import Dict, List

from app.models.graph import AlgorithmResult, Graph

from .common import build_adjacency, build_coloring_result, is_distance_greater_than


def packing_coloring(graph: Graph, timeout: float = 5.0) -> AlgorithmResult:
    start_time = time.time()

    adjacency = build_adjacency(graph)
    vertex_ids = [vertex.id for vertex in graph.vertices]

    if not vertex_ids:
        return AlgorithmResult(
            algorithm="Packing Coloring",
            status="Completed",
            path=None,
            visited=None,
            distances=None,
            colors={},
            color_groups={},
            colors_used=0,
        )

    def check_distance_timeout(v1: str, v2: str, min_dist: int) -> bool:
        if time.time() - start_time > timeout:
            return True
        return is_distance_greater_than(adjacency, v1, v2, min_dist, start_time, timeout)

    colors: Dict[str, int] = {}
    sorted_vertices = sorted(graph.vertices, key=lambda vertex: (-len(adjacency.get(vertex.id, [])), vertex.label))

    for vertex in sorted_vertices:
        vertex_id = vertex.id

        if time.time() - start_time > timeout:
            break

        color = 1
        max_attempts = 100
        attempts = 0

        while attempts < max_attempts:
            attempts += 1

            if time.time() - start_time > timeout:
                break

            valid = True
            for other_id in colors:
                if colors[other_id] == color:
                    min_dist = color + 1
                    if not check_distance_timeout(vertex_id, other_id, min_dist):
                        valid = False
                        break

            if valid:
                colors[vertex_id] = color
                break

            color += 1

    color_groups: Dict[str, List[str]] = {}
    for vertex_id, color in colors.items():
        color_key = str(color)
        if color_key not in color_groups:
            color_groups[color_key] = []
        color_groups[color_key].append(vertex_id)

    status = "Completed"
    if time.time() - start_time > timeout:
        status = "Completed (timeout reached)"

    result = build_coloring_result(graph, colors, color_groups, "Packing Coloring")
    result.status = status
    return result
