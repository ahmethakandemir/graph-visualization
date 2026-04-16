from .b_coloring import b_coloring
from .bfs import bfs
from .dfs import dfs
from .dijkstra import dijkstra
from .domination import domination
from .normal_coloring import normal_coloring
from .ordered_coloring import ordered_coloring
from .packing_coloring import packing_coloring
from .total_domination import total_domination


class GraphAlgorithms:
    bfs = staticmethod(bfs)
    dfs = staticmethod(dfs)
    dijkstra = staticmethod(dijkstra)
    ordered_coloring = staticmethod(ordered_coloring)
    packing_coloring = staticmethod(packing_coloring)
    normal_coloring = staticmethod(normal_coloring)
    b_coloring = staticmethod(b_coloring)
    domination = staticmethod(domination)
    total_domination = staticmethod(total_domination)


__all__ = ["GraphAlgorithms"]
