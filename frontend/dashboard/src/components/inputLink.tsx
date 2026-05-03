import { useState } from "react";

interface LinkInputProps {
    value : string,
    onChange : (value: string) => void,
    error?: string,
    disabled?: boolean
}

function isValidUrl(url : string): boolean {
    if(!url) return true;
    try {
        const {hostname, searchParams} = new URL(url);
        const isYoutubeDomain = 
            hostname === "www.youtube.com" ||
            hostname === "youtube.com" ||
            hostname === "youtu.be";

        const hasVideoId =
            searchParams.get("v") !== null ||
            hostname === "youtu.be";

        return isYoutubeDomain && hasVideoId
    } catch {
        return false;
    }
}

export function LinkInput({value, onChange, disabled} : LinkInputProps){
    const [touched, setTouched] = useState(false);

    const error = 
        touched && !isValidUrl(value)
        ? "Only valid Youtube links are accepted"
        : undefined

    const hasError = !!error

    return (
       <div className="link-input-root">
        {/* Heading */}
        <label className="link-input-label" htmlFor="link-input">
            Youtube Link
        </label>

        <div className={`link-input-wrapper ${hasError ? "link-imput-wrapper--error" : ""} ${disabled ? "link-input--disabled" : ""}`}>

            <span className="link-input-icon">
                <LinkIcon/>
            </span>

            <input
                id = "link-input"
                className = "link-input-field"
                type = "url"
                placeholder="Youtube link"
                value = {value}
                disabled = {disabled}
                onChange= {(e) => onChange(e.target.value)}
                onBlur={() => setTouched(true)}            
            />
        </div>

        <p className={`link-input-hint ${hasError ? "link-input-hint--error" : ""}`}>
        {hasError
          ? error
          : "Only YouTube links are supported (youtube.com or youtu.be)."}
         </p>
       </div>
    );
}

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