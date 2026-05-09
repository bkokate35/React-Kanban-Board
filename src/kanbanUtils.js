export const STORAGE_KEY = "kanban-board-state-v1";

export const PRIORITIES = ["High", "Medium", "Low"];

export const COLUMNS = [
  { id: "todo", title: "To Do" },
  { id: "in-progress", title: "In Progress" },
  { id: "done", title: "Done" },
];

export const now = () => new Date().toISOString();

export const formatCardDateStamp = (date = new Date()) => {
  const pad = (value) => String(value).padStart(2, "0");
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours24 = date.getHours();
  const hours12 = hours24 % 12 || 12;
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const meridiem = hours24 >= 12 ? "pm" : "am";

  return `Untitled Card ${day}${month}${year}${pad(hours12)}${minutes}${seconds}${meridiem}`;
};

export const getUniqueCardTitle = (cards, preferredTitle, currentCardId = null) => {
  const baseTitle = preferredTitle.trim() || formatCardDateStamp();
  const titleExists = (title) =>
    Object.values(cards).some(
      (card) => card.id !== currentCardId && card.title.trim().toLowerCase() === title.toLowerCase(),
    );

  if (!titleExists(baseTitle)) return baseTitle;

  let suffix = 2;
  let uniqueTitle = `${baseTitle} ${suffix}`;
  while (titleExists(uniqueTitle)) {
    suffix += 1;
    uniqueTitle = `${baseTitle} ${suffix}`;
  }
  return uniqueTitle;
};

export const getColumnTitle = (columnId) => COLUMNS.find((column) => column.id === columnId)?.title ?? columnId;

export const createActivity = (type, message, at = now()) => ({
  id: crypto.randomUUID(),
  type,
  message,
  at,
});

export const createCard = (columnId, title = formatCardDateStamp()) => {
  const createdAt = now();
  return {
    id: crypto.randomUUID(),
    title,
    priority: "Low",
    createdAt,
    enteredInProgressAt: columnId === "in-progress" ? createdAt : null,
    completedInProgressDurations: [],
    log: [createActivity("created", `Created in ${getColumnTitle(columnId)}`, createdAt)],
  };
};

export const getInitialBoard = () => ({
  columns: {
    todo: { id: "todo", cardIds: [], wipLimit: 5 },
    "in-progress": { id: "in-progress", cardIds: [], wipLimit: 3 },
    done: { id: "done", cardIds: [], wipLimit: 8 },
  },
  cards: {},
});

export const normalizeBoard = (storedBoard) => {
  const initial = getInitialBoard();

  if (!storedBoard?.columns || !storedBoard?.cards) {
    return initial;
  }

  const columns = COLUMNS.reduce((acc, column) => {
    const storedColumn = storedBoard.columns[column.id];
    acc[column.id] = {
      id: column.id,
      cardIds: Array.isArray(storedColumn?.cardIds) ? storedColumn.cardIds : [],
      wipLimit: Number.isFinite(storedColumn?.wipLimit) ? storedColumn.wipLimit : initial.columns[column.id].wipLimit,
    };
    return acc;
  }, {});

  const cards = Object.values(storedBoard.cards).reduce((acc, card) => {
    const stampedTitle = formatCardDateStamp(new Date(card.createdAt ?? Date.now()));
    acc[card.id] = {
      ...card,
      title: getUniqueCardTitle(acc, stampedTitle, card.id),
    };
    return acc;
  }, {});

  return {
    columns,
    cards,
  };
};

export const loadBoard = () => {
  try {
    return normalizeBoard(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return getInitialBoard();
  }
};

export const cloneBoard = (board) => structuredClone(board);

export const getCardColumnId = (board, cardId) =>
  COLUMNS.find((column) => board.columns[column.id].cardIds.includes(cardId))?.id;

export const getRelativeTime = (isoDate) => {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const seconds = Math.max(1, Math.floor(diffMs / 1000));
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["min", 60],
  ];
  const [unit, value] = units.find(([, unitSeconds]) => seconds >= unitSeconds) ?? ["sec", 1];
  const amount = Math.floor(seconds / value);
  return `${amount} ${unit}${amount === 1 ? "" : "s"} ago`;
};

export const formatDuration = (ms) => {
  if (!ms) return "0 mins";
  const minutes = Math.max(1, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"}`;
  const hours = Math.round((minutes / 60) * 10) / 10;
  return `${hours} hour${hours === 1 ? "" : "s"}`;
};
