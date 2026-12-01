const fs = require('fs');
const os = require('os');
const path = require('path');
const {
    User,
    KYC,
    BankDetail,
    GoldLedger,
    SilverLedger,
    GoldInvestment,
    SilverInvestment,
    Payment,
    Booking,
    Review,
    Notification,
    SavingsPlanReminder,
    Service,
    OTP,
    AccountDeletionLog,
} = require('../models');
const logger = require('../utils/logger');
const notificationService = require('./NotificationService');

const getUploadDir = () => {
    if (process.env.VERCEL === '1') {
        return path.join(os.tmpdir(), 'uploads');
    }
    return path.join(__dirname, '../../uploads');
};

const removeLocalUploadIfExists = async (fileUrl) => {
    if (!fileUrl || typeof fileUrl !== 'string' || !fileUrl.startsWith('/uploads/')) {
        return;
    }
    const safeName = path.basename(fileUrl);
    if (!safeName) return;

    const fullPath = path.join(getUploadDir(), safeName);
    await fs.promises.unlink(fullPath).catch(() => {});
};

/**
 * Permanently deletes a user account and all associated records.
 * Creates an audit entry in AccountDeletionLog before removing the User document.
 */
const deleteUserAccount = async (userId, { deletedBy = 'self', reason = '', deletedByAdminId = null } = {}) => {
    const user = await User.findById(userId);
    if (!user) {
        return null;
    }

    if (user.role === 'admin') {
        const adminCount = await User.countDocuments({ role: 'admin' });
        if (adminCount <= 1) {
            const err = new Error('Cannot delete the only remaining admin account');
            err.statusCode = 400;
            throw err;
        }
    }

    const kycDocs = await KYC.find({ userId: user._id }).lean();
    const uploadUrlsToClean = [user.profileImage, user.get('profilePicture')];
    kycDocs.forEach((doc) => {
        uploadUrlsToClean.push(doc.panImageUrl, doc.aadhaarFrontUrl, doc.aadhaarBackUrl, doc.selfieUrl);
        if (Array.isArray(doc.documentUrls)) {
            uploadUrlsToClean.push(...doc.documentUrls);
        }
    });

    const deletionLog = await AccountDeletionLog.create({
        originalUserId: user._id,
        fullName: user.fullName || 'Unknown',
        mobile: user.mobile,
        email: user.email || null,
        role: user.role,
        goldBalance: user.goldBalance || 0,
        silverBalance: user.silverBalance || 0,
        portfolioValue: user.portfolioValue || 0,
        deletedBy,
        deletedByAdminId,
        reason: typeof reason === 'string' ? reason.trim().slice(0, 500) : '',
        deletedAt: new Date(),
    });

    await Promise.all([
        KYC.deleteMany({ userId: user._id }),
        BankDetail.deleteMany({ userId: user._id }),
        GoldLedger.deleteMany({ userId: user._id }),
        SilverLedger.deleteMany({ userId: user._id }),
        GoldInvestment.deleteMany({ userId: user._id }),
        SilverInvestment.deleteMany({ userId: user._id }),
        Payment.deleteMany({ userId: user._id }),
        Booking.deleteMany({ $or: [{ clientId: user._id }, { providerId: user._id }] }),
        Review.deleteMany({ clientId: user._id }),
        Notification.deleteMany({ userId: user._id }),
        SavingsPlanReminder.deleteMany({ userId: user._id }),
        Service.deleteMany({ providerId: user._id }),
        user.mobile ? OTP.deleteMany({ mobile: user.mobile }) : Promise.resolve(),
        User.updateMany({ referredBy: user._id }, { $set: { referredBy: null } }),
        ...uploadUrlsToClean.map(removeLocalUploadIfExists),
    ]);

    await User.findByIdAndDelete(user._id);

    logger.info(`Account deleted (${deletedBy}): user=${user._id}, mobile=${user.mobile}`);

    if (deletedBy === 'self') {
        notificationService
            .alertAdmin(
                'User Account Deleted',
                `${user.fullName || user.mobile} permanently deleted their account.`
            )
            .catch((err) => logger.error('Error alerting admin on account deletion:', err.message));
    }

    return {
        deleted: true,
        log: deletionLog,
    };
};

module.exports = {
    deleteUserAccount,
};
