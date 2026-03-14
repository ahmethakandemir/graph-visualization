import React, { useState, useEffect } from 'react';
import {
  Box,
  Drawer,
  Typography,
  TextField,
  Button,
  Divider,
  Paper,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { Vertex, Edge, Graph } from '../types';
import ColorPickerDialog from './ColorPickerDialog';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  selectedVertex: Vertex | null;
  selectedEdge: Edge | null;
  edgeStartVertex: Vertex | null;
  graph: Graph;
  onGraphChange: (graph: Graph) => void;
  onSelectVertex: (vertex: Vertex | null) => void;
  onSelectEdge: (edge: Edge | null) => void;
  onEdgeStartVertex: (vertex: Vertex | null) => void;
}

const drawerWidth = 300;

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  open,
  onClose,
  selectedVertex,
  selectedEdge,
  edgeStartVertex,
  graph,
  onGraphChange,
  onSelectVertex,
  onSelectEdge,
  onEdgeStartVertex,
}) => {
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [tempLabel, setTempLabel] = useState('');
  const [tempWeight, setTempWeight] = useState(1);
  const [tempColor, setTempColor] = useState('#1976d2');

  useEffect(() => {
    if (selectedVertex) {
      setTempLabel(selectedVertex.label);
      setTempColor(selectedVertex.color);
    } else if (selectedEdge) {
      setTempWeight(selectedEdge.weight);
      setTempColor(selectedEdge.color);
    }
  }, [selectedVertex, selectedEdge]);

  const handleLabelChange = (value: string) => {
    setTempLabel(value);
  };

  const applyLabelChange = () => {
    if (!selectedVertex) return;
    const trimmedLabel = tempLabel.trim();
    if (!trimmedLabel) {
      setTempLabel(selectedVertex.label);
      return;
    }

    const duplicate = graph.vertices.some(
      (v) => v.id !== selectedVertex.id && v.label === trimmedLabel
    );

    if (duplicate) {
      alert('Vertex name already exists. Please choose a unique name.');
      setTempLabel(selectedVertex.label);
      return;
    }

    const updatedVertices = graph.vertices.map((v) =>
      v.id === selectedVertex.id ? { ...v, label: trimmedLabel } : v
    );
    onGraphChange({ ...graph, vertices: updatedVertices });
  };

  const handleWeightChange = (value: number) => {
    setTempWeight(value);
    if (selectedEdge) {
      const updatedEdges = graph.edges.map((e) =>
        e.id === selectedEdge.id ? { ...e, weight: value } : e
      );
      onGraphChange({ ...graph, edges: updatedEdges });
    }
  };

  const handleColorChange = (color: string) => {
    setTempColor(color);
    if (selectedVertex) {
      const updatedVertices = graph.vertices.map((v) =>
        v.id === selectedVertex.id ? { ...v, color } : v
      );
      onGraphChange({ ...graph, vertices: updatedVertices });
    } else if (selectedEdge) {
      const updatedEdges = graph.edges.map((e) =>
        e.id === selectedEdge.id ? { ...e, color } : e
      );
      onGraphChange({ ...graph, edges: updatedEdges });
    }
    setColorPickerOpen(false);
  };

  const handleDeleteVertex = () => {
    if (selectedVertex) {
      const updatedVertices = graph.vertices.filter((v) => v.id !== selectedVertex.id);
      const updatedEdges = graph.edges.filter(
        (e) => e.source !== selectedVertex.id && e.target !== selectedVertex.id
      );
      onGraphChange({ ...graph, vertices: updatedVertices, edges: updatedEdges });
      onSelectVertex(null);
    }
  };

  const handleDeleteEdge = () => {
    if (selectedEdge) {
      const updatedEdges = graph.edges.filter((e) => e.id !== selectedEdge.id);
      onGraphChange({ ...graph, edges: updatedEdges });
      onSelectEdge(null);
    }
  };

  const handleCancelEdgeCreation = () => {
    onEdgeStartVertex(null);
  };

  const getTitle = () => {
    if (selectedVertex) return 'Vertex Settings';
    if (selectedEdge) return 'Edge Settings';
    if (edgeStartVertex) return 'Creating Edge';
    return 'Settings';
  };

  return (
    <>
      <Drawer
        variant="temporary"
        anchor="right"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        hideBackdrop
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
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'rgb(11, 23, 36)' }}>
          {getTitle()}
        </Typography>

        <Divider />

        {/* Edge Creation Mode */}
        {edgeStartVertex && !selectedVertex && !selectedEdge && (
          <Box>
            <Typography variant="body2" sx={{ mb: 2, color: 'rgba(11, 23, 36, 0.7)' }}>
              Edge creation mode active. Right-click another vertex to create edge and continue. Left-click another vertex to create edge and stop.
            </Typography>
            <Paper sx={{ p: 2, mb: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
              <Typography variant="body2">
                Starting from: <strong>{edgeStartVertex.label}</strong>
              </Typography>
            </Paper>
            <Button
              variant="outlined"
              onClick={handleCancelEdgeCreation}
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
              Cancel Edge Creation
            </Button>
          </Box>
        )}

        {/* Vertex Settings */}
        {selectedVertex && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Label"
              value={tempLabel}
              onChange={(e) => handleLabelChange(e.target.value)}
              onBlur={applyLabelChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  applyLabelChange();
                }
              }}
              size="small"
              fullWidth
              sx={{
                '& .MuiInputBase-input': {
                  color: 'rgb(11, 23, 36)',
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(11, 23, 36, 0.6)',
                },
              }}
            />

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'rgba(11, 23, 36, 0.6)' }}>
                Color
              </Typography>
              <Paper
                sx={{
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  cursor: 'pointer',
                }}
                onClick={() => setColorPickerOpen(true)}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 1,
                    backgroundColor: tempColor,
                    border: '2px solid #87CEEB',
                  }}
                />
                <Typography variant="body2" sx={{ color: 'rgb(11, 23, 36)' }}>{tempColor}</Typography>
              </Paper>
            </Box>

            <Divider />

            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleDeleteVertex}
              fullWidth
              sx={{
                '&:hover': {
                  backgroundColor: '#dc004e',
                  color: 'white',
                },
              }}
            >
              Delete Vertex
            </Button>
          </Box>
        )}

        {/* Edge Settings */}
        {selectedEdge && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Weight"
              type="number"
              value={tempWeight}
              onChange={(e) => handleWeightChange(parseFloat(e.target.value) || 0)}
              size="small"
              fullWidth
              sx={{
                '& .MuiInputBase-input': {
                  color: 'rgb(11, 23, 36)',
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(11, 23, 36, 0.6)',
                },
              }}
            />

            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, color: 'rgba(11, 23, 36, 0.6)' }}>
                Color
              </Typography>
              <Paper
                sx={{
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  cursor: 'pointer',
                }}
                onClick={() => setColorPickerOpen(true)}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 1,
                    backgroundColor: tempColor,
                    border: '2px solid #87CEEB',
                  }}
                />
                <Typography variant="body2" sx={{ color: 'rgb(11, 23, 36)' }}>{tempColor}</Typography>
              </Paper>
            </Box>

            <Divider />

            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleDeleteEdge}
              fullWidth
              sx={{
                '&:hover': {
                  backgroundColor: '#dc004e',
                  color: 'white',
                },
              }}
            >
              Delete Edge
            </Button>
          </Box>
        )}

        {/* Empty State */}
        {!selectedVertex && !selectedEdge && !edgeStartVertex && (
          <Typography variant="body2" sx={{ color: 'rgba(11, 23, 36, 0.6)' }}>
            Left-click on a vertex or edge to edit its settings.
            <br /><br />
            Right-click a vertex to start creating an edge.
          </Typography>
        )}
      </Drawer>

      <ColorPickerDialog
        open={colorPickerOpen}
        onClose={() => setColorPickerOpen(false)}
        color={tempColor}
        onChange={handleColorChange}
        title={selectedVertex ? 'Vertex Settings' : 'Edge Settings'}
      />
    </>
  );
};

export default SettingsPanel;
