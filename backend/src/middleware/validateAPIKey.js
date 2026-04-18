const validateAPIKey = (req, res, next) => {
    const apiKey = req.headers['x-groq-api-key'];

    if(!apiKey || !apiKey.startsWith('gsk_')) {
        return res.status(401).json({
            error: 'Missing valid Groq API Key'
        });
    }

    req.groq_api_key = apiKey;
    next();
}

module.exports = validateAPIKey;