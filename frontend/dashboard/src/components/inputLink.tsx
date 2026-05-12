import { useState } from "react";

// ── Types ──────────────────────────────────────────────────────────────────
interface LinkInputProps {
  onSubmit: (data: LinkInputData) => Promise<void>;
  disabled?: boolean;
}

export interface LinkInputData {
  youtubeUrl: string;
  interval: number;
  prompt: string;
}

// ── Validation ─────────────────────────────────────────────────────────────
function isValidYouTubeUrl(url: string): string | undefined {
  if (!url) return "YouTube URL is required.";
  try {
    const { hostname, pathname, searchParams } = new URL(url);
    const isYoutubeDomain =
      hostname === "www.youtube.com" ||
      hostname === "youtube.com" ||
      hostname === "youtu.be";
    const hasVideoId =
      searchParams.get("v") !== null ||
      pathname.startsWith("/shorts/") ||
      hostname === "youtu.be";
    if (!isYoutubeDomain || !hasVideoId)
      return "Only YouTube links are accepted.";
  } catch {
    return "Enter a valid URL.";
  }
}

function validateInterval(value: string): string | undefined {
  if (!value) return "Interval is required.";
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1)
    return "Enter a whole number greater than 0.";
}

function validatePrompt(value: string): string | undefined {
  if (!value.trim()) return "Prompt is required.";
  if (value.trim().length < 10) return "Prompt must be at least 10 characters.";
}

// ── Component ──────────────────────────────────────────────────────────────
export function LinkInput({ onSubmit, disabled }: LinkInputProps) {
  const [url, setUrl] = useState({ value: "", touched: false });
  const [interval, setInterval] = useState({ value: "", touched: false });
  const [prompt, setPrompt] = useState({ value: "", touched: false });
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | undefined>(undefined);

  // Derived errors — only show after field is touched
  const urlError = url.touched ? isValidYouTubeUrl(url.value) : undefined;
  const intervalError = interval.touched
    ? validateInterval(interval.value)
    : undefined;
  const promptError = prompt.touched ? validatePrompt(prompt.value) : undefined;

  const isValid =
    !isValidYouTubeUrl(url.value) &&
    !validateInterval(interval.value) &&
    !validatePrompt(prompt.value);

  const handleSubmit = async () => {
    // Mark all fields touched so errors show
    setUrl((f) => ({ ...f, touched: true }));
    setInterval((f) => ({ ...f, touched: true }));
    setPrompt((f) => ({ ...f, touched: true }));

    if (!isValid) return;

    setLoading(true);
    setServerError(undefined);

    try {
      await onSubmit({
        youtubeUrl: url.value,
        interval: Number(interval.value),
        prompt: prompt.value,
      });
    } catch {
      setServerError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="link-input-root">
      {/* ── YouTube URL ── */}
      <div className="link-field">
        <label className="link-input-label" htmlFor="link-url">
          YouTube Link
        </label>
        <div
          className={`link-input-wrapper ${urlError ? "link-input-wrapper--error" : ""} ${disabled ? "link-input-wrapper--disabled" : ""}`}
        >
          <span className="link-input-icon">
            <LinkIcon />
          </span>
          <input
            id="link-url"
            className="link-input-field"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={url.value}
            disabled={disabled || loading}
            onChange={(e) => setUrl({ value: e.target.value, touched: false })}
            onBlur={() => setUrl((f) => ({ ...f, touched: true }))}
          />
        </div>
        {urlError ? (
          <p className="link-input-hint link-input-hint--error">{urlError}</p>
        ) : (
          <p className="link-input-hint">Only YouTube links are supported.</p>
        )}
      </div>

      {/* ── Interval ── */}
      <div className="link-field">
        <label className="link-input-label" htmlFor="link-interval">
          Interval
        </label>
        <div
          className={`link-input-wrapper ${intervalError ? "link-input-wrapper--error" : ""} ${disabled ? "link-input-wrapper--disabled" : ""}`}
        >
          <span className="link-input-icon">
            <ClockIcon />
          </span>
          <input
            id="link-interval"
            className="link-input-field"
            type="number"
            min={1}
            placeholder="e.g. 10"
            value={interval.value}
            disabled={disabled || loading}
            onChange={(e) =>
              setInterval({ value: e.target.value, touched: false })
            }
            onBlur={() => setInterval((f) => ({ ...f, touched: true }))}
          />
          <span className="link-input-suffix">seconds</span>
        </div>
        {intervalError ? (
          <p className="link-input-hint link-input-hint--error">
            {intervalError}
          </p>
        ) : (
          <p className="link-input-hint">
            How often to run the prompt against the video.
          </p>
        )}
      </div>

      {/* ── Prompt ── */}
      <div className="link-field">
        <label className="link-input-label" htmlFor="link-prompt">
          Prompt
        </label>
        <div
          className={`link-textarea-wrapper ${promptError ? "link-input-wrapper--error" : ""} ${disabled ? "link-input-wrapper--disabled" : ""}`}
        >
          <textarea
            id="link-prompt"
            className="link-textarea-field"
            placeholder="Describe what you want to extract or analyse from the video..."
            value={prompt.value}
            rows={4}
            disabled={disabled || loading}
            onChange={(e) =>
              setPrompt({ value: e.target.value, touched: false })
            }
            onBlur={() => setPrompt((f) => ({ ...f, touched: true }))}
          />
        </div>
        {promptError ? (
          <p className="link-input-hint link-input-hint--error">
            {promptError}
          </p>
        ) : (
          <p className="link-input-hint">Minimum 10 characters.</p>
        )}
      </div>

      {/* ── Server error ── */}
      {serverError && (
        <p className="link-input-hint link-input-hint--error">{serverError}</p>
      )}
      {/* ── Submit ── */}
      <button
        className="modal-btn-primary"
        style={{ width: "100%", height: 36, marginTop: 4 }}
        disabled={loading}
        onClick={handleSubmit}
      >
        {loading ? "Submitting..." : "Confirm"}
      </button>
    </div>
  );
}

// ── Icons ──────────────────────────────────────────────────────────────────
function LinkIcon() {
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
      <path d="M8.5 4.5a3.536 3.536 0 015 5l-1.5 1.5a3.536 3.536 0 01-5-5" />
      <path d="M6.5 10.5a3.536 3.536 0 01-5-5l1.5-1.5a3.536 3.536 0 015 5" />
      <path d="M5.5 9.5l4-4" />
    </svg>
  );
}

function ClockIcon() {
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
      <circle cx="7.5" cy="7.5" r="6" />
      <path d="M7.5 4.5v3.5l2 2" />
    </svg>
  );
}
