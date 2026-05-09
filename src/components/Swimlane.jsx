import React from "react";
import Card from "./Card";

function Swimlane({
  cards,
  columnId,
  expandedCardIds,
  onDelete,
  onDragStart,
  onDropOnCard,
  onMove,
  onPriorityChange,
  onTitleChange,
  onToggleExpanded,
  priority,
}) {
  return (
    <section className="swimlane">
      <h3>{priority}</h3>
      {cards.length === 0 ? (
        <p className="empty-lane">No cards</p>
      ) : (
        cards.map((card) => (
          <Card
            card={card}
            columnId={columnId}
            key={card.id}
            isExpanded={expandedCardIds.has(card.id)}
            onDelete={onDelete}
            onMove={onMove}
            onPriorityChange={onPriorityChange}
            onTitleChange={onTitleChange}
            onToggleExpanded={onToggleExpanded}
            onDragStart={onDragStart}
            onDropOnCard={onDropOnCard}
          />
        ))
      )}
    </section>
  );
}

export default Swimlane;
