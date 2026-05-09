import React from "react";
import { getRelativeTime } from "../kanbanUtils";

function ActivityLog({ entries }) {
  return (
    <ol className="activity-log">
      {entries.map((activity) => (
        <li key={activity.id}>
          <span>{activity.message}</span>
          <time>{getRelativeTime(activity.at)}</time>
        </li>
      ))}
    </ol>
  );
}

export default ActivityLog;
