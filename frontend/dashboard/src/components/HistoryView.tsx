import { useState, useEffect } from "react";
import { getToken } from "../utils/auth";
import type { HistorySession, AiResult, Severity } from "../types";

const SEVERITY_CONFIG: Record<Severity, { label: string }> = {
  low: { label: "Low Severity" },
  medium: { label: "Medium Severity" },
  high: { label: "High Severity" },
};

export function HistoryView() {
  const [sessions, setSessions] = useState<HistorySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [expanded, setExpanded] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState<string | undefined>(undefined); // ← session to delete
  const [deleting, setDeleting] = useState(false);
  const [refetch, setRefetch] = useState(0);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `http://localhost:5000/api/logs/history?page=${page}&limit=10`,
          { headers: { Authorization: `Bearer ${getToken()}` } },
        );
        if (!res.ok) throw new Error("Failed to fetch history.");
        const data = await res.json();
        setSessions(data.data);
        setTotalPages(data.pagination.pages);
        setError(undefined);
      } catch {
        setError("Could not load history. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [page, refetch]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`http://localhost:5000/api/logs/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Failed to delete.");
      setDeleteId(undefined); // close modal
      setRefetch((n) => n + 1);
    } catch {
      setError("Failed to delete session.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="history-empty">
        <p className="history-empty__text">Loading history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-empty">
        <p className="history-empty__text history-empty__text--error">
          {error}
        </p>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="history-empty">
        <p className="history-empty__text">No history yet.</p>
      </div>
    );
  }

  return (
    <>
      <div className="history-wrap">
        {/* Sessions list */}
        <div className="history-list">
          {sessions.map((session) => (
            <div key={session._id} className="history-session">
              {/* Session header */}
              <div className="history-session__header-row">
                <button
                  className={`history-session__header ${expanded === session._id ? "history-session__header--open" : ""}`}
                  onClick={() =>
                    setExpanded(
                      expanded === session._id ? undefined : session._id,
                    )
                  }
                >
                  <div className="history-session__meta">
                    <span className="history-session__id">
                      <FolderIcon />
                      Session {session._id.slice(-6).toUpperCase()}
                    </span>
                    <span className="history-session__time">
                      {new Date(session.sessionStartTime).toLocaleString()}
                      <span className="history-session__sep">→</span>
                      {new Date(session.sessionEndTime).toLocaleString()}
                    </span>
                  </div>
                  <div className="history-session__right">
                    <span className="history-session__count">
                      {session.logs.length} logs
                    </span>
                    <span
                      className={`history-chevron ${expanded === session._id ? "history-chevron--open" : ""}`}
                    >
                      <ChevronIcon />
                    </span>
                  </div>
                </button>

                {/* Delete button */}
                <button
                  className="history-delete-btn"
                  onClick={() => setDeleteId(session._id)}
                  title="Delete session"
                >
                  <TrashIcon />
                </button>
              </div>

              {/* Expanded logs */}
              {expanded === session._id && (
                <div className="history-logs">
                  {session.logs.map((log, i) => {
                    let aiResult: AiResult;
                    try {
                      aiResult = JSON.parse(log.aiResponse);
                    } catch {
                      return null;
                    }
                    const severity = aiResult.severity as Severity;
                    const config =
                      SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.low;

                    return (
                      <div key={i} className="history-log-entry">
                        <div
                          className={`history-log-entry__accent severity-${severity}`}
                        />
                        <div className="history-log-entry__thumb">
                          <img
                            src={log.imageUrl}
                            alt="frame"
                            className="history-log-entry__img"
                          />
                        </div>
                        <div className="history-log-entry__content">
                          <p className="history-log-entry__timestamp">
                            {new Date(log.timestamp).toLocaleString()}
                          </p>
                          <p className="history-log-entry__message">
                            {aiResult.description}
                          </p>
                          <span
                            className={`log-entry__severity severity-${severity}`}
                          >
                            {config.label}
                          </span>
                          <div
                            className={`log-entry__anomaly severity-${severity}`}
                          >
                            <div className="log-entry__anomaly-header">
                              <WarningIcon />
                              <span>ANOMALY DETECTED</span>
                            </div>
                            <p className="log-entry__anomaly-text">
                              {aiResult.anomaly}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="history-pagination">
            <button
              className="history-page-btn"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeftIcon />
              Prev
            </button>
            <span className="history-page-info">
              {page} / {totalPages}
            </span>
            <button
              className="history-page-btn"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRightIcon />
            </button>
          </div>
        )}
      </div>

      {/* ── Delete confirmation modal ── */}
      {deleteId && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteId(undefined);
          }}
        >
          <div className="modal-card delete-modal">
            <div className="modal-header">
              <h2 className="modal-title">Delete Session</h2>
              <button
                className="modal-close"
                onClick={() => setDeleteId(undefined)}
              >
                <CloseIcon />
              </button>
            </div>

            <div className="delete-modal__body">
              <div className="delete-modal__icon">
                <TrashIcon />
              </div>
              <p className="delete-modal__message">
                Are you sure you want to delete session{" "}
                <span className="delete-modal__id">
                  {deleteId.slice(-6).toUpperCase()}
                </span>
                ? This will permanently remove all logs in this session.
              </p>
            </div>

            <div className="modal-footer">
              <button
                className="modal-btn-ghost"
                onClick={() => setDeleteId(undefined)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="delete-modal__confirm-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>    
      )}
    </>
  );
}

// ── Icons ──────────────────────────────────────────────────────────────────
function FolderIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 13, height: 13 }}
    >
      <path d="M1 4.5A1.5 1.5 0 012.5 3h3l1.5 2H12.5A1.5 1.5 0 0114 6.5v5a1.5 1.5 0 01-1.5 1.5h-10A1.5 1.5 0 011 11V4.5z" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 13, height: 13 }}
    >
      <path d="M4 6l3.5 3.5L11 6" />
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

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 14, height: 14 }}
    >
      <path d="M2 4h11M5 4V3h5v1M6 7v4M9 7v4M3 4l.8 8.5a1 1 0 001 .9h5.4a1 1 0 001-.9L12 4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      style={{ width: 14, height: 14 }}
    >
      <path d="M2 2l11 11M13 2L2 13" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      style={{ width: 13, height: 13 }}
    >
      <path d="M9 3L5.5 7.5 9 12" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      viewBox="0 0 15 15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      style={{ width: 13, height: 13 }}
    >
      <path d="M6 3l3.5 4.5L6 12" />
    </svg>
  );
}
