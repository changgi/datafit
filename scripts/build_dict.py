#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Datafit 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Datafit — is this dataset fit to publish",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Is this dataset fit to publish",
        "og:description": "Paste a public dataset register and Datafit checks the format, encoding, missing values, key uniqueness, metadata, freshness, licence and personal data — with the rows that are wrong. The register is never sent.",
        "twitter:title": "Datafit — is this dataset fit to publish",
        "twitter:description": "Format, encoding, missing values, metadata, freshness and licence on one screen. In the browser only.",
        "description": "Judge a public dataset register on the format, encoding, missing values, key uniqueness, metadata, freshness, licence and personal data, and see which datasets are wrong. The register never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Datafit 홈": "Datafit home",
    "공공데이터 개방·품질 점검": "Public data publishing & quality check",
    "주요 섹션": "Main sections",
    "대장": "Register",
    "판정": "Verdict",
    "데이터셋": "Datasets",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "대장 넣기로 바로 가기": "Skip to the register input",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 데이터는": "Can this data",
    "쓸 수 있게 공개됐는가": "be published usably",
    "공공데이터 개방 대장을 그대로 넣으면 데이터셋마다 여덟 신호 — 기계판독 형식, 인코딩, 결측, 키 고유, 메타데이터, 갱신, 이용허락, 개인정보 — 를 견주어 어느 데이터셋이 어긋났는지 가려냅니다. 어긋난 행 번호와 결측률·지연일수를 함께 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the public dataset register as it is: for each dataset Datafit compares eight signals — a machine-readable format, encoding, missing values, key uniqueness, metadata, freshness, licence and personal data — and shows which dataset is wrong. The row numbers, missing rates and days of delay are written beside it, with an order to fix them. The register is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own register",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "2배": "2×",
    "갱신 지연": "update delay",
    "10%": "10%",
    "결측 기준": "missing threshold",
    "전송": "sent",
    "표본 · 한빛공원관리공단 2026년 대장": "Sample · Hanbit Park Management Corporation, 2026 register",
    "12행 · 13열": "12 rows · 13 columns",
    "지적 18건": "18 findings",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "형식": "Format",
    "결측": "Missing",
    "메타데이터": "Metadata",
    "갱신": "Updated",
    "주차장 현황": "Car park status",
    "XLSX": "XLSX",
    "인코딩": "Encoding",
    "문화행사 안내": "Cultural events",
    "PDF": "PDF",
    "관광지 입장객": "Visitor numbers at attractions",
    "CSV": "CSV",
    "결측 12.5%": "12.5% missing",
    "기계판독": "machine-readable",
    "UTF-8": "UTF-8",
    "지적": "findings",
    "표본 개방 대장 판정 요약": "Sample dataset register verdict summary",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Register",
    "공공데이터 개방 대장을 그대로 넣으세요": "Paste the dataset register as it is",
    "머리글 한 줄과 데이터셋마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 결측은 퍼센트로, 키중복은 건수로 적어 주세요. 갱신주기는 일·주·월·분기·반기·연 가운데 하나면 됩니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per dataset is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Write missing values as a percentage and duplicate keys as a count. The update cycle is one of daily, weekly, monthly, quarterly, semi-annual or annual. The register is read in the browser only.",
    "공공데이터 개방·품질 대장": "Public dataset publishing and quality register",
    "대장 파일 고르기": "Choose a register file",
    "표본 — 손볼 곳이 많은 대장": "Sample — a register with many places to fix",
    "표본 — 공개 요건을 갖춘 대장": "Sample — a register that meets the publishing rules",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 데이터셋ID, 데이터셋명, 분류, 형식, 인코딩, 행수, 결측, 키중복, 메타, 갱신주기, 최근갱신일, 라이선스, 개인정보. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — dataset ID, dataset, category, format, encoding, rows, missing %, duplicate keys, metadata, update cycle, last updated, licence, personal data. Column names may differ slightly; absent columns are skipped.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 대장은 공개 요건을 갖췄나": "Does this register meet the publishing rules",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(파일을 실제로 열었을 때의 모습, 결측의 내용, 메타데이터의 정확성, 개인정보의 재식별 가능성)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: how a file looks when opened, what the missing values are, whether the metadata is accurate, and whether de-identified values can be re-identified.",
    "공공데이터 개방 정합 점수": "Public data publishing score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Filter by severity",
    # ── 03 데이터셋 ──────────────────────────────────────────────
    "03 — 데이터셋": "03 — Datasets",
    "어느 데이터셋부터 손볼까": "Which dataset to fix first",
    "막대 하나가 데이터셋 하나이고, 길이는 그 행의 점수입니다. 점수가 낮은 행부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one dataset and its length is that row's score. Fixing the lowest rows first raises the whole register fastest. Rows under 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 or above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "행 평균": "row average",
    "가장 낮은 행": "lowest row",
    "90점 미만": "under 90",
    "형식·결측·갱신": "Format, missing values, freshness",
    "문제 유형 필터": "Filter by problem type",
    "이용허락": "Licence",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same register in again and record how the score and the number of flagged rows move.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(행 수, 형식 구성, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 품질 진단을 대신하지 않고, 개방 심의나 자체 점검에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — row count, format mix, the rules applied and their source. This report does not replace a quality audit; it leaves the evidence to bring to a release review or self-check.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──────────────────────────────────────────────────
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "기계가 읽을 수 있어야 공개다": "Publishing means a machine can read it",
    "공공기관은 공공데이터를 기계 판독이 가능한 형태로 정비하도록 노력해야 합니다(법 제24조). 이 도구는 CSV·JSON·XML·API처럼 값이 그대로 읽히는 형식을 통과로, XLSX·HWP·DOC처럼 열어야 읽히는 형식을 보통으로, PDF·이미지처럼 값이 글자로 남지 않는 형식을 높음으로 셉니다. 인코딩이 EUC-KR·CP949이면 다른 도구에서 글자가 깨지므로 높음으로 셉니다.": "Public bodies must work to arrange public data in machine-readable form (Article 24). This tool passes formats whose values can be read directly — CSV, JSON, XML, API — counts formats that need an application to open — XLSX, HWP, DOC — as medium, and formats where values are not left as text — PDF, images — as high. An encoding of EUC-KR or CP949 breaks Korean text in other tools and counts as high.",
    "품질과 갱신, 그리고 이용허락": "Quality, freshness and licence",
    "공공기관은 공공데이터의 품질을 관리해야 하고(법 제22조), 제공 표준을 따라야 합니다(법 제23조). 이 도구는 결측률 10% 초과를 높음, 3% 초과를 보통으로 세고, 키가 겹치면 그 자체를 지적합니다. 갱신은 선언한 주기의 두 배를 넘으면 오래된 데이터로 봅니다. 이용허락은 공공누리 유형이나 CC 라이선스가 표시된 경우를 통과로, 제한·비공개를 보통으로, 표시가 없으면 높음으로 셉니다.": "Public bodies must manage the quality of public data (Article 22) and follow the provision standard (Article 23). This tool counts a missing rate over 10% as high and over 3% as medium, and flags duplicate keys on their own. Freshness is judged stale once twice the declared cycle has passed. A licence counts as passing when a KOGL type or CC licence is shown, medium when use is restricted or non-public, and high when nothing is shown.",
    "대장은 남지 않는다": "The register does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 데이터셋이며, 실제 기관의 데이터나 개인정보와 관계가 없습니다.": "A pasted register is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented dataset of an invented institution, unrelated to any real data or person.",
    "이 도구는 대장에 적힌 값만 봅니다. 파일을 실제로 열었을 때의 모습, 결측이 무엇인지, 메타데이터가 사실과 맞는지, 비식별 처리된 값이 재식별될 수 있는지는 확인하지 못합니다. 개인정보가 포함된 데이터셋은 법 제17조에 따라 제공대상에서 빠질 수 있으므로, 개방 전에 개인정보 보호 담당자의 검토를 받으세요. 이 페이지는 법률 자문이 아닙니다.": "This tool sees only the values written in the register. It cannot know how a file looks when opened, what the missing values are, whether the metadata matches reality, or whether de-identified values can be re-identified. A dataset with personal data may fall outside the release under Article 17, so have the privacy officer review it before publishing. This page is not legal advice.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "공공데이터 개방 대장에서 형식, 인코딩, 결측, 키 고유, 메타데이터, 갱신, 이용허락, 개인정보를 여덟 신호로 판정하고 어긋난 데이터셋을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a public dataset register on format, encoding, missing values, key uniqueness, metadata, freshness, licence and personal data, and points at the datasets that are wrong. It neither stores the register nor sends it anywhere.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the register in your browser. Please turn on JavaScript.",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"{len([k for k in DICT if not k.startswith('__')])} keys written")


if __name__ == "__main__":
    main()
