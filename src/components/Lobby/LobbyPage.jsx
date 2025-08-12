// src/components/Lobby/LobbyPage.jsx
import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import JoinModal from "../Join/JoinModal";
import HostModal from "../Host/HostModal";
import "./LobbyPage.css";

const LobbyPage = () => {
  const [showHostModal, setShowHostModal] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [validGameId, setValidGameId] = useState("");

  //   const navigate = useNavigate();

  const handleJoinGame = async () => {
    const trimmedCode = joinCode.trim().toUpperCase();
    if (!trimmedCode) return alert("Please enter a game code.");

    try {
      const gameDoc = await getDoc(doc(db, "game-room", trimmedCode));
      if (gameDoc.exists()) {
        setValidGameId(trimmedCode);
        setShowJoinModal(true); // Open modal for player info
      } else {
        alert("Game not found. Please check the code.");
      }
    } catch (error) {
      console.error("Error checking game:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="lobby-container">
      <div className="lobby-box">
        <h1 className="lobby-title">The Chameleon Game Lobby</h1>

        <button className="host-button" onClick={() => setShowHostModal(true)}>
          Host Game
        </button>

        <div className="join-section">
          <h2 className="join-title">Join a Game</h2>
          <div className="join-row">
            <input
              type="text"
              placeholder="Enter Game Code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              className="join-input"
            />
            <button className="join-button" onClick={handleJoinGame}>
              Join Game
            </button>
          </div>
        </div>
      </div>

      {showHostModal && <HostModal onClose={() => setShowHostModal(false)} />}
      {showJoinModal && (
        <JoinModal
          gameId={validGameId}
          onClose={() => {
            setShowJoinModal(false);
            setValidGameId("");
          }}
        />
      )}
    </div>
  );
};

export default LobbyPage;
