// src/components/GameRoom/HostView.jsx
import React, { useEffect, useState } from "react";
import {
  arrayUnion,
  doc,
  getDoc,
  deleteDoc,
  updateDoc,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import "./HostView.css";
import TopicCard from "../TopicCard/TopicCard";
import HostControls from "../Host/HostControls";
import ClueBoard from "../ClueBoard/ClueBoard";
import VotingBoard from "../VotingBoard/VotingBoard";
import ResultBoard from "../ResultBoard/ResultBoard";
import ScoreBoard from "../ScoreBoard/ScoreBoard";
import PlayerBoard from "../Player/PlayerBoard";

const HostView = ({ gameData, playerData, topicCard }) => {
  const [playerInfo, setPlayerInfo] = useState([]);
  const [board, SetBoard] = useState("TopicCard");

  const {
    gameId,
    currentRound,
    roundsCompleted,
    players,
    rounds,
    phase,
    usedTopicCardSets,
    TopicCardSets,
    scoringRule,
    isRoundCompleted,
    scoreBoard,
    mode,
    maxRounds,
    maxScore,
  } = gameData;

  const gameDocRef = doc(db, "game-room", gameId);

  // On initial room creation, set phase to "waiting"
  useEffect(() => {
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
        // Ensure correct order
        const sortedResults = players.map((id) =>
          results.find((r) => r.uid === id)
        );
        setPlayerInfo(sortedResults);
      } catch (error) {
        console.error("Error fetching player data:", error);
      }
    };

    if (players && players.length !== 0) fetchPlayers();

    if (phase === "clues") SetBoard("ClueBoard");
    if (phase === "voting") {
      const allVoted =
        Object.keys(rounds[currentRound - 1].votes || {}).length ===
        players.length;
      if (allVoted) handleVotingResults(rounds[currentRound - 1].votes);
      if (!allVoted) SetBoard("VotingBoard");
    }
    if (phase === "results") SetBoard("ResultBoard");
    if (phase === "scoreboard" || phase === "ended") SetBoard("ScoreBoard");

    const shouldSetup =
      phase === "lobby" &&
      currentRound === 0 &&
      roundsCompleted === 0 &&
      players.length === 0;

    if (!shouldSetup) return;

    const phaseChange = async () => {
      await updateDoc(gameDocRef, { phase: "waiting" });
    };

    phaseChange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentRound, roundsCompleted, players]);

  // Start Game
  const handleStartGame = async () => {
    if (players.length < 3) {
      alert("Need at least 3 players to start.");
      return;
    }

    if (!topicCard || !topicCard.words?.length) {
      alert("Topic card not loaded.");
      return;
    }

    const roundNumber = 1;

    // Pick Chameleon and Keyword
    const randomPlayer = players[Math.floor(Math.random() * players.length)];
    const chameleonId = randomPlayer;
    const keyword =
      topicCard.words[Math.floor(Math.random() * topicCard.words.length)];

    // Reset chameleon status for all
    await Promise.all(
      players.map((userId) =>
        updateDoc(doc(db, "players", userId), {
          chameleon: userId === chameleonId,
        })
      )
    );

    const roundData = {
      roundNumber,
      TopicCardId: usedTopicCardSets.at(-1),
      TopicCardCategory: topicCard.category,
      startedAt: Timestamp.now(),
      endedAt: null,
      score: {},
      clues: [],
      votes: {},
    };

    await updateDoc(gameDocRef, {
      phase: "ongoing",
      currentRound: roundNumber,
      rounds: arrayUnion(roundData),
    });

    await setDoc(doc(db, "game-room", gameId, roundNumber.toString(), "meta"), {
      chameleonId,
      keyword,
      startedAt: Timestamp.now(),
    });
  };

  // Start Clue Phase
  const handleStartClue = async () => {
    await updateDoc(gameDocRef, { phase: "clues" });
    if (!players || players.length === 0) return;
    SetBoard("ClueBoard");
  };

  // Start Voting Phase
  const handleStartVoting = async () => {
    await updateDoc(gameDocRef, { phase: "voting" });
    SetBoard("VotingBoard");
  };

  const handleVotingResults = async (votes) => {
    try {
      // 1. Count votes & determine max votes + tie
      const voteCounts = {};
      let maxVotes = 0;
      let votedOutPlayer = null;
      let tiedPlayers = [];

      Object.values(votes).forEach((votedId) => {
        voteCounts[votedId] = (voteCounts[votedId] || 0) + 1;
        const count = voteCounts[votedId];

        if (count > maxVotes) {
          maxVotes = count;
          votedOutPlayer = votedId;
          tiedPlayers = [votedId];
        } else if (count === maxVotes) {
          tiedPlayers.push(votedId);
        }
      });

      const isTie = tiedPlayers.length > 1;

      // 2. Fetch meta data
      const metaDocRef = doc(
        db,
        "game-room",
        gameId,
        currentRound.toString(),
        "meta"
      );
      const metaSnap = await getDoc(metaDocRef);

      if (!metaSnap.exists()) return;

      const { chameleonId, keyword } = metaSnap.data();

      // Store round meta
      const roundData = rounds[currentRound - 1];
      roundData.chameleonId = chameleonId;
      roundData.isTie = isTie;
      roundData.keyword = keyword;

      // 3. Handle scenarios
      if (!isTie && votedOutPlayer === chameleonId) {
        // ✅ Scenario 1: Chameleon caught (scores assigned after guess phase)
        roundData.chameleonCaught = true;
        roundData.votedOut = votedOutPlayer;
      } else {
        // 🟥 Scenario 2 & 3: Chameleon not caught or Tie
        const scores = calculateScores({
          scoringRule,
          chameleonId,
          votes,
          players,
        });

        if (!isTie) {
          roundData.votedOut = votedOutPlayer;
        }

        roundData.chameleonCaught = false;
        roundData.score = scores;
      }

      // 4. Save results
      await updateDoc(gameDocRef, { rounds, phase: "results" });
    } catch (error) {
      console.error("Error processing voting results:", error);
    }
  };

  // 🔹 Helper to calculate scores
  const calculateScores = ({ scoringRule, chameleonId, votes, players }) => {
    const scores = {};

    if (scoringRule === "bonusForMinority") {
      scores[chameleonId] = 2;

      for (const voterId in votes) {
        if (voterId !== chameleonId) {
          scores[voterId] = votes[voterId] === chameleonId ? 1 : 0;
        }
      }

      players.forEach((playerId) => {
        if (!(playerId in scores)) scores[playerId] = 0;
      });
    } else {
      players.forEach((playerId) => {
        scores[playerId] = playerId === chameleonId ? 2 : 0;
      });
    }

    return scores;
  };

  // Show Score Board
  const handleShowScore = async () => {
    const round = gameData.rounds[currentRound - 1];
    const scoreBoard = gameData.scoreBoard;
    const { isTie, chameleonId, votedOut, keyword, chameleonGuess } = round;

    const chameleonCaught = !isTie && votedOut === chameleonId;

    if (chameleonCaught) {
      if (keyword === chameleonGuess) {
        players.forEach((player) => {
          round.score[player] = player === chameleonId ? 1 : 0;
        });
      } else {
        players.forEach((player) => {
          round.score[player] = player === chameleonId ? 0 : 2;
        });
      }
    }

    players.forEach((player) => {
      if (!(player in scoreBoard)) {
        scoreBoard[player] = 0;
      }
      scoreBoard[player] += round.score[player];
    });

    round.endedAt = Timestamp.now();
    gameData.phase = "scoreboard";
    if (currentRound - 1 === roundsCompleted) {
      gameData.roundsCompleted += 1;
    }
    gameData.isRoundCompleted = true;

    // Check if game should end
    let isGameOver = false;

    // Condition 1: Reached max rounds
    if (maxRounds && roundsCompleted >= maxRounds) isGameOver = true;

    // Condition 2: Someone reached max socre
    if (maxScore) {
      for (const score of Object.values(scoreBoard)) {
        if (score >= maxScore) {
          isGameOver = true;
          break;
        }
      }
    }

    // Determine winner if game over
    if (isGameOver) {
      const highestScore = Math.max(...Object.values(scoreBoard));
      const winners = Object.keys(scoreBoard).filter(
        (p) => scoreBoard[p] === highestScore
      );

      // winner = winners.length === 1 ? winners[0] : winners; // Handle tie
      gameData.phase = "ended";
      gameData.winner = winners;
    }

    await updateDoc(gameDocRef, gameData);
    SetBoard("ScoreBoard");
  };

  // Start Next Round
  const handleNextRound = async () => {
    await Promise.all(
      players.map((userId) =>
        updateDoc(doc(db, "players", userId), {
          chameleon: userId === rounds[currentRound - 1].chameleonId,
        })
      )
    );
    const nextRound = currentRound + 1;
    const newCardSet = TopicCardSets.find(
      (set) => !usedTopicCardSets.includes(set)
    );
    if (!newCardSet) return alert("No more topic cards left.");

    const updatedCardSets = [...usedTopicCardSets, newCardSet];
    const cardRef = doc(db, "topic-cards", newCardSet);
    const cardSnap = await getDoc(cardRef);
    const newCard = cardSnap.data();
    const keyword =
      newCard.words[Math.floor(Math.random() * newCard.words.length)];
    const randomPlayer = players[Math.floor(Math.random() * players.length)];
    const chameleonId = randomPlayer;

    const newRound = {
      roundNumber: roundsCompleted + 1,
      TopicCardId: updatedCardSets.at(-1),
      TopicCardCategory: newCard.category,
      startedAt: Timestamp.now(),
      endedAt: null,
      score: {},
      clues: [],
      votes: {},
    };

    await updateDoc(gameDocRef, {
      currentRound: nextRound,
      rounds: [...rounds, newRound],
      phase: "ongoing",
      usedTopicCardSets: updatedCardSets,
      isRoundCompleted: false,
    });

    await setDoc(doc(db, "game-room", gameId, nextRound.toString(), "meta"), {
      chameleonId: chameleonId,
      keyword,
      startedAt: new Date(),
    });

    await Promise.all(
      players.map((userId) =>
        updateDoc(doc(db, "players", userId), {
          chameleon: userId === chameleonId,
        })
      )
    );

    SetBoard("TopicCard");
  };

  // Reset Game
  const handleResetGame = async () => {
    const topicCardSets = [
      "animals_in01",
      "produce_in01",
      "countries_in01",
      "sports_in01",
      "professions_in01",
      "landmarks_in01",
      "food_in01",
      "cartoons_in01",
      "vehicles_global01",
      "techgadgets_global01",
      "movies_global_in01",
      "celebrities_global_in01",
      "household_in_global01",
      "superheroes_global_in01",
      "mythicalcreatures_global_in01",
      "bodyparts_global_in01",
      "festivals_global_in01",
      "harrypotter_theme01",
      "classroomitems_global_in01",
      "filmgenres_global_in01",
    ];
    const randomId =
      topicCardSets[Math.floor(Math.random() * topicCardSets.length)];

    for (let i = 1; i <= rounds.length; i++) {
      await deleteDoc(doc(db, "game-room", gameId, i.toString(), "meta"));
    }
    await updateDoc(gameDocRef, {
      phase: "waiting",
      currentRound: 0,
      isRoundCompleted: false,
      rounds: [],
      roundsCompleted: 0,
      usedTopicCardSets: [randomId],
      scoreBoard: {},
    });

    await Promise.all(
      players.map((userId) =>
        updateDoc(doc(db, "players", userId), {
          chameleon: false,
        })
      )
    );

    SetBoard("TopicCard");
  };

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

  if (!gameData || !playerData) {
    return <p className="host-view">Loading game data...</p>;
  }

  return (
    <div className="host-view-container">
      {/* Top Left Game ID */}
      <div className="game-id-container">
        <button className="game-id-bar" onClick={copyGameIdToClipboard}>
          <span className="game-id-label">Game ID:</span>{" "}
          <strong>{gameId}</strong>
        </button>
      </div>

      {/* {Main Content} */}
      <div className="host-content-wrapper">
        {/* Title */}
        <div className="host-header">
          <h2 className="host-title">The Chameleon Game</h2>
        </div>

        {/* Main Game Area */}
        <div className="host-main-grid">
          <HostControls
            phase={phase}
            players={players}
            currentRound={currentRound}
            board={board}
            mode={mode}
            SetBoard={SetBoard}
            roundsCompleted={roundsCompleted}
            clues={rounds[currentRound - 1]?.clues}
            clueIndex={
              rounds[currentRound - 1]?.clues.length === 0
                ? 0
                : rounds[currentRound - 1]?.clues.length - 1
            }
            chameleonGuess={rounds[currentRound - 1]?.chameleonGuess}
            hasScore={
              Object.keys(rounds[currentRound - 1]?.score || {}).length > 0
            }
            isRoundCompleted={isRoundCompleted}
            onStartGame={handleStartGame}
            onStartClue={handleStartClue}
            onStartVoting={handleStartVoting}
            onShowScore={handleShowScore}
            onNextRound={handleNextRound}
            onResetGame={handleResetGame}
          />

          {/* Topic Card */}
          {topicCard && board === "TopicCard" && (
            <div className="topic-card-wrapper">
              <TopicCard topicCard={topicCard} />
            </div>
          )}

          {/* Clue Board */}
          {board === "ClueBoard" && (
            <div className="clue-board-wrapper">
              <ClueBoard
                playerInfo={playerInfo}
                clues={rounds[currentRound - 1]?.clues}
                isHost={true}
                uid={playerData.uid}
                clueIndex={
                  rounds[currentRound - 1]?.clues.length === 0
                    ? 0
                    : rounds[currentRound - 1]?.clues.length - 1
                }
              />
            </div>
          )}

          {board === "VotingBoard" && (
            <div className="voting-board-wrapper">
              <VotingBoard
                playerInfo={playerInfo}
                votes={rounds[currentRound - 1].votes}
                isHost={true}
                uid={playerData.uid}
              />
            </div>
          )}

          {board === "ResultBoard" && (
            <div className="result-board-wraapper">
              <ResultBoard
                round={rounds[currentRound - 1]}
                playerInfo={playerInfo}
                scoringRule={scoringRule}
                topicCard={topicCard}
                uid={playerData.uid}
                isHost={true}
              />
            </div>
          )}

          {board === "ScoreBoard" && (
            <div className="result-board-wraapper">
              <ScoreBoard
                scoreBoard={scoreBoard}
                playerInfo={playerInfo}
                roundsCompleted={roundsCompleted}
                phase={phase}
                winner={gameData.winner}
              />
            </div>
          )}

          {board === "PlayerBoard" && (
            <PlayerBoard mode={mode} playerInfo={playerInfo} ID={gameId} />
          )}
        </div>
      </div>
      {copied && <div className="copy-toast">Game ID copied!</div>}
    </div>
  );
};

export default HostView;
