// src/components/Player/PlayerControls.jsx

import React from "react";

const ChameleonControls = ({
  SetBoard,
  phase,
  board,
  isChameleon,
  round,
  selectedWord,
  onChameleonGuess,
  roundsCompleted,
}) => {
  return (
    <>
      {/* Desktop Buttons (left column) */}
      <div className="player-controls player-desktop-only">
        <div className="host-header-button">
          <h2 className="host-title-button">{"The Chameleon"}</h2>
        </div>
        {board !== "TopicCard" && (
          <button onClick={() => SetBoard("TopicCard")}>Topic</button>
        )}

        {roundsCompleted > 0 && board !== "ScoreBoard" && (
          <button onClick={() => SetBoard("ScoreBoard")}>Score Board</button>
        )}

        {phase === "results" && board !== "ResultBoard" && (
          <button onClick={() => SetBoard("ResultBoard")}>Result Board</button>
        )}

        {isChameleon && !round?.chameleonGuess && selectedWord && (
          <button
            className="submit-guess-btn"
            disabled={!selectedWord}
            onClick={() => onChameleonGuess && onChameleonGuess()}
          >
            Submit Guess
          </button>
        )}

        {(phase === "clues" || phase === "waiting" || phase === "results") &&
          board !== "ClueBoard" && (
            <button onClick={() => SetBoard("ClueBoard")}>Clue</button>
          )}

        {phase === "voting" && (
          <button onClick={() => SetBoard("VotingBoard")}>Voting</button>
        )}
      </div>
    </>
  );
};

export default ChameleonControls;
