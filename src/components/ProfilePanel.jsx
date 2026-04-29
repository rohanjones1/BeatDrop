import { useState, useEffect, useRef } from "react";
import { db, storage } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useAuth } from "../contexts/AuthContext";

export default function ProfilePanel({ isOpen, onClose }) {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [photoURL, setPhotoURL] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const uid = user?.uid;
    if (!uid) return;

    getDoc(doc(db, "users", uid)).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setProfileData(data);
        if (data.photoURL) setPhotoURL(data.photoURL);
      }
    });
  }, [isOpen, user?.uid]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uid = user?.uid;
    if (!uid) return;

    setUploadingPhoto(true);
    try {
      const storageRef = ref(storage, `profilePictures/${uid}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await updateDoc(doc(db, "users", uid), { photoURL: url });
      setPhotoURL(url);
      setProfileData((prev) => ({ ...prev, photoURL: url }));
    } catch (err) {
      console.error("Photo upload failed:", err);
    }
    setUploadingPhoto(false);
  };

  const avatarLetter = profileData?.username
    ? profileData.username[0].toUpperCase()
    : user?.displayName?.[0]?.toUpperCase() ?? "?";

  if (!isOpen) return null;

  return (
    <>
      <div className="profile-panel-backdrop" onClick={onClose} />
      <div className="profile-panel">
        <button className="profile-panel-close" onClick={onClose}>✕</button>
        <div className="pp-avatar-wrap">
          <div className="pp-avatar" onClick={() => fileInputRef.current?.click()} title="Change photo">
            {photoURL ? (
              <img src={photoURL} alt="Profile" className="pp-avatar-img" />
            ) : (
              <span className="pp-avatar-letter">{avatarLetter}</span>
            )}
            <div className="pp-avatar-overlay">{uploadingPhoto ? "..." : "📷"}</div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhotoChange} />
          <p className="pp-change-photo">{uploadingPhoto ? "Uploading…" : "Change photo"}</p>
        </div>

        {profileData ? (
          <>
            <h2 className="pp-username">@{profileData.username}</h2>
            {profileData.bio && <p className="pp-bio">{profileData.bio}</p>}
            <div className="pp-section-label">Favorite Songs</div>
            <ul className="pp-songs">
              {profileData.songs?.map((song, i) => (
                <li key={i} className="pp-song-row">
                  <span className="pp-song-num">{i + 1}</span>
                  <span className="pp-song-text">{song}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="pp-loading">Loading…</p>
        )}
      </div>
    </>
  );
}
