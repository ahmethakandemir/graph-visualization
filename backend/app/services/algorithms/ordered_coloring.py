from typing import Dict, List, Set

from app.models.graph import AlgorithmResult, Graph

from .common import build_adjacency, build_coloring_result


def ordered_coloring(graph: Graph) -> AlgorithmResult:
    adjacency = build_adjacency(graph)

    degrees = {vertex.id: len(adjacency.get(vertex.id, [])) for vertex in graph.vertices}
    sorted_vertices = sorted(graph.vertices, key=lambda vertex: (-degrees.get(vertex.id, 0), vertex.label))

    colors: Dict[str, int] = {}
    color_groups: Dict[str, List[str]] = {}

    for vertex in sorted_vertices:
        vertex_id = vertex.id
        used_colors: Set[int] = set()
        for neighbor in adjacency.get(vertex_id, []):
            if neighbor in colors:
                used_colors.add(colors[neighbor])

        color = 1
        while color in used_colors:
            color += 1

        colors[vertex_id] = color

        color_key = str(color)
        if color_key not in color_groups:
            color_groups[color_key] = []
        color_groups[color_key].append(vertex_id)

    return build_coloring_result(graph, colors, color_groups, "Ordered Coloring")
