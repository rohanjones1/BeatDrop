/**
 * Frontend helper to send emails via the backend API.
 *
 * React components should use these functions instead of importing
 * the Mailgun service directly (which requires server-side secrets).
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Send a generic notification email through the backend.
 * @param {string} to      - Recipient email
 * @param {string} subject - Email subject
 * @param {string} message - Plain-text body
 * @returns {Promise<object>}
 */
export async function sendNotification(to, subject, message) {
  const res = await fetch(`${API_BASE}/api/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, subject, text: message }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to send email via backend');
  }
  return res.json();
}

/**
 * Send a drop notification email through the backend.
 * @param {string} to         - Recipient email
 * @param {string} trackName  - Song title
 * @param {string} artistName - Artist name
 * @param {string} city       - City of the drop
 * @returns {Promise<object>}
 */
export async function sendDropNotification(to, trackName, artistName, city) {
  const res = await fetch(`${API_BASE}/api/send-drop-notification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, trackName, artistName, city }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to send drop notification');
  }
  return res.json();
}

/**
 * Send a welcome email through the backend.
 * @param {string} to       - Recipient email
 * @param {string} username - Display name
 * @returns {Promise<object>}
 */
export async function sendWelcomeEmail(to, username) {
  const res = await fetch(`${API_BASE}/api/send-welcome-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, username }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to send welcome email');
  }
  return res.json();
}
