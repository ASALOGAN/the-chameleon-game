import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./HowToPlay.css";

const slides = [
  {
    title: "AIM",
    content: `To unmask the Chameleon without giving away the secret word.
If you are the Chameleon then your mission is to blend in with
the other players, avoid detection and work out the secret word.`,
  },
  {
    title: "3 - 8 Players",
    content: `Gather 3-8 players. One Device can be used as a Host to create
and manage the game. Once the host creates a game, they get a
game Id which can be used by players to join the Game Room.`,
  },
  {
    title: "The Hunt Begins",
    content: `The Host starts the Game, and the Topic Card is displayed to all
players; only players' Topic Cards will have the keyword highlighted.
The Host and Chameleon Topic Card will have no highlighted keyword.
One of you is now the Chameleon. Stay cool, blend in and don’t get caught.

Meanwhile, the Chameleon has to pretend to play along. Since they have no keyword, 
it’s impossible for them to work out the secret word… yet.`,
  },
  {
    title: "Example",
    content: `The Topic Card is Food. The secret word is “Chicken” for the players.
Each player (including the Chameleon) takes turns giving one clue related to “Chicken”.
You can’t repeat clues already given. Too obvious? The Chameleon might guess.
Too vague? You might look like the Chameleon.`,
  },
  {
    title: "Unmasking the Chameleon",
    content: `After everyone submits a clue, start debating the Chameleon’s identity.
Vote for who you think it is. If you’re wrong, the Chameleon escapes.
If you’re right, they still get a last chance to guess the secret word. 
If they guess right, they escape. If not, they’re caught.

The Host then starts the next round.`,
  },
  {
    title: "On a Tie",
    content: `If the votes are tied, the Chameleon escapes 
as there is no majority decision.`,
  },
  {
    title: "Scoring",
    content: `1. Chameleon escapes undetected → Chameleon +2 points, others 0
2. Caught but guesses word → Chameleon +1 point, others 0
3. Caught & wrong guess → Chameleon 0, others +2 points
4. Minority Rule (if enabled) → Voters for Chameleon +1 point
5. Game ends when rounds complete or a player reaches max score.`,
  },
];

export default function HowToPlay() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const nextSlide = () => {
    setCurrent((prev) => Math.min(prev + 1, slides.length - 1));
  };

  const prevSlide = () => {
    setCurrent((prev) => Math.max(prev - 1, 0));
  };

  const slide = slides[current];
  const isFirst = current === 0;
  const isLast = current === slides.length - 1;

  return (
    <div className="howto-wrapper">
      <div className="howto-card">
        <h1 className="howto-title">{slide.title}</h1>
        <p className="howto-content">{slide.content}</p>

        <div className="howto-navigation">
          {/* Left Button */}
          {isFirst ? (
            <button
              onClick={() => navigate("/lobby")}
              className="howto-button back"
            >
               Back to Lobby
            </button>
          ) : (
            <button onClick={prevSlide} className="howto-button prev">
              <ArrowLeft size={20} /> Previous
            </button>
          )}

          {/* Counter */}
          <span className="howto-counter">
            {current + 1} / {slides.length}
          </span>

          {/* Right Button */}
          {isLast ? (
            <button
              onClick={() => navigate("/lobby")}
              className="howto-button back"
            >
              Back to Lobby
            </button>
          ) : (
            <button onClick={nextSlide} className="howto-button next">
              Next <ArrowRight size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
