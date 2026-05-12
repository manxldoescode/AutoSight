import { useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { Sidebar } from "./components/sidebar/Sidebar";
import { Topbar } from "./components/topbar/Topbar";
import { Canvas } from "./components/Canvas";
import { LinkModal } from "./components/LinkModal";
import { AuthPage } from "./pages/AuthPage";
import { isAuthenticated } from "./utils/auth";
import "./app.css";

export default function App() {
  const [authed, setAuthed] = useState(() => isAuthenticated());
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [interval, setInterval] = useState<number>(5000);

  const handleAuth = () => {
    setAuthed(true);
    navigate("/"); // redirect to dashboard after login
  };

  const handleSessionStart = (id: string, intervalMs: number) => {
    setSessionId(id);
    setInterval(intervalMs * 1000);
  };

  const handleNavChange = (label: string) => {
    setActiveNav(label);
    if (label == "New Sight") setModalOpen(true);
  };

  return (
    <Routes>
      {/* /auth — always accessible */}
      <Route
        path="/auth"
        element={
          authed ? (
            <Navigate to="/" replace /> // already logged in → go to dashboard
          ) : (
            <AuthPage onAuth={handleAuth} />
          )
        }
      />

      {/* / — protected, redirect to /auth if not logged in */}
      <Route
        path="/"
        element={
          !authed ? (
            <Navigate to="/auth" replace />
          ) : (
            <div className="shell">
              <Sidebar activeNav={activeNav} onNavChange={handleNavChange} />
              <main className="main">
                <Topbar
                  activeNav={activeNav}
                  onNew={() => setModalOpen(true)}
                />
                <Canvas
                  sessionId={sessionId}
                  activeNav={activeNav}
                  intervalMs={interval}
                />
              </main>
              {modalOpen && (
                <LinkModal
                  onClose={() => setModalOpen(false)}
                  onSessionStart={handleSessionStart}
                />
              )}
            </div>
          )
        }
      />

      {/* Catch-all — anything unknown goes to /auth */}
      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  );
}
