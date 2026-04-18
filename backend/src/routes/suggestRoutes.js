const express = require('express');
const validateAPIKey = require('../middleware/validateAPIKey');
const { suggest } = require('../controllers/suggestController');
const router = express.Router();

router.post('/', validateAPIKey, suggest);

module.exports = router;