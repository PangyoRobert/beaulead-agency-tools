const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

global.window = global;
const config = require("../lead-deal-benchmark/benchmark-config.js");
let checks = 0;
const check = (actual, expected, message) => { assert.deepEqual(actual, expected, message); checks += 1; };

const root = path.join(__dirname, "..", "lead-deal-benchmark");
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), "utf8");
const summary = JSON.parse(read("data", "industry-summary.json"));

// 집계
check(config.industries.reduce((sum, item) => sum + item.count, 0), config.source.posts, "업종 합계 = 게시물 수");
check(Object.fromEntries(config.industries.map((item) => [item.name, item.count])), summary.counts, "화면 집계 = 원본 집계");
check(config.source.completeness, "부분 수집", "전수로 오인하지 않음");
check(config.plans.map((plan) => plan.key), ["stable", "volume", "outcome"], "3안 구성");

// 추천에는 근거가 있어야 한다
for (const item of config.industries) {
  check(Object.hasOwn(config.verdicts, item.verdict), true, `${item.name}: 정의된 판정`);
  check(item.sources.every((key) => Object.hasOwn(config.sources, key)), true, `${item.name}: 근거가 목록에 있음`);
  check(item.sources.length > 0, item.verdict !== "hold", `${item.name}: 판정에는 근거, 보류에는 근거 없음`);
  check([item.reason, item.settle, item.check].every(Boolean), true, `${item.name}: 빈 칸 없음`);
}
const used = new Set([...config.industries.flatMap((item) => item.sources), ...config.commonSources]);
check(Object.keys(config.sources).filter((key) => !used.has(key)), [], "쓰지 않는 근거 없음");
check(Object.values(config.sources).every((source) => source.url.startsWith("https://") && source.label && source.says && source.type), true, "근거마다 링크와 설명");
for (const name of ["병원", "법률"]) check(config.industries.find((item) => item.name === name).verdict, "excluded", `${name}: 성과 보수 제외`);
for (const name of ["금융", "인터넷서비스", "전문서비스"]) check(config.industries.find((item) => item.name === name).verdict, "condition", `${name}: 확인 전 추천하지 않음`);
check(read("index.html").includes("적법하다는 뜻이 아닙니다"), true, "검토 가능을 적법으로 오인하지 않음");

// 고객 공개: 내부 관점 문구와 내부 손익 도구 링크가 공개 파일 어디에도 없어야 한다
const files = ["index.html", "benchmark.js", "benchmark-config.js", ...fs.readdirSync(path.join(root, "data")).map((name) => path.join("data", name))];
const all = files.map((name) => read(name)).join("\n");
for (const word of ["대행사 위험", "대행사 관점", "고객사 위험", "agencyRisk", "clientRisk", "마진", "공헌이익", "15% 이상", "영업이익", "lead-cps-calculator"]) {
  check(all.includes(word), false, `공개 파일에 없음: ${word}`);
}

const code = `${read("index.html")}\n${read("benchmark.js")}`;
for (const forbidden of ["localStorage", "sessionStorage", "URLSearchParams", "fetch(", "XMLHttpRequest", "innerHTML", "sendBeacon"]) {
  check(code.includes(forbidden), false, `외부 저장·전송 경로 없음: ${forbidden}`);
}
console.log(`lead-deal-benchmark: ${checks} checks passed`);
