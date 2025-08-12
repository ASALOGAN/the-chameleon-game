// src/components/ClueBoard/ClueBoard.jsx

import React, { useEffect, useState } from "react";
import "./ClueBoard.css";

const ClueBoard = ({
  playerInfo,
  clues,
  isHost,
  uid,
  clueIndex,
  SubmitClue,
}) => {
  const [revealedIndexes, setRevealedIndexes] = useState([]);
  const [clueInput, setClueInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Reveal player clues one-by-one in order
  useEffect(() => {
    if (!playerInfo || !clues?.[clueIndex]) return;

    const revealInOrder = async () => {
      for (let i = 0; i < playerInfo.length; i++) {
        const playerId = playerInfo[i].uid;

        while (!clues[clueIndex][playerId]) {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }

        setRevealedIndexes((prev) => [...prev, i]);
        await new Promise((resolve) => setTimeout(resolve, 800));
      }
    };

    revealInOrder();
  }, [clues, clueIndex, playerInfo, isHost]);

  // Submit player clue
  const handleSubmitClue = async () => {
    if (!clueInput.trim()) return;

    setSubmitting(true);
    try {
      SubmitClue(clueInput);
      setClueInput("");
    } catch (err) {
      console.error("Error submitting clue:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Renders each player card with optional clue
  const renderPlayerCards = () =>
    playerInfo.slice(0, 8).map((player, index) => {
      const clue = clues?.[clueIndex]?.[player.uid];
      const isRevealed = revealedIndexes.includes(index);

      return (
        <div key={player.uid} className="player-card">
          <div className={`player-card-inner ${isRevealed ? "flipped" : ""}`}>
            {/* FRONT side */}
            <div className="card-front">
              <img
                src={player.profilePicUrl}
                alt={player.name}
                className="player-profile-pic"
              />
              <p className="player-name">{player.name}</p>
            </div>

            {/* BACK side */}
            <div className="card-back">
              <div className="revealed-clue">{clue}</div>
            </div>
          </div>
        </div>
      );
    });

  return (
    <section className="clue-board-grid">
      <div className="topic-card-title">
        <h2 style={{ margin: 0 }}>Clue Board</h2>
      </div>

      {isHost ? (
        <div className="player-cards-grid">{renderPlayerCards()}</div>
      ) : clues?.[clueIndex]?.[uid] ? (
        <div className="player-cards-grid">{renderPlayerCards()}</div>
      ) : (
        <div className="clue-input-container">
          <input
            type="text"
            placeholder="Enter your clue"
            value={clueInput}
            onChange={(e) => setClueInput(e.target.value)}
            className="clue-input"
          />
          <button
            onClick={handleSubmitClue}
            className="submit-clue-btn"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Clue"}
          </button>
        </div>
      )}
    </section>
  );
};

export default ClueBoard;
