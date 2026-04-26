/**
 * Minimal Express server that exposes email endpoints backed by Mailgun.
 *
 * Run:  MAILGUN_API_KEY=xxx MAILGUN_DOMAIN=xxx node server/emailServer.js
 *
 * In production you would integrate these routes into your existing backend.
 */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Mailgun from 'mailgun.js';
import formData from 'form-data';

const app = express();
app.use(cors());
app.use(express.json());

const mailgun = new Mailgun(formData);
const mg = mailgun.client({
  username: 'api',
  key: process.env.MAILGUN_API_KEY || '',
});

const DOMAIN = process.env.MAILGUN_DOMAIN || '';
const FROM = process.env.MAILGUN_FROM || `BeatDrop <noreply@${DOMAIN}>`;

app.post('/api/send-email', async (req, res) => {
  try {
    const { to, subject, text } = req.body;
    if (!to || !subject || !text) {
      return res.status(400).json({ error: 'Missing required fields: to, subject, text' });
    }
    const result = await mg.messages.create(DOMAIN, {
      from: FROM,
      to: [to],
      subject,
      text,
    });
    res.json({ success: true, id: result.id });
  } catch (err) {
    console.error('send-email error:', err);
    res.status(500).json({ error: err.message || 'Failed to send email' });
  }
});

app.post('/api/send-drop-notification', async (req, res) => {
  try {
    const { to, trackName, artistName, city } = req.body;
    if (!to || !trackName || !artistName || !city) {
      return res.status(400).json({ error: 'Missing required fields: to, trackName, artistName, city' });
    }
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#1a1a2e;color:#e0e0e0;border-radius:12px;">
        <h2 style="color:#c9a96e;margin:0 0 16px;">A new song just dropped near you</h2>
        <div style="background:#16213e;padding:16px;border-radius:8px;margin-bottom:16px;">
          <p style="margin:0 0 4px;font-size:18px;color:#fff;font-weight:600;">${trackName}</p>
          <p style="margin:0 0 8px;color:#a0a0a0;">by ${artistName}</p>
          <p style="margin:0;color:#c9a96e;font-size:14px;">Dropped in ${city}</p>
        </div>
        <p style="font-size:14px;color:#888;">Open BeatDrop to listen before it disappears in 24 hours.</p>
      </div>
    `;
    const result = await mg.messages.create(DOMAIN, {
      from: FROM,
      to: [to],
      subject: `New BeatDrop near you in ${city}!`,
      html,
    });
    res.json({ success: true, id: result.id });
  } catch (err) {
    console.error('send-drop-notification error:', err);
    res.status(500).json({ error: err.message || 'Failed to send drop notification' });
  }
});

app.post('/api/send-welcome-email', async (req, res) => {
  try {
    const { to, username } = req.body;
    if (!to || !username) {
      return res.status(400).json({ error: 'Missing required fields: to, username' });
    }
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#1a1a2e;color:#e0e0e0;border-radius:12px;">
        <h2 style="color:#c9a96e;margin:0 0 16px;">Welcome, ${username}!</h2>
        <p style="margin:0 0 12px;">You've joined the community-driven music map.</p>
        <p style="margin:0 0 12px;">Drop a song at your location once a day and discover what others are listening to nearby.</p>
        <p style="margin:0;font-size:14px;color:#888;">Happy dropping!</p>
      </div>
    `;
    const result = await mg.messages.create(DOMAIN, {
      from: FROM,
      to: [to],
      subject: 'Welcome to BeatDrop!',
      html,
    });
    res.json({ success: true, id: result.id });
  } catch (err) {
    console.error('send-welcome-email error:', err);
    res.status(500).json({ error: err.message || 'Failed to send welcome email' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`BeatDrop email server running on port ${PORT}`);
});
