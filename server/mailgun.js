/**
 * Mailgun email service client for BeatDrop.
 *
 * This module is intended to run on the SERVER side (Node.js backend).
 * Never import this directly in React components — use the API helper
 * in src/services/emailApi.js instead to call your backend endpoint.
 */
import Mailgun from 'mailgun.js';
import formData from 'form-data';

const mailgun = new Mailgun(formData);

const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN;
const MAILGUN_FROM =
  process.env.MAILGUN_FROM || `BeatDrop <noreply@${MAILGUN_DOMAIN}>`;

if (!MAILGUN_API_KEY || !MAILGUN_DOMAIN) {
  console.warn(
    'Mailgun env vars (MAILGUN_API_KEY, MAILGUN_DOMAIN) are not set. Email sending will fail.'
  );
}

const mg = mailgun.client({
  username: 'api',
  key: MAILGUN_API_KEY || '',
});

/**
 * Send a plain-text email.
 * @param {string} to      - Recipient email address
 * @param {string} subject - Email subject line
 * @param {string} text    - Plain-text body
 * @returns {Promise<object>} Mailgun API response
 */
export async function sendEmail(to, subject, text) {
  return mg.messages.create(MAILGUN_DOMAIN, {
    from: MAILGUN_FROM,
    to: [to],
    subject,
    text,
  });
}

/**
 * Send an HTML email.
 * @param {string} to      - Recipient email address
 * @param {string} subject - Email subject line
 * @param {string} html    - HTML body
 * @returns {Promise<object>} Mailgun API response
 */
export async function sendHtmlEmail(to, subject, html) {
  return mg.messages.create(MAILGUN_DOMAIN, {
    from: MAILGUN_FROM,
    to: [to],
    subject,
    html,
  });
}

/**
 * Send a drop notification email when someone drops a song nearby.
 * @param {string} to         - Recipient email address
 * @param {string} trackName  - Name of the dropped track
 * @param {string} artistName - Artist of the dropped track
 * @param {string} city       - City where the drop happened
 * @returns {Promise<object>} Mailgun API response
 */
export async function sendDropNotification(to, trackName, artistName, city) {
  const subject = `New BeatDrop near you in ${city}!`;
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
  return mg.messages.create(MAILGUN_DOMAIN, {
    from: MAILGUN_FROM,
    to: [to],
    subject,
    html,
  });
}

/**
 * Send a welcome email to new users.
 * @param {string} to       - Recipient email address
 * @param {string} username - The new user's display name
 * @returns {Promise<object>} Mailgun API response
 */
export async function sendWelcomeEmail(to, username) {
  const subject = 'Welcome to BeatDrop!';
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#1a1a2e;color:#e0e0e0;border-radius:12px;">
      <h2 style="color:#c9a96e;margin:0 0 16px;">Welcome, ${username}!</h2>
      <p style="margin:0 0 12px;">You've joined the community-driven music map.</p>
      <p style="margin:0 0 12px;">Drop a song at your location once a day and discover what others are listening to nearby.</p>
      <p style="margin:0;font-size:14px;color:#888;">Happy dropping!</p>
    </div>
  `;
  return mg.messages.create(MAILGUN_DOMAIN, {
    from: MAILGUN_FROM,
    to: [to],
    subject,
    html,
  });
}

export default mg;
