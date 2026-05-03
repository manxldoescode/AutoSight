import { useState } from "react";
import { LinkInput } from "./inputLink";

interface LinkModalProps {
  onClose: () => void;
}

export function LinkModal({ onClose }: LinkModalProps) {
  const [url, setUrl] = useState("");

  // Close when clicking the backdrop, not the card itself
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-card">

        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">Add YouTube Link</h2>
          <button className="modal-close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          <LinkInput value={url} onChange={setUrl} />
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="modal-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="modal-btn-primary" onClick={() => {}}>
            Confirm
          </button>
        </div>

      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 15 15" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round"
      style={{ width: 14, height: 14 }}>
      <path d="M2 2l11 11M13 2L2 13" />
    </svg>
  );
}