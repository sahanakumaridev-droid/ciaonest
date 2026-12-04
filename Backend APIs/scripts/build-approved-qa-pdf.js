'use strict';

/**
 * Builds CiaoNest_Approved_QA.pdf from approved-qa-source.js
 * Format: Qn. question / An. answer — parsed by knowledge-base.js
 */

const fs = require('fs');
const path = require('path');
const { ENTRIES } = require('../src/modules/ai/approved-qa-source');

const OUT = path.join(__dirname, '../content/CiaoNest_Approved_QA.pdf');

function pdfEscape(str) {
  return String(str)
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, (ch) => {
      const map = { '’': "'", '‘': "'", '“': '"', '”': '"', '—': '-', '–': '-', '…': '...' };
      return map[ch] || ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrap(text, width = 92) {
  const words = String(text).replace(/\s+/g, ' ').trim().split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (next.length > width) {
      if (line) lines.push(line);
      line = w;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function pageStream(lines) {
  let y = 742;
  const cmds = [
    'BT',
    '/F1 11 Tf',
    '14 TL',
    '48 742 Td',
  ];
  let first = true;
  for (const line of lines) {
    if (!first) cmds.push('T*');
    cmds.push(`(${pdfEscape(line)}) Tj`);
    first = false;
    y -= 14;
  }
  cmds.push('ET');
  return cmds.join('\n');
}

function buildPdf(entries) {
  const header = [
    'CIAONEST PAKISTAN — APPROVED CHATBOT Q&A',
    'Chatbot answers must use only this document. If a question is not covered, say you do not have that information.',
    `Total questions: ${entries.length}`,
    '',
  ];

  const allLines = [...header];
  for (const e of entries) {
    allLines.push(`Q${e.id}. ${e.question}`);
    for (const l of wrap(`A${e.id}. ${e.answer}`)) allLines.push(l);
    allLines.push('');
  }

  const linesPerPage = 48;
  const pages = [];
  for (let i = 0; i < allLines.length; i += linesPerPage) {
    pages.push(allLines.slice(i, i + linesPerPage));
  }

  const objects = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';

  const pageIds = pages.map((_, i) => 3 + i * 2);
  const contentIds = pages.map((_, i) => 4 + i * 2);

  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;

  pages.forEach((lines, i) => {
    const stream = pageStream(lines);
    objects[pageIds[i]] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${pageIds.length * 2 + 3} 0 R >> >> /Contents ${contentIds[i]} 0 R >>`;
    objects[contentIds[i]] = `<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream`;
  });

  const fontId = pageIds.length * 2 + 3;
  objects[fontId] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 1; i <= fontId; i++) {
    offsets[i] = Buffer.byteLength(pdf, 'utf8');
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${fontId + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= fontId; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${fontId + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

const pdf = buildPdf(ENTRIES);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, pdf, 'utf8');
console.log(`Wrote ${ENTRIES.length} Q&As to ${OUT}`);
