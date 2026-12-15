'use strict';

function escapeCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

/**
 * @param {Array<Object>} rows
 * @param {Array<{key:string,label:string}>} columns
 */
function toCsv(rows, columns) {
  const header = columns.map((c) => escapeCell(c.label)).join(',');
  const lines = rows.map((row) => columns.map((c) => escapeCell(row[c.key])).join(','));
  return `\uFEFF${[header, ...lines].join('\r\n')}`;
}

module.exports = { toCsv };
