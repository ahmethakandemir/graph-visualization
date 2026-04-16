from typing import Dict, List, Set, Tuple

from app.models.graph import AlgorithmResult, Graph

from .common import build_coloring_result


def b_coloring(graph: Graph) -> AlgorithmResult:
    if not graph.vertices:
        return build_coloring_result(graph, {}, {}, "B-Coloring")

    try:
        from docplex.mp.model import Model
    except Exception:
        return AlgorithmResult(
            algorithm="B-Coloring",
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
    k_max = n

    V = range(1, n + 1)
    C = range(1, k_max + 1)

    index_to_vertex_id: Dict[int, str] = {
        idx + 1: vertex.id for idx, vertex in enumerate(ordered_vertices)
    }
    vertex_id_to_index: Dict[str, int] = {
        vertex_id: idx for idx, vertex_id in index_to_vertex_id.items()
    }

    edge_pairs: Set[Tuple[int, int]] = set()
    for edge in graph.edges:
        if edge.source not in vertex_id_to_index or edge.target not in vertex_id_to_index:
            continue

        u = vertex_id_to_index[edge.source]
        v = vertex_id_to_index[edge.target]
        if u == v:
            continue

        a, b = (u, v) if u < v else (v, u)
        edge_pairs.add((a, b))

    neighbors: Dict[int, Set[int]] = {v: set() for v in V}
    for u, v in edge_pairs:
        neighbors[u].add(v)
        neighbors[v].add(u)

    model = Model(name="b_coloring")

    x = {(v, i): model.binary_var(name=f"x_{v}_{i}") for v in V for i in C}
    y = {(v, i): model.binary_var(name=f"y_{v}_{i}") for v in V for i in C}
    z = {i: model.binary_var(name=f"z_{i}") for i in C}

    model.maximize(model.sum(z[i] for i in C))

    for v in V:
        model.add_constraint(
            model.sum(x[v, i] for i in C) == 1,
            ctname=f"ctAssign_{v}",
        )

    for u, v in edge_pairs:
        for i in C:
            model.add_constraint(
                x[u, i] + x[v, i] <= 1,
                ctname=f"ctProper_{u}_{v}_{i}",
            )

    for v in V:
        for i in C:
            model.add_constraint(
                y[v, i] <= x[v, i],
                ctname=f"ctBvertexColor_{v}_{i}",
            )

    for v in V:
        for i in C:
            for j in C:
                if j == i:
                    continue
                model.add_constraint(
                    y[v, i] <= x[v, j] + model.sum(x[u, j] for u in neighbors[v]),
                    ctname=f"ctBvertexNbr_{v}_{i}_{j}",
                )

    for i in C:
        model.add_constraint(
            model.sum(y[v, i] for v in V) >= z[i],
            ctname=f"ctBclass_{i}",
        )

    for v in V:
        for i in C:
            model.add_constraint(
                x[v, i] <= z[i],
                ctname=f"ctUsed_{v}_{i}",
            )

    for i in range(1, k_max):
        model.add_constraint(
            z[i] >= z[i + 1],
            ctname=f"ctSym_{i}",
        )

    solution = model.solve(log_output=False)
    if solution is None:
        return AlgorithmResult(
            algorithm="B-Coloring",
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
    b_vertices: List[str] = []

    for v in V:
        vertex_id = index_to_vertex_id[v]
        for i in C:
            if solution.get_value(x[v, i]) > 0.5:
                colors[vertex_id] = i
                color_key = str(i)
                if color_key not in color_groups:
                    color_groups[color_key] = []
                color_groups[color_key].append(vertex_id)

                if solution.get_value(y[v, i]) > 0.5:
                    b_vertices.append(vertex_id)
                break

    result = build_coloring_result(graph, colors, color_groups, "B-Coloring")
    b_chromatic = int(round(solution.objective_value)) if solution.objective_value is not None else len(color_groups)
    result.colors_used = b_chromatic
    result.status = f"Optimal (b-chromatic number: {b_chromatic}, b-vertices: {len(b_vertices)})"
    return result
