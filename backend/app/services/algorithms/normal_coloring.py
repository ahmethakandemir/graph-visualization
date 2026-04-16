from typing import Dict, List, Optional, Tuple

from app.models.graph import AlgorithmResult, Graph

from .common import build_coloring_result


def normal_coloring(graph: Graph, time_limit: Optional[float] = 30.0) -> AlgorithmResult:
    """Solve minimum graph coloring with a MIP model translated from OPL to DOcplex."""
    if not graph.vertices:
        return AlgorithmResult(
            algorithm="Coloring",
            status="Completed",
            path=None,
            visited=None,
            distances=None,
            colors={},
            color_groups={},
            colors_used=0,
        )

    try:
        from docplex.mp.model import Model
    except Exception:
        return AlgorithmResult(
            algorithm="Exact Coloring (DOcplex)",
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
    max_colors = n

    # OPL uses 1..n indexing; keep same indexing in DOcplex for a direct translation.
    vertex_index_to_id: Dict[int, str] = {idx + 1: vertex.id for idx, vertex in enumerate(ordered_vertices)}
    id_to_vertex_index: Dict[str, int] = {vertex_id: idx for idx, vertex_id in vertex_index_to_id.items()}

    edges: List[Tuple[int, int]] = []
    seen_undirected = set()
    for edge in graph.edges:
        if edge.source not in id_to_vertex_index or edge.target not in id_to_vertex_index:
            continue
        u = id_to_vertex_index[edge.source]
        v = id_to_vertex_index[edge.target]
        if u == v:
            continue
        undirected = (min(u, v), max(u, v))
        if undirected in seen_undirected:
            continue
        seen_undirected.add(undirected)
        edges.append(undirected)

    mdl = Model(name="graph_coloring")
    if time_limit and time_limit > 0:
        mdl.parameters.timelimit = float(time_limit)

    V = range(1, n + 1)
    K = range(1, max_colors + 1)

    x = {(v, k): mdl.binary_var(name=f"x_{v}_{k}") for v in V for k in K}
    y = {k: mdl.binary_var(name=f"y_{k}") for k in K}

    mdl.minimize(mdl.sum(y[k] for k in K))

    for v in V:
        mdl.add_constraint(mdl.sum(x[v, k] for k in K) == 1, ctname=f"ctOneColor_{v}")

    for (u, v) in edges:
        for k in K:
            mdl.add_constraint(x[u, k] + x[v, k] <= 1, ctname=f"ctConflict_{u}_{v}_{k}")

    for v in V:
        for k in K:
            mdl.add_constraint(x[v, k] <= y[k], ctname=f"ctColorUsed_{v}_{k}")

    for k in range(2, max_colors + 1):
        mdl.add_constraint(y[k] <= y[k - 1], ctname=f"ctSymmetry_{k}")

    mdl.add_constraint(x[1, 1] == 1, ctname="ctAnchor")

    solution = mdl.solve(log_output=False)
    if solution is None:
        return AlgorithmResult(
            algorithm="Exact Coloring (DOcplex)",
            status="No feasible solution found (or no CPLEX runtime available).",
            path=None,
            visited=None,
            distances=None,
            colors=None,
            color_groups=None,
            colors_used=None,
        )

    colors: Dict[str, int] = {}
    color_groups: Dict[str, List[str]] = {}

    for v in V:
        assigned_color = None
        for k in K:
            if solution.get_value(x[v, k]) > 0.5:
                assigned_color = k
                break

        if assigned_color is None:
            continue

        vertex_id = vertex_index_to_id[v]
        colors[vertex_id] = assigned_color
        color_key = str(assigned_color)
        if color_key not in color_groups:
            color_groups[color_key] = []
        color_groups[color_key].append(vertex_id)

    result = build_coloring_result(
        graph=graph,
        colors=colors,
        color_groups=color_groups,
        algorithm_name="Exact Coloring (DOcplex)",
    )

    objective_value = int(round(solution.objective_value)) if solution.objective_value is not None else len(color_groups)
    result.status = f"Optimal (Chromatic number: {objective_value})"
    result.colors_used = objective_value
    return result
