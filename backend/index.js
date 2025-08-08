const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
const cors = require('cors');

// Load environment variables from .env file
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Enable CORS for all routes, useful for local development
app.use(express.json()); // To parse JSON bodies

// Initialize the Google Gemini AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Define the API endpoint
app.post('/api/ask', async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({ error: 'Question is required.' });
        }

        // For text-only input, use the gemini-pro model
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const result = await model.generateContent(question);
        const response = await result.response;
        const text = response.text();
        
        res.json({ answer: text });

    } catch (error) {
        console.error('Error calling Gemini API:', error);
        res.status(500).json({ error: 'Failed to get a response from the AI.' });
    }
});

// This block allows the server to run locally
// Vercel's serverless environment will ignore this, using the exported 'app' instead.
if (process.env.NODE_ENV !== 'test') {
    app.listen(port, () => {
        console.log(`Server running locally on http://localhost:${port}`);
    });
}

// Export the app for Vercel's serverless functions
module.exports = app;