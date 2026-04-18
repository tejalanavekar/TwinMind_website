const {generateAnswer} = require('../services/groqService');

const chat = async(req, res) =>{
    const {message, chatHistory, fullTranscript, customPrompt} = req.body;

    if(!message){
        return res.status(400).json({ error: 'Missing user message' });
    }

    const answer = await generateAnswer(
        message,
        chatHistory || [],
        fullTranscript || '',
        req.groq_api_key,
        customPrompt
    );

    res.json({ answer });
};

module.exports = { chat };