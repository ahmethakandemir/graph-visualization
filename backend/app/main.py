from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import graph

app = FastAPI(title="Graph Algorithm Visualizer", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(graph.router, prefix="/api/v1", tags=["graphs"])


@app.get("/")
def root():
    return {"message": "Graph Algorithm Visualizer API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
