"""Vercel Serverless ASGI entrypoint for FestivaPulseAI FastAPI backend."""

import os
import sys
import tempfile
import types
from pathlib import Path

os.environ.setdefault("DEMO_MODE", "true")
os.environ.setdefault("DATABASE_PATH", str(Path(tempfile.gettempdir()) / "festivapulse.db"))

_backend_root = Path(__file__).resolve().parent.parent
if "backend" not in sys.modules:
    _pkg = types.ModuleType("backend")
    _pkg.__path__ = [str(_backend_root)]
    sys.modules["backend"] = _pkg

from backend.app.main import app  # noqa: E402, F401
