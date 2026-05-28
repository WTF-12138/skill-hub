#!/usr/bin/env node

/**
 * HTML Aggregation Generator
 * 
 * 用途：将产品产出物（Markdown + 图表 + 原型）聚合为单页 HTML
 * 
 * 使用方式：
 *   node generate.js <input.json> <output.html>
 * 
 * 输入格式：
 *   {
 *     "projectName": "项目名称",
 *     "version": "v1.0",
 *     "date": "YYYYMMDD",
 *     "description": "产品定位",
 *     "files": { "README.md": "...", "solution.md": "..." },
 *     "diagrams": { "产品结构图.png": "data:image/png;base64,..." },
 *     "prototypes": { "index.html": "..." }
 *   }
 */

const fs = require('fs');
const path = require('path');

// 读取命令行参数
const [,, inputPath, outputPath] = process.argv;

if (!inputPath || !outputPath) {
  console.error('用法: node generate.js <input.json> <output.html>');
  process.exit(1);
}

// 读取输入数据
let inputData;
try {
  const inputJson = fs.readFileSync(inputPath, 'utf-8');
  inputData = JSON.parse(inputJson);
} catch (error) {
  console.error('❌ 读取输入文件失败:', error.message);
  process.exit(1);
}

// 验证必需字段
const requiredFields = ['projectName', 'version', 'date', 'files'];
for (const field of requiredFields) {
  if (!inputData[field]) {
    console.error(`❌ 缺少必需字段: ${field}`);
    process.exit(1);
  }
}

// 读取 HTML 模板
const templatePath = path.join(__dirname, '../templates/base.html');
let template;
try {
  template = fs.readFileSync(templatePath, 'utf-8');
} catch (error) {
  console.error('❌ 读取模板文件失败:', error.message);
  process.exit(1);
}

// 替换变量
let html = template
  .replace(/\{projectName\}/g, inputData.projectName)
  .replace(/\{version\}/g, inputData.version)
  .replace(/\{date\}/g, formatDate(inputData.date))
  .replace(/\{description\}/g, inputData.description || '产品产出物聚合');

// 嵌入 Markdown 内容
const markdownContentJs = `const markdownContent = ${JSON.stringify(inputData.files, null, 2)};`;
html = html.replace('/* MARKDOWN_CONTENT_PLACEHOLDER */', markdownContentJs);

// 嵌入图表
if (inputData.diagrams) {
  const diagramsJs = `const diagrams = ${JSON.stringify(inputData.diagrams, null, 2)};`;
  html = html.replace('/* DIAGRAMS_CONTENT_PLACEHOLDER */', diagramsJs);
}

// 嵌入原型
if (inputData.prototypes) {
  const prototypesJs = `const prototypes = ${JSON.stringify(inputData.prototypes, null, 2)};`;
  html = html.replace('/* PROTOTYPES_CONTENT_PLACEHOLDER */', prototypesJs);
}

// 写入输出文件
try {
  fs.writeFileSync(outputPath, html, 'utf-8');
  console.log('✅ HTML 聚合页生成成功:', outputPath);
  console.log(`   文件大小: ${(html.length / 1024).toFixed(2)} KB`);
} catch (error) {
  console.error('❌ 写入输出文件失败:', error.message);
  process.exit(1);
}

// 辅助函数：格式化日期
function formatDate(dateStr) {
  if (!dateStr || dateStr.length !== 8) return dateStr;
  const year = dateStr.slice(0, 4);
  const month = dateStr.slice(4, 6);
  const day = dateStr.slice(6, 8);
  return `${year}-${month}-${day}`;
}
