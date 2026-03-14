from typing import List, Dict, Optional, Tuple, Set
from collections import deque
import heapq
from app.models.graph import Graph, Vertex, Edge, AlgorithmResult


class GraphAlgorithms:
    @staticmethod
    def bfs(graph: Graph, start_id: str, end_id: Optional[str] = None) -> AlgorithmResult:
        """Breadth-First Search algorithm"""
        adjacency = GraphAlgorithms._build_adjacency(graph)
        
        if start_id not in adjacency:
            return AlgorithmResult(
                algorithm="BFS",
                status="Path not found",
                path=None,
                visited=[]
            )
        
        visited = []
        queue = deque([start_id])
        parent = {start_id: None}
        
        while queue:
            current = queue.popleft()
            if current not in visited:
                visited.append(current)
                
                if end_id and current == end_id:
                    path = GraphAlgorithms._reconstruct_path(parent, end_id)
                    return AlgorithmResult(
                        algorithm="BFS",
                        status="Path found",
                        path=path,
                        visited=visited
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
                visited=visited
            )
        
        return AlgorithmResult(
            algorithm="BFS",
            status="Traversal completed",
            path=None,
            visited=visited
        )
    
    @staticmethod
    def dfs(graph: Graph, start_id: str, end_id: Optional[str] = None) -> AlgorithmResult:
        """Depth-First Search algorithm"""
        adjacency = GraphAlgorithms._build_adjacency(graph)
        
        if start_id not in adjacency:
            return AlgorithmResult(
                algorithm="DFS",
                status="Path not found",
                path=None,
                visited=[]
            )
        
        visited = []
        stack = [start_id]
        parent = {start_id: None}
        
        while stack:
            current = stack.pop()
            if current not in visited:
                visited.append(current)
                
                if end_id and current == end_id:
                    path = GraphAlgorithms._reconstruct_path(parent, end_id)
                    return AlgorithmResult(
                        algorithm="DFS",
                        status="Path found",
                        path=path,
                        visited=visited
                    )
                
                for neighbor in reversed(adjacency.get(current, [])):
                    if neighbor not in visited and neighbor not in parent:
                        parent[neighbor] = current
                        stack.append(neighbor)
        
        if end_id:
            return AlgorithmResult(
                algorithm="DFS",
                status="Path not found",
                path=None,
                visited=visited
            )
        
        return AlgorithmResult(
            algorithm="DFS",
            status="Traversal completed",
            path=None,
            visited=visited
        )
    
    @staticmethod
    def dijkstra(graph: Graph, start_id: str, end_id: Optional[str] = None) -> AlgorithmResult:
        """Dijkstra's shortest path algorithm"""
        adjacency = GraphAlgorithms._build_weighted_adjacency(graph)
        
        if start_id not in adjacency:
            return AlgorithmResult(
                algorithm="Dijkstra",
                status="Path not found",
                path=None,
                visited=[],
                distances={}
            )
        
        distances = {vertex.id: float('inf') for vertex in graph.vertices}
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
                path = GraphAlgorithms._reconstruct_path(parent, end_id)
                # Convert distances to JSON-compliant format
                json_distances = GraphAlgorithms._convert_distances_to_json(distances)
                return AlgorithmResult(
                    algorithm="Dijkstra",
                    status="Path found",
                    path=path,
                    visited=visited,
                    distances=json_distances
                )
            
            for neighbor, weight in adjacency.get(current, []):
                new_dist = current_dist + weight
                if new_dist < distances.get(neighbor, float('inf')):
                    distances[neighbor] = new_dist
                    parent[neighbor] = current
                    heapq.heappush(pq, (new_dist, neighbor))
        
        # Convert distances to JSON-compliant format
        json_distances = GraphAlgorithms._convert_distances_to_json(distances)
        
        if end_id and end_id not in visited:
            return AlgorithmResult(
                algorithm="Dijkstra",
                status="Path not found",
                path=None,
                visited=visited,
                distances=json_distances
            )
        
        return AlgorithmResult(
            algorithm="Dijkstra",
            status="Traversal completed",
            path=None,
            visited=visited,
            distances=json_distances
        )
    
    @staticmethod
    def _convert_distances_to_json(distances: Dict[str, float]) -> Dict[str, Optional[float]]:
        """Convert distances dictionary to JSON-compliant format (replace inf with None)"""
        result = {}
        for vertex_id, distance in distances.items():
            if distance == float('inf'):
                result[vertex_id] = None
            else:
                result[vertex_id] = distance
        return result
    
    @staticmethod
    def _build_adjacency(graph: Graph) -> Dict[str, List[str]]:
        """Build adjacency list for unweighted graph"""
        adjacency = {v.id: [] for v in graph.vertices}
        for edge in graph.edges:
            adjacency[edge.source].append(edge.target)
            adjacency[edge.target].append(edge.source)
        return adjacency
    
    @staticmethod
    def _build_weighted_adjacency(graph: Graph) -> Dict[str, List[Tuple[str, float]]]:
        """Build adjacency list for weighted graph"""
        adjacency = {v.id: [] for v in graph.vertices}
        for edge in graph.edges:
            adjacency[edge.source].append((edge.target, edge.weight))
            adjacency[edge.target].append((edge.source, edge.weight))
        return adjacency
    
    @staticmethod
    def _reconstruct_path(parent: Dict[str, Optional[str]], end_id: str) -> List[str]:
        """Reconstruct path from parent dictionary"""
        path = []
        current = end_id
        while current is not None:
            path.append(current)
            current = parent.get(current)
        return list(reversed(path))
