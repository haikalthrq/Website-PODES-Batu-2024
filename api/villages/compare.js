const { applyCors, getPodesData, queryComparison } = require('../_lib/dataLoader');

module.exports = async (req, res) => {
  if (applyCors(req, res)) return;

  try {
    const data = getPodesData();
    const result = queryComparison(data, req.query?.ids);
    return res.status(result.status).json(result.body);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Failed to compare villages',
      message: error.message
    });
  }
};
