// src/components/Host/HostControls.jsx
import React from "react";
import "./HostControls.css";

const HostControls = ({
  phase,
  players,
  // eslint-disable-next-line no-unused-vars
  currentRound,
  board,
  mode,
  SetBoard,
  roundsCompleted,
  clues,
  clueIndex,
  chameleonGuess,
  hasScore,
  isRoundCompleted,
  onStartGame,
  onStartClue,
  onStartVoting,
  onShowScore,
  onNextRound,
  onResetGame,
}) => {
  return (
    <div className="host-controls">
      <div className="host-header-button">
        <h2 className="host-title-button">The Host</h2>
      </div>
      {phase === "waiting" && (
        <>
          <button onClick={onStartGame} disabled={players.length < 3}>
            Start Game
          </button>
          {board !== "PlayerBoard" && (
            <button onClick={() => SetBoard("PlayerBoard")}>
              {mode === "player" ? "Players" : "Teams"}
            </button>
          )}
        </>
      )}

      {board !== "TopicCard" && (
        <button onClick={() => SetBoard("TopicCard")}>Topic</button>
      )}

      {phase === "results" && board !== "ResultBoard" && (
        <button onClick={() => SetBoard("ResultBoard")}>Result Board</button>
      )}

      {(phase === "clues" || phase === "waiting" || phase === "results") &&
        board !== "ClueBoard" && (
          <button onClick={() => SetBoard("ClueBoard")}>Clue</button>
        )}

      {roundsCompleted > 0 && board !== "ScoreBoard" && (
        <button onClick={() => SetBoard("ScoreBoard")}>Score Board</button>
      )}

      {phase === "ongoing" && <button onClick={onStartClue}>Start Clue</button>}

      {phase === "clues" &&
        players.every(
          (player) => clues[clueIndex] && clues[clueIndex][player]
        ) && <button onClick={onStartVoting}>Start Voting</button>}

      {phase === "voting" && (
        <button onClick={() => SetBoard("VotingBoard")}>Voting</button>
      )}

      {phase === "results" && board === "ResultBoard" && (
        <button onClick={onShowScore} disabled={!hasScore && !chameleonGuess}>
          Set Score Board
        </button>
      )}

      {phase !== "waiting" && phase !== "ended" && (
        <button onClick={onNextRound} disabled={!isRoundCompleted}>
          Next Round
        </button>
      )}

      <button onClick={onResetGame}>Reset Game</button>
    </div>
  );
};

export default HostControls;
