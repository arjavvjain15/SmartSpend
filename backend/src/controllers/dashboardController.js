const dashboardService = require('../services/dashboardService');
const { success } = require('../utils/apiResponse');

const getStats = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboardStats(req.user._id);
    return success(res, 'Dashboard stats fetched.', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
