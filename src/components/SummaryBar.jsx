import React from "react";

function SummaryBar({ summary }) {
  return (
    <section className="summary-bar" aria-label="Board summary">
      <SummaryItem label="Total cards" value={summary.totalCards} />
      <SummaryItem label="High priority" value={summary.highPriorityCards} />
      <SummaryItem label="Most cards" value={summary.busiestColumn} />
      <SummaryItem label="Avg. in progress" value={summary.averageInProgress} />
    </section>
  );
}

function SummaryItem({ label, value }) {
  return (
    <div className="summary-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default SummaryBar;
