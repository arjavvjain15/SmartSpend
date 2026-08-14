const express = require('express');
const router = express.Router();
const controller = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, controller.getStats);

module.exports = router;
