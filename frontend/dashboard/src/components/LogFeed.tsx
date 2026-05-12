import { useState, useEffect, useRef } from "react";
import { LogEntryCard } from "./LogEntry";
import { getToken } from "../utils/auth";
import type { LogEntry } from "../types";

interface LogFeedProps {
  sessionId: string;
  intervalMs?: number;
}

export function LogFeed({ sessionId, intervalMs = 5000 }: LogFeedProps) {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(true); // ← controls polling
  const seenIds = useRef<Set<string>>(new Set());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleStop = async () => {
    try {
      await fetch(`http://localhost:5000/api/stop/${sessionId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });
    } catch (error) {
      console.error("failed to stop the session", error);
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (!running || !sessionId) {
      // clear the interval when stopped
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const fetchLogs = async () => {
      if (!sessionId) return;
      try {
        const res = await fetch(
          `http://localhost:5000/api/logs/${sessionId}?page=1&limit=20`,
          {
            headers: {
              Authorization: `Bearer ${getToken()}`,
            },
          },
        );

        if (!res.ok) throw new Error("Failed to fetch logs.");

        const data = await res.json();
        const newEntries = (data.data as LogEntry[]).filter(
          (e) => !seenIds.current.has(e.id),
        );

        newEntries.forEach((e) => seenIds.current.add(e.id));

        if (newEntries.length > 0) {
          setEntries((prev) => [...newEntries, ...prev]);
        }

        setError(undefined);
      } catch {
        setError("Could not fetch logs. Retrying...");
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
    timerRef.current = setInterval(fetchLogs, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionId, intervalMs, running]);

  if (loading) {
    return (
      <div className="log-feed-empty">
        <p className="log-feed-empty__text">Waiting for logs...</p>
      </div>
    );
  }

  return (
    <div className="log-feed-wrap">
      {/* ── Toolbar ── */}
      <div className="log-feed-toolbar">
        <div className="log-feed-toolbar__left">
          <span
            className={`log-feed-status ${running ? "log-feed-status--live" : "log-feed-status--stopped"}`}
          >
            <span className="log-feed-status__dot" />
            {running ? "Live" : "Stopped"}
          </span>
          <span className="log-feed-count">{entries.length} entries</span>
        </div>

        <button
          className={"log-feed-stop-btn log-feed-stop-btn--stop"}
          onClick={handleStop}
        >
          {running ? (
            <>
              <StopIcon />
              Stop
            </>
          ) : (
            <>
              <ResumeIcon />
              Stopped
            </>
          )}
        </button>
      </div>

      {/* ── Error ── */}
      {error && (
        <p
          className="log-feed-empty__text log-feed-empty__text--error"
          style={{ padding: "8px 0" }}
        >
          {error}
        </p>
      )}

      {/* ── Entries ── */}
      {entries.length === 0 ? (
        <div className="log-feed-empty">
          <p className="log-feed-empty__text">No log entries yet.</p>
        </div>
      ) : (
        <div className="log-feed">
          {entries.map((entry) => (
            <LogEntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}

function StopIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 12, height: 12 }}
    >
      <rect
        x="2"
        y="2"
        width="11"
        height="11"
        rx="2"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function ResumeIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 12, height: 12 }}
    >
      <path d="M3 2l10 5.5L3 13V2z" fill="currentColor" stroke="none" />
    </svg>
  );
}
