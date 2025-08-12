import React, { useState, useEffect } from "react";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";
import { db, storage } from "../../config/firebaseConfig";
import { useNavigate } from "react-router-dom";
import defaultAvatar from "../../assets/default-avatar.jpg";
import "./JoinModal.css";

const JoinModal = ({ gameId, onClose }) => {
  const [name, setName] = useState("");
  const [picFile, setPicFile] = useState(null);
  const [picPreview, setPicPreview] = useState(defaultAvatar);
  const [loading, setLoading] = useState(false);
  const [gameMode, setGameMode] = useState(""); // mode from game-room
  const [playersLength, setPlayersLength] = useState(null);
  const navigate = useNavigate();

  // Fetch game details on mount
  useEffect(() => {
    const fetchGameData = async () => {
      try {
        const gameDoc = await getDoc(doc(db, "game-room", gameId));
        if (gameDoc.exists()) {
          setGameMode(gameDoc.data().mode || "player");
          setPlayersLength(gameDoc.data().players.length || 0);
        } else {
          alert("Game no longer exists.");
          onClose();
        }
      } catch (error) {
        console.error("Error fetching game mode:", error);
        alert("Failed to load game data.");
        onClose();
      }
    };
    fetchGameData();
  }, [gameId, onClose]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPicFile(file);
      setPicPreview(URL.createObjectURL(file));
    }
  };

  const handleJoin = async () => {
    if (!name || picPreview === defaultAvatar || playersLength === 8) return;

    setLoading(true);
    try {
      const userId = uuidv4().slice(0, 6).toUpperCase();
      localStorage.setItem("chameleon-game-userid", userId);
      localStorage.setItem("chameleon-game-gameid", gameId);

      let picUrl = defaultAvatar;
      if (picFile) {
        const picRef = ref(storage, `chameleon-game/${gameId}_${userId}.jpg`);
        await uploadBytes(picRef, picFile);
        picUrl = await getDownloadURL(picRef);
      }

      await setDoc(doc(db, "players", userId), {
        uid: userId,
        name,
        profilePicUrl: picUrl,
        role: gameMode === "team" ? "team" : "player",
        gameRoomId: gameId,
        joinedAt: serverTimestamp(),
        phase: "lobby",
        chameleon: false,
      });

      await updateDoc(doc(db, "game-room", gameId), {
        players: arrayUnion(userId),
      });

      navigate(`/game-room/${gameId}/${userId}`);
    } catch (err) {
      console.error("Error joining game:", err);
      alert("Failed to join. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="host-modal-overlay">
      <div className="host-modal">
        <button className="host-modal-close" onClick={onClose}>
          ✖
        </button>
        <h2 className="host-title">Join Game</h2>

        <div className="profile-pic-wrapper">
          <label htmlFor="profile-pic">
            <img src={picPreview} alt="Profile" className="profile-pic" />
          </label>
          <input
            id="profile-pic"
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            hidden
          />
        </div>

        <input
          className="host-input"
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="host-submit-btn-wrapper">
          <button
            className="host-submit-btn"
            onClick={handleJoin}
            disabled={!name || picPreview === defaultAvatar || loading}
          >
            {loading ? "Joining..." : "Join Game"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default JoinModal;
