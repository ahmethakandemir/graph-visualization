import axios from 'axios';
import { Graph, AlgorithmRequest, AlgorithmResult } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const graphApi = {
  createGraph: (graph: Graph) => api.post('/graphs', graph),
  getGraphs: () => api.get('/graphs'),
  getGraph: (id: string) => api.get(`/graphs/${id}`),
  updateGraph: (id: string, graph: Graph) => api.put(`/graphs/${id}`, graph),
  deleteGraph: (id: string) => api.delete(`/graphs/${id}`),
  runAlgorithm: (request: AlgorithmRequest) => 
    api.post<AlgorithmResult>('/algorithm/run', request),
};

export default api;
