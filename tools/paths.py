"""저장소 경로 (스크립트 위치 기준)."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
BACKUP = ROOT / "backup"
