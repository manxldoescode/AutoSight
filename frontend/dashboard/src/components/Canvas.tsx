import { LogFeed } from "./LogFeed";
import { HistoryView } from "./HistoryView";

interface CanvasProps {
  sessionId?: string;
  activeNav: string;
  intervalMs?: number;
}

export function Canvas({
  sessionId,
  activeNav,
  intervalMs = 5000,
}: CanvasProps) {
  if (activeNav === "History") {
    return (
      <div className="canvas-wrap">
        <div className="canvas-feed-header">
          <h2 className="canvas-feed-title">History</h2>
        </div>
        <HistoryView />
      </div>
    );
  }

  // Live feed
  return (
    <div className="canvas-wrap">
      <div className="canvas-feed-header">
        <h2 className="canvas-feed-title">Live Feed</h2>
        {sessionId && <span className="canvas-feed-dot" />}
      </div>

      {sessionId ? (
        <LogFeed sessionId={sessionId} intervalMs={intervalMs} />
      ) : (
        <div className="log-feed-empty">
          <p className="log-feed-empty__text">
            Submit a YouTube link to start monitoring.
          </p>
        </div>
      )}
    </div>
  );
}
