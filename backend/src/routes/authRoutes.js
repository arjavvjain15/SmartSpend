const express = require('express');
const router = express.Router();
const controller = require('../controllers/authController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
} = require('../validators/authValidators');

router.post('/register', authLimiter, registerValidation, validate, controller.register);
router.post('/login', authLimiter, loginValidation, validate, controller.login);
router.post('/logout', controller.logout);
router.post('/refresh', controller.refresh);
router.post('/forgot-password', authLimiter, forgotPasswordValidation, validate, controller.forgotPassword);
router.post('/reset-password/:token', resetPasswordValidation, validate, controller.resetPassword);
router.get('/me', protect, controller.getMe);

module.exports = router;
