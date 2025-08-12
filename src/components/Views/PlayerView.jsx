// src/components/Views/PlayerView.jsx

import React, { useEffect, useState } from "react";
import { db } from "../../config/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import TopicCard from "../TopicCard/TopicCard";
import ClueBoard from "../ClueBoard/ClueBoard";
import VotingBoard from "../VotingBoard/VotingBoard";
import ResultBoard from "../ResultBoard/ResultBoard";
import ScoreBoard from "../ScoreBoard/ScoreBoard";
import "./PlayerView.css";
import PlayerControls from "../Player/PlayerControls";
import PlayerControlMenu from "../Player/PlayerControlMenu";

const PlayerView = ({ gameData, playerData, topicCard }) => {
  const [keyword, setKeyword] = useState(null);
  const [board, SetBoard] = useState("TopicCard");
  const [playerInfo, setPlayerInfo] = useState([]);

  const {
    gameId,
    currentRound,
    roundsCompleted,
    players,
    rounds,
    phase,
    TopicCardSets,
    scoringRule,
    mode,
    scoreBoard,
  } = gameData;

  useEffect(() => {
    if (phase === "clues") SetBoard("ClueBoard");
    if (phase === "voting") SetBoard("VotingBoard");
    if (phase === "results") SetBoard("ResultBoard");
    if (phase === "scoreboard" || phase === "ended") SetBoard("ScoreBoard");

    const fetchPlayers = async () => {
      if (!players || players.length === 0) return;

      try {
        const promises = players.map(async (userId) => {
          const snap = await getDoc(doc(db, "players", userId));
          if (snap.exists()) {
            const data = snap.data();
            return {
              uid: userId,
              name: data.name || "Unknown",
              profilePicUrl: data.profilePicUrl || "/default-profile.png",
            };
          } else {
            return {
              uid: userId,
              name: "Unknown",
              profilePicUrl: "/default-profile.png",
            };
          }
        });

        const results = await Promise.all(promises);
        const sortedResults = players.map((id) =>
          results.find((r) => r.uid === id)
        );
        setPlayerInfo(sortedResults);
      } catch (error) {
        console.error("Error fetching player data:", error);
      }
    };

    const fetchKeyword = async () => {
      if (phase !== "waiting" && currentRound) {
        const metaDocRef = doc(
          db,
          "game-room",
          gameId,
          currentRound.toString(),
          "meta"
        );
        const metaSnap = await getDoc(metaDocRef);
        if (metaSnap.exists()) {
          const data = metaSnap.data();
          setKeyword(data.keyword);
        }
      }
    };

    fetchKeyword();
    fetchPlayers();
  }, [phase, gameId, currentRound, players]);

  const [copied, setCopied] = useState(false);

  const copyGameIdToClipboard = () => {
    navigator.clipboard
      .writeText(gameId)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000); // auto-hide after 2s
      })
      .catch((err) => console.error("Clipboard error:", err));
  };

  const SubmitClue = async (clue) => {
    const roundIndex = currentRound - 1;
    const clueIndex =
      rounds[roundIndex].clues.length === 0
        ? 0
        : rounds[roundIndex].clues.length - 1;

    if (!rounds[roundIndex].clues[clueIndex]) {
      rounds[roundIndex].clues[clueIndex] = {};
    }

    rounds[roundIndex].clues[clueIndex][playerData.uid] = clue;

    try {
      const gameDocRef = doc(db, "game-room", gameId);
      await updateDoc(gameDocRef, {
        rounds: rounds,
      });
    } catch (error) {
      console.error("Error updating rounds in Firestore:", error);
    }
  };

  const SubmitVote = async (vote) => {
    const roundIndex = currentRound - 1;

    // Ensure the votes object exists
    if (!rounds[roundIndex].votes) {
      rounds[roundIndex].votes = {};
    }

    // Add or update the player's vote
    rounds[roundIndex].votes[playerData.uid] = vote;

    try {
      const gameDocRef = doc(db, "game-room", gameId);
      await updateDoc(gameDocRef, {
        rounds: rounds,
      });
    } catch (error) {
      console.error("Error updating votes in Firestore:", error);
    }
  };

  return (
    <div className="player-view-container">
      {/* Top Left  Game ID */}
      <div className="game-id-container">
        <button className="game-id-bar" onClick={copyGameIdToClipboard}>
          <span className="game-id-label">Game ID:</span>{" "}
          <strong>{gameId}</strong>
        </button>
      </div>

      <PlayerControlMenu
        SetBoard={SetBoard}
        mode={mode}
        phase={phase}
        board={board}
        roundsCompleted={roundsCompleted}
      />
      {/* Main Content */}
      <div className="player-content-wrapper">
        <div className="player-header">
          <h2 className="player-title">The Chameleon Game</h2>
        </div>

        {/* {Main Player Game Area} */}
        <div className="player-main-grid">
          <PlayerControls
            SetBoard={SetBoard}
            mode={mode}
            phase={phase}
            board={board}
            roundsCompleted={roundsCompleted}
          />

          {/* Topic Card */}
          {topicCard && board === "TopicCard" && (
            <div className="topic-card-wrapper">
              <TopicCard topicCard={topicCard} keyword={keyword} />
            </div>
          )}

          {((phase === "clues" && board === "ClueBoard") ||
            board === "ClueBoard") && (
            <div className="clue-board-wrapper">
              <ClueBoard
                playerInfo={playerInfo}
                clues={rounds[currentRound - 1].clues}
                isHost={false}
                uid={playerData.uid}
                clueIndex={
                  rounds[currentRound - 1].clues.length === 0
                    ? 0
                    : rounds[currentRound - 1].clues.length - 1
                }
                SubmitClue={SubmitClue}
              />
            </div>
          )}

          {phase === "voting" && board === "VotingBoard" && (
            <div className="voting-board-wrapper">
              <VotingBoard
                playerInfo={playerInfo}
                votes={rounds[currentRound - 1].votes}
                isHost={false}
                uid={playerData.uid}
                SubmitVote={SubmitVote}
              />
            </div>
          )}

          {phase === "results" && board === "ResultBoard" && (
            <div className="result-board-wraapper">
              <ResultBoard
                round={rounds[currentRound - 1]}
                playerInfo={playerInfo}
                scoringRule={scoringRule}
                topicCard={topicCard}
                uid={playerData.uid}
                isHost={false}
              />
            </div>
          )}

          {((phase === "scoreboard" && board === "ScoreBoard") ||
            board === "ScoreBoard") && (
            <div className="result-board-wraapper">
              <ScoreBoard
                scoreBoard={scoreBoard}
                playerInfo={playerInfo}
                uid={playerData.uid}
                roundsCompleted={roundsCompleted}
                phase={phase}
                winner={gameData.winner}
              />
            </div>
          )}
        </div>
      </div>
      {copied && <div className="copy-toast">Game ID copied!</div>}
    </div>
  );
};

export default PlayerView;
