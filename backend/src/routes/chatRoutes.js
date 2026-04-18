const express = require('express');
const {chat} = require('../controllers/chatController');
const validateAPIKey = require('../middleware/validateAPIKey');

const router = express.Router();

router.post('/', validateAPIKey, chat);

module.exports = router;