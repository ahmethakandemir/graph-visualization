import React, { useState, useEffect, useRef } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, GlobalStyles } from '@mui/material';
import { Graph, AlgorithmType, AlgorithmResult, Vertex, Edge } from './types';
import { v4 as uuidv4 } from 'uuid';
import { graphApi } from './utils/api';
import Navbar from './components/Navbar';
import GraphCanvas from './components/GraphCanvas';
import SettingsPanel from './components/SettingsPanel';
import MyGraphs from './pages/MyGraphs';

const theme = createTheme({
  typography: {
    fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
  },
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    text: {
      primary: 'rgb(11, 23, 36)',
      secondary: 'rgba(11, 23, 36, 0.6)',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
          color: 'rgb(11, 23, 36)',
          '&:hover': {
            backgroundColor: '#4f46e5',
            color: 'white',
          },
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
          color: 'rgb(11, 23, 36)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
          color: 'rgb(11, 23, 36)',
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
          color: 'rgb(11, 23, 36)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
          color: 'rgb(11, 23, 36)',
        },
      },
    },
  },
});

const globalStyles = (
  <GlobalStyles
    styles={{
      '*': {
        fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
      },
      body: {
        color: 'rgb(11, 23, 36)',
      },
    }}
  />
);

type Page = 'editor' | 'graphs';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('editor');
  const [graph, setGraph] = useState<Graph>({
    id: uuidv4(),
    name: 'New Graph',
    vertices: [],
    edges: [],
  });
  const [showLabels, setShowLabels] = useState(true);
  const [showWeights, setShowWeights] = useState(true);
  const [algorithmResult, setAlgorithmResult] = useState<AlgorithmResult | null>(null);
  const [simulationStep, setSimulationStep] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const vertexCounterRef = useRef(1);
  
  // Selection states
  const [selectedVertex, setSelectedVertex] = useState<Vertex | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [edgeStartVertex, setEdgeStartVertex] = useState<Vertex | null>(null);

  const handleGraphChange = (newGraph: Graph) => {
    setGraph(newGraph);
  };

  const handleAddVertex = (x: number, y: number) => {
    const label = `V${vertexCounterRef.current}`;
    vertexCounterRef.current += 1;

    const newVertex: Vertex = {
      id: uuidv4(),
      label,
      x,
      y,
      color: '#1976d2',
    };

    setGraph((prev) => ({
      ...prev,
      vertices: [...prev.vertices, newVertex],
    }));

    setSelectedVertex(newVertex);
    setSelectedEdge(null);
    setEdgeStartVertex(null);
  };

  const handleSave = async () => {
    try {
      await graphApi.createGraph(graph);
      alert('Graph saved successfully!');
    } catch (error) {
      console.error('Failed to save graph:', error);
      const savedGraphs = JSON.parse(localStorage.getItem('graphs') || '[]');
      const existingIndex = savedGraphs.findIndex((g: Graph) => g.id === graph.id);
      if (existingIndex >= 0) {
        savedGraphs[existingIndex] = graph;
      } else {
        savedGraphs.push(graph);
      }
      localStorage.setItem('graphs', JSON.stringify(savedGraphs));
      alert('Graph saved locally!');
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset? All unsaved changes will be lost.')) {
      setGraph({
        id: uuidv4(),
        name: 'New Graph',
        vertices: [],
        edges: [],
      });
      setAlgorithmResult(null);
      setSimulationStep(0);
      setSelectedVertex(null);
      setSelectedEdge(null);
      setEdgeStartVertex(null);
      vertexCounterRef.current = 1;
    }
  };

  const handleRunAlgorithm = async (
    algorithm: AlgorithmType,
    startVertex: string,
    endVertex: string | null
  ) => {
    try {
      const response = await graphApi.runAlgorithm({
        graph,
        algorithm,
        start_vertex: startVertex,
        end_vertex: endVertex,
      });
      setAlgorithmResult(response.data);
      setSimulationStep(0);
      setIsSimulating(true);
    } catch (error) {
      console.error('Failed to run algorithm:', error);
      const visited: string[] = [startVertex];
      const path: string[] = endVertex ? [startVertex, endVertex] : [startVertex];
      setAlgorithmResult({
        algorithm: algorithm.toUpperCase(),
        status: endVertex ? 'Path found' : 'Traversal completed',
        path: endVertex ? path : null,
        visited,
        distances: null,
      });
      setSimulationStep(0);
      setIsSimulating(true);
    }
  };

  const handleNavigateToGraphs = () => {
    setCurrentPage('graphs');
  };

  const handleBackToEditor = () => {
    setCurrentPage('editor');
  };

  const handleLoadGraph = (loadedGraph: Graph) => {
    setGraph(loadedGraph);
    setSelectedVertex(null);
    setSelectedEdge(null);
    setEdgeStartVertex(null);
    setCurrentPage('editor');
  };

  // Update vertex counter when loading graphs
  useEffect(() => {
    if (graph.vertices.length === 0) return;
    const maxNumber = Math.max(
      ...graph.vertices.map((v) => {
        const match = v.label.match(/^V(\d+)$/);
        return match ? parseInt(match[1], 10) : 0;
      })
    );
    vertexCounterRef.current = Math.max(vertexCounterRef.current, maxNumber + 1);
  }, [graph.vertices]);

  // Animate simulation steps
  useEffect(() => {
    if (!isSimulating || !algorithmResult || !algorithmResult.visited) return;

    const interval = setInterval(() => {
      setSimulationStep((prev: number) => {
        if (prev >= (algorithmResult.visited?.length || 0) - 1) {
          setIsSimulating(false);
          return prev;
        }
        return prev + 1;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isSimulating, algorithmResult]);

  // Determine if settings panel should be open
  const settingsPanelOpen = Boolean(selectedVertex || selectedEdge || edgeStartVertex);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {globalStyles}
      {currentPage === 'graphs' ? (
        <MyGraphs onBack={handleBackToEditor} onLoadGraph={handleLoadGraph} />
      ) : (
        <Box sx={{ display: 'flex', height: '100vh' }}>
          <Navbar
            graph={graph}
            onGraphChange={handleGraphChange}
            onSave={handleSave}
            onReset={handleReset}
            onRunAlgorithm={handleRunAlgorithm}
            algorithmResult={algorithmResult}
            showLabels={showLabels}
            onShowLabelsChange={setShowLabels}
            showWeights={showWeights}
            onShowWeightsChange={setShowWeights}
            onNavigateToGraphs={handleNavigateToGraphs}
            isSimulating={isSimulating}
          />
          <Box sx={{ flex: 1, position: 'relative', display: 'flex' }}>
            <GraphCanvas
              graph={graph}
              onGraphChange={handleGraphChange}
              onAddVertex={handleAddVertex}
              showLabels={showLabels}
              showWeights={showWeights}
              simulationResult={algorithmResult}
              simulationStep={simulationStep}
              selectedVertex={selectedVertex}
              selectedEdge={selectedEdge}
              onSelectVertex={setSelectedVertex}
              onSelectEdge={setSelectedEdge}
              edgeStartVertex={edgeStartVertex}
              onEdgeStartVertex={setEdgeStartVertex}
            />
            <SettingsPanel
              open={settingsPanelOpen}
              onClose={() => {
                setSelectedVertex(null);
                setSelectedEdge(null);
                setEdgeStartVertex(null);
              }}
              selectedVertex={selectedVertex}
              selectedEdge={selectedEdge}
              edgeStartVertex={edgeStartVertex}
              graph={graph}
              onGraphChange={handleGraphChange}
              onSelectVertex={setSelectedVertex}
              onSelectEdge={setSelectedEdge}
              onEdgeStartVertex={setEdgeStartVertex}
            />
          </Box>
        </Box>
      )}
    </ThemeProvider>
  );
}

export default App;
