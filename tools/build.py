#!/usr/bin/env python3
"""docs/ 의 HTML 페이지를 모두 다시 생성합니다.

사용법:  python3 tools/build.py
- 채용 공고는 backup/*.txt 에서 읽습니다. 새 주차 파일(예: 2026-50.txt)을 넣고 다시 실행하세요.
- 생성 결과는 docs/*.html 입니다. (style.css, assets/*.js, config/access.json 은 직접 편집하는 파일)
"""
import subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
STEPS = ["build_home.py", "build_work.py", "build_future.py", "build_tree.py", "build_fire.py", "build_areas.py", "build_program.py", "build_checklist.py", "build_fcalc.py", "build_plan.py", "build_backup.py", "build_pension.py", "build_budget.py", "build_health.py", "build_family.py", "build_network.py", "build_leisure.py", "build_search.py", "build_pwa.py"]

for step in STEPS:
    print("->", step)
    subprocess.run([sys.executable, str(HERE / step)], check=True)
print("done: docs/ 갱신 완료")
