"""경력컨설팅센터 전달 채용정보·지원 프로그램 섹션 렌더링 (tools/build_work.py에서 사용).

- work-company.html : 민간 기업 직무 (2026년 40·41·50·51·52주차)
- work-public.html  : 공공기관·사회적기업·사단법인 직무 (+ 기술닥터·모두의 창업 안내 카드)
- work-school.html  : 학교·산학협력(산학교수 등) 직무
- work.html         : 지원 프로그램(상담·교육·멘토링·위촉직) 요약

출처 표기는 개인 실명·연락처 없이 "경력컨설팅센터 전달 자료 · 2026-12 기준"만 사용합니다.
"""
import html
from career_center_data import POSITIONS, PROGRAMS, SOURCE_NOTE

E = html.escape

WEEK_ORDER = ["52", "51", "50", "41", "40"]


def _nl(s):
    return E(s or "").replace("\n", "<br>")


def _cell(s):
    s = (s or "").strip()
    return _nl(s) if s else "—"


def _count(cats):
    return sum(1 for p in POSITIONS if p["cat"] in cats)


def _row(p):
    org = f'<b>{E(p["org"])}</b>' if p["org"] else "—"
    desc = _cell(p.get("desc"))
    pos = _nl(p["pos"]) if p["pos"] else "—"
    rank = _cell(p["rank"])
    req = _nl(p["req"]) if p["req"] else "—"
    loc = _cell(p["loc"])
    age = _cell(p["age"])
    dl = E(p["dl"] or "—")
    if p["st"] == "open":
        dl = f"<b>{dl}</b>"
    return (f"<tr><td>{org}</td><td>{desc}</td><td>{pos}</td><td>{rank}</td>"
            f"<td>{req}</td><td>{loc}</td><td>{age}</td><td>{dl}</td></tr>")


def _table(items):
    ths = ["구인처", "업종·기관 설명", "포지션", "직급", "경력·자격요건", "근무지", "나이", "마감"]
    th = "".join(f"<th>{h}</th>" for h in ths)
    rows = "".join(_row(p) for p in items)
    return f'<div class="tw"><table><thead><tr>{th}</tr></thead><tbody>{rows}</tbody></table></div>'


def _week_blocks(cats):
    out = []
    first = True
    for wk in WEEK_ORDER:
        items = [p for p in POSITIONS if p["cat"] in cats and p["wk"] == wk]
        if not items:
            continue
        open_attr = " open" if first else ""
        first = False
        out.append(f'<details class="card topic"{open_attr}><summary>2026년 {wk}주차 · {len(items)}건</summary>'
                   + _table(items) + "</details>")
    return "".join(out)


NOTE = ('경력컨설팅센터 전달 자료 · 2026-12 기준. 공개 가능한 항목(기업·기관명 또는 익명 코드, 업종 설명, '
        '직무·직급, 경력·자격요건, 근무지, 나이, 마감)만 정리했고 담당자 연락처·신청 링크는 넣지 않았습니다. '
        '마감일이 지난 공고는 ‘마감(참고·재모집 주기용)’으로 표시했습니다.')


def company_section():
    n = _count(["기업"])
    return ('<h2 id="career-center">경력컨설팅센터 전달 채용정보 — 민간 기업 (2026년 40·41·50·51·52주차 · %d건)</h2>' % n
            + '<p class="note">' + NOTE + ' 민간 기업 구인처는 익명 코드(A·B·C…) 또는 공개 명칭으로 표기했습니다.</p>'
            + _week_blocks(["기업"]))


