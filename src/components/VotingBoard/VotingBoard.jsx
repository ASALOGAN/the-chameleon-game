import React, { useEffect, useState } from "react";
import "./VotingBoard.css";

const VotingBoard = ({ playerInfo, votes, isHost, uid, SubmitVote }) => {
  const [selectedVote, setSelectedVote] = useState("");
  const [flippedCards, setFlippedCards] = useState({}); // Track which cards are flipped

  useEffect(() => {
    // Delay to allow animation to play AFTER initial render
    const timeout = setTimeout(() => {
      const newFlips = {};
      playerInfo.forEach((player) => {
        if (votes[player.uid]) {
          newFlips[player.uid] = true;
        }
      });
      setFlippedCards(newFlips);
    }, 100); // 100ms delay to allow first paint

    return () => clearTimeout(timeout);
  }, [votes, playerInfo]);

  const handleVoteSubmit = () => {
    if (selectedVote) SubmitVote(selectedVote);
  };

  const renderVotingCards = () =>
    playerInfo.slice(0, 8).map((player) => {
      const votedUid = votes[player.uid];
      const isFlipped = flippedCards[player.uid];

      const votedPlayer = playerInfo.find((p) => p.uid === votedUid);

      return (
        <div key={player.uid} className="voter-card">
          <div className={`voter-card-inner ${isFlipped ? "flipped" : ""}`}>
            {/* FRONT */}
            <div className="voter-card-front">
              <img
                src={player.profilePicUrl}
                alt={player.name}
                className="player-profile-pic"
              />
              <p className="player-name">{player.name}</p>
            </div>

            {/* BACK */}
            <div className="voter-card-back">
              <div className="revealed-voter">
                {votedPlayer
                  ? <><strong>{player.name}</strong> voted <strong>{votedPlayer.name}</strong></>
                  : <><strong>{player.name}</strong> has voted</>}
              </div>
            </div>
          </div>
        </div>
      );
    });

  const hasVoted = votes[uid] !== undefined;

  return (
    <section className="voting-board-grid">
      <div className="voting-card-title">
        <h2 style={{ margin: 0 }}>Voting Board</h2>
      </div>

      {isHost || hasVoted ? (
        <div className="voting-cards-grid">{renderVotingCards()}</div>
      ) : (
        <div className="vote-input-container">
          <select
            className="vote-select"
            value={selectedVote}
            onChange={(e) => setSelectedVote(e.target.value)}
          >
            <option value="" disabled>
              Select a player to vote
            </option>
            {playerInfo
              .filter((player) => player.uid !== uid)
              .map((player) => (
                <option key={player.uid} value={player.uid}>
                  {player.name}
                </option>
              ))}
          </select>

          <button
            onClick={handleVoteSubmit}
            className="submit-vote-btn"
            disabled={!selectedVote}
          >
            Submit Vote
          </button>
        </div>
      )}
    </section>
  );
};

export default VotingBoard;
