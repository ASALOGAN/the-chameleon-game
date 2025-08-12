// src/components/GameRoom/GameRoom.jsx

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, onSnapshot, getDoc } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";

import HostView from "../Views/HostView";
import PlayerView from "../Views/PlayerView";
import ChameleonView from "../Views/ChameleonView";
import "./GameRoom.css";

const GameRoom = () => {
  const { gameId, userId } = useParams();
  const navigate = useNavigate();

  const [gameData, setGameData] = useState(null);
  const [playerData, setPlayerData] = useState(null);
  const [topicCard, setTopicCard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const gameRef = doc(db, "game-room", gameId);
    const playerRef = doc(db, "players", userId);

    // Force loading for at least 5 seconds
    const minLoadingTime = new Promise((resolve) => setTimeout(resolve, 3000));

    const gamePromise = new Promise((resolve, reject) => {
      const unsubscribe = onSnapshot(
        gameRef,
        async (docSnap) => {
          if (!docSnap.exists()) {
            reject("Game not found");
            return;
          }

          const data = docSnap.data();
          setGameData({ ...data, gameId });

          const usedTopicCardSets = data.usedTopicCardSets || [];
          if (usedTopicCardSets.length > 0) {
            try {
              const latestCardId =
                usedTopicCardSets[usedTopicCardSets.length - 1];
              const cardRef = doc(db, "topic-cards", latestCardId);
              const cardSnap = await getDoc(cardRef);
              if (cardSnap.exists()) {
                setTopicCard(cardSnap.data());
              } else {
                console.warn("Topic card not found:", latestCardId);
              }
            } catch (err) {
              console.error("Error fetching topic card:", err);
            }
          }
          resolve();
        },
        (err) => reject(err)
      );
      return () => unsubscribe();
    });

    const playerPromise = new Promise((resolve, reject) => {
      const unsubscribe = onSnapshot(
        playerRef,
        (docSnap) => {
          if (!docSnap.exists()) {
            reject("Player not found");
            return;
          }
          setPlayerData({ ...docSnap.data() });
          resolve();
        },
        (err) => reject(err)
      );
      return () => unsubscribe();
    });

    Promise.all([minLoadingTime, gamePromise, playerPromise])
      .then(() => setLoading(false))
      .catch((err) => {
        console.error(err);
        navigate("/");
      });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, userId]);

  if (loading || !gameData || !playerData) {
    return (
      <div className="game-room-loading">
        <img src="/src/assets/chameleon.gif" alt="Loading" />
        <p className="loading-attribution">
          {/* Attribution kept in DOM but hidden from UI */}
          <a
            href="https://www.flaticon.com/free-animated-icons/fauna"
            title="fauna animated icons"
            target="_blank"
            rel="noopener noreferrer"
          >
            Fauna animated icons created by Freepik - Flaticon
          </a>
        </p>
      </div>
    );
  }

  const isHost = playerData.role === "host";
  const isChameleon = playerData.chameleon === true;

  return (
    <>
      {topicCard &&
        (isHost ? (
          <HostView
            gameData={gameData}
            playerData={playerData}
            topicCard={topicCard}
          />
        ) : isChameleon ? (
          <ChameleonView
            gameData={gameData}
            playerData={playerData}
            topicCard={topicCard}
          />
        ) : (
          <PlayerView
            gameData={gameData}
            playerData={playerData}
            topicCard={topicCard}
          />
        ))}
    </>
  );
};

export default GameRoom;
