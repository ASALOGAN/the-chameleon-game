import React, { useState, useEffect, useRef } from "react";
import "./TopicCard.css";

const TopicCard = ({
  topicCard,
  keyword,
  mode,
  round,
  isChameleon,
  // eslint-disable-next-line no-unused-vars
  isHost,
  setSelectedWord,
  selectedWord,
}) => {
  const [activeTooltip, setActiveTooltip] = useState(null);
  const [tooltipContent, setTooltipContent] = useState("");
  const [tooltipStyle, setTooltipStyle] = useState({});
  const [tooltipAlign, setTooltipAlign] = useState("center");
  const [isMobile, setIsMobile] = useState(false);
  const gridRef = useRef();

  useEffect(() => {
    const updateDeviceType = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    updateDeviceType();
    window.addEventListener("resize", updateDeviceType);
    return () => window.removeEventListener("resize", updateDeviceType);
  }, []);

  const showTooltip = (e, content, index, columnIndex) => {
    const rect = e.target.getBoundingClientRect();
    const parentRect = gridRef.current.getBoundingClientRect();

    let align = "center";
    let leftPosition = rect.left - parentRect.left + rect.width / 2;

    if (columnIndex === 0) {
      align = "left";
    } else if (columnIndex === 3) {
      align = "right";
      leftPosition = rect.left - parentRect.left;
    }

    setTooltipStyle({
      top: `${rect.top - parentRect.top - 40}px`,
      left: `${leftPosition}px`,
    });

    setTooltipAlign(align);
    setTooltipContent(content);
    setActiveTooltip(index);
  };

  const hideTooltip = () => {
    setActiveTooltip(null);
  };

  const renderGrid = () => {
    const rows = [];
    const totalWords = topicCard.words.length;
    const columns = 4;
    const rowsCount = Math.ceil(totalWords / columns);

    for (let i = 0; i < rowsCount; i++) {
      const row = topicCard.words.slice(i * columns, i * columns + columns);
      rows.push(
        <tr key={i}>
          {row.map((word, j) => {
            const index = i * columns + j;
            const info = topicCard.infos?.[index] || "";
            return (
              <td
                key={j}
                className={`word-cell ${word === keyword ? "highlight" : ""}`}
              >
                <div
                  className="word-content"
                  onClick={(e) => isMobile && showTooltip(e, info, index, j)}
                  onMouseEnter={(e) =>
                    !isMobile && showTooltip(e, info, index, j)
                  }
                  onMouseLeave={() => !isMobile && hideTooltip()}
                >
                  {word}
                </div>
              </td>
            );
          })}
        </tr>
      );
    }
    return rows;
  };

  const renderResultGrid = () => {
    const columns = 4;
    const rowsCount = Math.ceil(topicCard.words.length / columns);
    const rows = [];

    for (let i = 0; i < rowsCount; i++) {
      const row = topicCard.words.slice(i * columns, i * columns + columns);
      rows.push(
        <tr key={i}>
          {row.map((word, j) => {
            let cellClass = "";

            if (isChameleon && !round.chameleonGuess && selectedWord === word) {
              cellClass = "highlight-yellow";
            } else if (round.chameleonGuess) {
              if (!isChameleon) {
                if (word === round.keyword) cellClass = "highlight-green";
                if (word === round.chameleonGuess && word !== round.keyword)
                  cellClass = "highlight-red";
              } else {
                if (
                  round.chameleonGuess === round.keyword &&
                  word === round.keyword
                ) {
                  cellClass = "highlight-green";
                }
                if (round.chameleonGuess !== round.keyword) {
                  if (word === round.chameleonGuess)
                    cellClass = "highlight-red";
                  if (word === round.keyword) cellClass = "highlight-green";
                }
              }
            }

            return (
              <td
                key={j}
                className={`word-cell ${cellClass}`}
                onClick={() =>
                  isChameleon && !round.chameleonGuess && setSelectedWord(word)
                }
              >
                {word}
              </td>
            );
          })}
        </tr>
      );
    }

    return rows;
  };

  return (
    <>
      {mode !== "result" && (
        <section className="topic-card-grid" ref={gridRef}>
          <div className="topic-card-title">
            <h2 style={{ margin: 0 }}>{topicCard.category}</h2>
          </div>

          <table id="clue-table" className="topic-card-table table table-light">
            <tbody>{renderGrid()}</tbody>
          </table>

          {activeTooltip !== null && (
            <div
              className={`floating-tooltip ${tooltipAlign}`}
              style={tooltipStyle}
            >
              {tooltipContent}
            </div>
          )}
        </section>
      )}

      {mode === "result" && (
        <div className="topic-card-result">
          <table id="clue-table" className="topic-card-table table table-light">
            <tbody>{renderResultGrid()}</tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default TopicCard;
