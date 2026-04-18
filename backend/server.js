require('dotenv').config();
require('express-async-errors');

const app = require('./src/app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("TwinMind Backend is running on port " + PORT);
});