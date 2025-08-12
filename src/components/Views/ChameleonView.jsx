import React, { useState, useEffect, useRef } from "react";
import { db } from "../../config/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import TopicCard from "../TopicCard/TopicCard";
import ClueBoard from "../ClueBoard/ClueBoard";
import VotingBoard from "../VotingBoard/VotingBoard";
import ScoreBoard from "../ScoreBoard/ScoreBoard";
import ResultBoard from "../ResultBoard/ResultBoard";
import ChameleonControls from "../Chameleon/ChameleonControl";
import PlayerControlMenu from "../Player/PlayerControlMenu";
import "./ChameleonView.css";
import GameCard from "../../assets/GameCard.png";
import chemgif from "../../assets/chameleon.gif";

const ChameleonView = ({ gameData, playerData, topicCard }) => {
  const [board, SetBoard] = useState("TopicCard");
  const [playerInfo, setPlayerInfo] = useState([]);
  const [selectedWord, setSelectedWord] = useState("");
  const [chameleonPos, setChameleonPos] = useState({ top: 0, left: 0 });
  const viewRef = useRef(null);
  const wrapperRef = useRef(null);

  const {
    gameId,
    currentRound,
    phase,
    rounds,
    players,
    scoringRule,
    scoreBoard,
    roundsCompleted,
  } = gameData;

  const gameDocRef = doc(db, "game-room", gameId);

  // Function to get a random position for the chameleon
  const getRandomPosition = (allowInsideWrapper) => {
    // If the view reference is not available, return default position
    if (!viewRef.current) return { top: 0, left: 0 };

    // Get the dimensions of the view
    const viewRect = viewRef.current.getBoundingClientRect();
    let wrapperRect = null;

    // Get the dimensions of the wrapper if available
    if (wrapperRef.current) {
      wrapperRect = wrapperRef.current.getBoundingClientRect();
    }

    let top, left;
    let tries = 0;
    do {
      // Randomly calculate top and left positions within the view, accounting for the gif size
      top = Math.random() * (viewRect.height - 80); // 80px ~ gif height
      left = Math.random() * (viewRect.width - 80);
      tries++;

      // If no wrapper dimensions, exit loop
      if (!wrapperRect) break;

      // Check if the calculated position is inside the wrapper
      const insideWrapper =
        top > wrapperRect.top - viewRect.top &&
        top < wrapperRect.bottom - viewRect.top - 60 &&
        left > wrapperRect.left - viewRect.left &&
        left < wrapperRect.right - viewRect.left - 60;

      // If the position is not inside the wrapper or if allowed, exit loop
      if (!insideWrapper || (allowInsideWrapper && Math.random() < 0.25)) {
        break;
      }
    } while (tries < 50); // Limit the number of tries to 50

    // Return the calculated position
    return { top, left };
  };

  // Effect to move the chameleon at regular intervals
  useEffect(() => {
    const moveChameleon = () => {
      // Allow the chameleon to move inside the wrapper only if the phase is ongoing
      const allowInside = phase === "ongoing";
      // Set a new random position for the chameleon
      setChameleonPos(getRandomPosition(allowInside));
    };

    // Move the chameleon immediately
    moveChameleon();
    // Set an interval to move the chameleon every 3 seconds
    const interval = setInterval(moveChameleon, 3000);

    // Cleanup function to clear the interval when the component unmounts or phase changes
    return () => clearInterval(interval);
  }, [phase]); // Dependency array to rerun the effect when phase changes

  useEffect(() => {
    if (phase === "ongoing") SetBoard("GameCard");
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
      await updateDoc(gameDocRef, { rounds });
    } catch (error) {
      console.error("Error updating rounds in Firestore:", error);
    }
  };

  const SubmitVote = async (vote) => {
    const roundIndex = currentRound - 1;
    if (!rounds[roundIndex].votes) {
      rounds[roundIndex].votes = {};
    }
    rounds[roundIndex].votes[playerData.uid] = vote;
    try {
      await updateDoc(gameDocRef, { rounds });
    } catch (error) {
      console.error("Error updating votes in Firestore:", error);
    }
  };

  const onChameleonGuess = async () => {
    rounds[currentRound - 1].chameleonGuess = selectedWord;
    try {
      await updateDoc(gameDocRef, { rounds });
    } catch (error) {
      console.error("Error updating chameleon guess in Firestore:", error);
    }
  };

  return (
    <div
      ref={viewRef}
      className="chameleon-view-container"
      style={{ position: "relative" }}
    >
      {/* Sneaky Chameleon Easter Egg */}
      <img
        src={chemgif}
        alt="Sneaky Chameleon"
        style={{
          position: "absolute",
          top: chameleonPos.top,
          left: chameleonPos.left,
          width: "60px",
          height: "auto",
          pointerEvents: "none",
          transition: "top 0.8s ease, left 0.8s ease",
          zIndex: 9999,
        }}
      />

      {/* Top Left Game ID */}
      <div className="game-id-container">
        <button className="game-id-bar" onClick={copyGameIdToClipboard}>
          <span className="game-id-label">Game ID:</span>{" "}
          <strong>{gameId}</strong>
        </button>
      </div>

      <PlayerControlMenu
        SetBoard={SetBoard}
        mode={"chameleon"}
        phase={phase}
        board={board}
        roundsCompleted={roundsCompleted}
      />

      <div ref={wrapperRef} className="chameleon-content-wrapper">
        <div className="player-header">
          <h2 className="player-title">The Chameleon Game</h2>
        </div>

        <div className="player-main-grid">
          <ChameleonControls
            SetBoard={SetBoard}
            phase={phase}
            board={board}
            isChameleon={true}
            round={rounds[currentRound - 1]}
            selectedWord={selectedWord}
            onChameleonGuess={onChameleonGuess}
            roundsCompleted={roundsCompleted}
          />

          {topicCard && board === "TopicCard" && (
            <div className="topic-card-wrapper">
              <TopicCard topicCard={topicCard} />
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
                setSelectedWord={setSelectedWord}
                selectedWord={selectedWord}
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

          {board === "GameCard" && (
            <div className="topic-card-wrapper">
              <section className="topic-card-grid">
                <div className="game-card">
                  <img
                    src={GameCard}
                    alt="Game Card"
                    className="game-card-image"
                  />
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
      {copied && <div className="copy-toast">Game ID copied!</div>}
    </div>
  );
};

export default ChameleonView;
