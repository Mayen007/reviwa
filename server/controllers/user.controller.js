import User from '../models/User.model.js';
import Report from '../models/Report.model.js';
import cloudinary from '../config/cloudinary.js';

/**
 * @desc    Get user profile
 * @route   GET /api/users/:id
 * @access  Public
 */
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get actual report count from Report collection
    const reportsCount = await Report.countDocuments({ reportedBy: user._id });

    // Return user with dynamic report count
    const userProfile = {
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      ecoPoints: user.ecoPoints,
      role: user.role,
      reportsCount,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    res.json({
      success: true,
      data: { user: userProfile }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PATCH /api/users/:id
 * @access  Private
 */
export const updateUserProfile = async (req, res, next) => {
  try {
    // Only allow user to update their own profile
    if (req.params.id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    const { name, avatar, bio, notificationPreferences } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (avatar !== undefined) updates.avatar = avatar;
    if (bio !== undefined) updates.bio = bio;
    if (notificationPreferences !== undefined) {
      updates.notificationPreferences = {
        emailUpdates: notificationPreferences.emailUpdates !== false,
        reportUpdates: notificationPreferences.reportUpdates !== false
      };
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get leaderboard (top users by eco points)
 * @route   GET /api/users/leaderboard
 * @access  Public
 */
export const getLeaderboard = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Exclude admins from leaderboard
    const users = await User.find({ role: { $ne: 'admin' } })
      .select('name email avatar ecoPoints')
      .sort({ ecoPoints: -1 })
      .limit(limit);

    // Get actual report count from Report collection for each user
    const usersWithReportCount = await Promise.all(
      users.map(async (user) => {
        const reportsCount = await Report.countDocuments({ reportedBy: user._id });
        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          ecoPoints: user.ecoPoints,
          reportsCount
        };
      })
    );

    res.json({
      success: true,
      data: { users: usersWithReportCount }
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new passwords are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!await user.comparePassword(currentPassword)) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    user.refreshTokens = [];
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an avatar image' });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'reviwa/avatars',
          transformation: [
            { width: 400, height: 400, crop: 'fill', gravity: 'face' },
            { quality: 'auto:good' },
            { fetch_format: 'auto' }
          ]
        },
        (error, uploadResult) => error ? reject(error) : resolve(uploadResult)
      );
      uploadStream.end(req.file.buffer);
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: result.secure_url },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ success: true, message: 'Avatar updated', data: { user } });
  } catch (error) {
    next(error);
  }
};

export const exportUserData = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password -refreshTokens');
    const reports = await Report.find({ reportedBy: req.user.id });
    res.setHeader('Content-Disposition', 'attachment; filename="reviwa-user-data.json"');
    res.json({
      success: true,
      exportedAt: new Date().toISOString(),
      data: { user, reports }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required to delete your account' });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!await user.comparePassword(password)) {
      return res.status(401).json({ success: false, message: 'Password is incorrect' });
    }

    await Report.updateMany({ reportedBy: req.user.id }, { $unset: { reportedBy: null } });
    await User.findByIdAndDelete(req.user.id);

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
};
