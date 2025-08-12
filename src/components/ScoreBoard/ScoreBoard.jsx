import React from "react";
import "./ScoreBoard.css";

const ScoreBoard = ({
  scoreBoard,
  playerInfo,
  uid,
  roundsCompleted,
  phase,
  winner,
}) => {
  return (
    <section className="scoreboard-grid">
      <div className="topic-card-title">
        <h2 style={{ margin: 0 }}>Score Board</h2>
      </div>
      <div className="scoreboard-container">
        <table className="scoreboard-table">
          <thead>
            <tr>
              <th colSpan="2" className="round-header">
                {phase === "ended"
                  ? "Final Scores"
                  : `Round ${roundsCompleted}`}
              </th>
            </tr>
            <tr>
              <th>Player</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {playerInfo.map((player) => {
              const isCurrent = player.uid === uid;
              const isWinner = phase === "ended" && winner.includes(player.uid);
              return (
                <tr
                  key={player.uid}
                  className={`${isCurrent ? "current-player" : ""} ${
                    isWinner ? "winner-player" : ""
                  }`}
                >
                  <td className="player-cell">
                    <img
                      src={player.profilePicUrl}
                      alt={player.name}
                      className="player-avatar"
                    />
                    <span className="player-name">{player.name}</span>
                  </td>
                  <td className="score-cell">{scoreBoard[player.uid] ?? 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ScoreBoard;
