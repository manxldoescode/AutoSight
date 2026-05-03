import { useState } from "react";
import { Sidebar } from "./components/sidebar/Sidebar";
import { Topbar } from "./components/topbar/Topbar";
import { Canvas } from "./components/Canvas";
import { LinkModal } from "./components/LinkModal";
import "./app.css";

export default function App() {
  const [activeNav, setActiveNav] = useState<string>("Dashboard");
  const [modalOpen, setModalOpen] = useState(false);

  const handleNavChange = (label : string) => {
    setActiveNav(label);
    if(label == "New Sight") setModalOpen(true);
  }

  return (
    <div className="shell">
      <Sidebar activeNav={activeNav} onNavChange={handleNavChange} />

      <main className="main">
        <Topbar activeNav={activeNav} />
        <Canvas />
      </main>

      {modalOpen && <LinkModal onClose={() => setModalOpen(false)} />}
    </div>
  );
}
