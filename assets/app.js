/*!
 * app.js — Datafit 화면. 셈은 datafit.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, VERSION, RULE_DATE, MISSING_HIGH, MISSING_MED, STALE_FACTOR,
  parseNumber, formatKind, encodingKind, metaKind, licenseKind, privacyKind, cycleDays,
} from "./datafit.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const pct = (v) => (v == null ? "—" : `${Number(v).toFixed(1).replace(/\.0$/, "")}%`);

const T = {
  ko: {
    ready: (s) => `데이터셋 ${NF.format(s.stats.rows)}개 · 기계판독 ${NF.format(s.stats.machine)} · UTF-8 ${NF.format(s.stats.utf8)} · 갱신 적시 ${NF.format(s.stats.fresh)} · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 데이터셋명 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 파일을 직접 열어 보는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      format_bad: { title: () => "값을 읽을 수 없는 형식입니다", text: (d) => `${NF.format(d.n)}개가 “${d.sample || "PDF"}”입니다. PDF·이미지·영상은 값이 글자로 남지 않아 기계가 읽을 수 없습니다. CSV·JSON·XML·API로 내보내세요.` },
      format_legacy: { title: () => "열어야 읽히는 형식입니다", text: (d) => `${NF.format(d.n)}개가 “${d.sample || "XLSX"}”입니다. XLSX·HWP·DOC은 프로그램이 있어야 열립니다. 같은 내용을 CSV나 API로 함께 제공하세요.` },
      format_missing: { title: () => "형식이 비었습니다", text: (d) => `${NF.format(d.n)}개에 제공 형식이 없습니다. CSV·JSON·API 가운데 무엇으로 제공하는지 적어 주세요.` },
      format_unknown: { title: () => "형식을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}개가 “${d.sample || "—"}”로 적혀 있습니다. 표준 형식 이름으로 적어 주세요.` },
      encoding_bad: { title: () => "인코딩이 UTF-8이 아닙니다", text: (d) => `${NF.format(d.n)}개가 “${d.sample || "EUC-KR"}”입니다. 다른 도구에서 한글이 깨지므로 UTF-8로 바꿔 다시 제공하세요.` },
      encoding_missing: { title: () => "인코딩이 비었습니다", text: (d) => `${NF.format(d.n)}개에 인코딩이 없습니다. UTF-8인지 적어 주세요.` },
      encoding_unknown: { title: () => "인코딩을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}개가 “${d.sample || "—"}”로 적혀 있습니다. UTF-8처럼 표준 이름으로 적어 주세요.` },
      missing_high: { title: () => "결측이 10%를 넘습니다", text: (d) => `${NF.format(d.n)}개가 결측 ${pct(d.rate)}입니다. 빈 칸이 많으면 분석에 쓸 수 없으므로 원천에서 채우거나 결측 규칙을 밝히세요.` },
      missing_med: { title: () => "결측이 3%를 넘습니다", text: (d) => `${NF.format(d.n)}개가 결측 ${pct(d.rate)}입니다. 어느 열이 비었는지 밝히고 채우세요.` },
      missing_low: { title: () => "결측이 조금 있습니다", text: (d) => `${NF.format(d.n)}개에 결측 ${pct(d.rate)}이 있습니다. 남은 빈 칸을 확인하세요.` },
      missing_unknown: { title: () => "결측률을 알 수 없습니다", text: (d) => `${NF.format(d.n)}개에 결측률이 없습니다. 퍼센트로 적어야 품질을 가릴 수 있습니다.` },
      dup_found: { title: () => "키가 겹칩니다", text: (d) => `${NF.format(d.n)}개에 중복 키가 있습니다. 한 행을 가리키는 식별자가 유일해야 다른 데이터와 이어 붙일 수 있습니다.` },
      dup_unknown: { title: () => "키 중복을 알 수 없습니다", text: (d) => `${NF.format(d.n)}개에 키중복 건수가 없습니다. 0으로 적거나 중복을 확인해 주세요.` },
      meta_missing: { title: () => "메타데이터가 없습니다", text: (d) => `${NF.format(d.n)}개에 메타데이터가 없습니다. 제목·설명·키워드·분류·갱신주기를 등록해야 찾을 수 있습니다.` },
      meta_partial: { title: () => "메타데이터가 일부만 있습니다", text: (d) => `${NF.format(d.n)}개의 메타데이터가 일부입니다. 빠진 항목을 채우세요.` },
      dataset_missing: { title: () => "데이터셋명이 없습니다", text: (d) => `${NF.format(d.n)}개에 데이터셋명이 없습니다. 목록에서 찾을 수 있는 이름을 적어 주세요.` },
      category_missing: { title: () => "분류가 없습니다", text: (d) => `${NF.format(d.n)}개에 분류가 없습니다. 분류체계에 따라 주제를 적어 주세요.` },
      cycle_missing: { title: () => "갱신주기가 없습니다", text: (d) => `${NF.format(d.n)}개에 갱신주기가 없습니다. 일·주·월·분기·반기·연 가운데 하나를 정해야 갱신 지연을 가릴 수 있습니다.` },
      updated_missing: { title: () => "최근 갱신일이 없습니다", text: (d) => `${NF.format(d.n)}개에 최근 갱신일이 없습니다. 마지막으로 값을 올린 날짜를 적어 주세요.` },
      updated_future: { title: () => "갱신일이 미래입니다", text: (d) => `${NF.format(d.n)}개의 갱신일이 오늘보다 ${NF.format(d.days || 1)}일 뒤입니다. 날짜를 확인하세요.` },
      stale_long: { title: () => "갱신이 주기의 두 배를 넘었습니다", text: (d) => `${NF.format(d.n)}개가 ${NF.format(d.age || 0)}일째 그대로입니다. 선언한 주기는 ${NF.format(d.cycle || 0)}일입니다.` },
      stale: { title: () => "갱신이 주기를 넘었습니다", text: (d) => `${NF.format(d.n)}개가 ${NF.format(d.age || 0)}일째 그대로입니다. 선언한 주기는 ${NF.format(d.cycle || 0)}일입니다.` },
      license_missing: { title: () => "이용허락이 없습니다", text: (d) => `${NF.format(d.n)}개에 라이선스 표시가 없습니다. 공공누리 유형이나 CC 라이선스를 밝혀야 자유롭게 쓸 수 있습니다.` },
      license_restricted: { title: () => "이용이 제한돼 있습니다", text: (d) => `${NF.format(d.n)}개가 “${d.sample || "제한"}”입니다. 제한 사유와 이용 조건을 함께 밝히세요.` },
      license_unknown: { title: () => "이용허락을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}개가 “${d.sample || "—"}”로 적혀 있습니다. 공공누리 유형처럼 표준 이름으로 적어 주세요.` },
      privacy_included: { title: () => "개인정보가 포함돼 있습니다", text: (d) => `${NF.format(d.n)}개에 개인정보가 포함됐다고 적혀 있습니다. 법 제17조에 따라 비공개 대상이므로, 비식별 처리하거나 제공대상에서 빼야 합니다.` },
      privacy_partial: { title: () => "비식별 처리를 확인해야 합니다", text: (d) => `${NF.format(d.n)}개가 비식별 처리됐다고 적혀 있습니다. 재식별될 수 있는 조합이 남았는지 확인하세요.` },
      privacy_unknown: { title: () => "개인정보 포함 여부가 불명확합니다", text: (d) => `${NF.format(d.n)}개에 개인정보 포함 여부가 없습니다. 없음·비식별·포함 가운데 하나로 적어 주세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 파일을 직접 열어 보는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      format: "CSV·JSON·API로 같은 내용을 내보내고, 값이 글자로 남지 않는 PDF·이미지는 표로 바꿉니다.",
      encoding: "파일을 UTF-8로 다시 저장해 제공하고, 인코딩을 메타데이터에 적습니다.",
      fill: "빈 칸이 많은 열을 원천에서 채우고, 채울 수 없으면 결측 규칙을 밝힙니다.",
      keys: "행을 가리키는 식별자를 하나 정해 중복을 없앱니다.",
      meta: "제목·설명·키워드·분류·갱신주기를 채워 메타데이터를 완비합니다.",
      fresh: "정한 주기 안에 값을 다시 올리고, 최근 갱신일을 대장에 적습니다.",
      license: "공공누리 유형이나 CC 라이선스를 표시하고, 제한 사유가 있으면 함께 밝힙니다.",
      privacy: "개인정보가 있으면 비식별 처리하고, 포함 여부와 처리 방식을 대장에 적습니다.",
    },
    report: (r) => [
      `공공데이터 ${NF.format(r.stats.rows)}개의 형식·인코딩·결측·키 고유·메타데이터·갱신·이용허락·개인정보를 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `기계가 바로 읽을 수 있는 형식은 ${NF.format(r.stats.machine)}개, UTF-8로 제공되는 것은 ${NF.format(r.stats.utf8)}개, 선언한 주기 안에 갱신된 것은 ${NF.format(r.stats.fresh)}개입니다. 이용허락이 표시된 데이터셋은 ${NF.format(r.stats.licensed)}개이고, 개인정보가 있거나 비식별 처리된 데이터셋은 ${NF.format(r.stats.privateData)}개입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      "이 도구는 대장에 적힌 값만 봅니다. 파일을 실제로 열었을 때의 모습, 결측의 내용, 메타데이터의 정확성, 비식별 값의 재식별 가능성은 확인하지 못합니다. 기준은 「공공데이터의 제공 및 이용 활성화에 관한 법률」 제17조·제22조·제23조·제24조와 공공데이터 제공 표준, 공공누리 이용허락 유형이며, 이 페이지는 법률 자문이 아닙니다.",
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. 판정 칸이 “확인”이면 그 행의 형식·결측·갱신 중 하나가 어긋났습니다.` : "—"),
    band: {
      ready: "그대로 공개해도 되는 대장 — 남은 것은 파일 실물 확인",
      partial: "손볼 행이 있는 대장 — 점수가 낮은 행부터",
      poor: "먼저 고칠 곳이 많은 대장 — 형식과 갱신",
    },
    headers: { row: "행", dataset: "데이터셋", format: "형식", fill: "결측", license: "이용허락", fresh: "갱신", verdict: "판정" },
    verdict: { ok: "정상", check: "확인", missing: "없음" },
    fresh: { ok: "적시", stale: "지연", long: "오래됨", nocycle: "주기 없음", nodate: "갱신일 없음", future: "날짜 오류" },
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} datasets · machine-readable ${NF.format(s.stats.machine)} · UTF-8 ${NF.format(s.stats.utf8)} · updated on time ${NF.format(s.stats.fresh)} · rules ${s.ruleDate}`,
    empty: "Waiting for a register.",
    noDoc: "No register to judge.",
    badHeader: "No dataset column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is opening the files themselves.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      format_bad: { title: () => "A format no machine can read", text: (d) => `${NF.format(d.n)} datasets are “${d.sample || "PDF"}”. In PDF, images and video the values are not left as text. Export CSV, JSON, XML or an API instead.` },
      format_legacy: { title: () => "A format that needs an application", text: (d) => `${NF.format(d.n)} datasets are “${d.sample || "XLSX"}”. XLSX, HWP and DOC need a program to open. Offer the same content as CSV or an API.` },
      format_missing: { title: () => "No format recorded", text: (d) => `${NF.format(d.n)} datasets have no format. Record whether it is CSV, JSON or an API.` },
      format_unknown: { title: () => "The format cannot be read", text: (d) => `${NF.format(d.n)} datasets say “${d.sample || "—"}”. Use a standard format name.` },
      encoding_bad: { title: () => "Not UTF-8", text: (d) => `${NF.format(d.n)} datasets use “${d.sample || "EUC-KR"}”. Korean text breaks in other tools; re-issue the file as UTF-8.` },
      encoding_missing: { title: () => "No encoding recorded", text: (d) => `${NF.format(d.n)} datasets have no encoding. Record UTF-8.` },
      encoding_unknown: { title: () => "The encoding cannot be read", text: (d) => `${NF.format(d.n)} datasets say “${d.sample || "—"}”. Use a standard name such as UTF-8.` },
      missing_high: { title: () => "Over 10% missing", text: (d) => `${NF.format(d.n)} datasets are ${pct(d.rate)} empty. Too many blanks to analyse; fill them at source or state the missing-value rule.` },
      missing_med: { title: () => "Over 3% missing", text: (d) => `${NF.format(d.n)} datasets are ${pct(d.rate)} empty. Say which columns are affected and fill them.` },
      missing_low: { title: () => "Some values missing", text: (d) => `${NF.format(d.n)} datasets are ${pct(d.rate)} empty. Check the remaining blanks.` },
      missing_unknown: { title: () => "Missing rate unknown", text: (d) => `${NF.format(d.n)} datasets have no missing rate. A percentage is needed to judge quality.` },
      dup_found: { title: () => "Keys overlap", text: (d) => `${NF.format(d.n)} datasets have duplicate keys. An identifier that points at one row must be unique to join other data.` },
      dup_unknown: { title: () => "Duplicate keys unknown", text: (d) => `${NF.format(d.n)} datasets have no duplicate count. Record 0 or check for duplicates.` },
      meta_missing: { title: () => "No metadata", text: (d) => `${NF.format(d.n)} datasets have no metadata. Title, description, keywords, category and update cycle must be registered so the data can be found.` },
      meta_partial: { title: () => "Metadata only partly there", text: (d) => `${NF.format(d.n)} datasets have partial metadata. Fill in the missing fields.` },
      dataset_missing: { title: () => "No dataset name", text: (d) => `${NF.format(d.n)} rows have no dataset name. Record the name used in the catalogue.` },
      category_missing: { title: () => "No category", text: (d) => `${NF.format(d.n)} datasets have no category. Assign a theme from the classification scheme.` },
      cycle_missing: { title: () => "No update cycle", text: (d) => `${NF.format(d.n)} datasets have no update cycle. Set one — daily, weekly, monthly, quarterly, semi-annual or annual — to judge delays.` },
      updated_missing: { title: () => "No last-updated date", text: (d) => `${NF.format(d.n)} datasets have no last-updated date. Record when the values were last published.` },
      updated_future: { title: () => "The update date is in the future", text: (d) => `${NF.format(d.n)} datasets are dated ${NF.format(d.days || 1)} days after today. Check the dates.` },
      stale_long: { title: () => "Twice the cycle has passed", text: (d) => `${NF.format(d.n)} datasets have not changed for ${NF.format(d.age || 0)} days against a declared ${NF.format(d.cycle || 0)}-day cycle.` },
      stale: { title: () => "The cycle has passed", text: (d) => `${NF.format(d.n)} datasets have not changed for ${NF.format(d.age || 0)} days against a declared ${NF.format(d.cycle || 0)}-day cycle.` },
      license_missing: { title: () => "No licence", text: (d) => `${NF.format(d.n)} datasets carry no licence. A KOGL type or CC licence is needed for others to use the data freely.` },
      license_restricted: { title: () => "Use is restricted", text: (d) => `${NF.format(d.n)} datasets say “${d.sample || "restricted"}”. State the reason and the terms.` },
      license_unknown: { title: () => "The licence cannot be read", text: (d) => `${NF.format(d.n)} datasets say “${d.sample || "—"}”. Use a standard name such as a KOGL type.` },
      privacy_included: { title: () => "Personal data is included", text: (d) => `${NF.format(d.n)} datasets say personal data is included. Article 17 of the Act makes such data non-public; de-identify it or remove it from the release.` },
      privacy_partial: { title: () => "Check the de-identification", text: (d) => `${NF.format(d.n)} datasets say they are de-identified. Check whether a combination remains that could re-identify someone.` },
      privacy_unknown: { title: () => "Personal data unknown", text: (d) => `${NF.format(d.n)} datasets do not say whether personal data is present. Record none, de-identified or included.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is opening the files themselves.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      format: "Export the same content as CSV, JSON or an API, and turn PDFs and images into tables.",
      encoding: "Save and publish the file as UTF-8, and record the encoding in the metadata.",
      fill: "Fill the columns with many blanks at source, or state the missing-value rule.",
      keys: "Choose one identifier for a row and remove duplicates.",
      meta: "Complete the metadata — title, description, keywords, category and update cycle.",
      fresh: "Publish the values again within the declared cycle and record the last-updated date.",
      license: "Mark a KOGL type or CC licence, with the reason where use is restricted.",
      privacy: "De-identify any personal data and record whether it is present and how it was handled.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} public datasets were judged on format, encoding, missing values, key uniqueness, metadata, freshness, licence and personal data against eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.machine)} are machine-readable, ${NF.format(r.stats.utf8)} are UTF-8, and ${NF.format(r.stats.fresh)} were updated within their declared cycle. ${NF.format(r.stats.licensed)} carry a licence and ${NF.format(r.stats.privateData)} involve personal data.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      "This tool sees only the values written in the register. It cannot know how a file looks when opened, what the missing values are, whether the metadata is accurate, or whether a de-identified value can be re-identified. The rules follow Articles 17, 22, 23 and 24 of the Act on Promotion of the Provision and Use of Public Data, the public data provision standard and the KOGL licence types; this page is not legal advice.",
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. A verdict of “check” means one of format, missing values or freshness is wrong in that row.` : "—"),
    band: {
      ready: "A register fit to publish as it is — what remains is checking the files",
      partial: "Rows to work on — start with the lowest score",
      poor: "Many places to fix first — format and freshness",
    },
    headers: { row: "Row", dataset: "Dataset", format: "Format", fill: "Missing", license: "Licence", fresh: "Updated", verdict: "Verdict" },
    verdict: { ok: "ok", check: "check", missing: "missing" },
    fresh: { ok: "on time", stale: "late", long: "stale", nocycle: "no cycle", nodate: "no date", future: "date error" },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function badFlags(r, row) {
  const f = formatKind(row.formatRaw);
  const fill = r.fillTable.find((x) => x.i === row.i) || { status: "unknown" };
  const fresh = r.freshTable.find((x) => x.i === row.i) || { status: "nodate" };
  return { format: f !== "ok", fill: fill.status !== "ok", fresh: fresh.status !== "ok" };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => {
    if (codeFilter === "all") return true;
    const f = badFlags(r, row);
    return Boolean(f[codeFilter]);
  });
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const fill = r.fillTable.find((x) => x.i === row.i) || { rate: null };
    const fresh = r.freshTable.find((x) => x.i === row.i) || { status: "nodate" };
    const flags = badFlags(r, row);
    const verdict = flags.format || flags.fill || flags.fresh ? "check" : "ok";
    const cells = [
      [`${row.id ? row.id + ". " : row.i + ". "}${row.dataset || "—"}`, ""],
      [row.formatRaw || "—", flags.format ? "bad" : ""],
      [pct(fill.rate), flags.fill ? "bad" : ""],
      [row.licenseRaw || "—", licenseKind(row.licenseRaw) === "ok" ? "" : "bad"],
      [t.fresh[fresh.status] || fresh.status, flags.fresh ? "bad" : ""],
      [t.verdict[verdict], verdict === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Public dataset verdict — Datafit" : "공공데이터 개방 판정 — Datafit"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("datafit-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("datafit-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
