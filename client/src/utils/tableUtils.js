export function localeTextCmp(a, b, locale = 'id') {
  return String(a ?? '')
    .trim()
    .localeCompare(String(b ?? '').trim(), locale, { sensitivity: 'base' });
}

export function numberCmp(a, b) {
  const isMissingA = a === undefined || a === null || a === '';
  const isMissingB = b === undefined || b === null || b === '';
  const numA = isMissingA ? -Infinity : Number(a);
  const numB = isMissingB ? -Infinity : Number(b);
  const safeA = Number.isFinite(numA) ? numA : -Infinity;
  const safeB = Number.isFinite(numB) ? numB : -Infinity;
  return safeA - safeB;
}

export function multiSort(rows, sortState, columns) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  if (!Array.isArray(sortState) || sortState.length === 0) return rows;

  const colMap = new Map((columns || []).map((col) => [col.key, col]));

  return [...rows].sort((a, b) => {
    for (const { key, direction } of sortState) {
      const col = colMap.get(key);
      const dataKey = col?.dataKey || key;
      const cmp =
        col?.type === 'number'
          ? numberCmp(a[dataKey], b[dataKey])
          : localeTextCmp(a[dataKey], b[dataKey]);

      if (cmp !== 0) {
        return direction === 'desc' ? -cmp : cmp;
      }
    }
    return 0;
  });
}

export function getNextSortDirection(currentDirection) {
  if (!currentDirection) return 'asc';
  if (currentDirection === 'asc') return 'desc';
  return null;
}

export function updateSortState(currentSortState, columnKey, defaultSort = []) {
  const safeCurrent = Array.isArray(currentSortState) ? currentSortState : [];
  const safeDefault = Array.isArray(defaultSort) ? defaultSort : [];
  const existing = safeCurrent.find((item) => item.key === columnKey);
  const nextDirection = getNextSortDirection(existing?.direction);

  if (!nextDirection) {
    return [...safeDefault];
  }

  return [{ key: columnKey, direction: nextDirection }];
}
