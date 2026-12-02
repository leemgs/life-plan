#!/usr/bin/env python3
"""대표 아이콘 docs/assets/icon.svg 생성 (일출 + 길, 햇살 6줄 = 인생 6영역).
PNG(32/180/512)는 `node tools/render_icon.js` 로 만듭니다 (playwright 필요)."""
import math
from paths import DOCS

rays = ""
for a in (20, 48, 76, 104, 132, 160):
    t = math.radians(a)
    x1, y1 = 256 + 122 * math.cos(t), 300 - 122 * math.sin(t)
    x2, y2 = 256 + 176 * math.cos(t), 300 - 176 * math.sin(t)
    rays += f'    <line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"/>\n'

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="생애설계 자문 포털 아이콘">
  <title>생애설계 자문 포털</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b4f8a"/><stop offset="1" stop-color="#2f78c4"/></linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <g stroke="#ffd45c" stroke-width="22" stroke-linecap="round">
{rays}  </g>
  <path d="M164 300a92 92 0 0 1 184 0z" fill="#ffc83d"/>
  <path d="M84 300h344" stroke="#fff" stroke-width="22" stroke-linecap="round"/>
  <path d="M232 326h48l70 112H162z" fill="#fff" opacity=".95"/>
  <path d="M256 346v18M256 382v22M256 420v10" stroke="#1b4f8a" stroke-width="10" stroke-linecap="round"/>
</svg>
'''
(DOCS / "assets" / "icon.svg").write_text(svg, encoding="utf-8")
print("wrote docs/assets/icon.svg")
