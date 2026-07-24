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
    if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: 'GEMINI_API_KEY sozlanmagan' });
    try {
        const contents = (req.body.messages || []).filter((message) => message.role !== 'system').map((message) => ({
            role: message.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: message.content }]
        }));
        const system = req.body.messages?.find((message) => message.role === 'system')?.content;
        if (system) contents.unshift({ role: 'user', parts: [{ text: `System instruction: ${system}` }] });
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents, generationConfig: { temperature: req.body.temperature ?? 0.7, maxOutputTokens: req.body.max_tokens ?? 3000 } })
        });
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
        res.status(response.status).json({ ...data, choices: text ? [{ message: { content: text } }] : [] });
    } catch { res.status(502).json({ error: 'AI serveriga ulanishda xatolik' }); }
});

app.post('/api/tts', async (req, res) => {
    if (!process.env.ELEVENLABS_API_KEY) return res.status(503).json({ error: 'ELEVENLABS_API_KEY sozlanmagan' });
    const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
    try {
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
            method: 'POST', headers: { Accept: 'audio/mpeg', 'Content-Type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY }, body: JSON.stringify(req.body)
        });
        res.status(response.status).type('audio/mpeg').send(Buffer.from(await response.arrayBuffer()));
    } catch { res.status(502).json({ error: 'TTS serveriga ulanishda xatolik' }); }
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
