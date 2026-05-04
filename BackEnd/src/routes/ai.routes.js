const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post('/get-response', authMiddleware, aiController.getResponse);
router.get('/history', authMiddleware, aiController.getHistory);
router.get('/share/:shareId', aiController.getShared);

module.exports = router;