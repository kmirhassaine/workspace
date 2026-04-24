const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = 3001;
const LM_STUDIO_URL = 'http://localhost:1234/v1';

app.use(cors());
app.use(express.json());

// Endpoint pour la complétion de code
app.post('/api/completions', async (req, res) => {
    try {
        const { messages, model, temperature, max_tokens } = req.body;
        
        const response = await fetch(`${LM_STUDIO_URL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: model || 'local-model',
                messages: messages,
                temperature: temperature || 0.7,
                max_tokens: max_tokens || 2048,
                stream: false
            })
        });

        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Failed to connect to LM Studio' });
    }
});

// Endpoint pour le streaming
app.post('/api/completions/stream', async (req, res) => {
    try {
        const { messages, model, temperature, max_tokens } = req.body;
        
        const response = await fetch(`${LM_STUDIO_URL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: model || 'local-model',
                messages: messages,
                temperature: temperature || 0.7,
                max_tokens: max_tokens || 2048,
                stream: true
            })
        });

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        response.body.pipe(res);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Failed to connect to LM Studio' });
    }
});

// Endpoint pour lister les modèles
app.get('/api/models', async (req, res) => {
    try {
        const response = await fetch(`${LM_STUDIO_URL}/models`);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Failed to fetch models' });
    }
});

app.listen(PORT, () => {
    console.log(`Proxy server running on http://localhost:${PORT}`);
    console.log(`Connecting to LM Studio at ${LM_STUDIO_URL}`);
});
