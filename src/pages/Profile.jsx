import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import './Profile.css';

const MAX_BIO = 200;

export default function Profile() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [songs, setSongs] = useState(['', '', '']);
  const [bio, setBio] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const uid = user?.uid;
    if (!uid) {
      setLoading(false);
      return;
    }
    getDoc(doc(db, 'users', uid)).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.username) setUsername(data.username);
        if (data.songs?.length) setSongs(data.songs);
        if (data.bio) setBio(data.bio);
      }
      setLoading(false);
    });
  }, [user?.uid]);

  const handleSongChange = (index, value) => {
    const updated = [...songs];
    updated[index] = value;
    setSongs(updated);
  };

  const validate = () => {
    const newErrors = {};
    if (songs.some((s) => !s.trim())) newErrors.songs = 'Please fill in all 3 songs.';
    return newErrors;
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSaving(true);

    try {
      const uid = user?.uid;
      if (uid) {
        await setDoc(doc(db, 'users', uid), {
          songs,
          bio,
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    }

    setSaving(false);
    navigate('/map');
  };

  if (loading) {
    return (
      <div className="profile-page" style={{ minHeight: '100vh', background: '#1e1a10', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#8a7a55', fontFamily: "'DM Sans', sans-serif" }}>Loading...</p>
      </div>
    );
  }

  return (
    <>

      <div className="profile-page">
        <div className="vinyl-bg" />
        <div className="card">
          <div className="brand">BeatDrop</div>

          <div className="avatar-wrap">
            <div className={`avatar ${username ? 'has-letter' : ''}`}>
              <div className="avatar-ring" />
              {username ? username[0].toUpperCase() : '♪'}
            </div>
          </div>

          <h1>Your Profile</h1>
          <p className="subtitle">Set the stage before you drop your first beat</p>

          {username && (
            <div className="readonly-username">@{username}</div>
          )}

          <div className="field">
            <div className="section-label">3 Favorite Songs</div>
            {songs.map((song, i) => (
              <div className="song-row" key={i}>
                <div className="song-num">{i + 1}</div>
                <input
                  className={errors.songs && !song.trim() ? 'err' : ''}
                  type="text"
                  placeholder="Song title — Artist"
                  value={song}
                  onChange={(e) => handleSongChange(i, e.target.value)}
                  style={{ marginBottom: 0 }}
                />
              </div>
            ))}
            {errors.songs && <span className="error-msg">{errors.songs}</span>}
          </div>

          <div className="field">
            <div className="section-label">Bio</div>
            <textarea
              className={bio.length === MAX_BIO ? 'err' : ''}
              placeholder="What's your sound? Tell the world…"
              value={bio}
              maxLength={MAX_BIO}
              onChange={(e) => setBio(e.target.value)}
            />
            <div className="char-count">{bio.length} / {MAX_BIO}</div>
          </div>

          <button className="btn" onClick={handleSubmit} disabled={saving}>
            <div className="btn-shimmer" />
            {saving ? <span className="saving-dots">Saving</span> : 'Complete Profile'}
          </button>
        </div>
      </div>
    </>
  );
}
