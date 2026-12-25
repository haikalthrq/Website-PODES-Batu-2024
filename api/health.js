const { applyCors, getPodesData, getCatalog } = require('./_lib/dataLoader');

module.exports = async (req, res) => {
  if (applyCors(req, res)) return;

  try {
    const data = getPodesData();
    const catalog = getCatalog();
    return res.status(200).json({
      status: 'OK',
      message: `PODES ${catalog.region.name} ${catalog.region.year} API is running`,
      timestamp: new Date().toISOString(),
      dataCount: data.length
    });
  } catch (error) {
    return res.status(500).json({
      status: 'ERROR',
      message: error.message
    });
  }
};
