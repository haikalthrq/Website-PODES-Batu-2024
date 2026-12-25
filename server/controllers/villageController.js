const {
  queryVillages,
  queryComparison,
  buildMetadata
} = require('../../shared/podesEngine');

const getAllVillages = (req, res) => {
  try {
    const payload = queryVillages(req.podesData, req.query);
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    return res.json(payload);
  } catch (error) {
    console.error('Error in getAllVillages:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch villages data',
      message: error.message
    });
  }
};

const compareVillages = (req, res) => {
  try {
    const result = queryComparison(req.podesData, req.query.ids);
    if (result.status === 200) {
      res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    }
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('Error in compareVillages:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to compare villages',
      message: error.message
    });
  }
};

const getMetadata = (req, res) => {
  try {
    const payload = buildMetadata(req.podesData);
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    return res.json(payload);
  } catch (error) {
    console.error('Error in getMetadata:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch metadata',
      message: error.message
    });
  }
};

module.exports = {
  getAllVillages,
  compareVillages,
  getMetadata
};
