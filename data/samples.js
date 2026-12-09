/* 표본 공공데이터 개방·품질 대장 — 모두 가상 기관(한빛공원관리공단)의 가상 데이터셋입니다. */

const BAD_KO = `데이터셋ID,데이터셋명,분류,형식,인코딩,행수,결측,키중복,메타,갱신주기,최근갱신일,라이선스,개인정보
D-01,공원 이용객 통계,문화관광,CSV,UTF-8,120000,0,0,완비,월,2026-11-20,공공누리 제1유형,없음
D-02,주차장 현황,교통,XLSX,CP949,340,8.4,2,일부,분기,2026-08-01,없음,없음
D-03,체육시설 목록,문화,CSV,UTF-8,85,0,0,완비,연,2026-11-01,공공누리 제1유형,없음
D-04,상권 매출 추정,경제,JSON,UTF-8,5400,0,0,완비,월,2026-12-01,공공누리 제2유형,포함
D-05,버스 노선 현황,교통,CSV,EUC-KR,2100,0,0,완비,월,2026-11-15,공공누리 제1유형,없음
D-06,관광지 입장객,문화,CSV,UTF-8,9800,12.5,0,없음,없음,,없음,없음
D-07,어린이집 현황,복지,HWP,UTF-8,76,3.8,0,일부,반기,2026-06-01,공공누리 제3유형,비식별
D-08,문화행사 안내,문화,PDF,UTF-8,0,,,일부,월,2026-11-25,공공누리 제1유형,없음
D-09,인구 현황,행정,CSV,UTF-8,4200,0,0,완비,월,2026-12-05,공공누리 제1유형,없음
D-10,도로 공사 구간,교통,API,UTF-8,0,0,0,완비,일,2026-12-08,공공누리 제1유형,없음
D-11,복지 시설 목록,복지,CSV,UTF-8,640,0,1,완비,분기,2025-12-01,제한,없음
D-12,조경 수목 대장,환경,CSV,UTF-8,15200,5.6,0,완비,연,2026-01-05,공공누리 제1유형,없음`;

const CLEAN_KO = `데이터셋ID,데이터셋명,분류,형식,인코딩,행수,결측,키중복,메타,갱신주기,최근갱신일,라이선스,개인정보
D-01,공원 이용객 통계,문화관광,CSV,UTF-8,120000,0,0,완비,월,2026-11-20,공공누리 제1유형,없음
D-02,주차장 현황,교통,CSV,UTF-8,340,0,0,완비,분기,2026-11-01,공공누리 제1유형,없음
D-03,체육시설 목록,문화,JSON,UTF-8,85,0,0,완비,연,2026-11-01,공공누리 제1유형,없음
D-04,버스 노선 현황,교통,CSV,UTF-8,2100,0,0,완비,월,2026-11-15,공공누리 제1유형,없음
D-05,입장객 통계,문화,CSV,UTF-8,9800,0,0,완비,월,2026-12-01,공공누리 제1유형,없음
D-06,도로 공사 구간,교통,API,UTF-8,0,0,0,완비,일,2026-12-08,공공누리 제1유형,없음`;

const BAD_EN = `Dataset ID,Dataset,Category,Format,Encoding,Rows,Missing %,Duplicate keys,Metadata,Update cycle,Last updated,Licence,Personal data
D-01,Park visitor statistics,Culture & tourism,CSV,UTF-8,120000,0,0,complete,monthly,2026-11-20,KOGL Type 1,none
D-02,Car park status,Transport,XLSX,CP949,340,8.4,2,partial,quarterly,2026-08-01,missing,none
D-03,Sports facilities, Culture,CSV,UTF-8,85,0,0,complete,annual,2026-11-01,KOGL Type 1,none
D-04,Retail turnover estimate,Economy,JSON,UTF-8,5400,0,0,complete,monthly,2026-12-01,KOGL Type 2,included
D-05,Bus routes,Transport,CSV,EUC-KR,2100,0,0,complete,monthly,2026-11-15,KOGL Type 1,none
D-06,Visitor numbers at attractions,Culture,CSV,UTF-8,9800,12.5,0,missing,none,,missing,none
D-07,Childcare centres,Welfare,HWP,UTF-8,76,3.8,0,partial,semi-annual,2026-06-01,KOGL Type 3,de-identified
D-08,Cultural events,Culture,PDF,UTF-8,0,,,partial,monthly,2026-11-25,KOGL Type 1,none
D-09,Population,Administration,CSV,UTF-8,4200,0,0,complete,monthly,2026-12-05,KOGL Type 1,none
D-10,Roadworks,Transport,API,UTF-8,0,0,0,complete,daily,2026-12-08,KOGL Type 1,none
D-11,Welfare facilities,Welfare,CSV,UTF-8,640,0,1,complete,quarterly,2025-12-01,restricted,none
D-12,Street trees,Environment,CSV,UTF-8,15200,5.6,0,complete,annual,2026-01-05,KOGL Type 1,none`;

const CLEAN_EN = `Dataset ID,Dataset,Category,Format,Encoding,Rows,Missing %,Duplicate keys,Metadata,Update cycle,Last updated,Licence,Personal data
D-01,Park visitor statistics,Culture & tourism,CSV,UTF-8,120000,0,0,complete,monthly,2026-11-20,KOGL Type 1,none
D-02,Car park status,Transport,CSV,UTF-8,340,0,0,complete,quarterly,2026-11-01,KOGL Type 1,none
D-03,Sports facilities,Culture,JSON,UTF-8,85,0,0,complete,annual,2026-11-01,KOGL Type 1,none
D-04,Bus routes,Transport,CSV,UTF-8,2100,0,0,complete,monthly,2026-11-15,KOGL Type 1,none
D-05,Visitor numbers,Culture,CSV,UTF-8,9800,0,0,complete,monthly,2026-12-01,KOGL Type 1,none
D-06,Roadworks,Transport,API,UTF-8,0,0,0,complete,daily,2026-12-08,KOGL Type 1,none`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
