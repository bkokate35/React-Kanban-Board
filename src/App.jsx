import React, { useEffect, useMemo, useState } from "react";
import BoardColumn from "./components/BoardColumn";
import BoardFilters from "./components/BoardFilters";
import BoardHeader from "./components/BoardHeader";
import SummaryBar from "./components/SummaryBar";
import {
  COLUMNS,
  STORAGE_KEY,
  cloneBoard,
  createActivity,
  createCard,
  formatCardDateStamp,
  formatDuration,
  getCardColumnId,
  getColumnTitle,
  getUniqueCardTitle,
  loadBoard,
  now,
} from "./kanbanUtils";

function App() {
  const [board, setBoard] = useState(loadBoard);
  const [lastBoard, setLastBoard] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [expandedCardIds, setExpandedCardIds] = useState(() => new Set());
  const [draggedCardId, setDraggedCardId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
  }, [board]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const commitBoard = (updater) => {
    setBoard((currentBoard) => {
      const nextBoard = updater(cloneBoard(currentBoard));
      if (!nextBoard) return currentBoard;
      setLastBoard(currentBoard);
      return nextBoard;
    });
  };

  const undo = () => {
    setLastBoard((previousBoard) => {
      if (!previousBoard) return previousBoard;
      setBoard(previousBoard);
      return null;
    });
  };

  const canEnterColumn = (draft, columnId, movingCardId = null) => {
    const column = draft.columns[columnId];
    const incomingCardAlreadyThere = movingCardId && column.cardIds.includes(movingCardId);
    return column.cardIds.length - (incomingCardAlreadyThere ? 1 : 0) < column.wipLimit;
  };

  const addCard = (columnId) => {
    commitBoard((draft) => {
      if (!canEnterColumn(draft, columnId)) return null;
      const defaultTitle = formatCardDateStamp();
      const card = createCard(columnId, getUniqueCardTitle(draft.cards, defaultTitle));
      draft.cards[card.id] = card;
      draft.columns[columnId].cardIds.unshift(card.id);
      return draft;
    });
  };

  const deleteCard = (cardId) => {
    commitBoard((draft) => {
      const columnId = getCardColumnId(draft, cardId);
      if (!columnId) return null;
      draft.columns[columnId].cardIds = draft.columns[columnId].cardIds.filter((id) => id !== cardId);
      delete draft.cards[cardId];
      return draft;
    });
    setExpandedCardIds((ids) => {
      const nextIds = new Set(ids);
      nextIds.delete(cardId);
      return nextIds;
    });
  };

  const updateTitle = (cardId, title) => {
    commitBoard((draft) => {
      const card = draft.cards[cardId];
      if (!card) return null;
      const uniqueTitle = getUniqueCardTitle(draft.cards, title, cardId);
      if (card.title === uniqueTitle) return null;
      const previousTitle = card.title;
      card.title = uniqueTitle;
      card.log.unshift(createActivity("title", `Title changed from "${previousTitle}" to "${uniqueTitle}"`));
      return draft;
    });
  };

  const updatePriority = (cardId, priority) => {
    commitBoard((draft) => {
      const card = draft.cards[cardId];
      if (!card || card.priority === priority) return null;
      const previousPriority = card.priority;
      card.priority = priority;
      card.log.unshift(createActivity("priority", `Priority changed from ${previousPriority} to ${priority}`));
      return draft;
    });
  };

  const updateWipLimit = (columnId, value) => {
    const wipLimit = Math.max(1, Number(value) || 1);
    commitBoard((draft) => {
      if (draft.columns[columnId].wipLimit === wipLimit) return null;
      draft.columns[columnId].wipLimit = wipLimit;
      return draft;
    });
  };

  const moveCard = (cardId, targetColumnId, targetIndex = null) => {
    commitBoard((draft) => {
      const fromColumnId = getCardColumnId(draft, cardId);
      if (!fromColumnId || !canEnterColumn(draft, targetColumnId, cardId)) return null;

      const card = draft.cards[cardId];
      const movedBetweenColumns = fromColumnId !== targetColumnId;
      draft.columns[fromColumnId].cardIds = draft.columns[fromColumnId].cardIds.filter((id) => id !== cardId);

      const targetIds = draft.columns[targetColumnId].cardIds;
      const safeIndex = targetIndex === null ? targetIds.length : Math.min(Math.max(targetIndex, 0), targetIds.length);
      targetIds.splice(safeIndex, 0, cardId);

      if (movedBetweenColumns) {
        const movedAt = now();
        if (fromColumnId === "in-progress" && card.enteredInProgressAt) {
          card.completedInProgressDurations.push(new Date(movedAt).getTime() - new Date(card.enteredInProgressAt).getTime());
          card.enteredInProgressAt = null;
        }
        if (targetColumnId === "in-progress") {
          card.enteredInProgressAt = movedAt;
        }
        card.log.unshift(createActivity("move", `Moved to ${getColumnTitle(targetColumnId)}`, movedAt));
      }

      return draft;
    });
  };

  const filteredCardsByColumn = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return COLUMNS.reduce((acc, column) => {
      acc[column.id] = board.columns[column.id].cardIds
        .map((cardId) => board.cards[cardId])
        .filter((card) => {
          if (!card) return false;
          const matchesSearch = !query || card.title.toLowerCase().includes(query);
          const matchesPriority = priorityFilter === "All" || card.priority === priorityFilter;
          return matchesSearch && matchesPriority;
        })
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      return acc;
    }, {});
  }, [board, priorityFilter, searchText]);

  const summary = useMemo(() => {
    const cards = Object.values(board.cards);
    const busiestColumn = COLUMNS.reduce((bestColumn, column) => {
      const count = board.columns[column.id].cardIds.length;
      return count > bestColumn.count ? { title: column.title, count } : bestColumn;
    }, { title: "None", count: -1 });

    const inProgressDurations = cards.flatMap((card) => card.completedInProgressDurations ?? []);
    const averageInProgressMs =
      inProgressDurations.length > 0
        ? inProgressDurations.reduce((sum, duration) => sum + duration, 0) / inProgressDurations.length
        : 0;

    return {
      totalCards: cards.length,
      highPriorityCards: cards.filter((card) => card.priority === "High").length,
      busiestColumn: busiestColumn.count <= 0 ? "None" : `${busiestColumn.title} (${busiestColumn.count})`,
      averageInProgress: formatDuration(averageInProgressMs),
    };
  }, [board]);

  const toggleExpanded = (cardId) => {
    setExpandedCardIds((ids) => {
      const nextIds = new Set(ids);
      if (nextIds.has(cardId)) nextIds.delete(cardId);
      else nextIds.add(cardId);
      return nextIds;
    });
  };

  const dropCardInColumn = (columnId) => {
    if (draggedCardId) moveCard(draggedCardId, columnId);
    setDraggedCardId(null);
  };

  const dropCardOnCard = (targetCardId) => {
    if (!draggedCardId || draggedCardId === targetCardId) return;
    const targetColumnId = getCardColumnId(board, targetCardId);
    const targetIndex = board.columns[targetColumnId].cardIds.indexOf(targetCardId);
    moveCard(draggedCardId, targetColumnId, targetIndex);
    setDraggedCardId(null);
  };

  return (
    <main className="app-shell">
      <BoardHeader canUndo={Boolean(lastBoard)} onUndo={undo} />
      <SummaryBar summary={summary} />
      <BoardFilters
        priorityFilter={priorityFilter}
        searchText={searchText}
        onPriorityFilterChange={setPriorityFilter}
        onSearchTextChange={setSearchText}
      />

      <section className="board" aria-label="Kanban board">
        {COLUMNS.map((column) => {
          const columnState = board.columns[column.id];
          const isFull = columnState.cardIds.length >= columnState.wipLimit;
          return (
            <BoardColumn
              cards={filteredCardsByColumn[column.id]}
              column={column}
              columnState={columnState}
              expandedCardIds={expandedCardIds}
              isFull={isFull}
              key={column.id}
              onAddCard={addCard}
              onDelete={deleteCard}
              onDragStart={setDraggedCardId}
              onDropCardInColumn={dropCardInColumn}
              onDropOnCard={dropCardOnCard}
              onMove={moveCard}
              onPriorityChange={updatePriority}
              onTitleChange={updateTitle}
              onToggleExpanded={toggleExpanded}
              onWipLimitChange={updateWipLimit}
            />
          );
        })}
      </section>
    </main>
  );
}

export default App;
