import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, dayDiff, parseNumber,
  formatKind, encodingKind, metaKind, cycleDays, licenseKind, privacyKind,
  gradeOf, toCsv, AXES, MISSING_HIGH, MISSING_MED, STALE_FACTOR, VERSION,
} from "../assets/datafit.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const TODAY = "2026-12-09T12:00:00Z";
const run = (t) => analyze(t, { today: TODAY });

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"공원, 하천",문화관광,CSV', ",")).toEqual(["공원, 하천", "문화관광", "CSV"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("데이터셋명\t형식\n공원 통계\tCSV");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].dataset).toBe("공원 통계");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("데이터명,주제,파일형식,인코딩,결측률,주기\n공원,문화,CSV,UTF-8,1.2,월");
    expect(t.rows[0].dataset).toBe("공원");
    expect(t.rows[0].formatRaw).toBe("CSV");
    expect(t.rows[0].missingRaw).toBe("1.2");
    expect(t.rows[0].cycleRaw).toBe("월");
  });
  it("ID 열이 없어도 읽는다", () => {
    const t = parseTable("데이터셋명,형식\n공원,CSV");
    expect(t.rows[0].id).toBe("");
    expect(t.rows[0].dataset).toBe("공원");
  });
});

describe("숫자·날짜", () => {
  it("퍼센트와 건수를 읽는다", () => {
    expect(parseNumber("12.5%")).toBe(12.5);
    expect(parseNumber("2건")).toBe(2);
    expect(parseNumber("0")).toBe(0);
  });
  it("없음은 null", () => {
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("없음")).toBeNull();
  });
  it("날짜를 읽는다", () => {
    expect(parseDate("2026-11-20").toISOString().slice(0, 10)).toBe("2026-11-20");
    expect(parseDate("2026년 11월 20일").toISOString().slice(0, 10)).toBe("2026-11-20");
    expect(parseDate("")).toBeNull();
  });
  it("날짜 차이는 b − a", () => {
    expect(dayDiff(parseDate("2026-11-20"), parseDate("2026-12-09"))).toBe(19);
  });
});

describe("형식·인코딩", () => {
  it("기계판독 형식을 가른다", () => {
    expect(formatKind("CSV")).toBe("ok");
    expect(formatKind("JSON")).toBe("ok");
    expect(formatKind("API")).toBe("ok");
    expect(formatKind("GeoJSON")).toBe("ok");
  });
  it("열어야 읽는 형식과 못 읽는 형식을 가른다", () => {
    expect(formatKind("XLSX")).toBe("legacy");
    expect(formatKind("HWP")).toBe("legacy");
    expect(formatKind("PDF")).toBe("bad");
    expect(formatKind("JPG")).toBe("bad");
  });
  it("인코딩을 가른다", () => {
    expect(encodingKind("UTF-8")).toBe("ok");
    expect(encodingKind("utf8")).toBe("ok");
    expect(encodingKind("EUC-KR")).toBe("bad");
    expect(encodingKind("CP949")).toBe("bad");
  });
});

describe("메타·주기·라이선스·개인정보", () => {
  it("메타데이터 상태", () => {
    expect(metaKind("완비")).toBe("ok");
    expect(metaKind("일부")).toBe("partial");
    expect(metaKind("없음")).toBe("missing");
    expect(metaKind("")).toBe("missing");
  });
  it("갱신주기를 일수로 바꾼다", () => {
    expect(cycleDays("일")).toBe(1);
    expect(cycleDays("주")).toBe(7);
    expect(cycleDays("월")).toBe(31);
    expect(cycleDays("분기")).toBe(92);
    expect(cycleDays("반기")).toBe(183);
    expect(cycleDays("연")).toBe(366);
    expect(cycleDays("없음")).toBeNull();
  });
  it("이용허락을 가른다", () => {
    expect(licenseKind("공공누리 제1유형")).toBe("ok");
    expect(licenseKind("CC BY 4.0")).toBe("ok");
    expect(licenseKind("제한")).toBe("restricted");
    expect(licenseKind("없음")).toBe("missing");
  });
  it("개인정보를 가른다", () => {
    expect(privacyKind("없음")).toBe("none");
    expect(privacyKind("비식별")).toBe("partial");
    expect(privacyKind("포함")).toBe("included");
  });
});

describe("판정", () => {
  it("표본 손볼 대장은 71.3 C", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBeCloseTo(71.3, 1);
    expect(r.grade).toBe("C");
    expect(r.band).toBe("poor");
  });
  it("지적 18가지를 센다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.findings).toHaveLength(18);
    expect(r.stats.highCount).toBe(9);
    expect(r.stats.medCount).toBe(9);
    expect(r.stats.lowCount).toBe(0);
  });
  it("여덟 축과 배점 합이 100", () => {
    expect(AXES).toHaveLength(8);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("형식·인코딩·결측을 짚는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.findings.find((f) => f.code === "format_bad").rows).toEqual([8]);
    expect(r.findings.find((f) => f.code === "format_legacy").rows).toEqual([2, 7]);
    expect(r.findings.find((f) => f.code === "encoding_bad").rows).toEqual([2, 5]);
    expect(r.findings.find((f) => f.code === "missing_high").rows).toEqual([6]);
  });
  it("키 중복·개인정보·이용허락을 짚는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.findings.find((f) => f.code === "dup_found").rows).toEqual([2, 11]);
    expect(r.findings.find((f) => f.code === "privacy_included").rows).toEqual([4]);
    expect(r.findings.find((f) => f.code === "license_missing").rows).toEqual([2, 6]);
  });
  it("갱신 지연을 주기의 두 배로 가른다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.findings.find((f) => f.code === "stale_long").rows).toEqual([11]);
    expect(r.findings.find((f) => f.code === "stale").rows).toEqual([2, 7]);
  });
  it("갖춘 대장은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings).toHaveLength(0);
  });
  it("영문 대장도 같은 점수", () => {
    expect(run(SAMPLE_BAD_EN).score).toBeCloseTo(71.3, 1);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("가장 낮은 행은 주차장 현황 44.0", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.stats.worst.title).toBe("주차장 현황");
    expect(r.stats.worst.score).toBeCloseTo(44, 1);
  });
  it("행 점수는 0~100", () => {
    for (const row of run(SAMPLE_BAD_KO).rowScore) {
      expect(row.score).toBeGreaterThanOrEqual(0);
      expect(row.score).toBeLessThanOrEqual(100);
    }
  });
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });
  it("상수", () => {
    expect(MISSING_HIGH).toBe(10);
    expect(MISSING_MED).toBe(3);
    expect(STALE_FACTOR).toBe(2);
    expect(VERSION).toBe("1.0.0");
  });
  it("CSV 내보내기에 행 점수가 들어간다", () => {
    const csv = toCsv(run(SAMPLE_BAD_KO), "ko");
    expect(csv.split("\n")[0]).toContain("데이터셋");
    expect(csv.trim().split("\n")).toHaveLength(13);
    expect(csv).toContain("44.0");
  });
  it("빈 대장은 오류로 돌려준다", () => {
    expect(run("").ok).toBe(false);
    expect(run("가,나\n1,2").error).toBe("header");
  });
});