def public_section():
    cats = ["공공기관", "사회적기업", "사단법인"]
    n = _count(cats)
    highlights = '''<div class="grid">
<div class="card"><h3 style="margin-top:0">경기도테크노파크 기술닥터 (위촉직 · 임기 3년)</h3>
<p class="note" style="margin-top:0">경기도 · 51주차(2026-12-15 전달) · 접수 2026.12.7(월) 09:00~12.17(목) 18:00 · <b>마감(참고·재모집 주기용)</b></p>
<ul>
<li>경기도 소재 중소 제조기업의 현장 기술애로 지원 — 경기도지사 위촉, 임기 3년.</li>
<li>모집분야 9개: 기계/소재, 전기/전자, 정보통신, 인공지능, 화학, 바이오/의료, 에너지/자원, 지식서비스, 세라믹.</li>
<li>자격: 모집분야 근무경력 20년 이상 퇴직자(신청일 기준 재직자는 신청 불가).</li>
<li>처우: 컨설팅 횟수당 20~30만 원. 창업진흥원 자문과 겸업 가능.</li>
</ul></div>
<div class="card"><h3 style="margin-top:0">‘모두의 창업’ 프로젝트 — 멘토링 참여자 모집</h3>
<p class="note" style="margin-top:0">중소벤처기업부 · 서울창조경제혁신센터 주관 · 41주차(2026-10-06 전달) · 선발 ~2026.11.6(금) 11:00 · 진행 ~2026.12.4 · <b>마감(참고·재모집 주기용)</b></p>
<ul>
<li>전국 100명 — 1라운드 선정자의 창업 아이디어·사업계획서 고도화 멘토링.</li>
<li>시간당 10만 원 · 멘티 1명당 최소 1~9시간(멘토 1일 3명까지) · 대면·비대면(Zoom) 가능.</li>
<li>전·현직자 모두 지원 가능(퇴직자·퇴직예정자 선호).</li>
</ul></div>
</div>'''
    return ('<h2 id="career-center">경력컨설팅센터 전달 채용정보 — 공공기관·사회적기업 (2026년 40·41·50·51·52주차 · %d건)</h2>' % n
            + '<p class="note">' + NOTE + '</p>' + highlights
            + _week_blocks(cats))


def school_section():
    n = _count(["학교"])
    ns = sum(1 for p in POSITIONS if p["cat"] == "학교" and "산학교수" in (p["rank"] + " " + p["pos"]))
    return ('<h2 id="career-center">경력컨설팅센터 전달 채용정보 — 학교·산학협력 (2026년 40·41·50·51·52주차 · %d건, 산학교수 %d건)</h2>' % (n, ns)
            + '<p class="note">' + NOTE + ' ① 산학협력교수 트랙의 산학교수 공고와 함께 보시면 좋습니다.</p>'
            + _week_blocks(["학교"]))


def programs_section():
    ths = ["프로그램", "유형", "내용", "일정 · 상태"]
    rows = ""
    for pr in PROGRAMS:
        when = E(pr["when"])
        if pr["st"] == "closed":
            when = f'{when} <b>마감(참고·재모집 주기용)</b>'
        elif pr["st"] == "always":
            when = f'{when} <span class="note">상시</span>'
        elif pr["st"] == "planned":
            when = f'{when} <span class="note">예정·미정</span>'
        rows += (f'<tr><td><b>{E(pr["name"])}</b></td><td>{E(pr["kind"])}</td>'
                 f'<td>{_nl(pr["detail"])}</td><td>{when}</td></tr>')
    return ('<h2 id="career-center">경력컨설팅센터 지원 프로그램 (2026-12 기준)</h2>\n'
            '<p class="note">' + SOURCE_NOTE + '. 상담·교육·멘토링·위촉직 유형을 한눈에 정리했습니다. '
            '교육 수료는 실업급여 수급 시 구직활동으로 인정됩니다. '
            '채용정보는 <a href="work-company.html#career-center">기업</a> · '
            '<a href="work-public.html#career-center">공공기관</a> · '
            '<a href="work-school.html#career-center">학교</a> 페이지의 ‘경력컨설팅센터 전달 채용정보’에 반영했습니다.</p>'
            '<div class="tw"><table><thead><tr>' + ''.join(f'<th>{h}</th>' for h in ths) + '</tr></thead><tbody>'
            + rows + '</tbody></table></div>'
            '<p class="note">※ 일정·상태는 전달 자료(2026-10~12) 기준이며, 다음 차수·재모집 여부는 센터 공지를 확인하세요. '
            '마스터 이력서 양식은 센터 전달 메일 첨부(2026-10)로 공유된 양식입니다.</p>')
