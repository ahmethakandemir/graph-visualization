import React, { useEffect } from 'react';
import { Box } from '@mui/material';
import { Graph, AlgorithmResult } from '../types';
import GraphCanvas from '../components/GraphCanvas';

interface GraphEditorProps {
  graph: Graph;
  onGraphChange: (graph: Graph) => void;
  showLabels: boolean;
  showWeights: boolean;
  algorithmResult: AlgorithmResult | null;
  simulationStep: number;
  isSimulating: boolean;
  setSimulationStep: (step: number) => void;
  setIsSimulating: (simulating: boolean) => void;
}

const GraphEditor: React.FC<GraphEditorProps> = ({
  graph,
  onGraphChange,
  showLabels,
  showWeights,
  algorithmResult,
  simulationStep,
  isSimulating,
  setSimulationStep,
  setIsSimulating,
}) => {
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
  }, [isSimulating, algorithmResult, setSimulationStep, setIsSimulating]);

  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      <GraphCanvas
        graph={graph}
        onGraphChange={onGraphChange}
        showLabels={showLabels}
        showWeights={showWeights}
        simulationResult={algorithmResult}
        simulationStep={simulationStep}
      />
    </Box>
  );
};

export default GraphEditor;
