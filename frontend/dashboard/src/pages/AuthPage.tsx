import { useState, type FormEventHandler } from "react";
import { setToken } from "../utils/auth";

type AuthMode = "login" | "signup";

interface FieldState {
  value: string;
  touched: boolean;
}

function validateEmail(email: string): string | undefined {
  if (!email) return "Email is required.";
}

function validatePassword(password: string): string | undefined {
  if (!password) return "Password is required.";
}

export function AuthPage({ onAuth }: { onAuth: () => void }) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState<FieldState>({ value: "", touched: false });
  const [password, setPassword] = useState<FieldState>({
    value: "",
    touched: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | undefined>(undefined);

  const emailError = email.touched ? validateEmail(email.value) : undefined;
  const passwordError = password.touched
    ? validatePassword(password.value)
    : undefined;
  const isValid =
    !validateEmail(email.value) && !validatePassword(password.value);

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setEmail((f) => ({ ...f, touched: true }));
    setPassword((f) => ({ ...f, touched: true }));
    if (!isValid) return;
    setLoading(true);
    setServerError(undefined);

    try {
      const endpoint =
        mode === "login"
          ? "http://localhost:5000/auth/login"
          : "http://localhost:5000/auth/signup";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: email.value,
          password: password.value,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setServerError(data.message ?? "Something went wrong. Try again.");
        return;
      }

      console.log(data);

      setToken(data.accessToken);
      console.log("stored token:", localStorage.getItem("accessToken"));
      onAuth();
    } catch {
      setServerError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setEmail({ value: "", touched: false });
    setPassword({ value: "", touched: false });
    setServerError(undefined);
  };

  return (
    <div className="auth-shell">
      {/* Left panel — branding */}
      <div className="auth-left">
        <div className="auth-logo">
          <LogoIcon />
          <span>AutoSight</span>
        </div>
        <blockquote className="auth-quote">"Eyes that never blink."</blockquote>
      </div>

      {/* Right panel — form */}
      <div className="auth-right">
        <div className="auth-card">
          {/* Header */}
          <div className="auth-card__header">
            <h1 className="auth-card__title">
              {mode === "login" ? "Welcome back" : "Create an account"}
            </h1>
            <p className="auth-card__sub">
              {mode === "login"
                ? "Enter your credentials to sign in."
                : "Fill in the details below to get started."}
            </p>
          </div>

          {/* Form */}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="auth-email">
                Email
              </label>
              <div
                className={`auth-input-wrapper ${emailError ? "auth-input-wrapper--error" : ""}`}
              >
                <span className="auth-input-icon">
                  <MailIcon />
                </span>
                <input
                  id="auth-email"
                  className="auth-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email.value}
                  onChange={(e) =>
                    setEmail({ value: e.target.value, touched: false })
                  }
                  onBlur={() => setEmail((f) => ({ ...f, touched: true }))}
                  autoComplete="email"
                />
              </div>
              {emailError && <p className="auth-field__error">{emailError}</p>}
            </div>

            {/* Password */}
            <div className="auth-field">
              <div className="auth-field__row">
                <label className="auth-field__label" htmlFor="auth-password">
                  Password
                </label>
                {mode === "login" && (
                  <button type="button" className="auth-forgot">
                    Forgot password?
                  </button>
                )}
              </div>
              <div
                className={`auth-input-wrapper ${passwordError ? "auth-input-wrapper--error" : ""}`}
              >
                <span className="auth-input-icon">
                  <LockIcon />
                </span>
                <input
                  id="auth-password"
                  className="auth-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password.value}
                  onChange={(e) =>
                    setPassword({ value: e.target.value, touched: false })
                  }
                  onBlur={() => setPassword((f) => ({ ...f, touched: true }))}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                />
                <button
                  type="button"
                  className="auth-input-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {passwordError && (
                <p className="auth-field__error">{passwordError}</p>
              )}
            </div>

            {/* Server error */}
            {serverError && (
              <p className="auth-field__error auth-server-error">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              className={`auth-submit ${loading ? "auth-submit--loading" : ""}`}
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>

          {/* Toggle mode */}
          <p className="auth-toggle">
            {mode === "login"
              ? "Don't have an account? "
              : "Already have an account? "}
            <button
              type="button"
              className="auth-toggle__btn"
              onClick={() => switchMode(mode === "login" ? "signup" : "login")}
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Icons ──────────────────────────────────────────────────────────────────
function LogoIcon() {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 18, height: 18 }}
    >
      <rect x="1" y="1" width="5" height="5" rx="1" />
      <rect x="8" y="1" width="5" height="5" rx="1" />
      <rect x="1" y="8" width="5" height="5" rx="1" />
      <rect x="8" y="8" width="5" height="5" rx="1" />
    </svg>
  );
}

function MailIcon() {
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
      <rect x="1" y="3" width="13" height="9" rx="1.5" />
      <path d="M1 3.5l6.5 5 6.5-5" />
    </svg>
  );
}

function LockIcon() {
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
      <rect x="2.5" y="6.5" width="10" height="7" rx="1.5" />
      <path d="M5 6.5V4.5a2.5 2.5 0 015 0v2" />
    </svg>
  );
}

function EyeIcon() {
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
      <path d="M1 7.5S3.5 3 7.5 3s6.5 4.5 6.5 4.5S11.5 12 7.5 12 1 7.5 1 7.5z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </svg>
  );
}

function EyeOffIcon() {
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
      <path d="M2 2l11 11M6.5 6.6A1.5 1.5 0 008.4 8.5M4.5 4.6C2.8 5.7 1 7.5 1 7.5S3.5 12 7.5 12c1.2 0 2.3-.4 3.2-.9M7 3c.2 0 .3 0 .5 0C11.5 3 14 7.5 14 7.5s-.6 1.1-1.7 2.2" />
    </svg>
  );
}
