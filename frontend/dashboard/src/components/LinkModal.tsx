import { LinkInput } from "./inputLink";
import type { LinkInputData } from "./inputLink";
import { getToken } from "../utils/auth";

interface LinkModalProps {
  onClose: () => void;
  onSessionStart: (sessionId: string, interval: number) => void;
}

export function LinkModal({ onClose, onSessionStart }: LinkModalProps) {
  const handleSubmit = async (data: LinkInputData) => {
    const endpoint = "http://localhost:5000/api/start";
    console.log("token in modal:", getToken());
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({
        youtubeUrl: data.youtubeUrl,
        interval: data.interval,
        prompt: data.prompt,
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message ?? "Failed to submit.");
    }
    onSessionStart(result.sessionId, data.interval);
    onClose(); // success → close modal
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-card">
        <div className="modal-header">
          <h2 className="modal-title">Add YouTube Video</h2>
          <button className="modal-close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="modal-body">
          <LinkInput onSubmit={handleSubmit} />
        </div>

        <div className="modal-footer">
          <button className="modal-btn-ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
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
