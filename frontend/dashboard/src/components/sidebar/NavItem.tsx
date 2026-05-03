import { useState } from "react";
import type { NavItemDef } from "../../types";
import { tokens } from "../../tokens";

interface NavItemProps extends NavItemDef {
  active: boolean;
  onClick: () => void;
}

export function NavItem({ icon, label, badge, badgeType = "default", active, onClick }: NavItemProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      className={`nav-item ${active ? "nav-item--active" : ""} ${hovered ? "nav-item--hovered" : ""}`}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="nav-item__icon">{icon}</span>
      <span className="nav-item__label">{label}</span>
      {badge && (
        <span className={`nav-badge ${badgeType === "new" ? "nav-badge--new" : ""}`}>
          {badge}
        </span>
      )}
    </button>
  );
}
