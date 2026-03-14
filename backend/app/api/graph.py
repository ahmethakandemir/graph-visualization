from fastapi import APIRouter, HTTPException
from typing import List, Dict
from app.models.graph import Graph, AlgorithmRequest, AlgorithmResult, AlgorithmType
from app.services.algorithms import GraphAlgorithms
from pathlib import Path
import json

router = APIRouter()

DATA_FILE = Path(__file__).resolve().parent.parent / "graphs.json"


def _serialize_graph(graph: Graph) -> Dict:
    if hasattr(graph, "model_dump"):
        return graph.model_dump()
    return graph.dict()


def _load_graphs() -> Dict[str, Graph]:
    if not DATA_FILE.exists():
        return {}
    try:
        with DATA_FILE.open("r", encoding="utf-8") as f:
            data = json.load(f)
        graphs: Dict[str, Graph] = {}
        items = data.values() if isinstance(data, dict) else data
        for item in items:
            try:
                graph = Graph(**item)
                graphs[graph.id] = graph
            except Exception:
                continue
        return graphs
    except Exception:
        return {}


def _save_graphs() -> None:
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    with DATA_FILE.open("w", encoding="utf-8") as f:
        json.dump([_serialize_graph(graph) for graph in graphs_db.values()], f, indent=2)


# In-memory storage for graphs (persisted to JSON)
graphs_db: Dict[str, Graph] = _load_graphs()


@router.post("/graphs", response_model=Graph)
def create_graph(graph: Graph):
    """Create a new graph"""
    graphs_db[graph.id] = graph
    _save_graphs()
    return graph


@router.get("/graphs", response_model=List[Graph])
def get_graphs():
    """Get all saved graphs"""
    return list(graphs_db.values())


@router.get("/graphs/{graph_id}", response_model=Graph)
def get_graph(graph_id: str):
    """Get a specific graph"""
    if graph_id not in graphs_db:
        raise HTTPException(status_code=404, detail="Graph not found")
    return graphs_db[graph_id]


@router.put("/graphs/{graph_id}", response_model=Graph)
def update_graph(graph_id: str, graph: Graph):
    """Update a graph"""
    if graph_id not in graphs_db:
        raise HTTPException(status_code=404, detail="Graph not found")
    graphs_db[graph_id] = graph
    _save_graphs()
    return graph


@router.delete("/graphs/{graph_id}")
def delete_graph(graph_id: str):
    """Delete a graph"""
    if graph_id not in graphs_db:
        raise HTTPException(status_code=404, detail="Graph not found")
    del graphs_db[graph_id]
    _save_graphs()
    return {"message": "Graph deleted successfully"}


@router.post("/algorithm/run", response_model=AlgorithmResult)
def run_algorithm(request: AlgorithmRequest):
    """Run a graph algorithm"""
    if request.algorithm == AlgorithmType.BFS:
        return GraphAlgorithms.bfs(
            request.graph, 
            request.start_vertex, 
            request.end_vertex
        )
    elif request.algorithm == AlgorithmType.DFS:
        return GraphAlgorithms.dfs(
            request.graph, 
            request.start_vertex, 
            request.end_vertex
        )
    elif request.algorithm == AlgorithmType.DIJKSTRA:
        return GraphAlgorithms.dijkstra(
            request.graph, 
            request.start_vertex, 
            request.end_vertex
        )
    elif request.algorithm == AlgorithmType.ORDERED_COLORING:
        return GraphAlgorithms.ordered_coloring(request.graph)
    elif request.algorithm == AlgorithmType.PACKING_COLORING:
        return GraphAlgorithms.packing_coloring(request.graph, timeout=5.0)
    elif request.algorithm == AlgorithmType.NORMAL_COLORING:
        return GraphAlgorithms.normal_coloring(request.graph)
    elif request.algorithm == AlgorithmType.B_COLORING:
        return GraphAlgorithms.b_coloring(request.graph)
    elif request.algorithm == AlgorithmType.DOMINATION:
        return GraphAlgorithms.domination(request.graph)
    elif request.algorithm == AlgorithmType.TOTAL_DOMINATION:
        return GraphAlgorithms.total_domination(request.graph)
    else:
        raise HTTPException(status_code=400, detail="Unknown algorithm")
