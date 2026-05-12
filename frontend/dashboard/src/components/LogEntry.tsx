import type { LogEntry, Severity } from "../types";

//severity config

const SEVERITY_CONFIG: Record<Severity, { label: string; className: string }> =
  {
    low: { label: "Low Severity", className: "severity-low" },
    medium: { label: "Medium Severity", className: "severity-medium" },
    high: { label: "High Severity", className: "severity-high" },
  };

export function LogEntryCard({ entry }: { entry: LogEntry }) {
  const severity = SEVERITY_CONFIG[entry.aiResult.severity];
  const time = new Date(entry.timestamp).toLocaleString();

  return (
    <div className="log-entry">
      {/* Left accent bar */}
      <div
        className={`log-entry__accent severity-${entry.aiResult.severity}`}
      />

      {/* Left half — image */}
      <div className="log-entry__thumb">
        <img
          src={entry.imageUrl}
          alt="captured frame"
          className="log-entry__thumb-img"
        />
        <span className="log-entry__captured">
          <CameraIcon />
          CAPTURED
        </span>
      </div>

      {/* Right half — text */}
      <div className="log-entry__content">
        <p className="log-entry__timestamp">{time}</p>
        <p className="log-entry__message">{entry.aiResult.description}</p>

        <span
          className={`log-entry__severity severity-${entry.aiResult.severity}`}
        >
          {severity.label}
        </span>

        <div
          className={`log-entry__anomaly severity-${entry.aiResult.severity}`}
        >
          <div className="log-entry__anomaly-header">
            <WarningIcon />
            <span>ANOMALY DETECTED</span>
          </div>
          <p className="log-entry__anomaly-text">{entry.aiResult.anomaly}</p>
        </div>
      </div>
    </div>
  );
}

// ── Icons ──────────────────────────────────────────────────────────────────
function CameraIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 10, height: 10 }}
    >
      <path d="M1 4.5A1.5 1.5 0 012.5 3h10A1.5 1.5 0 0114 4.5v6A1.5 1.5 0 0112.5 12h-10A1.5 1.5 0 011 10.5v-6z" />
      <circle cx="7.5" cy="7.5" r="2" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 11, height: 11 }}
    >
      <path d="M7.5 1L1 13h13L7.5 1z" />
      <path d="M7.5 6v3" />
      <circle cx="7.5" cy="11" r="0.5" fill="currentColor" />
    </svg>
  );
}
