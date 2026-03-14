import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Box } from '@mui/material';
import { Stage, Layer, Circle, Line, Text, Group } from 'react-konva';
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
const FRICTION = 0.92;
const MIN_VELOCITY = 0.05;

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
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const dragHistoryRef = useRef<Record<string, Array<{ x: number; y: number; time: number }>>>({});
  const momentumRef = useRef<Record<string, { vx: number; vy: number }>>({});
  const animationRef = useRef<number | null>(null);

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

  const getEdgeAt = (x: number, y: number): Edge | null => {
    for (const edge of graph.edges) {
      const source = graph.vertices.find((v) => v.id === edge.source);
      const target = graph.vertices.find((v) => v.id === edge.target);
      if (!source || !target) continue;

      const dist = pointToLineDistance(x, y, source.x, source.y, target.x, target.y);
      if (dist < 10) return edge;
    }
    return null;
  };

  const pointToLineDistance = (
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number => {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;
    let xx, yy;
    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }
    const dx = px - xx;
    const dy = py - yy;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleStageClick = (e: any) => {
    // Only handle left click (button 0)
    if (e.evt.button !== 0) return;
    
    const stage = e.target.getStage();
    if (!stage) return;
    const pointerPosition = stage.getPointerPosition();
    if (!pointerPosition) return;

    if (e.target === stage) {
      // Clicked on empty area - create new vertex
      onAddVertex(pointerPosition.x, pointerPosition.y);
      onSelectEdge(null);
      onEdgeStartVertex(null);
    }
  };

  const handleVertexClick = (vertex: Vertex, e: any) => {
    // Only handle left click
    if (e.evt.button !== 0) return;
    e.cancelBubble = true;
    onSelectVertex(vertex);
    onSelectEdge(null);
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
      onEdgeStartVertex(null);
      return;
    }

    if (edgeStartVertex && edgeStartVertex.id !== vertex.id) {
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
    } else {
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
      const vx = (last.x - prev.x) / dt * 16;
      const vy = (last.y - prev.y) / dt * 16;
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
        setMousePos({ 
          x: e.clientX - stageBox.left,
          y: e.clientY - stageBox.top 
        });
      };
      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
    }
  }, [edgeStartVertex]);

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

  return (
    <Box ref={containerRef} sx={{ flex: 1, position: 'relative', overflow: 'hidden', width: '100%', height: '100%' }}>
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        onClick={handleStageClick}
        onContextMenu={(e) => e.evt.preventDefault()}
      >
        <Layer>
          {graph.edges.map((edge) => {
            const source = graph.vertices.find((v) => v.id === edge.source);
            const target = graph.vertices.find((v) => v.id === edge.target);
            if (!source || !target) return null;

            const midX = (source.x + target.x) / 2;
            const midY = (source.y + target.y) / 2;
            const isHighlighted = highlightedEdges.has(edge.id);
            const isSelected = edge.id === selectedEdge?.id;

            return (
              <Group key={edge.id}>
                <Line
                  points={[source.x, source.y, target.x, target.y]}
                  stroke={isHighlighted ? '#ff5722' : edge.color}
                  strokeWidth={isSelected ? 4 : isHighlighted ? 4 : 2}
                  hitStrokeWidth={20}
                  onClick={(e) => handleEdgeClick(edge, e)}
                />
                {showWeights && (
                  <Text
                    x={midX - 10}
                    y={midY - 8}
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
