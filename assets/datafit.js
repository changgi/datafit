/*!
 * datafit.js — 공공데이터 개방·품질 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준의 출처는 「공공데이터의 제공 및 이용 활성화에 관한 법률」 제17조(제공대상 —
 * 제3자 권리가 포함되면 정당한 이용허락을 받은 부분만 제공), 제22조(품질관리),
 * 제23조(표준화), 제24조(기계 판독이 가능한 형태로 정비)와 공공데이터 제공 표준,
 * 공공누리 이용허락 유형(0~4유형·AI유형)이다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "format", ko: "형식", en: "Format", max: 12 },
  { key: "encoding", ko: "인코딩", en: "Encoding", max: 10 },
  { key: "fill", ko: "결측", en: "Completeness", max: 16 },
  { key: "keys", ko: "키 고유", en: "Key uniqueness", max: 12 },
  { key: "meta", ko: "메타데이터", en: "Metadata", max: 16 },
  { key: "fresh", ko: "갱신", en: "Freshness", max: 14 },
  { key: "license", ko: "이용허락", en: "Licence", max: 12 },
  { key: "privacy", ko: "개인정보", en: "Personal data", max: 8 },
];

/* 결측률 기준(%) — 공공데이터 품질관리 실무의 진단 구간을 따른다. */
export const MISSING_HIGH = 10;
export const MISSING_MED = 3;
/* 갱신 지연 — 선언한 주기의 2배를 넘으면 오래된 데이터로 센다. */
export const STALE_FACTOR = 2;

const OK_FORMAT = /^(csv|tsv|json|xml|api|geojson|rdf|shp|openapi)$/i;
const LEGACY_FORMAT = /^(xlsx?|hwp|hwpx|docx?|pptx?|zip|egg|alz)$/i;
const BAD_FORMAT = /^(pdf|jpe?g|png|gif|bmp|tiff?|mp4|avi|txt)$/i;

const OK_ENCODING = /^(utf-?8|utf8|unicode)$/i;
const BAD_ENCODING = /^(euc-?kr|cp-?949|ms-?949|ansi|ks_c_5601.*)$/i;

const NONE = /^(없음|미등록|미정|없|무|no|none|missing|n\/a|na|-|—)$/i;

const COLS = {
  id: ["데이터셋id", "데이터id", "id", "식별자", "dataset id"],
  dataset: ["데이터셋명", "데이터명", "데이터셋", "목록명", "dataset", "title"],
  category: ["분류", "주제", "분류체계", "category", "theme"],
  format: ["형식", "파일형식", "제공형식", "format", "file type"],
  encoding: ["인코딩", "문자인코딩", "encoding", "charset"],
  rows: ["행수", "건수", "레코드수", "rows", "records"],
  missing: ["결측", "결측률", "결측율", "missing", "missing rate", "missing %", "missing percent"],
  dup: ["키중복", "중복키", "중복", "dup", "duplicate keys"],
  meta: ["메타", "메타데이터", "메타정보", "meta", "metadata"],
  cycle: ["갱신주기", "주기", "갱신", "cycle", "update cycle"],
  updated: ["최근갱신일", "최근갱신", "갱신일", "기준일", "updated", "last updated"],
  license: ["라이선스", "이용허락", "이용조건", "공공누리", "license", "licence"],
  privacy: ["개인정보", "민감정보", "개인정보포함", "privacy", "personal data"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(norm(h).toLowerCase()));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.dataset === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      dataset: pick("dataset"),
      categoryRaw: pick("category"),
      formatRaw: pick("format"),
      encodingRaw: pick("encoding"),
      rowsRaw: pick("rows"),
      missingRaw: pick("missing"),
      dupRaw: pick("dup"),
      metaRaw: pick("meta"),
      cycleRaw: pick("cycle"),
      updatedRaw: pick("updated"),
      licenseRaw: pick("license"),
      privacyRaw: pick("privacy"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 숫자·날짜 ────────────────────────────────────────── */
export function parseNumber(raw) {
  const s = norm(raw).replace(/[,%건개]/g, "");
  if (!s || NONE.test(s)) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(s)) return null;
  let m = s.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})\.?$/);
  if (!m) m = s.match(/^(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?$/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function dayDiff(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

/* ── 신호별 해석 ──────────────────────────────────────── */
export function formatKind(raw) {
  const s = norm(raw).toLowerCase().replace(/^\./, "");
  if (!s || NONE.test(s)) return "missing";
  const first = s.split(/[\/+,·]/)[0].trim();
  if (OK_FORMAT.test(first)) return "ok";
  if (LEGACY_FORMAT.test(first)) return "legacy";
  if (BAD_FORMAT.test(first)) return "bad";
  return "unknown";
}

export function encodingKind(raw) {
  const s = norm(raw).toLowerCase();
  if (!s || NONE.test(s)) return "missing";
  if (OK_ENCODING.test(s)) return "ok";
  if (BAD_ENCODING.test(s)) return "bad";
  return "unknown";
}

export function metaKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "missing";
  if (/완비|충실|적정|완료|complete|full|ok/i.test(s)) return "ok";
  if (/일부|부분|부족|partial|some/i.test(s)) return "partial";
  return "partial";
}

export function cycleDays(raw) {
  const s = norm(raw).toLowerCase();
  if (!s || NONE.test(s)) return null;
  if (/매일|일간|일별|daily|^일$|^1일/.test(s)) return 1;
  if (/주간|주별|weekly|^주$|^1주/.test(s)) return 7;
  if (/월간|월별|monthly|^월$|^1개월/.test(s)) return 31;
  if (/분기|quarter/.test(s)) return 92;
  if (/반기|semi/.test(s)) return 183;
  if (/연간|연별|매년|년간|yearly|annual|^연$|^1년/.test(s)) return 366;
  return null;
}

export function licenseKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s) || /미정|unknown/i.test(s)) return "missing";
  if (/제한|비공개|내부|restricted|internal/.test(s)) return "restricted";
  if (/공공누리|kogl|cc[- ]?by|cc0|open|자유이용/i.test(s)) return "ok";
  return "unknown";
}

