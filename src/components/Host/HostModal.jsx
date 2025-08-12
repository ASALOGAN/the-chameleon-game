import React, { useState } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { db, storage } from "../../config/firebaseConfig";
import { useNavigate } from "react-router-dom";
import "./HostModal.css";
import defaultAvatar from "../../assets/default-avatar.jpg";

const HostModal = ({ onClose }) => {
  const [name, setName] = useState("");
  const [picFile, setPicFile] = useState(null);
  const [picPreview, setPicPreview] = useState(defaultAvatar);
  const [mode, setMode] = useState("player");
  const [revealType, setRevealType] = useState("auto");
  const [scoringRule, setScoringRule] = useState("default");
  const [clueTimer, setClueTimer] = useState(30);
  const [voteTimer, setVoteTimer] = useState(45);
  const [chameleonTimer, setChameleonTimer] = useState(50);
  const [maxRounds, setMaxRounds] = useState(1); // mandatory, min 1
  const [maxScore, setMaxScore] = useState(""); // optional, min 5 if entered
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPicFile(file);
      setPicPreview(URL.createObjectURL(file));
    }
  };

  const isFormValid = () => {
    const roundsValid = maxRounds >= 1;
    const scoreValid = maxScore === "" || maxScore >= 5;
    return (
      name.trim() &&
      picPreview !== defaultAvatar &&
      roundsValid &&
      scoreValid &&
      !loading
    );
  };

  const handleHostGame = async () => {
    if (!isFormValid()) return;

    setLoading(true);
    try {
      const userId = uuidv4().slice(0, 6).toUpperCase();
      const gameId = uuidv4().slice(0, 5).toUpperCase();

      //   localStorage.setItem("chameleon-game-userid", userId);
      //   localStorage.setItem("chameleon-game-gameid", gameId);

      let picUrl = defaultAvatar;
      if (picFile) {
        const picRef = ref(storage, `chameleon-game/${gameId}_${userId}.jpg`);
        await uploadBytes(picRef, picFile);
        picUrl = await getDownloadURL(picRef);
      }

      const gameDocRef = doc(db, "game-room", gameId);
      const gameDocSnap = await getDoc(gameDocRef);

      if (!gameDocSnap.exists()) {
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

        await setDoc(gameDocRef, {
          hostId: userId,
          mode,
          revealType,
          scoringRule,
          clueTimer,
          voteTimer,
          chameleonTimer,
          maxRounds,
          maxScore: maxScore === "" ? null : maxScore,
          createdAt: serverTimestamp(),
          phase: "lobby",
          currentRound: 0,
          roundsCompleted: 0,
          players: [],
          scoreBoard: {},
          TopicCardSets: topicCardSets,
          usedTopicCardSets: [randomId],
          rounds: [],
          winner: null,
        });
      }

      await setDoc(doc(db, "players", userId), {
        uid: userId,
        name,
        profilePicUrl: picUrl,
        role: "host",
        gameRoomId: gameId,
        joinedAt: serverTimestamp(),
        phase: "lobby",
        chameleon: false,
      });

      navigate(`/game-room/${gameId}/${userId}`);
    } catch (err) {
      console.error("Error hosting game:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="host-modal-overlay">
      <div className="host-modal">
        <button className="host-modal-close" onClick={onClose}>
          ✖
        </button>
        <h2 className="host-title">Host Game Setup</h2>

        <div className="profile-pic-wrapper">
          <label htmlFor="profile-pic">
            <img src={picPreview} alt="Profile" className="profile-pic" />
          </label>
          <input
            id="profile-pic"
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            hidden
          />
        </div>

        <input
          className="host-input"
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="options-row">
          <div className="option-group">
            <p>Game Mode:</p>
            <label>
              <input
                type="radio"
                value="player"
                checked={mode === "player"}
                onChange={() => setMode("player")}
              />
              Player Mode
            </label>
            <label>
              <input
                type="radio"
                value="team"
                checked={mode === "team"}
                onChange={() => setMode("team")}
              />
              Team Mode
            </label>
          </div>

          <div className="option-group">
            <p>Reveal Style:</p>
            <label>
              <input
                type="radio"
                value="auto"
                checked={revealType === "auto"}
                onChange={() => setRevealType("auto")}
              />
              Auto
            </label>
            <label>
              <input
                type="radio"
                value="manual"
                checked={revealType === "manual"}
                onChange={() => setRevealType("manual")}
              />
              Manual
            </label>
          </div>
        </div>

        <div className="checkbox-group">
          <input
            type="checkbox"
            checked={scoringRule === "bonusForMinority"}
            onChange={(e) =>
              setScoringRule(e.target.checked ? "bonusForMinority" : "default")
            }
          />
          <span>Award point even when not in majority</span>
        </div>

        <div className="timer-grid">
          <div>
            <label>Clue Timer</label>
            <input
              type="number"
              min="10"
              value={clueTimer}
              onChange={(e) => setClueTimer(Number(e.target.value))}
            />
          </div>
          <div>
            <label>Vote Timer</label>
            <input
              type="number"
              min="10"
              value={voteTimer}
              onChange={(e) => setVoteTimer(Number(e.target.value))}
            />
          </div>
          <div>
            <label>Chameleon Guess</label>
            <input
              type="number"
              min="10"
              value={chameleonTimer}
              onChange={(e) => setChameleonTimer(Number(e.target.value))}
            />
          </div>
        </div>

        {/* NEW — Rounds & Score Inputs */}
        <div className="timer-grid">
          <div>
            <label>Max Rounds (Required)</label>
            <input
              type="number"
              min="1"
              value={maxRounds}
              onChange={(e) =>
                setMaxRounds(Math.max(1, Number(e.target.value) || 1))
              }
            />
          </div>
          <div>
            <label>Max Score (Optional, min 5)</label>
            <input
              type="number"
              min="5"
              value={maxScore}
              onChange={(e) => {
                const val = e.target.value;
                setMaxScore(val === "" ? "" : Math.max(5, Number(val)));
              }}
            />
          </div>
        </div>

        <div className="host-submit-btn-wrapper">
          <button
            className="host-submit-btn"
            onClick={handleHostGame}
            disabled={!isFormValid()}
          >
            {loading ? "Hosting..." : "Host Game"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HostModal;
