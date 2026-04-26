import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { sendNotification, sendDropNotification, sendWelcomeEmail } from '../services/emailApi';
import './Notifications.css';

const NOTIFICATION_TYPES = [
  { id: 'general', label: 'General Notification', icon: '🔔' },
  { id: 'drop', label: 'Drop Alert', icon: '📍' },
  { id: 'welcome', label: 'Welcome Email', icon: '👋' },
];

export default function Notifications() {
  const navigate = useNavigate();
  const [activeType, setActiveType] = useState('general');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const [generalForm, setGeneralForm] = useState({ to: '', subject: '', message: '' });
  const [dropForm, setDropForm] = useState({ to: '', trackName: '', artistName: '', city: '' });
  const [welcomeForm, setWelcomeForm] = useState({ to: '', username: '' });

  const user = auth.currentUser;

  const handleSendGeneral = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await sendNotification(generalForm.to, generalForm.subject, generalForm.message);
      setStatus({ type: 'success', message: 'Notification sent successfully!' });
      setGeneralForm({ to: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSendDrop = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await sendDropNotification(dropForm.to, dropForm.trackName, dropForm.artistName, dropForm.city);
      setStatus({ type: 'success', message: 'Drop notification sent!' });
      setDropForm({ to: '', trackName: '', artistName: '', city: '' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSendWelcome = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await sendWelcomeEmail(welcomeForm.to, welcomeForm.username);
      setStatus({ type: 'success', message: 'Welcome email sent!' });
      setWelcomeForm({ to: '', username: '' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="notif-bg">
      <nav className="notif-nav">
        <button className="notif-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <span className="notif-logo">BeatDrop</span>
        <span className="notif-title">Notifications</span>
      </nav>

      <div className="notif-container">
        <div className="notif-sidebar">
          <h3 className="notif-sidebar-heading">Email Type</h3>
          {NOTIFICATION_TYPES.map((t) => (
            <button
              key={t.id}
              className={`notif-type-btn ${activeType === t.id ? 'active' : ''}`}
              onClick={() => { setActiveType(t.id); setStatus(null); }}
            >
              <span className="notif-type-icon">{t.icon}</span>
              {t.label}
            </button>
          ))}

          <div className="notif-info-card">
            <h4>Powered by Mailgun</h4>
            <p>
              Emails are sent via the Mailgun API through a secure backend endpoint.
              Configure your Mailgun credentials in the server environment variables.
            </p>
          </div>
        </div>

        <div className="notif-main">
          {status && (
            <div className={`notif-status ${status.type}`}>
              {status.type === 'success' ? '✓' : '✕'} {status.message}
            </div>
          )}

          {activeType === 'general' && (
            <form className="notif-form" onSubmit={handleSendGeneral}>
              <h2 className="notif-form-title">Send a Notification</h2>
              <p className="notif-form-desc">
                Send a custom email notification to any BeatDrop community member.
              </p>
              <label className="notif-label">
                Recipient Email
                <input
                  type="email"
                  className="notif-input"
                  placeholder="user@example.com"
                  value={generalForm.to}
                  onChange={(e) => setGeneralForm({ ...generalForm, to: e.target.value })}
                  required
                />
              </label>
              <label className="notif-label">
                Subject
                <input
                  type="text"
                  className="notif-input"
                  placeholder="Check out this new feature!"
                  value={generalForm.subject}
                  onChange={(e) => setGeneralForm({ ...generalForm, subject: e.target.value })}
                  required
                />
              </label>
              <label className="notif-label">
                Message
                <textarea
                  className="notif-textarea"
                  placeholder="Write your notification message here..."
                  rows={5}
                  value={generalForm.message}
                  onChange={(e) => setGeneralForm({ ...generalForm, message: e.target.value })}
                  required
                />
              </label>
              <button type="submit" className="notif-send-btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send Notification'}
              </button>
            </form>
          )}

          {activeType === 'drop' && (
            <form className="notif-form" onSubmit={handleSendDrop}>
              <h2 className="notif-form-title">Send a Drop Alert</h2>
              <p className="notif-form-desc">
                Notify a user that a new song was dropped near their location.
              </p>
              <label className="notif-label">
                Recipient Email
                <input
                  type="email"
                  className="notif-input"
                  placeholder="listener@example.com"
                  value={dropForm.to}
                  onChange={(e) => setDropForm({ ...dropForm, to: e.target.value })}
                  required
                />
              </label>
              <label className="notif-label">
                Track Name
                <input
                  type="text"
                  className="notif-input"
                  placeholder="Blinding Lights"
                  value={dropForm.trackName}
                  onChange={(e) => setDropForm({ ...dropForm, trackName: e.target.value })}
                  required
                />
              </label>
              <label className="notif-label">
                Artist Name
                <input
                  type="text"
                  className="notif-input"
                  placeholder="The Weeknd"
                  value={dropForm.artistName}
                  onChange={(e) => setDropForm({ ...dropForm, artistName: e.target.value })}
                  required
                />
              </label>
              <label className="notif-label">
                City
                <input
                  type="text"
                  className="notif-input"
                  placeholder="Los Angeles"
                  value={dropForm.city}
                  onChange={(e) => setDropForm({ ...dropForm, city: e.target.value })}
                  required
                />
              </label>
              <button type="submit" className="notif-send-btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send Drop Alert'}
              </button>
            </form>
          )}

          {activeType === 'welcome' && (
            <form className="notif-form" onSubmit={handleSendWelcome}>
              <h2 className="notif-form-title">Send a Welcome Email</h2>
              <p className="notif-form-desc">
                Welcome a new user to the BeatDrop community.
              </p>
              <label className="notif-label">
                Recipient Email
                <input
                  type="email"
                  className="notif-input"
                  placeholder="newuser@example.com"
                  value={welcomeForm.to}
                  onChange={(e) => setWelcomeForm({ ...welcomeForm, to: e.target.value })}
                  required
                />
              </label>
              <label className="notif-label">
                Username
                <input
                  type="text"
                  className="notif-input"
                  placeholder="musiclover42"
                  value={welcomeForm.username}
                  onChange={(e) => setWelcomeForm({ ...welcomeForm, username: e.target.value })}
                  required
                />
              </label>
              <button type="submit" className="notif-send-btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send Welcome Email'}
              </button>
            </form>
          )}

          {user && (
            <div className="notif-user-hint">
              Signed in as <strong>{user.displayName || user.email}</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
