/**
 * Export table rows to downloadable Excel (.xlsx) and PDF files (client-side).
 */

import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/** UI-only columns that should never appear in exports unless they define exportValue */
const SKIP_EXPORT_KEYS = new Set([
  'actions',
  'thumb',
  'avatar',
  'brand',
  'proof',
  '_actions',
  '_thumb',
  '_avatar',
  '_brand',
  '_proof',
]);

/**
 * @param {unknown} value
 * @returns {string}
 */
function cellToString(value) {
  if (value == null || value === '') return '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (item == null) return '';
        if (typeof item === 'object') {
          return item.shortName || item.name || item.label || item.title || '';
        }
        return String(item);
      })
      .filter(Boolean)
      .join(', ');
  }
  if (typeof value === 'object') {
    if (value.label != null) return String(value.label);
    if (value.name != null) return String(value.name);
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

/**
 * jsPDF's default font lacks many Unicode glyphs — strip/replace risky chars.
 * @param {string} text
 */
function sanitizePdfText(text) {
  return String(text ?? '')
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2018|\u2019|\u201A/g, "'")
    .replace(/\u201C|\u201D|\u201E/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u024F]/g, '?');
}

/**
 * @param {Array<{ key: string, label?: string, exportValue?: (row: object) => string }>} columns
 * @param {object[]} rows
 */
function buildExportMatrix(columns, rows) {
  const cols = (columns ?? []).filter((c) => {
    if (!c?.key) return false;
    const key = String(c.key);
    if (key.startsWith('_')) return false;
    if (SKIP_EXPORT_KEYS.has(key) && typeof c.exportValue !== 'function') return false;
    return true;
  });

  const headers = cols.map((c) => {
    const label = (c.label ?? c.key ?? '').toString().trim();
    return label || c.key;
  });

  const body = rows.map((row) =>
    cols.map((col) => {
      if (typeof col.exportValue === 'function') {
        return cellToString(col.exportValue(row));
      }
      return cellToString(row[col.key]);
    }),
  );

  return { headers, body };
}

/**
 * @param {Blob} blob
 * @param {string} filename
 */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * @param {Array<{ key: string, label: string, exportValue?: (row: object) => string }>} columns
 * @param {object[]} rows
 * @param {'csv' | 'excel' | 'pdf'} format
 * @param {string} [basename]
 * @returns {{ ok: boolean, message?: string }}
 */
export function exportTableData(columns, rows, format, basename = 'export') {
  try {
    if (!rows?.length) {
      return { ok: false, message: 'Nothing to export' };
    }

    const { headers, body } = buildExportMatrix(columns, rows);
    if (!headers.length) {
      return { ok: false, message: 'No columns available to export' };
    }

    const stamp = new Date().toISOString().slice(0, 10);
    const safeBase = String(basename || 'export').replace(/[^\w\-]+/g, '-') || 'export';

    if (format === 'excel' || format === 'csv') {
      const sheetRows = [headers, ...body];
      const worksheet = XLSX.utils.aoa_to_sheet(sheetRows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

      if (format === 'csv') {
        const csv = XLSX.utils.sheet_to_csv(worksheet);
        downloadBlob(
          new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }),
          `${safeBase}-${stamp}.csv`,
        );
        return { ok: true };
      }

      const arrayBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      downloadBlob(
        new Blob([arrayBuffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }),
        `${safeBase}-${stamp}.xlsx`,
      );
      return { ok: true };
    }

    if (format === 'pdf') {
      const pdfHeaders = headers.map(sanitizePdfText);
      const pdfBody = body.map((row) => row.map(sanitizePdfText));

      const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      doc.setFontSize(14);
      doc.text(sanitizePdfText(safeBase.replace(/-/g, ' ')), 40, 36);
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(`Exported ${stamp} · ${rows.length} row${rows.length === 1 ? '' : 's'}`, 40, 52);

      autoTable(doc, {
        startY: 64,
        head: [pdfHeaders],
        body: pdfBody,
        styles: {
          fontSize: 7,
          cellPadding: 3,
          overflow: 'linebreak',
          valign: 'middle',
          cellWidth: 'wrap',
        },
        headStyles: {
          fillColor: [165, 28, 48],
          textColor: 255,
          fontStyle: 'bold',
        },
        alternateRowStyles: { fillColor: [248, 248, 249] },
        margin: { left: 28, right: 28 },
        tableWidth: 'auto',
      });

      doc.save(`${safeBase}-${stamp}.pdf`);
      return { ok: true };
    }

    return { ok: false, message: 'Unknown format' };
  } catch (error) {
    console.error('exportTableData failed', error);
    return {
      ok: false,
      message: error?.message ? `Export failed: ${error.message}` : 'Export failed',
    };
  }
}

export default exportTableData;
