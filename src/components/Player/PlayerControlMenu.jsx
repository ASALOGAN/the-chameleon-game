// src/components/Player/PlayerControlMenu.jsx

import React, { useState } from "react";
import "./PlayerControlMenu.css";

const PlayerControlMenu = ({
  SetBoard,
  mode,
  phase,
  board,
  roundsCompleted,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="mobile-only top-right-menu">
      <button
        className="hamburger-toggle"
        onClick={() => setShowMenu((prev) => !prev)}
      >
        ☰
      </button>

      {showMenu && (
        <div className="hamburger-menu">
          <div className="host-header-button">
            <h2 className="host-title-button">
              {mode === "player"
                ? "The Player"
                : mode === "team"
                ? "The Team"
                : "The Chameleon"}
            </h2>
          </div>
          {board !== "TopicCard" && (
            <button
              onClick={() => {
                SetBoard("TopicCard");
                setShowMenu(false);
              }}
            >
              Topic
            </button>
          )}

          {roundsCompleted > 0 && board !== "ScoreBoard" && (
            <button
              onClick={() => {
                SetBoard("ScoreBoard");
                setShowMenu(false);
              }}
            >
              Score Board
            </button>
          )}

          {phase === "results" && board !== "ResultBoard" && (
            <button
              onClick={() => {
                SetBoard("ResultBoard");
                setShowMenu(false);
              }}
            >
              Result Board
            </button>
          )}

          {(phase === "clues" || phase === "waiting" || phase === "results") &&
            board !== "ClueBoard" && (
              <button
                onClick={() => {
                  SetBoard("ClueBoard");
                  setShowMenu(false);
                }}
              >
                Clue
              </button>
            )}

          {phase === "voting" && (
            <button
              onClick={() => {
                SetBoard("VotingBoard");
                setShowMenu(false);
              }}
            >
              Voting
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PlayerControlMenu;
