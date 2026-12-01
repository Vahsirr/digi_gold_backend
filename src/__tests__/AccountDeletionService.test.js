jest.mock('../utils/logger', () => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
}));

jest.mock('../services/NotificationService', () => ({
    alertAdmin: jest.fn().mockResolvedValue(null),
}));

jest.mock('../models', () => ({
    User: {
        findById: jest.fn(),
        countDocuments: jest.fn(),
        updateMany: jest.fn().mockResolvedValue({}),
        findByIdAndDelete: jest.fn().mockResolvedValue({}),
    },
    KYC: {
        find: jest.fn(),
        deleteMany: jest.fn().mockResolvedValue({}),
    },
    BankDetail: { deleteMany: jest.fn().mockResolvedValue({}) },
    GoldLedger: { deleteMany: jest.fn().mockResolvedValue({}) },
    SilverLedger: { deleteMany: jest.fn().mockResolvedValue({}) },
    GoldInvestment: { deleteMany: jest.fn().mockResolvedValue({}) },
    SilverInvestment: { deleteMany: jest.fn().mockResolvedValue({}) },
    Payment: { deleteMany: jest.fn().mockResolvedValue({}) },
    Booking: { deleteMany: jest.fn().mockResolvedValue({}) },
    Review: { deleteMany: jest.fn().mockResolvedValue({}) },
    Notification: { deleteMany: jest.fn().mockResolvedValue({}) },
    SavingsPlanReminder: { deleteMany: jest.fn().mockResolvedValue({}) },
    Service: { deleteMany: jest.fn().mockResolvedValue({}) },
    OTP: { deleteMany: jest.fn().mockResolvedValue({}) },
    AccountDeletionLog: {
        create: jest.fn().mockResolvedValue({ _id: 'log1' }),
    },
}));

const models = require('../models');
const notificationService = require('../services/NotificationService');
const { deleteUserAccount } = require('../services/AccountDeletionService');

describe('AccountDeletionService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        models.KYC.find.mockReturnValue({ lean: jest.fn().mockResolvedValue([]) });
    });

    test('returns null when user does not exist', async () => {
        models.User.findById.mockResolvedValue(null);
        const result = await deleteUserAccount('missing-id');
        expect(result).toBeNull();
        expect(models.AccountDeletionLog.create).not.toHaveBeenCalled();
    });

    test('prevents deleting the last remaining admin', async () => {
        models.User.findById.mockResolvedValue({
            _id: 'admin1',
            role: 'admin',
            mobile: '0000000000',
        });
        models.User.countDocuments.mockResolvedValue(1);

        await expect(
            deleteUserAccount('admin1', { deletedBy: 'admin' })
        ).rejects.toThrow('Cannot delete the only remaining admin account');
        expect(models.User.findByIdAndDelete).not.toHaveBeenCalled();
    });

    test('cascades deletion across related collections and logs audit record on self-delete', async () => {
        const fakeUser = {
            _id: 'user123',
            fullName: 'Test Client',
            mobile: '9876543210',
            email: 'client@example.com',
            role: 'client',
            goldBalance: 1.5,
            silverBalance: 10,
            portfolioValue: 12000,
            profileImage: null,
            get: jest.fn().mockReturnValue(null),
        };
        models.User.findById.mockResolvedValue(fakeUser);

        const result = await deleteUserAccount('user123', {
            deletedBy: 'self',
            reason: 'Privacy concerns',
        });

        expect(result.deleted).toBe(true);
        expect(models.AccountDeletionLog.create).toHaveBeenCalledWith(
            expect.objectContaining({
                originalUserId: 'user123',
                mobile: '9876543210',
                deletedBy: 'self',
                reason: 'Privacy concerns',
            })
        );
        expect(models.KYC.deleteMany).toHaveBeenCalledWith({ userId: 'user123' });
        expect(models.BankDetail.deleteMany).toHaveBeenCalledWith({ userId: 'user123' });
        expect(models.GoldLedger.deleteMany).toHaveBeenCalledWith({ userId: 'user123' });
        expect(models.SilverLedger.deleteMany).toHaveBeenCalledWith({ userId: 'user123' });
        expect(models.GoldInvestment.deleteMany).toHaveBeenCalledWith({ userId: 'user123' });
        expect(models.SilverInvestment.deleteMany).toHaveBeenCalledWith({ userId: 'user123' });
        expect(models.Payment.deleteMany).toHaveBeenCalledWith({ userId: 'user123' });
        expect(models.Booking.deleteMany).toHaveBeenCalledWith({
            $or: [{ clientId: 'user123' }, { providerId: 'user123' }],
        });
        expect(models.OTP.deleteMany).toHaveBeenCalledWith({ mobile: '9876543210' });
        expect(models.User.updateMany).toHaveBeenCalledWith(
            { referredBy: 'user123' },
            { $set: { referredBy: null } }
        );
        expect(models.User.findByIdAndDelete).toHaveBeenCalledWith('user123');
        expect(notificationService.alertAdmin).toHaveBeenCalled();
    });
});
