import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from './js/firebase-config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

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
