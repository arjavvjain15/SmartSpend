const settingsService = require('../services/settingsService');
const { success } = require('../utils/apiResponse');

const updateProfile = async (req, res, next) => {
  try {
    const user = await settingsService.updateProfile(req.user._id, req.body);
    return success(res, 'Profile updated.', { user });
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current and new password required.' });
    }
    await settingsService.changePassword(req.user._id, currentPassword, newPassword);
    return success(res, 'Password changed. Please log in again.');
  } catch (err) {
    next(err);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    await settingsService.deleteAccount(req.user._id);
    res.clearCookie('refreshToken');
    return success(res, 'Account deleted. We are sorry to see you go.');
  } catch (err) {
    next(err);
  }
};

module.exports = { updateProfile, changePassword, deleteAccount };
