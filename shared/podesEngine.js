const fs = require('fs');
const path = require('path');
const catalog = require('./podesCatalog.json');

let cachedData = null;

function resolveDataPath() {
  const candidates = [
    process.env.PODES_DATA_PATH,
    path.resolve(__dirname, '../server/data/data_podes_2024.json'),
    path.resolve(__dirname, '../api/data/data_podes_2024.json'),
    path.resolve(process.cwd(), 'server/data/data_podes_2024.json'),
    path.resolve(process.cwd(), 'api/data/data_podes_2024.json')
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(`PODES dataset not found. Searched: ${candidates.join(', ')}`);
}

function getPodesData(forceReload = false) {
  if (cachedData && !forceReload) {
    return cachedData;
  }
  const dataPath = resolveDataPath();
  const raw = fs.readFileSync(dataPath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('Invalid PODES dataset: expected JSON array');
  }
  cachedData = parsed;
  return cachedData;
}

function getCatalog() {
  return catalog;
}

function getAllIndicators() {
  return catalog.categories.flatMap((cat) =>
    cat.indicators.map((ind) => ({
      ...ind,
      categoryId: cat.id,
      categoryKey: cat.key
    }))
  );
}

function findIndicator(indicatorIdentifier) {
  if (!indicatorIdentifier) return null;
  const target = String(indicatorIdentifier).toLowerCase();
  return (
    getAllIndicators().find(
      (ind) =>
        ind.dataKey.toLowerCase() === target || ind.key.toLowerCase() === target
    ) || null
  );
}

function getCategoryIndicatorsMap({ onlyAnalysis = true } = {}) {
  const map = {};
  for (const cat of catalog.categories) {
    map[cat.key] = {};
    for (const ind of cat.indicators) {
      if (onlyAnalysis && !ind.inAnalysis) continue;
      map[cat.key][ind.dataKey] = ind.label;
    }
  }
  return map;
}

function parseNumericValue(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

function isQuantitativeIndicator(indicatorIdentifier, sampleRows = []) {
  const found = findIndicator(indicatorIdentifier);
  if (found) return found.type === 'quantitative';
  if (!sampleRows.length) return false;
  const sampleVal = sampleRows.find((r) => r[indicatorIdentifier] != null)?.[indicatorIdentifier];
  return typeof sampleVal === 'number';
}

function calculateKPIs(rows, indicatorIdentifier) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { total: 0, average: 0, max: 0, min: 0, count: 0, validCount: 0, missingCount: 0 };
  }

  const indicatorMeta = findIndicator(indicatorIdentifier);
  const field = indicatorMeta ? indicatorMeta.dataKey : indicatorIdentifier;
  const villageField = catalog.fields.village;
  const districtField = catalog.fields.district;

  if (isQuantitativeIndicator(field, rows)) {
    const aggregation = indicatorMeta?.aggregation || 'sum';
    const validEntries = rows
      .map((row) => ({ row, value: parseNumericValue(row[field]) }))
      .filter((entry) => entry.value !== null);

    if (validEntries.length === 0) {
      return {
        type: 'quantitative',
        aggregation,
        total: 0,
        average: 0,
        max: 0,
        min: 0,
        count: rows.length,
        validCount: 0,
        missingCount: rows.length,
        topVillage: null,
        lowestVillage: null
      };
    }

    const values = validEntries.map((entry) => entry.value);
    const total = Math.round(values.reduce((sum, v) => sum + v, 0) * 100) / 100;
    const max = Math.max(...values);
    const min = Math.min(...values);
    const average = Math.round((total / values.length) * 100) / 100;
    const topEntry = validEntries.find((entry) => entry.value === max);
    const lowestEntry = validEntries.find((entry) => entry.value === min);

    return {
      type: 'quantitative',
      aggregation,
      total,
      average,
      max,
      min,
      count: rows.length,
      validCount: validEntries.length,
      missingCount: rows.length - validEntries.length,
      topVillage: topEntry
        ? {
            name: topEntry.row[villageField],
            kecamatan: topEntry.row[districtField],
            value: max
          }
        : null,
      lowestVillage: lowestEntry
        ? {
            name: lowestEntry.row[villageField],
            kecamatan: lowestEntry.row[districtField],
            value: min
          }
        : null
    };
  }

  const distribution = {};
  for (const row of rows) {
    const raw = row[field];
    const value = raw === undefined || raw === null || raw === '' ? 'Tidak Diketahui' : String(raw);
    distribution[value] = (distribution[value] || 0) + 1;
  }

  const totalValid = rows.length;
  const percentages = {};
  for (const [k, count] of Object.entries(distribution)) {
    percentages[k] = Math.round((count / totalValid) * 10000) / 100;
  }

  const mostCommon = Object.keys(distribution).reduce((a, b) =>
    distribution[a] >= distribution[b] ? a : b
  );

  return {
    type: 'qualitative',
    distribution,
    percentages,
    total: totalValid,
    count: totalValid,
    mostCommon,
    categories: Object.keys(distribution).length
  };
}

