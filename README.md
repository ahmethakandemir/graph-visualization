# Graph Algorithm Visualizer

A web application for creating, visualizing, and running algorithms on graphs. Built with FastAPI (Python) backend and React + TypeScript + Material UI frontend.

## Features

- **Interactive Graph Creation**: Left-click on canvas to add vertices
- **Edge Creation**: Right-click a vertex, then right-click another vertex to create an edge
- **Vertex/Edge Settings**: Right-click on a vertex or edge to edit label, color, or weight
- **Color Picker**: Full-featured color picker with gradient, scale, eyedropper, and RGB values
- **Algorithms**: Run BFS, DFS, and Dijkstra's algorithms with step-by-step visualization
- **Graph Management**: Save and load graphs
- **Display Options**: Toggle labels and weights visibility

## Project Structure

```
.
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── api/         # API routes
│   │   ├── core/        # Core configuration
│   │   ├── models/      # Pydantic models
│   │   ├── services/    # Algorithm implementations
│   │   └── main.py      # FastAPI app entry point
│   └── requirements.txt # Python dependencies
├── frontend/            # React + TypeScript frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── types/       # TypeScript type definitions
│   │   ├── utils/       # Utility functions
│   │   ├── App.tsx      # Main app component
│   │   └── main.tsx     # Entry point
│   ├── package.json     # Node.js dependencies
│   ├── tsconfig.json    # TypeScript configuration
│   └── vite.config.ts   # Vite configuration
└── compress.py          # Script to zip the project
```

## Prerequisites

- Python 3.8+
- Node.js 18+
- npm or yarn

## Running the Application

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the FastAPI server:
   ```bash
   uvicorn app.main:app --reload
   ```

   The backend will be available at `http://localhost:8000`

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

## Usage

1. **Creating Vertices**: Left-click on the canvas to add a new vertex
2. **Creating Edges**: Right-click a vertex (it turns green), then right-click another vertex to create an edge
3. **Editing Vertices**: Right-click on a vertex to open the context menu. Select "Edit Label" or "Edit Color"
4. **Editing Edges**: Right-click on an edge to open the context menu. Select "Edit Weight" or "Edit Color"
5. **Running Algorithms**: Select an algorithm from the dropdown, choose start/end vertices, and click "Run Simulation"
6. **Saving Graphs**: Click the "Save" button in the sidebar to save the current graph
7. **Loading Graphs**: Click "My Graphs" to view and load saved graphs

## API Endpoints

- `POST /api/v1/graphs` - Create a new graph
- `GET /api/v1/graphs` - Get all saved graphs
- `GET /api/v1/graphs/{id}` - Get a specific graph
- `PUT /api/v1/graphs/{id}` - Update a graph
- `DELETE /api/v1/graphs/{id}` - Delete a graph
- `POST /api/v1/algorithm/run` - Run an algorithm on a graph

## Compression Script

To create a zip file of the project (excluding unnecessary files):

```bash
python compress.py --name my-project
```

This will create `my-project.zip` in the project root, excluding:
- Virtual environment folders (venv, .venv, env)
- Node modules
- Build artifacts (dist, build)
- Cache files (__pycache__, .cache)
- Environment files (.env)
- And other development-only files

## Technologies Used

### Backend
- FastAPI - Modern, fast web framework for building APIs
- Pydantic - Data validation using Python type hints
- Uvicorn - ASGI web server

### Frontend
- React 18 - UI library
- TypeScript - Type-safe JavaScript
- Material UI - Component library
- Vite - Build tool
- Axios - HTTP client
- react-colorful - Color picker component
- UUID - UUID generation

## License

MIT
