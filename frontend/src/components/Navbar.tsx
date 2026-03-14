import React, { useState } from 'react';
import {
  Box,
  Drawer,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { Graph, AlgorithmType, AlgorithmResult } from '../types';

interface NavbarProps {
  graph: Graph;
  onGraphChange: (graph: Graph) => void;
  onSave: () => void;
  onReset: () => void;
  onRunAlgorithm: (
    algorithm: AlgorithmType,
    startVertex: string,
    endVertex: string | null
  ) => void;
  algorithmResult: AlgorithmResult | null;
  showLabels: boolean;
  onShowLabelsChange: (show: boolean) => void;
  showWeights: boolean;
  onShowWeightsChange: (show: boolean) => void;
  onNavigateToGraphs: () => void;
  isSimulating: boolean;
}

const drawerWidth = 320;

const Navbar: React.FC<NavbarProps> = ({
  graph,
  onGraphChange,
  onSave,
  onReset,
  onRunAlgorithm,
  algorithmResult,
  showLabels,
  onShowLabelsChange,
  showWeights,
  onShowWeightsChange,
  onNavigateToGraphs,
  isSimulating,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(graph.name);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('bfs');
  const [startVertex, setStartVertex] = useState('');
  const [endVertex, setEndVertex] = useState('');

  const handleNameEdit = () => {
    setIsEditingName(true);
    setTempName(graph.name);
  };

  const handleNameSave = () => {
    onGraphChange({ ...graph, name: tempName });
    setIsEditingName(false);
  };

  const handleRunSimulation = () => {
    // Coloring and domination algorithms don't require start/end vertices
    if (['ordered_coloring', 'packing_coloring', 'normal_coloring', 'b_coloring', 'domination', 'total_domination'].includes(algorithm)) {
      onRunAlgorithm(algorithm, startVertex || '', null);
      return;
    }
    if (!startVertex) return;
    onRunAlgorithm(
      algorithm,
      startVertex,
      algorithm === 'dfs' || algorithm === 'bfs' ? endVertex || null : endVertex || null
    );
  };

  const getAlgorithmName = (algo: string) => {
    switch (algo) {
      case 'bfs':
        return 'BFS';
      case 'dfs':
        return 'DFS';
      case 'dijkstra':
        return "Dijkstra's";
      case 'ordered_coloring':
        return 'Ordered Coloring';
      case 'packing_coloring':
        return 'Packing Coloring';
      case 'normal_coloring':
        return 'Normal Coloring';
      case 'b_coloring':
        return 'B-Coloring';
      case 'domination':
        return 'Domination';
      case 'total_domination':
        return 'Total Domination';
      default:
        return algo.toUpperCase();
    }
  };

  const isColoringAlgorithm = (algo: string) => {
    return algo.toLowerCase().includes('color') || algo.toLowerCase().includes('domination');
  };

  const getColorHex = (colorNum: number): string => {
    // Generate a distinct color for each color number
    const colors = [
      '#ef4444', // red
      '#22c55e', // green
      '#3b82f6', // blue
      '#f59e0b', // amber
      '#8b5cf6', // violet
      '#06b6d4', // cyan
      '#ec4899', // pink
      '#84cc16', // lime
      '#f97316', // orange
      '#6366f1', // indigo
      '#14b8a6', // teal
      '#a855f7', // purple
      '#eab308', // yellow
      '#64748b', // slate
      '#f43f5e', // rose
    ];
    return colors[(colorNum - 1) % colors.length];
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
        },
      }}
    >
      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1, color: 'rgb(11, 23, 36)' }}>
        Graph Visualizer
      </Typography>

      {/* Graph Name */}
      <Box>
        <Typography variant="subtitle2" sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>
          Graph Name
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isEditingName ? (
            <>
              <TextField
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                size="small"
                sx={{ flex: 1 }}
              />
              <IconButton size="small" onClick={handleNameSave}>
                <SaveIcon />
              </IconButton>
            </>
          ) : (
            <>
              <Typography variant="body1" sx={{ flex: 1, color: 'rgb(11, 23, 36)' }}>
                {graph.name}
              </Typography>
              <Tooltip title="Edit Name">
                <IconButton size="small" onClick={handleNameEdit}>
                  <EditIcon />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>
      </Box>

      <Button
        variant="outlined"
        startIcon={<FolderOpenIcon />}
        onClick={onNavigateToGraphs}
        fullWidth
        sx={{
          borderColor: 'rgba(11, 23, 36, 0.23)',
          color: 'rgb(11, 23, 36)',
          '&:hover': {
            backgroundColor: '#4f46e5',
            color: 'white',
            borderColor: '#4f46e5',
          },
        }}
      >
        My Graphs
      </Button>

      <Divider />

      {/* Algorithm Selection */}
      <FormControl fullWidth size="small">
        <InputLabel sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>Algorithm</InputLabel>
        <Select
          value={algorithm}
          label="Algorithm"
          onChange={(e) => setAlgorithm(e.target.value as AlgorithmType)}
          sx={{ color: 'rgb(11, 23, 36)' }}
        >
          <MenuItem value="bfs">BFS (Breadth-First Search)</MenuItem>
          <MenuItem value="dfs">DFS (Depth-First Search)</MenuItem>
          <MenuItem value="dijkstra">Dijkstra&apos;s Shortest Path</MenuItem>
          <MenuItem value="ordered_coloring">Ordered Coloring</MenuItem>
          <MenuItem value="packing_coloring">Packing Coloring</MenuItem>
          <MenuItem value="normal_coloring">Normal Coloring</MenuItem>
          <MenuItem value="b_coloring">B-Coloring</MenuItem>
          <MenuItem value="domination">Domination</MenuItem>
          <MenuItem value="total_domination">Total Domination</MenuItem>
        </Select>
      </FormControl>

      {/* Display Options */}
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1, color: 'rgba(11, 23, 36, 0.6)' }}>
          Display Options
        </Typography>
        <ToggleButtonGroup
          value={[showLabels ? 'labels' : '', showWeights ? 'weights' : ''].filter(
            Boolean
          )}
          aria-label="display options"
          size="small"
          sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
        >
          <ToggleButton
            value="labels"
            selected={showLabels}
            onChange={() => onShowLabelsChange(!showLabels)}
            sx={{
              flex: 1,
              bgcolor: showLabels ? 'primary.main !important' : 'grey.300',
              color: 'rgb(11, 23, 36) !important',
              borderColor: showLabels ? '#87CEEB !important' : 'rgba(11, 23, 36, 0.23)',
              borderWidth: showLabels ? '2px' : '1px',
              borderStyle: 'solid',
              '&.Mui-selected': {
                borderColor: '#87CEEB',
                color: 'rgb(11, 23, 36) !important',
              },
              '&:hover': {
                bgcolor: showLabels ? 'primary.dark' : '#4f46e5',
                color: 'rgb(11, 23, 36) !important',
                borderColor: '#87CEEB',
              },
            }}
          >
            Labels
          </ToggleButton>
          <ToggleButton
            value="weights"
            selected={showWeights}
            onChange={() => onShowWeightsChange(!showWeights)}
            sx={{
              flex: 1,
              bgcolor: showWeights ? 'primary.main !important' : 'grey.300',
              color: 'rgb(11, 23, 36) !important',
              borderColor: showWeights ? '#87CEEB !important' : 'rgba(11, 23, 36, 0.23)',
              borderWidth: showWeights ? '2px' : '1px',
              borderStyle: 'solid',
              '&.Mui-selected': {
                borderColor: '#87CEEB',
                color: 'rgb(11, 23, 36) !important',
              },
              '&:hover': {
                bgcolor: showWeights ? 'primary.dark' : '#4f46e5',
                color: 'rgb(11, 23, 36) !important',
                borderColor: '#87CEEB',
              },
            }}
          >
            Weights
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Start and End Vertex - hidden for coloring algorithms */}
      {!isColoringAlgorithm(algorithm) && (
        <>
          <FormControl fullWidth size="small">
            <InputLabel sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>Start Vertex</InputLabel>
            <Select
              value={startVertex}
              label="Start Vertex"
              onChange={(e) => setStartVertex(e.target.value)}
              sx={{ color: 'rgb(11, 23, 36)' }}
            >
              {graph.vertices.map((v) => (
                <MenuItem key={v.id} value={v.id}>
                  {v.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>End Vertex (Optional)</InputLabel>
            <Select
              value={endVertex}
              label="End Vertex (Optional)"
              onChange={(e) => setEndVertex(e.target.value)}
              sx={{ color: 'rgb(11, 23, 36)' }}
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              {graph.vertices.map((v) => (
                <MenuItem key={v.id} value={v.id}>
                  {v.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </>
      )}

      <Button
        variant="contained"
        onClick={handleRunSimulation}
        disabled={(!startVertex && !isColoringAlgorithm(algorithm)) || (isColoringAlgorithm(algorithm) && graph.vertices.length === 0)}
        fullWidth
        sx={{
          background: isSimulating
            ? 'linear-gradient(135deg, rgb(34, 197, 94) 0%, rgb(21, 128, 61) 100%)'
            : 'linear-gradient(135deg, rgb(14, 165, 233) 0%, rgb(6, 182, 212) 100%)',
          color: 'white',
          fontWeight: 'bold',
          '&:hover': {
            background: isSimulating
              ? 'linear-gradient(135deg, rgb(21, 128, 61) 0%, rgb(20, 83, 45) 100%)'
              : 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
          },
          '&.Mui-disabled': {
            background: 'rgba(0, 0, 0, 0.12)',
            color: 'rgba(11, 23, 36, 0.26)',
          },
        }}
      >
        {isSimulating ? 'Running...' : 'Run Simulation'}
      </Button>

      <Divider />

      {/* Results Section */}
      {algorithmResult && (
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1, color: 'rgba(11, 23, 36, 0.6)' }}>
            Results
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box>
              <Typography variant="caption" sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>
                Algorithm
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgb(11, 23, 36)' }}>
                {getAlgorithmName(algorithmResult.algorithm)}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>
                Status
              </Typography>
              <Chip
                label={algorithmResult.status}
                color={
                  algorithmResult.status === 'Path found'
                    ? 'success'
                    : algorithmResult.status === 'Path not found'
                    ? 'error'
                    : 'default'
                }
                size="small"
                sx={{ mt: 0.5, color: 'rgb(11, 23, 36)' }}
              />
            </Box>
            {/* Path display for BFS, DFS, Dijkstra */}
            {!isColoringAlgorithm(algorithmResult.algorithm) && algorithmResult.path && algorithmResult.path.length > 0 && (
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>
                  Path
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                  {algorithmResult.path.map((vertexId, index) => {
                    const vertex = graph.vertices.find((v) => v.id === vertexId);
                    return (
                      <React.Fragment key={vertexId}>
                        <Chip
                          label={vertex?.label || vertexId}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ color: 'rgb(11, 23, 36)' }}
                        />
                        {index < algorithmResult.path!.length - 1 && (
                          <Typography variant="body2" sx={{ mx: 0.5, color: 'rgb(11, 23, 36)' }}>
                            →
                          </Typography>
                        )}
                      </React.Fragment>
                    );
                  })}
                </Box>
              </Box>
            )}
            {/* Unreachable warning for Dijkstra */}
            {!isColoringAlgorithm(algorithmResult.algorithm) && algorithmResult.distances && algorithmResult.path === null && algorithmResult.status === 'Path not found' && (
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>
                  Unreachable Nodes
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                  {Object.entries(algorithmResult.distances)
                    .filter(([_, dist]) => dist === null)
                    .map(([vertexId]) => {
                      const vertex = graph.vertices.find((v) => v.id === vertexId);
                      return (
                        <Chip
                          key={vertexId}
                          label={vertex?.label || vertexId}
                          size="small"
                          color="warning"
                          variant="outlined"
                          sx={{ color: 'rgb(11, 23, 36)' }}
                        />
                      );
                    })}
                </Box>
              </Box>
            )}
            {/* Color results for coloring algorithms */}
            {isColoringAlgorithm(algorithmResult.algorithm) && algorithmResult.colors_used !== null && (
              <Box>
                <Typography variant="caption" sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>
                  Colors Used
                </Typography>
                <Typography variant="body1" sx={{ color: 'rgb(11, 23, 36)', fontWeight: 'bold', mb: 1 }}>
                  {algorithmResult.colors_used}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>
                  Color → Nodes
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 0.5 }}>
                  {algorithmResult.color_groups && Object.entries(algorithmResult.color_groups)
                    .sort(([a], [b]) => parseInt(a) - parseInt(b))
                    .map(([color, nodes]) => {
                      const colorHex = getColorHex(parseInt(color));
                      return (
                        <Box key={color} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 20,
                              height: 20,
                              borderRadius: 1,
                              backgroundColor: colorHex,
                              border: '1px solid #666',
                              flexShrink: 0,
                            }}
                          />
                          <Typography variant="body2" sx={{ color: 'rgb(11, 23, 36)' }}>
                            {nodes.join(', ')}
                          </Typography>
                        </Box>
                      );
                    })}
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      )}

      <Box sx={{ flex: 1 }} />

      <Divider />

      {/* Save and Reset Buttons */}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={onSave}
          fullWidth
          sx={{
            background: 'linear-gradient(135deg, rgb(14, 165, 233) 0%, rgb(6, 182, 212) 100%)',
            color: 'white',
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
            },
          }}
        >
          Save
        </Button>
        <Button
          variant="outlined"
          startIcon={<RestartAltIcon />}
          onClick={onReset}
          fullWidth
          sx={{
            borderColor: 'rgba(11, 23, 36, 0.23)',
            color: 'rgb(11, 23, 36)',
            '&:hover': {
              backgroundColor: '#4f46e5',
              color: 'white',
              borderColor: '#4f46e5',
            },
          }}
        >
          Reset
        </Button>
      </Box>
    </Drawer>
  );
};

export default Navbar;
