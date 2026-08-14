const express = require('express');
const router = express.Router();
const controller = require('../controllers/settingsController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.put('/profile', controller.updateProfile);
router.put('/password', controller.changePassword);
router.delete('/account', controller.deleteAccount);

module.exports = router;
