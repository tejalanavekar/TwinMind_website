const express = require('express');
const multer = require('multer');

const { transcribe } = require('../controllers/transcribeController');
const validateAPIKey = require('../middleware/validateAPIKey');

const router = express.Router();
//memory storage -> styas in RAM
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', validateAPIKey, upload.single('audio'), transcribe);

module.exports = router;

