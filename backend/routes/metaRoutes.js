const express = require('express');
const router = express.Router();
const metaController = require('../controllers/metaController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, metaController.getMeta);

module.exports = router;
