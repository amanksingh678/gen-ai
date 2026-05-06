import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from router import router
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="Neural Network Playground API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

@app.get("/")
def root():
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    frontend_dist = os.path.join(repo_root, "frontend", "dist")
    index_html = os.path.join(frontend_dist, "index.html")
    if os.path.exists(index_html):
        return FileResponse(index_html)
    return {"message": "Neural Network Playground API running"}


@app.get("/__debug_ui")
def debug_ui():
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    frontend_dist = os.path.join(repo_root, "frontend", "dist")
    index_html = os.path.join(frontend_dist, "index.html")
    assets_dir = os.path.join(frontend_dist, "assets")

    dist_exists = os.path.isdir(frontend_dist)
    try:
        dist_files = os.listdir(frontend_dist) if dist_exists else []
    except Exception:
        dist_files = []

    assets_exists = os.path.isdir(assets_dir)
    try:
        asset_files = os.listdir(assets_dir) if assets_exists else []
    except Exception:
        asset_files = []

    return {
        "repo_root": repo_root,
        "frontend_dist": frontend_dist,
        "frontend_dist_exists": dist_exists,
        "index_html": index_html,
        "index_html_exists": os.path.exists(index_html),
        "dist_files": dist_files,
        "assets_dir_exists": assets_exists,
        "asset_files": asset_files[:50],
    }


# Serve the Vite build assets (JS/CSS) so the UI is visible on Railway.
repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
frontend_dist = os.path.join(repo_root, "frontend", "dist")
assets_dir = os.path.join(frontend_dist, "assets")
if os.path.isdir(assets_dir):
    app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")