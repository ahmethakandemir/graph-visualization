import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Box } from '@mui/material';
import { Stage, Layer, Circle, Line, Text, Group, Shape } from 'react-konva';
import { Vertex, Edge, Graph, AlgorithmResult } from '../types';

interface GraphCanvasProps {
  graph: Graph;
  onGraphChange: (graph: Graph) => void;
  onAddVertex: (x: number, y: number) => void;
  showLabels: boolean;
  showWeights: boolean;
  simulationResult: AlgorithmResult | null;
  simulationStep: number;
  selectedVertex: Vertex | null;
  selectedEdge: Edge | null;
  onSelectVertex: (vertex: Vertex | null) => void;
  onSelectEdge: (edge: Edge | null) => void;
  edgeStartVertex: Vertex | null;
  onEdgeStartVertex: (vertex: Vertex | null) => void;
}

const NODE_RADIUS = 20;
const FRICTION = 0.75;
const MIN_VELOCITY = 0.15;

const GraphCanvas: React.FC<GraphCanvasProps> = ({
  graph,
  onGraphChange,
  onAddVertex,
  showLabels,
  showWeights,
  simulationResult,
  simulationStep,
  selectedVertex,
  selectedEdge,
  onSelectVertex,
  onSelectEdge,
  edgeStartVertex,
  onEdgeStartVertex,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [stageScale, setStageScale] = useState(1);
  const [stagePosition, setStagePosition] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const dragHistoryRef = useRef<Record<string, Array<{ x: number; y: number; time: number }>>>({});
  const momentumRef = useRef<Record<string, { vx: number; vy: number }>>({});
  const animationRef = useRef<number | null>(null);
  const isPanningRef = useRef(false);
  const panStartRef = useRef<{ x: number; y: number } | null>(null);
  const panMovedRef = useRef(false);

  const updateStageSize = useCallback(() => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    setStageSize({ width: clientWidth, height: clientHeight });
  }, []);

  useEffect(() => {
    updateStageSize();
    window.addEventListener('resize', updateStageSize);
    return () => window.removeEventListener('resize', updateStageSize);
  }, [updateStageSize]);



  const handleStageClick = (e: any) => {
    // Only handle left click (button 0)
    if (e.evt.button !== 0) return;
    
    // Ignore click if it was part of a pan
    if (panMovedRef.current) {
      panMovedRef.current = false;
      return;
    }

    const stage = e.target.getStage();
    if (!stage) return;
    const pointerPosition = stage.getPointerPosition();
    if (!pointerPosition) return;

    const relativePointer = {
      x: (pointerPosition.x - stagePosition.x) / stageScale,
      y: (pointerPosition.y - stagePosition.y) / stageScale,
    };

    if (e.target === stage) {
      // Clicked on empty area
      if (edgeStartVertex) {
        // If in edge drawing mode, just stop edge drawing without creating vertex
        onEdgeStartVertex(null);
        onSelectVertex(null);
        onSelectEdge(null);
      } else {
        // Not in edge drawing mode - create new vertex
        onAddVertex(relativePointer.x, relativePointer.y);
        onSelectEdge(null);
        onEdgeStartVertex(null);
      }
    }
  };

  const handleStageMouseDown = (e: any) => {
    // Only handle left click for panning
    if (e.evt.button !== 0) return;
    
    const stage = e.target.getStage();
    if (!stage) return;
    const pointerPosition = stage.getPointerPosition();
    if (!pointerPosition) return;

    // Start panning if click on blank area
    if (e.target === stage) {
      isPanningRef.current = true;
      panMovedRef.current = false;
      panStartRef.current = { x: pointerPosition.x, y: pointerPosition.y };
      stage.container().style.cursor = 'grabbing';
    }
  };

  const handleStageMouseMove = (e: any) => {
    if (!isPanningRef.current || !panStartRef.current) return;

    const stage = e.target.getStage();
    if (!stage) return;
    const pointerPosition = stage.getPointerPosition();
    if (!pointerPosition) return;

    const dx = pointerPosition.x - panStartRef.current.x;
    const dy = pointerPosition.y - panStartRef.current.y;

    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      panMovedRef.current = true;
    }

    setStagePosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    panStartRef.current = { x: pointerPosition.x, y: pointerPosition.y };
  };

  const handleStageMouseUp = (e: any) => {
    if (!isPanningRef.current) return;
    isPanningRef.current = false;
    panStartRef.current = null;
    const stage = e.target.getStage();
    if (stage) {
      stage.container().style.cursor = 'default';
    }
  };

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const stage = e.target.getStage();
    if (!stage) return;

    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const scaleBy = 1.05;
    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const newScale = direction > 0 ? stageScale * scaleBy : stageScale / scaleBy;

    const clampedScale = Math.max(0.2, Math.min(3, newScale));

    const mousePointTo = {
      x: (pointer.x - stagePosition.x) / stageScale,
      y: (pointer.y - stagePosition.y) / stageScale,
    };

    const newPos = {
      x: pointer.x - mousePointTo.x * clampedScale,
      y: pointer.y - mousePointTo.y * clampedScale,
    };

    setStageScale(clampedScale);
    setStagePosition(newPos);
  };

  const handleVertexClick = (vertex: Vertex, e: any) => {
    // Only handle left click
    if (e.evt.button !== 0) return;
    e.cancelBubble = true;

    if (edgeStartVertex && edgeStartVertex.id !== vertex.id) {
      // In edge drawing mode - create edge and stop edge drawing
      const newEdge: Edge = {
        id: crypto.randomUUID(),
        source: edgeStartVertex.id,
        target: vertex.id,
        weight: 1,
        color: '#666666',
      };
      onGraphChange({
        ...graph,
        edges: [...graph.edges, newEdge],
      });
      onEdgeStartVertex(null);
      onSelectVertex(vertex);
      onSelectEdge(null);
    } else {
      // Normal click - select vertex and stop edge drawing
      onSelectVertex(vertex);
      onSelectEdge(null);
      onEdgeStartVertex(null);
    }
  };

  const handleEdgeClick = (edge: Edge, e: any) => {
    // Only handle left click
    if (e.evt.button !== 0) return;
    e.cancelBubble = true;
    onSelectEdge(edge);
    onSelectVertex(null);
    onEdgeStartVertex(null);
  };

  const handleRightClick = (vertex: Vertex | null, e: any) => {
    e.evt.preventDefault();
    e.cancelBubble = true;

    if (!vertex) {
      // Right-click on empty space - stop edge drawing
      onEdgeStartVertex(null);
      onSelectVertex(null);
      onSelectEdge(null);
      return;
    }

    if (edgeStartVertex && edgeStartVertex.id !== vertex.id) {
      // Already in edge drawing mode - create edge and CONTINUE drawing from new vertex
      const newEdge: Edge = {
        id: crypto.randomUUID(),
        source: edgeStartVertex.id,
        target: vertex.id,
        weight: 1,
        color: '#666666',
      };
      onGraphChange({
        ...graph,
        edges: [...graph.edges, newEdge],
      });
      // Continue edge drawing from the clicked vertex
      onEdgeStartVertex(vertex);
      onSelectVertex(vertex);
      onSelectEdge(null);
    } else {
      // Start edge drawing from this vertex
      onEdgeStartVertex(vertex);
      onSelectVertex(vertex);
      onSelectEdge(null);
    }
  };

  const handleDragStart = (vertex: Vertex) => {
    dragHistoryRef.current[vertex.id] = [{ x: vertex.x, y: vertex.y, time: Date.now() }];
    delete momentumRef.current[vertex.id];
  };

  const handleDragMove = (vertex: Vertex, e: any) => {
    const { x, y } = e.target.position();
    const updatedVertices = graph.vertices.map((v) =>
      v.id === vertex.id ? { ...v, x, y } : v
    );
    onGraphChange({ ...graph, vertices: updatedVertices });

    const history = dragHistoryRef.current[vertex.id] || [];
    history.push({ x, y, time: Date.now() });
    if (history.length > 5) history.shift();
    dragHistoryRef.current[vertex.id] = history;
  };

  const handleDragEnd = (vertex: Vertex) => {
    const history = dragHistoryRef.current[vertex.id] || [];
    if (history.length >= 2) {
      const last = history[history.length - 1];
      const prev = history[history.length - 2];
      const dt = (last.time - prev.time) || 1;
      // Speed up momentum by 3x
      const vx = (last.x - prev.x) / dt * 16 * 3;
      const vy = (last.y - prev.y) / dt * 16 * 3;
      momentumRef.current[vertex.id] = { vx, vy };
    }
  };

  const applyMomentum = useCallback(() => {
    let updated = false;
    const updatedVertices = graph.vertices.map((v) => {
      const momentum = momentumRef.current[v.id];
      if (!momentum) return v;

      if (Math.abs(momentum.vx) < MIN_VELOCITY && Math.abs(momentum.vy) < MIN_VELOCITY) {
        delete momentumRef.current[v.id];
        return v;
      }

      updated = true;
      const newX = v.x + momentum.vx;
      const newY = v.y + momentum.vy;

      momentumRef.current[v.id] = {
        vx: momentum.vx * FRICTION,
        vy: momentum.vy * FRICTION,
      };

      return { ...v, x: newX, y: newY };
    });

    if (updated) {
      onGraphChange({ ...graph, vertices: updatedVertices });
      animationRef.current = requestAnimationFrame(applyMomentum);
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, [graph, onGraphChange]);

  useEffect(() => {
    if (Object.keys(momentumRef.current).length > 0 && !animationRef.current) {
      animationRef.current = requestAnimationFrame(applyMomentum);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [applyMomentum, graph.vertices]);

  // Track mouse position for edge preview - use stage-relative coordinates
  useEffect(() => {
    if (edgeStartVertex && stageRef.current) {
      const stage = stageRef.current;
      const handleMouseMove = (e: MouseEvent) => {
        const stageBox = stage.container().getBoundingClientRect();
        const rawX = e.clientX - stageBox.left;
        const rawY = e.clientY - stageBox.top;
        setMousePos({ 
          x: (rawX - stagePosition.x) / stageScale,
          y: (rawY - stagePosition.y) / stageScale,
        });
      };
      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
    }
  }, [edgeStartVertex, stagePosition.x, stagePosition.y, stageScale]);

  const highlightedVertices = new Set<string>();
  const highlightedEdges = new Set<string>();

  if (simulationResult && simulationResult.visited) {
    const stepVertices = simulationResult.visited.slice(0, simulationStep + 1);
    stepVertices.forEach((id) => highlightedVertices.add(id));
  }

  if (simulationResult?.path) {
    for (let i = 0; i < simulationResult.path.length - 1; i++) {
      const source = simulationResult.path[i];
      const target = simulationResult.path[i + 1];
      const edge = graph.edges.find(
        (e) =>
          (e.source === source && e.target === target) ||
          (e.source === target && e.target === source)
      );
      if (edge) highlightedEdges.add(edge.id);
    }
  }

  const getParallelEdges = (edge: Edge) => {
    const nodePair = [edge.source, edge.target].sort().join('-');
    return graph.edges.filter((e) => {
      const ePair = [e.source, e.target].sort().join('-');
      return ePair === nodePair;
    });
  };

  const getEdgeOffset = (edge: Edge) => {
    const parallelEdges = getParallelEdges(edge);
    const edgeIndex = parallelEdges.findIndex((e) => e.id === edge.id);
    const numEdges = parallelEdges.length;

    if (numEdges <= 1) {
      return { offset: 0, index: edgeIndex, count: numEdges };
    }

    let offsetIndex: number;
    if (numEdges % 2 === 0) {
      // Example: 4 edges -> offsets: -1.5, -0.5, 0.5, 1.5 (skip zero)
      offsetIndex = edgeIndex - (numEdges - 1) / 2;
    } else {
      // Example: 3 edges -> offsets: -1, 0, 1
      offsetIndex = edgeIndex - (numEdges - 1) / 2;
    }

    return { offset: offsetIndex * 25, index: edgeIndex, count: numEdges };
  };

  // Helper function to get curved edge points
  const getEdgePoints = (edge: Edge, source: { x: number; y: number }, target: { x: number; y: number }) => {
    const { offset, count } = getEdgeOffset(edge);

    if (count <= 1) {
      // Single edge - draw straight line
      return [source.x, source.y, target.x, target.y];
    }

    // Multiple edges - draw curved lines using cubic bezier
    const midX = (source.x + target.x) / 2;
    const midY = (source.y + target.y) / 2;
    
    // Calculate perpendicular offset
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const length = Math.sqrt(dx * dx + dy * dy) || 1;
    
    // Normalize and rotate 90 degrees for perpendicular
    const perpX = -dy / length;
    const perpY = dx / length;
    
    // Control point for curve (offset perpendicular to line)
    const controlX = midX + perpX * offset;
    const controlY = midY + perpY * offset;
    
    // Return points for cubic bezier: start, cp1, cp2, end
    // Using same control point for both to create quadratic-like curve
    return [source.x, source.y, controlX, controlY, controlX, controlY, target.x, target.y];
  };

  // Helper function to get text position for curved edges
  const getEdgeTextPosition = (edge: Edge, source: { x: number; y: number }, target: { x: number; y: number }) => {
    const { offset, count } = getEdgeOffset(edge);
    const midX = (source.x + target.x) / 2;
    const midY = (source.y + target.y) / 2;

    if (count <= 1) {
      return { x: midX - 10, y: midY - 8 };
    }

    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const length = Math.sqrt(dx * dx + dy * dy) || 1;
    
    const perpX = -dy / length;
    const perpY = dx / length;
    
    return { x: midX + perpX * offset - 10, y: midY + perpY * offset - 8 };
  };

  return (
    <Box ref={containerRef} sx={{ flex: 1, position: 'relative', overflow: 'hidden', width: '100%', height: '100%' }}>
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        x={stagePosition.x}
        y={stagePosition.y}
        scaleX={stageScale}
        scaleY={stageScale}
        onClick={handleStageClick}
        onMouseDown={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onMouseUp={handleStageMouseUp}
        onMouseLeave={handleStageMouseUp}
        onWheel={handleWheel}
        onContextMenu={(e) => e.evt.preventDefault()}
      >
        <Layer>
          {graph.edges.map((edge) => {
            const source = graph.vertices.find((v) => v.id === edge.source);
            const target = graph.vertices.find((v) => v.id === edge.target);
            if (!source || !target) return null;

            const isHighlighted = highlightedEdges.has(edge.id);
            const isSelected = edge.id === selectedEdge?.id;
            const points = getEdgePoints(edge, source, target);
            const textPos = getEdgeTextPosition(edge, source, target);
            const isCurved = points.length > 4;

            const edgeStroke = isHighlighted ? '#ff5722' : edge.color;
            const edgeStrokeWidth = isSelected ? 4 : isHighlighted ? 4 : 2;
            const edgeHitStroke = 20;

            return (
              <Group key={edge.id}>
                <Line
                  points={points}
                  stroke={edgeStroke}
                  strokeWidth={edgeStrokeWidth}
                  hitStrokeWidth={edgeHitStroke}
                  bezier={isCurved}
                  onClick={(e) => handleEdgeClick(edge, e)}
                />
                <Shape
                  sceneFunc={(context, shape) => {
                    context.beginPath();
                    if (isCurved) {
                      const [sx, sy, cp1x, cp1y, cp2x, cp2y, ex, ey] = points;
                      context.moveTo(sx, sy);
                      context.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, ex, ey);
                    } else {
                      context.moveTo(points[0], points[1]);
                      context.lineTo(points[2], points[3]);
                    }
                    context.strokeShape(shape);
                  }}
                  stroke="rgba(0,0,0,0)"
                  strokeWidth={edgeHitStroke}
                  onClick={(e) => handleEdgeClick(edge, e)}
                />
                {showWeights && (
                  <Text
                    x={textPos.x}
                    y={textPos.y}
                    text={edge.weight.toString()}
                    fontSize={12}
                    fill="rgb(11, 23, 36)"
                    align="center"
                    width={20}
                    height={16}
                    listening={false}
                  />
                )}
              </Group>
            );
          })}

          {edgeStartVertex && (
            <Line
              points={[edgeStartVertex.x, edgeStartVertex.y, mousePos.x, mousePos.y]}
              stroke="#999"
              strokeWidth={1}
              dash={[5, 5]}
            />
          )}

          {graph.vertices.map((vertex) => {
            const isHighlighted = highlightedVertices.has(vertex.id);
            const isSelected = vertex.id === selectedVertex?.id;
            const isEdgeStart = vertex.id === edgeStartVertex?.id;

            let strokeColor = '#fff';
            let strokeWidth = 2;
            let fillColor = vertex.color;

            if (isHighlighted) {
              fillColor = '#ff5722';
              strokeColor = '#d84315';
              strokeWidth = 3;
            } else if (isSelected) {
              strokeColor = '#000';
              strokeWidth = 3;
            } else if (isEdgeStart) {
              fillColor = '#4caf50';
              strokeColor = '#2e7d32';
              strokeWidth = 3;
            }

            return (
              <Group key={vertex.id}>
                <Circle
                  x={vertex.x}
                  y={vertex.y}
                  radius={NODE_RADIUS}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  draggable
                  onClick={(e) => handleVertexClick(vertex, e)}
                  onContextMenu={(e) => handleRightClick(vertex, e)}
                  onDragStart={() => handleDragStart(vertex)}
                  onDragMove={(e) => handleDragMove(vertex, e)}
                  onDragEnd={() => handleDragEnd(vertex)}
                />
                {showLabels && (
                  <Text
                    x={vertex.x - NODE_RADIUS}
                    y={vertex.y - 6}
                    text={vertex.label}
                    fontSize={12}
                    fontStyle="bold"
                    fill="white"
                    width={NODE_RADIUS * 2}
                    align="center"
                    listening={false}
                  />
                )}
              </Group>
            );
          })}
        </Layer>
      </Stage>
    </Box>
  );
};

export default GraphCanvas;
