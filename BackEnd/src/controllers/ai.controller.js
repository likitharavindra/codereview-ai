const aiService = require("../services/ai.service");
const Review = require('../models/review.model');
const crypto = require('crypto');

module.exports.getResponse = async (req, res) => {
    const { code, language } = req.body;

    if (!code) return res.status(400).json({ error: 'Code is required' });

    try {
        const review = await aiService(code);

        // Save review to DB
        const shareId = crypto.randomBytes(6).toString('hex');
        const saved = await Review.create({
            userId: req.userId,
            code,
            language: language || 'javascript',
            review,
            shareId
        });

        res.json({ review, shareId: saved.shareId, reviewId: saved._id });
    } catch (error) {
        console.error("AI Service Error:", error.message);
        res.status(500).json({ error: "Failed to generate response", details: error.message });
    }
};

module.exports.getHistory = async (req, res) => {
    try {
        const reviews = await Review.find({ userId: req.userId })
            .sort({ createdAt: -1 })
            .limit(20)
            .select('code language review shareId createdAt');
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports.getShared = async (req, res) => {
    try {
        const review = await Review.findOne({ shareId: req.params.shareId });
        if (!review) return res.status(404).json({ error: 'Review not found' });
        res.json(review);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};