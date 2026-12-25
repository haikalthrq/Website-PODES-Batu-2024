/**
 * Export tabular data as UTF-8 BOM CSV for seamless Excel compatibility.
 */
function escapeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function exportRowsToCSV(rows, columns, baseFilename = 'podes-data') {
  if (!Array.isArray(rows) || rows.length === 0 || !Array.isArray(columns) || columns.length === 0) {
    return false;
  }

  const headerLine = columns.map((col) => escapeCsvCell(col.label || col.key)).join(',');
  const bodyLines = rows.map((row) =>
    columns
      .map((col) => {
        const raw = typeof col.accessor === 'function' ? col.accessor(row) : row[col.dataKey || col.key];
        return escapeCsvCell(raw);
      })
      .join(',')
  );

  // Prefix UTF-8 BOM so Microsoft Excel detects UTF-8 properly
  const csvContent = `\uFEFF${[headerLine, ...bodyLines].join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const cleanName = String(baseFilename)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const link = document.createElement('a');
  link.href = url;
  link.download = `${cleanName || 'podes-data'}-${dateStamp}.csv`;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(url), 150);
  return true;
}
