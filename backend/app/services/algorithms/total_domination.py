from typing import Dict, List, Set

from app.models.graph import AlgorithmResult, Graph

from .common import build_adjacency, build_coloring_result


def total_domination(graph: Graph) -> AlgorithmResult:
    if not graph.vertices:
        return build_coloring_result(graph, {}, {}, "Total Domination")

    try:
        from docplex.mp.model import Model
    except Exception:
        return AlgorithmResult(
            algorithm="Total Domination",
            status="DOcplex is not installed. Install docplex and a CPLEX runtime.",
            path=None,
            visited=None,
            distances=None,
            colors=None,
            color_groups=None,
            colors_used=None,
        )

    ordered_vertices = sorted(graph.vertices, key=lambda vertex: vertex.label)
    n = len(ordered_vertices)
    V = range(1, n + 1)

    index_to_vertex_id: Dict[int, str] = {
        idx + 1: vertex.id for idx, vertex in enumerate(ordered_vertices)
    }
    vertex_id_to_index: Dict[str, int] = {
        vertex_id: idx for idx, vertex_id in index_to_vertex_id.items()
    }

    neighbors: Dict[int, Set[int]] = {v: set() for v in V}
    for edge in graph.edges:
        if edge.source not in vertex_id_to_index or edge.target not in vertex_id_to_index:
            continue

        u = vertex_id_to_index[edge.source]
        v = vertex_id_to_index[edge.target]
        if u == v:
            continue

        neighbors[u].add(v)
        neighbors[v].add(u)

    model = Model(name="domination")
    x = {v: model.binary_var(name=f"X_{v}") for v in V}

    model.minimize(model.sum(x[v] for v in V))

    for v in V:
        model.add_constraint(
            model.sum(x[u] for u in neighbors[v]) >= 1,
            ctname=f"dom_{v}",
        )

    solution = model.solve(log_output=False)
    if solution is None:
        return AlgorithmResult(
            algorithm="Total Domination",
            status="No feasible solution found (or no CPLEX runtime available).",
            path=None,
            visited=None,
            distances=None,
            colors=None,
            color_groups=None,
            colors_used=None,
        )

    dominating_set: Set[str] = set()
    for v in V:
        if solution.get_value(x[v]) > 0.5:
            dominating_set.add(index_to_vertex_id[v])

    colors: Dict[str, int] = {}
    color_groups: Dict[str, List[str]] = {
        "1": [index_to_vertex_id[v] for v in V if index_to_vertex_id[v] in dominating_set]
    }
    for vertex_id in vertex_id_to_index:
        colors[vertex_id] = 1 if vertex_id in dominating_set else 2

    result = build_coloring_result(graph, colors, color_groups, "Total Domination")
    result.status = f"Optimal (Total Dominating set size: {len(dominating_set)})"
    return result