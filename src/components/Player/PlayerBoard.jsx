import React from "react";
import "./PlayerBoard.css"

const PlayerBoard = ({ mode, playerInfo, ID }) => {
  return (
    <section className="scoreboard-grid">
      <div className="topic-card-title">
        <h2 style={{ margin: 0 }}>
          {mode === "player" ? "Players" : "Teams"} In Game Room
        </h2>
      </div>
      <div className="scoreboard-container">
        <div className="round-header" style={{ fontFamily: '"Permanent Marker", cursive', color: '#327399' }}>Game ID: {ID}</div>

        {playerInfo.length === 0 ? (
          <div className="no-players">No players in the game room.</div>
        ) : (
          <div className="player-grid">
            {playerInfo.map((player) => (
              <div key={player.uid} className="player-cell">
                <img
                  src={player.profilePicUrl}
                  alt={player.name}
                  className="player-avatar"
                />
                <span className="player-name">{player.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default PlayerBoard;
