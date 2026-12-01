const mongoose = require('mongoose');

const accountDeletionLogSchema = new mongoose.Schema({
    originalUserId: { type: mongoose.Schema.Types.ObjectId, required: true },
    fullName: { type: String, default: 'Unknown' },
    mobile: { type: String, required: true },
    email: { type: String, default: null },
    role: { type: String, default: 'client' },
    goldBalance: { type: Number, default: 0 },
    silverBalance: { type: Number, default: 0 },
    portfolioValue: { type: Number, default: 0 },
    deletedBy: { type: String, enum: ['self', 'admin'], required: true },
    deletedByAdminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reason: { type: String, trim: true, default: '' },
    deletedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('AccountDeletionLog', accountDeletionLogSchema);
