import React from "react";

function BoardHeader({ canUndo, onUndo }) {
  return (
    <header className="board-header">
      <div>
        <p className="eyebrow">React Kanban</p>
        <h1>Board</h1>
      </div>
      <button className="secondary-button" type="button" onClick={onUndo} disabled={!canUndo}>
        Undo
      </button>
    </header>
  );
}

export default BoardHeader;
