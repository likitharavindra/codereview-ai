const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    code: { type: String, required: true },
    language: { type: String, default: 'javascript' },
    review: { type: String, required: true },
    shareId: { type: String, unique: true, sparse: true },
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);