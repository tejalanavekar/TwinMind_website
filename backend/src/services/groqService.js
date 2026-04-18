const axios = require('axios');
const FormData = require('form-data');

const GROQ_API_URL = 'https://api.groq.com/openai/v1';

/**
 * Transcribe audio buffer using Whisper Large V3 via Groq.
 * @param {Buffer} audioBuffer - Raw audio bytes
 * @param {string} apiKey - User's Groq API key
 * @returns {Promise<string>} - Transcribed text
 */

//audioBuffer -> raw bytes of audio file in RAM. 
const transcribeAudio = async(audioBuffer, apiKey) =>{
    const form = new FormData();

    form.append('file', audioBuffer, {
        filename: 'audio.webm',
        contentType: 'audio/webm'
    });

    form.append('model', 'whisper-large-v3');
    form.append('response_format', 'text');

    const response = await axios.post(
        `${GROQ_API_URL}/audio/transcriptions`,
        form,
        {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                ...form.getHeaders()
            },
        }
    );
    return response.data;
};

//main section consisting the transcripts and full history of transcripts
const generateSuggestions = async(transcript, fullTranscript, apiKey, customPrompt) =>{
    const prompt = customPrompt || `Given the following transcript of a meeting, generate 3 concise bullet point suggestions for follow-up actions. 
    Each suggestion must be one of these types:
- "question": A probing question asked by user
- "talking_point": A relevant fact, angle, or point to raise
- "answer": A direct answer to a question just asked in the conversation
- "fact_check": Verification of a claim that was just made
- "clarification": A clarifying piece of context that would help

Rules:
1. Choose the mix of types that best fits what's actually happening right now
2. Each suggestion preview must be SHORT (under 15 words) but standalone-useful
3. Prioritize the MOST RECENT part of the transcript
4. Never repeat suggestions from context already handled
5. Return ONLY valid JSON — no markdown, no explanation

Return this exact JSON structure:
{
  "suggestions": [
    { "type": "question", "preview": "short useful text", "detail": "2-3 sentence elaboration" },
    { "type": "answer", "preview": "short useful text", "detail": "2-3 sentence elaboration" },
    { "type": "fact_check", "preview": "short useful text", "detail": "2-3 sentence elaboration" }
  ]
}`;

    const userMessage = `FULL SESSION CONTEXT:
${fullTranscript || 'None yet.'}
RECENT TRANSCRIPT (focus here — last ~2 minutes):
${transcript}

Generate 3 suggestions for what's happening RIGHT NOW.`;
// temperature -> creativity 
    const response = await axios.post(
        `${GROQ_API_URL}/chat/completions`,
        {
            model : 'meta-llama/llama-4-maverick-17b-128e-instruct',
            messages: [
                { role: 'system', content: prompt },
                { role: 'user', content: userMessage }
            ], 
            temperature: 0.7,
            max_tokens: 500,
            response_format: {type: 'json_object'},
        },
        {
            headers: {
                Authorization: `Bearer ${apiKey}`
            },
        }
    );
// only one choice which is at [0] index 
// convert json to javascript object 
    const content = response.data.choices[0].message.content;
  const parsed = JSON.parse(content);
  return parsed.suggestions;
};

const generateAnswer = async (userMessage, chatHistory, fullTranscript, apiKey, customPrompt) => {
  const prompt = customPrompt || `You are a knowledgeable meeting assistant with access to the full conversation transcript. 
When answering:
- Be direct and specific — reference what was actually said
- Provide actionable insights, not generic advice
- Keep answers focused (3-5 sentences unless a topic demands more)
- If fact-checking, cite what the speaker said and provide the accurate information`;
// ...chathistory -> gives all messages in order
    const messages = [
        { role: 'system', content: prompt },
        {
        role: 'system',
        content: `FULL MEETING TRANSCRIPT SO FAR:\n${fullTranscript || 'No transcript yet.'}`,
    },
    ...chatHistory.map((msg) => ({
      role: msg.role, // 'user' or 'assistant'
      content: msg.content,
    })),
    { role: 'user', content: userMessage },
    ];

    const response = await axios.post(
    `${GROQ_API_URL}/chat/completions`,
    {
      model: 'meta-llama/llama-4-maverick-17b-128e-instruct',
      messages,
      temperature: 0.5, // Lower temp = more focused/factual answers
      max_tokens: 1000,
      stream: false,
    },
    {
      headers: { Authorization: `Bearer ${apiKey}` },
    }
  );

  return response.data.choices[0].message.content;
};

module.exports = {transcribeAudio, generateSuggestions,generateAnswer};
