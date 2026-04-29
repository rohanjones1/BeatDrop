import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { formatLocation } from "../utils/geo";
import { timeAgo } from "../utils/time";
import Avatar from "../components/Avatar";
import "./FeedPage.css";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  query,
  where,
  limit,
} from "firebase/firestore";



export default function FeedPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const uid = user?.uid;

  // ── State ─────────────────────────────────────────────────────────────────
  const [tab, setTab] = useState("feed"); // "feed" | "friends"
  const [following, setFollowing] = useState([]); // array of UIDs
  const [drops, setDrops] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchMsg, setSearchMsg] = useState("");

  const [friendProfiles, setFriendProfiles] = useState({}); // uid → {username, photoURL}

  // ── Load current user's following list ────────────────────────────────────
  useEffect(() => {
    if (!uid) return;
    getDoc(doc(db, "users", uid)).then((snap) => {
      if (snap.exists()) {
        setFollowing(snap.data().following || []);
      }
    });
  }, [uid]);

  // ── Load feed drops whenever following changes ────────────────────────────
  useEffect(() => {
    if (!uid) return;
    setLoading(true);

    const loadFeed = async () => {
      if (following.length === 0) {
        setDrops([]);
        setLoading(false);
        return;
      }

      // Firestore "in" supports up to 30 items; chunk if needed
      const chunks = [];
      for (let i = 0; i < following.length; i += 30)
        chunks.push(following.slice(i, i + 30));

      let allDrops = [];
      for (const chunk of chunks) {
        const q = query(collection(db, "drops"), where("userId", "in", chunk));
        const snap = await getDocs(q);
        snap.forEach((d) => allDrops.push({ id: d.id, ...d.data() }));
      }

      // Sort newest first
      allDrops.sort(
        (a, b) =>
          (b.timestamp?.toDate?.() ?? new Date(b.timestamp)) -
          (a.timestamp?.toDate?.() ?? new Date(a.timestamp))
      );

      setDrops(allDrops);

      // Load friend profiles for display names / avatars
      const profiles = {};
      await Promise.all(
        following.map(async (fuid) => {
          const snap = await getDoc(doc(db, "users", fuid));
          if (snap.exists()) profiles[fuid] = snap.data();
        })
      );
      setFriendProfiles(profiles);
      setLoading(false);
    };

    loadFeed();
  }, [following, uid]);

  // ── Search users ──────────────────────────────────────────────────────────
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchMsg("");
    setSearchResults([]);

    const q = query(
      collection(db, "users"),
      where("usernameLower", ">=", searchQuery.toLowerCase()),
      where("usernameLower", "<=", searchQuery.toLowerCase() + "\uf8ff"),
      limit(20)
    );
    const snap = await getDocs(q);
    const results = [];
    snap.forEach((d) => {
      if (d.id !== uid) {
        results.push({ uid: d.id, ...d.data() });
      }
    });

    setSearchResults(results);
    if (results.length === 0) setSearchMsg("No users found.");
    setSearching(false);
  };

  const handleFollow = async (targetUid) => {
    if (!uid) return;
    const isFollowing = following.includes(targetUid);
    const userRef = doc(db, "users", uid);

    if (isFollowing) {
      await updateDoc(userRef, { following: arrayRemove(targetUid) });
      setFollowing((prev) => prev.filter((id) => id !== targetUid));
    } else {
      await updateDoc(userRef, { following: arrayUnion(targetUid) });
      setFollowing((prev) => [...prev, targetUid]);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>

      <div className="feed-page">
        {/* ── Top bar ── */}
        <div className="feed-topbar">
          <div className="feed-topbar-row">
            <button className="back-btn" onClick={() => navigate("/map")}>
              ← Map
            </button>
            <div className="feed-title">
              Friend <span>Feed</span>
            </div>
            <div style={{ width: 60 }} />
          </div>
          <div className="feed-tabs">
            <button
              className={`feed-tab ${tab === "feed" ? "active" : ""}`}
              onClick={() => setTab("feed")}
            >
              Drops
            </button>
            <button
              className={`feed-tab ${tab === "friends" ? "active" : ""}`}
              onClick={() => setTab("friends")}
            >
              Friends
            </button>
          </div>
        </div>

        {/* ── Feed tab ── */}
        {tab === "feed" && (
          <div className="feed-content">
            {loading ? (
              [0, 1, 2].map((i) => (
                <div className="shimmer-card" key={i}>
                  <div className="shimmer-box" style={{ width: 62, height: 62, flexShrink: 0 }} />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <div className="shimmer-box" style={{ height: 14, width: "60%" }} />
                    <div className="shimmer-box" style={{ height: 11, width: "40%" }} />
                    <div className="shimmer-box" style={{ height: 10, width: "30%" }} />
                  </div>
                </div>
              ))
            ) : drops.length === 0 ? (
              <div className="feed-empty">
                <div className="feed-empty-icon">🎵</div>
                <div className="feed-empty-title">No drops yet</div>
                <div className="feed-empty-sub">
                  Follow friends to see where they've been dropping music. Head to the Friends tab to search by username.
                </div>
              </div>
            ) : (
              drops.map((drop, i) => {
                const profile = friendProfiles[drop.userId] || {};
                const ts = drop.timestamp?.toDate
                  ? drop.timestamp.toDate()
                  : new Date(drop.timestamp);
                return (
                  <div
                    className="drop-card"
                    key={drop.id}
                    style={{ animationDelay: `${i * 0.04}s` }}
                  >
                    <div className="drop-card-header">
                      <Avatar photoURL={profile.photoURL} username={profile.username} size="sm" />
                      <div className="drop-card-meta">
                        <div className="drop-card-username">
                          @{profile.username ?? "unknown"}
                        </div>
                        <div className="drop-card-time-loc">
                          {timeAgo(ts)}
                          {drop.lat && drop.lng && (
                            <span>{formatLocation(drop.lat, drop.lng)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="drop-card-body">
                      {drop.artwork && (
                        <img
                          className="drop-artwork"
                          src={drop.artwork}
                          alt={drop.trackName}
                        />
                      )}
                      <div className="drop-info">
                        <div className="drop-track">{drop.trackName}</div>
                        <div className="drop-artist">{drop.artistName}</div>
                        {drop.lat && drop.lng && (
                          <div className="drop-location">
                            📍 {formatLocation(drop.lat, drop.lng)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ── Friends tab ── */}
        {tab === "friends" && (
          <div className="feed-content">
            <div className="search-wrap">
              <input
                className="search-input"
                placeholder="Search by username…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <button
                className="search-btn"
                onClick={handleSearch}
                disabled={searching}
              >
                {searching ? "…" : "Find"}
              </button>
            </div>

            {searchResults.length > 0 && (
              <>
                <div className="section-label">Results</div>
                {searchResults.map((user) => {
                  const isFollowing = following.includes(user.uid);
                  return (
                    <div className="user-row" key={user.uid}>
                      <Avatar photoURL={user.photoURL} username={user.username} size="md" />
                      <div className="user-row-name">@{user.username}</div>
                      <button
                        className={`follow-btn ${isFollowing ? "following" : ""}`}
                        onClick={() => handleFollow(user.uid)}
                      >
                        {isFollowing ? "Following" : "Follow"}
                      </button>
                    </div>
                  );
                })}
              </>
            )}

            {searchMsg && <div className="search-msg">{searchMsg}</div>}

            {following.length > 0 && (
              <>
                <div className="section-label">Following</div>
                {following.map((fuid) => {
                  const profile = friendProfiles[fuid] || {};
                  return (
                    <div className="user-row" key={fuid}>
                      <Avatar photoURL={profile.photoURL} username={profile.username} size="md" />
                      <div className="user-row-name">
                        @{profile.username ?? fuid}
                      </div>
                      <button
                        className="follow-btn following"
                        onClick={() => handleFollow(fuid)}
                      >
                        Unfollow
                      </button>
                    </div>
                  );
                })}
              </>
            )}

            {following.length === 0 && searchResults.length === 0 && !searchMsg && (
              <div className="feed-empty">
                <div className="feed-empty-icon">🔍</div>
                <div className="feed-empty-title">Find your people</div>
                <div className="feed-empty-sub">
                  Search for friends by username and follow them to see their drops in your feed.
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
