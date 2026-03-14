from typing import List, Dict, Optional, Tuple, Set
from collections import deque
import heapq
from app.models.graph import Graph, Vertex, Edge, AlgorithmResult
import time
import signal
from contextlib import contextmanager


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

    @staticmethod
    def _build_coloring_result(
        graph: Graph,
        colors: Dict[str, int],
        color_groups: Dict[str, List[str]],
        algorithm_name: str
    ) -> AlgorithmResult:
        """Build consistent coloring result with labels"""
        color_groups_labels: Dict[str, List[str]] = {}
        for color, vertex_ids in color_groups.items():
            labels = []
            for vid in vertex_ids:
                vertex = next((v for v in graph.vertices if v.id == vid), None)
                if vertex:
                    labels.append(vertex.label)
            color_groups_labels[color] = labels

        colors_used = len(color_groups)

        return AlgorithmResult(
            algorithm=algorithm_name,
            status="Completed",
            path=None,
            visited=None,
            distances=None,
            colors=colors,
            color_groups=color_groups_labels,
            colors_used=colors_used
        )
    
    @staticmethod
    def ordered_coloring(graph: Graph) -> AlgorithmResult:
        """Ordered Coloring algorithm using Largest Degree First heuristic"""
        adjacency = GraphAlgorithms._build_adjacency(graph)
        
        # Calculate degree for each vertex
        degrees = {v.id: len(adjacency.get(v.id, [])) for v in graph.vertices}
        
        # Sort vertices by degree (largest first), then by label for tie-breaking
        sorted_vertices = sorted(
            graph.vertices,
            key=lambda v: (-degrees.get(v.id, 0), v.label)
        )
        
        # Assign colors using greedy approach
        colors: Dict[str, int] = {}
        color_groups: Dict[str, List[str]] = {}
        
        for vertex in sorted_vertices:
            vertex_id = vertex.id
            # Find the smallest available color
            used_colors: Set[int] = set()
            for neighbor in adjacency.get(vertex_id, []):
                if neighbor in colors:
                    used_colors.add(colors[neighbor])
            
            # Assign smallest available color (starting from 1)
            color = 1
            while color in used_colors:
                color += 1
            
            colors[vertex_id] = color
            
            # Group vertices by color
            color_key = str(color)
            if color_key not in color_groups:
                color_groups[color_key] = []
            color_groups[color_key].append(vertex_id)
        
        return GraphAlgorithms._build_coloring_result(
            graph,
            colors,
            color_groups,
            "Ordered Coloring"
        )
    
    @staticmethod
    def packing_coloring(graph: Graph, timeout: float = 5.0) -> AlgorithmResult:
        """Packing Coloring algorithm with timeout"""
        start_time = time.time()
        
        adjacency = GraphAlgorithms._build_adjacency(graph)
        vertex_ids = [v.id for v in graph.vertices]
        
        if not vertex_ids:
            return AlgorithmResult(
                algorithm="Packing Coloring",
                status="Completed",
                path=None,
                visited=None,
                distances=None,
                colors={},
                color_groups={},
                colors_used=0
            )
        
        # Helper function to check if coloring is valid for packing
        def is_valid_packing_coloring(colors: Dict[str, int]) -> bool:
            for v1_id in vertex_ids:
                if v1_id not in colors:
                    continue
                color1 = colors[v1_id]
                for v2_id in vertex_ids:
                    if v2_id not in colors:
                        continue
                    if v1_id == v2_id:
                        continue
                    color2 = colors[v2_id]
                    if color1 == color2:
                        # Vertices with same color must be at distance > color
                        # For color k, distance must be >= k + 1
                        min_dist = color1 + 1
                        if not GraphAlgorithms._is_distance_greater_than(
                            adjacency, v1_id, v2_id, min_dist, start_time, timeout
                        ):
                            return False
            return True
        
        # Helper to check distance with timeout
        def check_distance_timeout(v1: str, v2: str, min_dist: int) -> bool:
            if time.time() - start_time > timeout:
                return True  # Assume valid to avoid timeout
            return GraphAlgorithms._is_distance_greater_than(
                adjacency, v1, v2, min_dist, start_time, timeout
            )
        
        # Greedy packing coloring with timeout
        colors: Dict[str, int] = {}
        
        # Sort by degree (highest first) for better coloring
        sorted_vertices = sorted(
            graph.vertices,
            key=lambda v: (-len(adjacency.get(v.id, [])), v.label)
        )
        
        for vertex in sorted_vertices:
            vertex_id = vertex.id
            
            # Check timeout
            if time.time() - start_time > timeout:
                break
            
            # Try colors starting from 1
            color = 1
            max_attempts = 100  # Limit attempts to avoid infinite loop
            attempts = 0
            
            while attempts < max_attempts:
                attempts += 1
                
                # Check timeout
                if time.time() - start_time > timeout:
                    break
                
                # Check if this color is valid for this vertex
                valid = True
                for other_id in colors:
                    if colors[other_id] == color:
                        # Same color, check packing constraint
                        min_dist = color + 1
                        if not check_distance_timeout(vertex_id, other_id, min_dist):
                            valid = False
                            break
                
                if valid:
                    colors[vertex_id] = color
                    break
                else:
                    color += 1
        
        # Group vertices by color
        color_groups: Dict[str, List[str]] = {}
        for vertex_id, color in colors.items():
            color_key = str(color)
            if color_key not in color_groups:
                color_groups[color_key] = []
            color_groups[color_key].append(vertex_id)
        
        status = "Completed"
        if time.time() - start_time > timeout:
            status = "Completed (timeout reached)"
        
        result = GraphAlgorithms._build_coloring_result(
            graph,
            colors,
            color_groups,
            "Packing Coloring"
        )
        result.status = status
        return result
    
    @staticmethod
    def _is_distance_greater_than(
        adjacency: Dict[str, List[str]],
        v1: str,
        v2: str,
        min_dist: int,
        start_time: float,
        timeout: float
    ) -> bool:
        """Check if distance between v1 and v2 is greater than min_dist using BFS"""
        if v1 == v2:
            return False
        
        if time.time() - start_time > timeout:
            return True  # Assume valid to avoid timeout
        
        # BFS to find distance
        visited: Set[str] = {v1}
        queue = deque([(v1, 0)])
        
        while queue:
            current, dist = queue.popleft()
            
            if time.time() - start_time > timeout:
                return True  # Assume valid to avoid timeout
            
            if current == v2:
                return dist > min_dist
            
            if dist >= min_dist:
                # No need to explore further, we know distance will be > min_dist
                continue
            
            for neighbor in adjacency.get(current, []):
                if neighbor not in visited:
                    visited.add(neighbor)
                    queue.append((neighbor, dist + 1))
        
        # v2 not reachable, so distance is infinite (> min_dist)
        return True

    @staticmethod
    def normal_coloring(graph: Graph) -> AlgorithmResult:
        """Normal graph coloring using greedy algorithm"""
        adjacency = GraphAlgorithms._build_adjacency(graph)
        
        # Sort vertices by label for deterministic results
        sorted_vertices = sorted(graph.vertices, key=lambda v: v.label)
        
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
        
        return GraphAlgorithms._build_coloring_result(
            graph,
            colors,
            color_groups,
            "Normal Coloring"
        )

    @staticmethod
    def b_coloring(graph: Graph) -> AlgorithmResult:
        """B-Coloring using heuristic: greedy coloring + try to ensure each color has a b-vertex"""
        adjacency = GraphAlgorithms._build_adjacency(graph)
        
        # Step 1: Greedy coloring (Largest Degree First)
        degrees = {v.id: len(adjacency.get(v.id, [])) for v in graph.vertices}
        sorted_vertices = sorted(
            graph.vertices,
            key=lambda v: (-degrees.get(v.id, 0), v.label)
        )
        
        colors: Dict[str, int] = {}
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
        
        # Step 2: Attempt to ensure each color has a b-vertex
        # A b-vertex is adjacent to at least one vertex of every other color
        color_groups: Dict[int, List[str]] = {}
        for vertex_id, color in colors.items():
            if color not in color_groups:
                color_groups[color] = []
            color_groups[color].append(vertex_id)
        
        def is_b_vertex(vertex_id: str, color: int) -> bool:
            neighbor_colors = set()
            for neighbor in adjacency.get(vertex_id, []):
                if neighbor in colors:
                    neighbor_colors.add(colors[neighbor])
            # Should include all other colors
            return len(neighbor_colors) == len(color_groups) - 1
        
        # Try to adjust coloring by swapping colors if no b-vertex in a color class
        for color, vertices in color_groups.items():
            if any(is_b_vertex(v_id, color) for v_id in vertices):
                continue
            # Try to promote one vertex by recoloring neighbors if possible (simple heuristic)
            for vertex_id in vertices:
                neighbor_colors = set(colors[n] for n in adjacency.get(vertex_id, []) if n in colors)
                missing_colors = set(color_groups.keys()) - neighbor_colors - {color}
                if not missing_colors:
                    continue
                # Try to recolor this vertex to missing color if valid
                for new_color in missing_colors:
                    if all(colors.get(n) != new_color for n in adjacency.get(vertex_id, [])):
                        colors[vertex_id] = new_color
                        break

        # Build color groups for output
        output_groups: Dict[str, List[str]] = {}
        for vertex_id, color in colors.items():
            color_key = str(color)
            if color_key not in output_groups:
                output_groups[color_key] = []
            output_groups[color_key].append(vertex_id)
        
        return GraphAlgorithms._build_coloring_result(
            graph,
            colors,
            output_groups,
            "B-Coloring"
        )

    @staticmethod
    def domination(graph: Graph) -> AlgorithmResult:
        """Domination: find a dominating set using greedy algorithm"""
        adjacency = GraphAlgorithms._build_adjacency(graph)
        all_vertices = {v.id for v in graph.vertices}
        
        if not all_vertices:
            return GraphAlgorithms._build_coloring_result(
                graph, {}, {}, "Domination"
            )
        
        # Greedy: pick vertex with most uncovered neighbors (including itself)
        dominating_set: Set[str] = set()
        uncovered = set(all_vertices)
        
        while uncovered:
            # Find vertex that covers most uncovered vertices
            best_vertex = None
            best_coverage = 0
            
            for vertex_id in all_vertices:
                if vertex_id in dominating_set:
                    continue
                # Count how many uncovered vertices this would cover
                coverage = 1 if vertex_id in uncovered else 0
                for neighbor in adjacency.get(vertex_id, []):
                    if neighbor in uncovered:
                        coverage += 1
                
                if coverage > best_coverage:
                    best_coverage = coverage
                    best_vertex = vertex_id
            
            if best_vertex is None:
                break
            
            dominating_set.add(best_vertex)
            # Mark as covered
            uncovered.discard(best_vertex)
            for neighbor in adjacency.get(best_vertex, []):
                uncovered.discard(neighbor)
        
        # Build result with domination set as "color 1"
        colors: Dict[str, int] = {}
        color_groups: Dict[str, List[str]] = {"1": list(dominating_set)}
        for vid in all_vertices:
            if vid in dominating_set:
                colors[vid] = 1
            else:
                colors[vid] = 2
        
        return GraphAlgorithms._build_coloring_result(
            graph,
            colors,
            color_groups,
            "Domination"
        )

    @staticmethod
    def total_domination(graph: Graph) -> AlgorithmResult:
        """Total Domination: find a total dominating set using greedy algorithm"""
        adjacency = GraphAlgorithms._build_adjacency(graph)
        all_vertices = {v.id for v in graph.vertices}
        
        if not all_vertices:
            return GraphAlgorithms._build_coloring_result(
                graph, {}, {}, "Total Domination"
            )
        
        # Check if graph has isolated vertices (no edges)
        # Total domination requires every vertex to be adjacent to at least one in the set
        # If a vertex has no neighbors, total domination is impossible
        for vertex_id in all_vertices:
            if len(adjacency.get(vertex_id, [])) == 0:
                # Isolated vertex - total domination may not be possible
                # Return empty set or handle gracefully
                pass
        
        # Greedy: pick vertex with most uncovered neighbors
        dominating_set: Set[str] = set()
        uncovered = set(all_vertices)
        
        while uncovered:
            best_vertex = None
            best_coverage = 0
            
            for vertex_id in all_vertices:
                if vertex_id in dominating_set:
                    continue
                # Count how many uncovered vertices this would cover (not including itself)
                coverage = 0
                for neighbor in adjacency.get(vertex_id, []):
                    if neighbor in uncovered:
                        coverage += 1
                
                if coverage > best_coverage:
                    best_coverage = coverage
                    best_vertex = vertex_id
            
            if best_vertex is None or best_coverage == 0:
                # All remaining uncovered vertices have no neighbors in undominated set
                # Add one vertex to dominate remaining isolated ones if possible
                for vertex_id in uncovered:
                    if adjacency.get(vertex_id):
                        dominating_set.add(adjacency[vertex_id][0])
                        break
                break
            
            dominating_set.add(best_vertex)
            # Mark neighbors as covered
            for neighbor in adjacency.get(best_vertex, []):
                uncovered.discard(neighbor)
        
        # Build result
        colors: Dict[str, int] = {}
        color_groups: Dict[str, List[str]] = {"1": list(dominating_set)}
        for vid in all_vertices:
            if vid in dominating_set:
                colors[vid] = 1
            else:
                colors[vid] = 2
        
        return GraphAlgorithms._build_coloring_result(
            graph,
            colors,
            color_groups,
            "Total Domination"
        )
