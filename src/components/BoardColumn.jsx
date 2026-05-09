import React from "react";
import Swimlane from "./Swimlane";
import { PRIORITIES } from "../kanbanUtils";

function BoardColumn({
  cards,
  column,
  columnState,
  expandedCardIds,
  isFull,
  onAddCard,
  onDelete,
  onDragStart,
  onDropCardInColumn,
  onDropOnCard,
  onMove,
  onPriorityChange,
  onTitleChange,
  onToggleExpanded,
  onWipLimitChange,
}) {
  return (
    <section
      className={`column ${isFull ? "column-full" : ""}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={() => onDropCardInColumn(column.id)}
    >
      <div className="column-header">
        <div>
          <h2>{column.title}</h2>
          <p>
            {columnState.cardIds.length} card{columnState.cardIds.length === 1 ? "" : "s"}
          </p>
        </div>
        <label className="wip-control">
          WIP
          <input
            min="1"
            type="number"
            value={columnState.wipLimit}
            onChange={(event) => onWipLimitChange(column.id, event.target.value)}
          />
        </label>
      </div>

      {isFull && <div className="limit-indicator">Column is at its WIP limit</div>}

      <button className="add-button" type="button" onClick={() => onAddCard(column.id)} disabled={isFull}>
        Add Card
      </button>

      <div className="swimlanes">
        {PRIORITIES.map((priority) => (
          <Swimlane
            cards={cards.filter((card) => card.priority === priority)}
            columnId={column.id}
            expandedCardIds={expandedCardIds}
            key={priority}
            priority={priority}
            onDelete={onDelete}
            onMove={onMove}
            onPriorityChange={onPriorityChange}
            onTitleChange={onTitleChange}
            onToggleExpanded={onToggleExpanded}
            onDragStart={onDragStart}
            onDropOnCard={onDropOnCard}
          />
        ))}
      </div>
    </section>
  );
}

export default BoardColumn;
