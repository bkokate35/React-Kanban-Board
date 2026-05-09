import React from "react";
import { PRIORITIES } from "../kanbanUtils";

function BoardFilters({ priorityFilter, searchText, onPriorityFilterChange, onSearchTextChange }) {
  return (
    <section className="filters" aria-label="Board filters">
      <input
        value={searchText}
        onChange={(event) => onSearchTextChange(event.target.value)}
        placeholder="Search cards by title"
        aria-label="Search cards by title"
      />
      <select value={priorityFilter} onChange={(event) => onPriorityFilterChange(event.target.value)} aria-label="Filter by priority">
        <option value="All">All priorities</option>
        {PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {priority}
          </option>
        ))}
      </select>
    </section>
  );
}

export default BoardFilters;
