const { applyCors, getPodesData, queryVillages } = require('../_lib/dataLoader');

module.exports = async (req, res) => {
  if (applyCors(req, res)) return;

  try {
    const data = getPodesData();
    return res.status(200).json(queryVillages(data, req.query || {}));
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch villages data',
      message: error.message
    });
  }
};
