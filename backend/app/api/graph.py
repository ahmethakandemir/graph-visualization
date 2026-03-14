from fastapi import APIRouter, HTTPException
from typing import List, Dict
from app.models.graph import Graph, AlgorithmRequest, AlgorithmResult, AlgorithmType
from app.services.algorithms import GraphAlgorithms

router = APIRouter()

# In-memory storage for graphs (in production, use a database)
graphs_db: Dict[str, Graph] = {}


@router.post("/graphs", response_model=Graph)
def create_graph(graph: Graph):
    """Create a new graph"""
    graphs_db[graph.id] = graph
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
    return graph


@router.delete("/graphs/{graph_id}")
def delete_graph(graph_id: str):
    """Delete a graph"""
    if graph_id not in graphs_db:
        raise HTTPException(status_code=404, detail="Graph not found")
    del graphs_db[graph_id]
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
    else:
        raise HTTPException(status_code=400, detail="Unknown algorithm")
