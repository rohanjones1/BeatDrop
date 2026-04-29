import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import "./MapPage.css";
import DropSongModal from "./DropSongModal";
import ProfilePanel from "../components/ProfilePanel";
import { db } from "../firebase";
import { collection, addDoc, getDocs, serverTimestamp, query, where, Timestamp } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { getDistanceKm, reverseGeocode } from "../utils/geo";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

const NEARBY_RADIUS_KM = 0.5;

function MapPage() {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [nearbyDrops, setNearbyDrops] = useState([]);
  const userLocationRef = useRef(null);
  const auraCache = useRef({});
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v11",
      zoom: 15,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.on("load", () => {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const { latitude, longitude } = pos.coords;
        userLocationRef.current = { latitude, longitude };
        map.setCenter([longitude, latitude]);

        const el = document.createElement("div");
        el.className = "user-location-dot";
        new mapboxgl.Marker(el).setLngLat([longitude, latitude]).addTo(map);

        const twentyFourHoursAgo = Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
        const dropsQuery = query(
          collection(db, "drops"),
          where("timestamp", ">", twentyFourHoursAgo)
        );
        const snapshot = await getDocs(dropsQuery);
        snapshot.forEach((d) => {
          const drop = d.data();
          if (!drop.lat || !drop.lng) return;

          const dropEl = document.createElement("div");
          dropEl.className = "drop-marker";
          dropEl.innerHTML = `
            <div class="drop-pin">
              <img src="${drop.artwork}" alt="${drop.trackName}" />
            </div>
          `;

          new mapboxgl.Marker(dropEl)
            .setLngLat([drop.lng, drop.lat])
            .setPopup(
              new mapboxgl.Popup({ offset: 25, maxWidth: "none" }).setHTML(`
                <div class="popup-content">
                  <img class="popup-artwork" src="${drop.artwork}" />
                  <div class="popup-info">
                    <p class="popup-track">${drop.trackName}</p>
                    <p class="popup-artist">${drop.artistName}</p>
                    <audio class="popup-audio" controls src="${drop.previewUrl}" />
                  </div>
                </div>
              `)
            )
            .addTo(map);
        });
      });
    });

    return () => { map.remove(); };
  }, []);

  const fetchNearbyDrops = async () => {
    const { latitude, longitude } = userLocationRef.current || {};
    if (!latitude || !longitude) return;

    const snapshot = await getDocs(collection(db, "drops"));
    const all = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

    const nearby = all.filter((drop) => {
      const dist = getDistanceKm(latitude, longitude, drop.lat, drop.lng);
      return dist <= NEARBY_RADIUS_KM;
    });

    setNearbyDrops(nearby);
  };

  const getCacheKey = () => {
    const { latitude, longitude } = userLocationRef.current || {};
    if (!latitude || !longitude) return null;
    return `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  };

  const getCachedAura = () => {
    const key = getCacheKey();
    if (!key) return null;
    return auraCache.current[key] || null;
  };

  const setCachedAura = (aura) => {
    const key = getCacheKey();
    if (!key) return;
    auraCache.current[key] = aura;
  };

  const handleOpenModal = () => {
    fetchNearbyDrops();
    setShowModal(true);
  };

  const handleDrop = async (song) => {
    if (!user) {
      navigate("/login");
      return;
    }

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      const city = await reverseGeocode(latitude, longitude, mapboxgl.accessToken);

      await addDoc(collection(db, "drops"), {
        trackName: song.trackName,
        artistName: song.artistName,
        artwork: song.artworkUrl100,
        previewUrl: song.previewUrl,
        genre: song.primaryGenreName || "Unknown",
        lat: latitude,
        lng: longitude,
        city: city || null,
        timestamp: serverTimestamp(),
        userId: user.uid,
        userName: user.displayName,
      });

      const key = getCacheKey();
      if (key) delete auraCache.current[key];

      setShowModal(false);
    });
  };

  const handleRecenter = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      mapRef.current?.flyTo({
        center: [pos.coords.longitude, pos.coords.latitude],
        zoom: 15,
      });
    });
  };

  return (
    <div className="map-container">
      <div ref={mapContainer} className="map" />

      <button className="recenter-btn" onClick={handleRecenter}>
        ◎
      </button>

      <button className="drop-button" onClick={handleOpenModal}>
        + Drop a Song
      </button>

      <button className="feed-nav-btn" onClick={() => navigate("/feed")}>
        ♫ Feed
      </button>

      <button
        className="profile-avatar-btn"
        onClick={() => setShowProfile(true)}
        title="View profile"
      >
        <span className="profile-avatar-letter">
          {user?.displayName?.[0]?.toUpperCase() ?? "?"}
        </span>
      </button>

      <ProfilePanel isOpen={showProfile} onClose={() => setShowProfile(false)} />

      {showModal && (
        <DropSongModal
          onClose={() => setShowModal(false)}
          onDrop={handleDrop}
          drops={nearbyDrops}
          getCachedAura={getCachedAura}
          setCachedAura={setCachedAura}
        />
      )}
    </div>
  );
}

export default MapPage;
