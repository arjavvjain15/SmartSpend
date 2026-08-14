const express = require('express');
const router = express.Router();
const controller = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

router.use(protect);
router.use(aiLimiter);

router.post('/chat', controller.chat);
router.get('/insights', controller.getInsights);
router.post('/insights/generate', controller.generateInsight);

module.exports = router;
