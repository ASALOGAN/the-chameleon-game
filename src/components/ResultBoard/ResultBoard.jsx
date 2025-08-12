import "./ResultBoard.css";
import TopicCard from "../TopicCard/TopicCard";

const ResultBoard = ({
  round,
  playerInfo,
  scoringRule,
  topicCard,
  uid,
  isHost,
  setSelectedWord,
  selectedWord,
}) => {
  const { isTie, chameleonId, votedOut, roundNumber } = round;

  const chameleon = playerInfo.find((p) => p.uid === chameleonId);
  const isChameleon = uid === chameleonId;
  const chameleonCaught = !isTie && votedOut === chameleonId;
  const chameleonEscaped = !isTie && votedOut !== chameleonId;

  return (
    <section className="result-board-grid">
      <div className="topic-card-title">
        <h2 className="result-header">Result Board</h2>
      </div>

      <div className="round-result">
        <h3>
          Round {roundNumber}: The Chameleon was{" "}
          <strong>{chameleon?.name}</strong>
        </h3>

        {chameleonCaught && (
          <>
            <div className="chameleon-result-row">
              <h4 className="players-win">The Chameleon was caught!</h4>
              {round.chameleonGuess && (
                <h4
                  className={
                    round.chameleonGuess === round.keyword
                      ? "chameleon-guess-correct"
                      : "chameleon-guess-incorrect"
                  }
                >
                  {round.chameleonGuess === round.keyword
                    ? "Chameleon guessed correctly"
                    : "Chameleon guessed incorrectly"}
                </h4>
              )}
            </div>

            <TopicCard
              topicCard={topicCard}
              mode="result"
              round={round}
              isChameleon={isChameleon}
              isHost={isHost}
              setSelectedWord={setSelectedWord}
              selectedWord={selectedWord}
            />
          </>
        )}

        {isTie && (
          <div className="tie-container">
            <h4 className="tie-result">It's a tie!</h4>
            <p className="tie-message">
              {scoringRule === "bonusForMinority"
                ? "Some players guessed the chameleon correctly. Well done!"
                : "The chameleon survives due to tie!"}
            </p>
          </div>
        )}

        {chameleonEscaped && (
          <h4 className="chameleon-win">The Chameleon escaped! They win!</h4>
        )}
      </div>
    </section>
  );
};

export default ResultBoard;
