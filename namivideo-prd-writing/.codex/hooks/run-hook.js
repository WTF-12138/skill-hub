#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const mode = process.argv[2] || "";

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function pickFilePath(value) {
  if (!value) return "";
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = pickFilePath(item);
      if (found) return found;
    }
    return "";
  }
  if (typeof value !== "object") return "";
  return (
    value.tool_response?.filePath ||
    value.tool_response?.file_path ||
    value.tool_input?.file_path ||
    value.tool_input?.filePath ||
    value.file_path ||
    value.filePath ||
    ""
  );
}

function getFilePath() {
  const explicit = process.argv[3];
  if (explicit) return explicit;

  const raw = readStdin().trim();
  if (!raw) return "";
  try {
    return pickFilePath(JSON.parse(raw));
  } catch {
    return "";
  }
}

function normalizeForMatch(file) {
  return file.replace(/\\/g, "/");
}

function isPrdMarkdown(file) {
  const normalized = normalizeForMatch(file);
  return /(^|\/)prd\/.+\.md$/i.test(normalized);
}

function isSpecFile(normalized, specName) {
  const suffix = `prd/${specName}`;
  return normalized === suffix || normalized.endsWith(`/${suffix}`);
}

function headingLevel(line) {
  const match = /^(#+)\s/.exec(line);
  return match ? match[1].length : 0;
}

const ALLOW_HEADING_PATTERN =
  /\u53d8\u66f4\u5386\u53f2|\u5f00\u53d1\u8df3\u8f6c\u6e05\u5355|\u5199\u4f5c\u7ea6\u675f|\u672f\u8bed\u8868/;
const WRITING_CONSTRAINT_QUOTE = /^>\s+\*\*\u5199\u4f5c\u7ea6\u675f\*\*/;
const FORBIDDEN_UI_PATTERN =
  /[0-9]+px|#[0-9a-fA-F]{3,6}\b|rgba\(|backdrop-blur|opacity\s*:?\s*0?\.\d+|border-radius|padding:|margin:|linear-gradient|[0-9]+\s*\u00d7\s*[0-9]+|PingFang|font-size|font-weight|\b(Medium|Regular|Semibold)\b|\u5706\u89d2\s*[0-9]/i;

function runPrdUiScan(file) {
  if (!file || !fs.existsSync(file) || !isPrdMarkdown(file)) return 0;

  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  const hits = [];
  let allow = false;
  let allowLevel = 0;
  let inFence = false;

  lines.forEach((line, index) => {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;
    if (WRITING_CONSTRAINT_QUOTE.test(line)) return;

    const level = headingLevel(line);
    if (level) {
      if (ALLOW_HEADING_PATTERN.test(line)) {
        allow = true;
        allowLevel = level;
        return;
      }
      if (allow && level <= allowLevel) {
        allow = false;
        allowLevel = 0;
      }
    }
    if (allow) return;
    if (FORBIDDEN_UI_PATTERN.test(line)) hits.push(`${index + 1}:${line}`);
  });

  if (!hits.length) return 0;

  console.error("PRD UI-detail violation (_prd-writing-guide.md section 10.1).");
  console.error(`File: ${file}`);
  console.error("--- Violating lines ---");
  console.error(hits.slice(0, 30).join("\n"));
  console.error("");
  console.error(
    "Fix: remove px/color/rgba/opacity/radius/font/padding/margin/linear-gradient/size specs and rewrite with business language.",
  );
  console.error(
    "Allowed sections: change history / dev jump list / writing constraints / glossary / fenced code blocks.",
  );
  return 2;
}

function walkMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walkMarkdownFiles(full));
    if (entry.isFile() && entry.name.endsWith(".md")) result.push(full);
  }
  return result;
}

function runSpecChangeRefs(file) {
  if (!file || !fs.existsSync(file)) return 0;

  const normalized = normalizeForMatch(file);
  const specNames = [
    "_global-exception-conventions.md",
    "_global-tracking-conventions.md",
    "_prd-writing-guide.md",
  ];
  const specName = specNames.find((name) => isSpecFile(normalized, name));
  if (!specName) return 0;

  const prdDir = path.dirname(file);
  const featuresDir = path.join(prdDir, "features");
  const hits = walkMarkdownFiles(featuresDir).filter((target) =>
    fs.readFileSync(target, "utf8").includes(specName),
  );

  if (!hits.length) return 0;

  console.error(`Spec file changed: ${specName}`);
  console.error(
    "The following PRDs reference this spec. Check whether inline copy or tracking version needs sync:",
  );
  console.error("--- Referencing PRDs ---");
  console.error(hits.join("\n"));
  console.error("");
  console.error("Review guide:");
  console.error("1. Copy/field definitions changed: sync PRD inline copy and bump tracking version.");
  console.error("2. Section-only change: only bump tracking version when needed.");
  console.error("3. Unrelated to PRD content: ignore this notice.");
  return 2;
}

const file = getFilePath();
const exitCode =
  mode === "prd-ui-scan"
    ? runPrdUiScan(file)
    : mode === "spec-change-refs"
      ? runSpecChangeRefs(file)
      : 0;

process.exit(exitCode);
