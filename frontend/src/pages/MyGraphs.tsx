import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  AppBar,
  Toolbar,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { Graph } from '../types';
import { graphApi } from '../utils/api';

interface MyGraphsProps {
  onBack: () => void;
  onLoadGraph: (graph: Graph) => void;
}

const MyGraphs: React.FC<MyGraphsProps> = ({ onBack, onLoadGraph }) => {
  const [graphs, setGraphs] = useState<Graph[]>([]);
  const [editingGraph, setEditingGraph] = useState<Graph | null>(null);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    loadGraphs();
  }, []);

  const loadGraphs = async () => {
    try {
      const response = await graphApi.getGraphs();
      setGraphs(response.data);
    } catch (error) {
      console.error('Failed to load graphs:', error);
      // For demo purposes, use localStorage if API fails
      const savedGraphs = JSON.parse(localStorage.getItem('graphs') || '[]');
      setGraphs(savedGraphs);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await graphApi.deleteGraph(id);
      loadGraphs();
    } catch (error) {
      console.error('Failed to delete graph:', error);
      // Fallback to localStorage
      const savedGraphs = JSON.parse(localStorage.getItem('graphs') || '[]');
      const updated = savedGraphs.filter((g: Graph) => g.id !== id);
      localStorage.setItem('graphs', JSON.stringify(updated));
      setGraphs(updated);
    }
  };

  const handleEdit = (graph: Graph) => {
    setEditingGraph(graph);
    setNewName(graph.name);
  };

  const handleSaveEdit = async () => {
    if (!editingGraph) return;
    try {
      const updated = { ...editingGraph, name: newName };
      await graphApi.updateGraph(editingGraph.id, updated);
      setEditingGraph(null);
      loadGraphs();
    } catch (error) {
      console.error('Failed to update graph:', error);
      // Fallback to localStorage
      const savedGraphs = JSON.parse(localStorage.getItem('graphs') || '[]');
      const updated = savedGraphs.map((g: Graph) =>
        g.id === editingGraph.id ? { ...g, name: newName } : g
      );
      localStorage.setItem('graphs', JSON.stringify(updated));
      setGraphs(updated);
      setEditingGraph(null);
    }
  };

  const handleLoad = (graph: Graph) => {
    onLoadGraph(graph);
    onBack();
  };

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static">
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={onBack} sx={{ mr: 2 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            My Graphs
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 3, flex: 1 }}>
        {graphs.length === 0 ? (
          <Box sx={{ textAlign: 'center', mt: 5 }}>
            <Typography variant="h6" color="text.secondary">
              No saved graphs yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Create and save graphs to see them here
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {graphs.map((graph) => (
              <Grid item xs={12} sm={6} md={4} key={graph.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" noWrap>
                      {graph.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {graph.vertices.length} vertices, {graph.edges.length} edges
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button size="small" onClick={() => handleLoad(graph)}>
                      Load
                    </Button>
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(graph)}
                      sx={{ ml: 'auto' }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(graph.id)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      <Dialog open={Boolean(editingGraph)} onClose={() => setEditingGraph(null)}>
        <DialogTitle>Edit Graph Name</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Graph Name"
            fullWidth
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditingGraph(null)}>Cancel</Button>
          <Button onClick={handleSaveEdit} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyGraphs;
