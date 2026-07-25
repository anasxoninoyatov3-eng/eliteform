import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from './js/firebase-config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.post('/api/ai/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const messages = req.body.messages || [];
    const systemPrompt = messages.find(m => m.role === 'system')?.content || '';

    if (!apiKey || apiKey.includes('YERNI')) {
        return res.status(200).json({ choices: [{ message: { content: '' } }] });
    }

    const contents = messages
        .filter(m => m.role !== 'system')
        .map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
        }));

    // Ensure conversation always starts with 'user' role
    if (contents.length > 0 && contents[0].role === 'model') {
        contents.shift();
    }

    const bodyData = { contents };
    if (systemPrompt) {
        bodyData.system_instruction = { parts: [{ text: systemPrompt }] };
    }

    const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-pro'];

    for (const model of models) {
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': apiKey
                },
                body: JSON.stringify(bodyData)
            });

            if (!response.ok) {
                const errBody = await response.text();
                console.error(`Model ${model} failed (${response.status}):`, errBody.substring(0, 200));
                continue;
            }

            const data = await response.json();
            const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';

            if (!text) {
                console.warn(`Model ${model} returned empty text`);
                continue;
            }

            return res.status(200).json({ choices: [{ message: { content: text } }] });
        } catch (err) {
            console.error(`Model ${model} error:`, err.message);
        }
    }

    return res.status(200).json({ choices: [{ message: { content: "Kechirasiz, AI murabbiy hozir javob bera olmayapti. Iltimos keyinroq urinib ko'ring." } }] });
});

app.post('/api/tts', async (req, res) => {
    if (!process.env.ELEVENLABS_API_KEY) return res.status(503).json({ error: 'ELEVENLABS_API_KEY sozlanmagan' });
    const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
    try {
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
            method: 'POST',
            headers: { Accept: 'audio/mpeg', 'Content-Type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY },
            body: JSON.stringify(req.body)
        });
        if (!response.ok) {
            const errText = await response.text();
            return res.status(response.status).json({ error: errText });
        }
        const audioBuffer = await response.arrayBuffer();
        res.status(200).type('audio/mpeg').send(Buffer.from(audioBuffer));
    } catch (err) {
        res.status(502).json({ error: 'TTS serveriga ulanishda xatolik' });
    }
});

// Serve static frontend assets
app.use(express.static(__dirname));

// API Health Check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        service: 'EliteForm Fitness API Backend',
        timestamp: new Date().toISOString()
    });
});

// Admin Login API endpoint
app.post('/api/admin/login', (req, res) => {
    const { email, password } = req.body;
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        return res.json({
            success: true,
            message: 'Authentication successful',
            token: 'authenticated_true',
            adminEmail: email
        });
    }
    return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
    });
});

// Fallback to index.html for unknown routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`================================================`);
    console.log(`🚀 EliteForm Gym Server is running!`);
    console.log(`🌐 URL: http://localhost:${PORT}`);
    console.log(`🔐 Admin Panel: http://localhost:${PORT}/admin.html`);
    console.log(`================================================`);
});
