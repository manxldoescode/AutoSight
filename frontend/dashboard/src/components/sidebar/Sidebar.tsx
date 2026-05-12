import { useState } from "react";
import { NavItem } from "./NavItem";
import {
  GridIcon,
  PlusIcon,
  // ListIcon,
  ClockIcon,
  // UsersIcon,
  // SettingsIcon,
  // HomeIcon,
  // SearchIcon,
  DotsIcon,
  ChevronDownIcon,
  WorkspaceLogo,
} from "../Icons";
import type { NavItemDef } from "../../types";

interface SidebarProps {
  activeNav: string;
  onNavChange: (label: string) => void;
}

const NAV_MAIN: NavItemDef[] = [
  { label: "Dashboard", icon: <GridIcon /> },
  { label: "History", icon: <ClockIcon /> },
  { label: "New Sight", icon: <PlusIcon />, badge: "New", badgeType: "new" }
];

// const NAV_WORKSPACE: NavItemDef[] = [
//   { label: "Team",     icon: <ListIcon /> },
//   { label: "Members",  icon: <UsersIcon />, badge: "12" },
//   { label: "Settings", icon: <SettingsIcon /> },
// ];

// const NAV_QUICK: NavItemDef[] = [
//   { label: "New Item", icon: <PlusIcon /> },
//   { label: "Home",     icon: <HomeIcon /> },
//   { label: "Search",   icon: <SearchIcon /> },
// ];

export function Sidebar({ activeNav, onNavChange }: SidebarProps) {
  const [wsHovered, setWsHovered] = useState(false);
  const [userHovered, setUserHovered] = useState(false);

  return (
    <aside className="sidebar">
      {/* Workspace switcher */}
      <div className="sidebar__header">
        <button
          className={`workspace-btn ${wsHovered ? "workspace-btn--hovered" : ""}`}
          onMouseEnter={() => setWsHovered(true)}
          onMouseLeave={() => setWsHovered(false)}
        >
          <span className="workspace-btn__icon">
            <WorkspaceLogo />
          </span>
          <span className="workspace-btn__name">AutoSight</span>
          <span className="workspace-btn__chevron">
            <ChevronDownIcon />
          </span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar__nav">
        <div className="nav-section">
          {NAV_MAIN.map((item) => (
            <NavItem
              key={item.label}
              {...item}
              active={activeNav === item.label}
              onClick={() => onNavChange(item.label)}
            />
          ))}
        </div>
      </nav>
      {/* User row */}
      <div className="sidebar__footer">
        <div
          className={`user-row ${userHovered ? "user-row--hovered" : ""}`}
          onMouseEnter={() => setUserHovered(true)}
          onMouseLeave={() => setUserHovered(false)}
        >
          <div className="user-avatar">AK</div>
          <div className="user-info">
            <p className="user-info__name">Aryan Kumar</p>
            <p className="user-info__email">aryan@acme.inc</p>
          </div>
          <span className="user-row__dots">
            <DotsIcon />
          </span>
        </div>
      </div>
    </aside>
  );
}
