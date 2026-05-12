import { useState } from "react";
import { SearchIcon, BellIcon, PlusIcon } from "../Icons";

interface TopbarProps {
  activeNav: string;
  onNew: () => void;
}

interface IconButtonProps {
  children: React.ReactNode;
  title?: string;
}

function IconButton({ children, title }: IconButtonProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      className={`icon-btn ${hovered ? "icon-btn--hovered" : ""}`}
      title={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </button>
  );
}

export function Topbar({ activeNav, onNew }: TopbarProps) {
  return (
    <header className="topbar">
      <nav className="breadcrumb" aria-label="breadcrumb">
        <span className="breadcrumb__segment">Workspace</span>
        <span className="breadcrumb__sep">/</span>
        <span className="breadcrumb__current">{activeNav}</span>
      </nav>

      <div className="topbar__actions">
        <IconButton title="Search">
          <SearchIcon size={14} />
        </IconButton>
        <IconButton title="Notifications">
          <BellIcon />
        </IconButton>
        <button className="btn-primary" onClick={onNew}>
          <PlusIcon size={13} />
          New
        </button>
      </div>
    </header>
  );
}
