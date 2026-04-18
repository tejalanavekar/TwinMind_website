const {transcribeAudio} = require('../services/groqService');

const transcribe = async(req, res) =>{
    if (!req.file) {
        return res.status(400).json({ error: 'No audio file uploaded' });
    }

    const text = await transcribeAudio(req.file.buffer, req.groq_api_key);
    res.json({ text });
};

module.exports = { transcribe };