export function privacyKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(s)) return "none";
  if (/비식별|가명|익명|de-?identif|anonym/.test(s)) return "partial";
  if (/포함|있음|개인정보|민감|yes|included/.test(s)) return "included";
  return "unknown";
}

/* ── 판정 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 95) return "ready";
  if (score >= 75) return "partial";
  return "poor";
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = { format: new Set(), encoding: new Set(), fill: new Set(), keys: new Set(), meta: new Set(), fresh: new Set(), license: new Set(), privacy: new Set() };
  const flag = (axis, row) => flags[axis].add(row);

  const today = opts.today ? new Date(opts.today) : new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 12));

  /* 1 — 형식 */
  for (const r of rows) {
    const k = formatKind(r.formatRaw);
    if (k === "bad") { flag("format", r.i); add("format_bad", "high", r.i, { sample: r.formatRaw }); }
    else if (k === "legacy") { flag("format", r.i); add("format_legacy", "med", r.i, { sample: r.formatRaw }); }
    else if (k === "missing") { flag("format", r.i); add("format_missing", "high", r.i); }
    else if (k === "unknown") { flag("format", r.i); add("format_unknown", "med", r.i, { sample: r.formatRaw }); }
  }

  /* 2 — 인코딩 */
  for (const r of rows) {
    const k = encodingKind(r.encodingRaw);
    if (k === "bad") { flag("encoding", r.i); add("encoding_bad", "high", r.i, { sample: r.encodingRaw }); }
    else if (k === "missing") { flag("encoding", r.i); add("encoding_missing", "med", r.i); }
    else if (k === "unknown") { flag("encoding", r.i); add("encoding_unknown", "low", r.i, { sample: r.encodingRaw }); }
  }

  /* 3 — 결측 */
  const fillTable = [];
  for (const r of rows) {
    const rate = parseNumber(r.missingRaw);
    let status = "ok";
    if (rate == null) { flag("fill", r.i); status = "unknown"; add("missing_unknown", "med", r.i, { sample: r.missingRaw }); }
    else if (rate > MISSING_HIGH) { flag("fill", r.i); status = "high"; add("missing_high", "high", r.i, { rate }); }
    else if (rate > MISSING_MED) { flag("fill", r.i); status = "med"; add("missing_med", "med", r.i, { rate }); }
    else if (rate > 0) { flag("fill", r.i); status = "low"; add("missing_low", "low", r.i, { rate }); }
    fillTable.push({ i: r.i, rate, status, raw: r.missingRaw });
  }

  /* 4 — 키 고유 */
  const keyTable = [];
  for (const r of rows) {
    const dup = parseNumber(r.dupRaw);
    let status = "ok";
    if (dup == null) { flag("keys", r.i); status = "unknown"; add("dup_unknown", "med", r.i, { sample: r.dupRaw }); }
    else if (dup > 0) { flag("keys", r.i); status = "dup"; add("dup_found", "high", r.i, { dup }); }
    keyTable.push({ i: r.i, dup, status, raw: r.dupRaw });
  }

  /* 5 — 메타데이터 */
  for (const r of rows) {
    if (!r.dataset) { flag("meta", r.i); add("dataset_missing", "high", r.i); }
    if (!r.categoryRaw) { flag("meta", r.i); add("category_missing", "med", r.i); }
    const k = metaKind(r.metaRaw);
    if (k === "missing") { flag("meta", r.i); add("meta_missing", "high", r.i); }
    else if (k === "partial") { flag("meta", r.i); add("meta_partial", "med", r.i, { sample: r.metaRaw }); }
  }

  /* 6 — 갱신 */
  const freshTable = [];
  for (const r of rows) {
    const days = cycleDays(r.cycleRaw);
    const up = parseDate(r.updatedRaw);
    let status = "ok";
    let age = null;
    if (days == null) { flag("fresh", r.i); status = "nocycle"; add("cycle_missing", "med", r.i, { sample: r.cycleRaw }); }
    if (!up) { flag("fresh", r.i); status = "nodate"; add("updated_missing", "high", r.i); }
    else {
      age = dayDiff(up, todayUtc);
      if (age < 0) { flag("fresh", r.i); status = "future"; add("updated_future", "low", r.i, { days: -age }); }
      else if (days != null) {
        if (age > days * STALE_FACTOR) { flag("fresh", r.i); status = "long"; add("stale_long", "high", r.i, { age, cycle: days }); }
        else if (age > days) { flag("fresh", r.i); status = "stale"; add("stale", "med", r.i, { age, cycle: days }); }
      }
    }
    freshTable.push({ i: r.i, status, age, cycle: days, raw: r.updatedRaw });
  }

  /* 7 — 이용허락 */
  for (const r of rows) {
    const k = licenseKind(r.licenseRaw);
    if (k === "missing") { flag("license", r.i); add("license_missing", "high", r.i); }
    else if (k === "restricted") { flag("license", r.i); add("license_restricted", "med", r.i, { sample: r.licenseRaw }); }
    else if (k === "unknown") { flag("license", r.i); add("license_unknown", "med", r.i, { sample: r.licenseRaw }); }
  }

  /* 8 — 개인정보 */
  for (const r of rows) {
    const k = privacyKind(r.privacyRaw);
    if (k === "included") { flag("privacy", r.i); add("privacy_included", "high", r.i); }
    else if (k === "partial") { flag("privacy", r.i); add("privacy_partial", "med", r.i); }
    else if (k === "unknown") { flag("privacy", r.i); add("privacy_unknown", "med", r.i, { sample: r.privacyRaw }); }
  }

  /* 축 점수 */
  const axes = {};
  for (const a of AXES) {
    const ratio = Math.min(1, flags[a.key].size / Math.max(1, rows.length));
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    let lost = 0;
    const fk = formatKind(r.formatRaw);
    if (fk === "bad") lost += 12;
    else if (fk === "legacy") lost += 6;
    else if (fk !== "ok") lost += 8;
    const ek = encodingKind(r.encodingRaw);
    if (ek === "bad") lost += 10;
    else if (ek !== "ok") lost += 5;
    const rate = parseNumber(r.missingRaw);
    if (rate == null) lost += 6;
    else if (rate > MISSING_HIGH) lost += 14;
    else if (rate > MISSING_MED) lost += 8;
    else if (rate > 0) lost += 3;
    const dup = parseNumber(r.dupRaw);
    if (dup == null) lost += 5;
    else if (dup > 0) lost += 10;
    const mk = metaKind(r.metaRaw);
    if (mk === "missing") lost += 12;
    else if (mk === "partial") lost += 6;
    if (!r.categoryRaw) lost += 3;
    if (!r.dataset) lost += 5;
    const days = cycleDays(r.cycleRaw);
    const up = parseDate(r.updatedRaw);
    if (days == null) lost += 4;
    if (!up) lost += 7;
    else if (days != null) {
      const age = dayDiff(up, todayUtc);
      if (age > days * STALE_FACTOR) lost += 11;
      else if (age > days) lost += 6;
    }
    const lk = licenseKind(r.licenseRaw);
    if (lk === "missing") lost += 10;
    else if (lk !== "ok") lost += 5;
    const pk = privacyKind(r.privacyRaw);
    if (pk === "included") lost += 8;
    else if (pk !== "none") lost += 4;
    rowScore.push({ i: r.i, title: r.dataset || `#${r.i}`, score: Math.max(0, round1(100 - lost)), lost: round1(lost) });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const formats = new Map();
  for (const r of rows) {
    const k = formatKind(r.formatRaw);
    formats.set(k, (formats.get(k) || 0) + 1);
  }
  const stats = {
    rows: rows.length,
    machine: rows.filter((r) => formatKind(r.formatRaw) === "ok").length,
    utf8: rows.filter((r) => encodingKind(r.encodingRaw) === "ok").length,
    fresh: freshTable.filter((x) => x.status === "ok").length,
    licensed: rows.filter((r) => licenseKind(r.licenseRaw) === "ok").length,
    privateData: rows.filter((r) => privacyKind(r.privacyRaw) !== "none").length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((a, b) => a.score - b.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, fillTable, keyTable, freshTable, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Dataset", "Format", "Encoding", "Missing %", "Duplicate keys", "Updated", "Licence", "Row score"]
    : ["행", "데이터셋", "형식", "인코딩", "결측률", "키중복", "최근갱신", "이용허락", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const fill = r.fillTable.find((x) => x.i === row.i) || { rate: null };
    const key = r.keyTable.find((x) => x.i === row.i) || { dup: null };
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i),
      row.dataset,
      row.formatRaw,
      row.encodingRaw,
      fill.rate == null ? "" : String(fill.rate),
      key.dup == null ? "" : String(key.dup),
      row.updatedRaw,
      row.licenseRaw,
      rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
