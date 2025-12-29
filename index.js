const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const GEMINI_KEY = "AIzaSyA-FZwq5CTC6Vw7kKKWFXGkXW5k1KH9x7M"; 
const GPT_KEY = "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";

app.post('/ask-ai', async (req, res) => {
    const { prompt } = req.body;
    
    // ১. প্রথমে Gemini দিয়ে চেষ্টা
    try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`;
        const response = await axios.post(geminiUrl, {
            contents: [{ parts: [{ text: `Provide ONLY the raw code for: ${prompt}. No chat.` }] }]
        });
        return res.json({ code: response.data.candidates[0].content.parts[0].text, model: "Gemini 1.5" });
    } catch (e) {
        // ২. Gemini ফেইল করলে ChatGPT দিয়ে চেষ্টা
        try {
            const gptResponse = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: "gpt-3.5-turbo",
                messages: [{ role: "user", content: `Provide ONLY raw code for: ${prompt}. No explanation.` }]
            }, {
                headers: { 'Authorization': `Bearer ${GPT_KEY}` }
            });
            return res.json({ code: gptResponse.data.choices[0].message.content, model: "ChatGPT 3.5" });
        } catch (err) {
            res.status(500).json({ error: "Both AI systems are currently unavailable." });
        }
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
