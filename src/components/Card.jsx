import React, { useEffect, useState } from "react";
import ActivityLog from "./ActivityLog";
import { COLUMNS, PRIORITIES, getRelativeTime } from "../kanbanUtils";

function Card({
  card,
  columnId,
  isExpanded,
  onDelete,
  onDragStart,
  onDropOnCard,
  onMove,
  onPriorityChange,
  onTitleChange,
  onToggleExpanded,
}) {
  const [draftTitle, setDraftTitle] = useState(card.title);
  const columnIndex = COLUMNS.findIndex((column) => column.id === columnId);
  const previousColumn = COLUMNS[columnIndex - 1];
  const nextColumn = COLUMNS[columnIndex + 1];

  useEffect(() => {
    setDraftTitle(card.title);
  }, [card.title]);

  const commitTitle = () => {
    onTitleChange(card.id, draftTitle);
  };

  return (
    <article
      className={`card priority-${card.priority.toLowerCase()}`}
      draggable
      onDragStart={() => onDragStart(card.id)}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.stopPropagation();
        onDropOnCard(card.id);
      }}
    >
      <input
        className="card-title"
        value={draftTitle}
        onChange={(event) => setDraftTitle(event.target.value)}
        onBlur={commitTitle}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        aria-label="Card title"
      />

      <div className="card-meta">
        <select value={card.priority} onChange={(event) => onPriorityChange(card.id, event.target.value)} aria-label="Card priority">
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
        <span>{getRelativeTime(card.createdAt)}</span>
      </div>

      <div className="card-actions">
        <button type="button" onClick={() => previousColumn && onMove(card.id, previousColumn.id)} disabled={!previousColumn}>
          Prev
        </button>
        <button type="button" onClick={() => nextColumn && onMove(card.id, nextColumn.id)} disabled={!nextColumn}>
          Next
        </button>
        <button type="button" onClick={() => onToggleExpanded(card.id)}>
          {isExpanded ? "Hide Log" : "Show Log"}
        </button>
        <button className="danger-button" type="button" onClick={() => onDelete(card.id)}>
          Delete
        </button>
      </div>

      {isExpanded && <ActivityLog entries={card.log} />}
    </article>
  );
}

export default Card;
