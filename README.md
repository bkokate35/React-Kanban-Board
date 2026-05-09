# React Kanban Board

A small React Kanban board built for the frontend engineering challenge. The app uses Vite, keeps board state in React, and persists data to `localStorage`.

## Features

- Three fixed columns: To Do, In Progress, and Done
- Card count per column
- Add, delete, edit, move, and drag/drop cards
- Inline editable card titles
- Unique card names with timestamp-based defaults, for example `Untitled Card 30042026111028pm`
- New cards default to Low priority
- Priority selector on each card
- Relative created timestamps
- Editable WIP limits with blocking and full-column indicator
- Search by title and filter by priority
- Expandable activity log per card
- Board summary bar
- Single-level undo via button or `Ctrl+Z`
- Priority swimlanes inside each column
- `localStorage` persistence across refreshes

## Project Structure

```text
src/
  App.jsx                  Board state, persistence, undo, and actions
  kanbanUtils.js           Shared constants and helper functions
  components/
    ActivityLog.jsx
    BoardColumn.jsx
    BoardFilters.jsx
    BoardHeader.jsx
    Card.jsx
    SummaryBar.jsx
    Swimlane.jsx
```

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

Build for production:

```bash
npm run build
```

## Notes

- Drag and drop is implemented with native browser drag events.
- Data is stored under the `kanban-board-state-v1` localStorage key.
- Existing persisted cards are normalized on load so titles follow the current timestamp title format.