function generateRankingData(rows, indicatorIdentifier, limit = 10) {
  const indicatorMeta = findIndicator(indicatorIdentifier);
  const field = indicatorMeta ? indicatorMeta.dataKey : indicatorIdentifier;
  if (!isQuantitativeIndicator(field, rows)) return null;

  const villageField = catalog.fields.village;
  const districtField = catalog.fields.district;

  return rows
    .map((row) => ({
      nama_desa: row[villageField],
      nama_kecamatan: row[districtField],
      value: parseNumericValue(row[field])
    }))
    .filter((item) => item.value !== null)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

function queryVillages(data, { kecamatan, category, indicator, desa } = {}) {
  const villageField = catalog.fields.village;
  const districtField = catalog.fields.district;

  let filteredData = [...data];

  if (kecamatan && kecamatan !== 'Semua Kecamatan') {
    filteredData = filteredData.filter((row) => row[districtField] === kecamatan);
  }

  if (desa) {
    const desaList = (Array.isArray(desa) ? desa : String(desa).split(','))
      .map((s) => s.trim())
      .filter(Boolean);
    if (desaList.length > 0 && !desaList.includes('Semua Desa/Kelurahan')) {
      filteredData = filteredData.filter((row) => desaList.includes(row[villageField]));
    }
  }

  let kpis = null;
  let rankingData = null;
  let chartData = null;
  let indicatorType = null;

  if (indicator && indicator !== 'Semua') {
    const quant = isQuantitativeIndicator(indicator, filteredData);
    indicatorType = quant ? 'quantitative' : 'qualitative';
    kpis = calculateKPIs(filteredData, indicator);

    if (quant) {
      rankingData = generateRankingData(filteredData, indicator);
    } else if (kpis?.distribution) {
      chartData = Object.keys(kpis.distribution).map((key) => ({
        name: key,
        value: kpis.distribution[key],
        percentage: kpis.percentages[key]
      }));
    }
  }

  return {
    success: true,
    data: filteredData,
    count: filteredData.length,
    filters: { kecamatan, category, indicator, desa },
    kpis,
    rankingData,
    chartData,
    indicatorType
  };
}

function buildComparisonAnalysis(villages) {
  const villageField = catalog.fields.village;
  const districtField = catalog.fields.district;
  const analysis = {};

  for (const cat of catalog.categories) {
    analysis[cat.key] = {};
    for (const ind of cat.indicators) {
      if (!ind.inComparison) continue;
      const values = villages
        .map((v) => ({
          desa: v[villageField],
          kecamatan: v[districtField],
          value: v[ind.dataKey]
        }))
        .filter((item) => item.value !== undefined && item.value !== null);

      if (values.length > 0) {
        analysis[cat.key][ind.dataKey] = {
          label: ind.label,
          type: ind.type,
          values,
          summary: calculateKPIs(villages, ind.dataKey)
        };
      }
    }
  }

  return analysis;
}

function queryComparison(data, idsParam) {
  if (!idsParam) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Village IDs are required',
        message: 'Please provide ids parameter with comma-separated village IDs'
      }
    };
  }

  const idField = catalog.fields.id;
  const villageIds = String(idsParam)
    .split(',')
    .map((id) => parseInt(id.trim(), 10))
    .filter((id) => Number.isFinite(id));

  if (villageIds.length < 2) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'At least 2 villages required for comparison',
        message: 'Please provide at least 2 valid numeric village IDs'
      }
    };
  }

  const idSet = new Set(villageIds);
  const comparisonData = data.filter((row) => idSet.has(Number(row[idField])));

  if (comparisonData.length === 0) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'No villages found',
        message: 'None of the provided IDs match existing villages'
      }
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      data: comparisonData,
      count: comparisonData.length,
      requestedIds: villageIds,
      analysis: buildComparisonAnalysis(comparisonData)
    }
  };
}

function buildMetadata(data) {
  const villageField = catalog.fields.village;
  const districtField = catalog.fields.district;

  const kecamatans = [...new Set(data.map((row) => row[districtField]).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, 'id')
  );
  const desas = [...new Set(data.map((row) => row[villageField]).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, 'id')
  );
  const categoryIndicators = getCategoryIndicatorsMap({ onlyAnalysis: true });

  return {
    success: true,
    data: {
      totalVillages: data.length,
      totalKecamatan: kecamatans.length,
      kecamatans: ['Semua Kecamatan', ...kecamatans],
      desas,
      categoryIndicators,
      categories: catalog.categories.map((c) => c.key),
      catalog,
      villages: data,
      dataFields: [...new Set(data.flatMap((row) => Object.keys(row || {})))]
    }
  };
}

module.exports = {
  getPodesData,
  getCatalog,
  getAllIndicators,
  findIndicator,
  getCategoryIndicatorsMap,
  isQuantitativeIndicator,
  calculateKPIs,
  generateRankingData,
  queryVillages,
  queryComparison,
  buildComparisonAnalysis,
  buildMetadata
};
