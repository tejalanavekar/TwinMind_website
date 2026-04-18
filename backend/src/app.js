const express = require('express');
const cors = require('cors');

const transcribeRoutes = require('./routes/transcribeRoutes');
const suggestRoutes = require('./routes/suggestRoutes');
const chatRoutes = require('./routes/chatRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
}));

app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));


console.log('transcribeRoutes:', typeof transcribeRoutes);
console.log('suggestRoutes:', typeof suggestRoutes);
console.log('chatRoutes:', typeof chatRoutes);
app.use('/api/transcribe', transcribeRoutes);
app.use('/api/suggest', suggestRoutes);
app.use('/api/chat', chatRoutes);

app.use(errorHandler);

module.exports = app;