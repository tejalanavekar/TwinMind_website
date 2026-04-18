const { generateSuggestions } = require('../services/groqService');

const suggest = async(req, res) =>{
    const {recentTranscript, fullTranscript, customPrompt} = req.body;

    if(!recentTranscript) {
        return res.status(400).json({ error: 'Missing recent transcript' });
    }

    const suggestions = await generateSuggestions(
        recentTranscript,
        fullTranscript,
        req.groq_api_key,
        customPrompt
    );

    res.json({ suggestions });
};

module.exports = { suggest};