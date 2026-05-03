interface IconProps {
  size?: number;
}

export const GridIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="1" width="5.5" height="5.5" rx="1" />
    <rect x="8.5" y="1" width="5.5" height="5.5" rx="1" />
    <rect x="1" y="8.5" width="5.5" height="5.5" rx="1" />
    <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1" />
  </svg>
);

export const PlusIcon = ({ size = 15 }: IconProps) => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ width: size, height: size }}>
    <path d="M7 1v13M1 7h13" />
  </svg>
);

export const ListIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M2 4h11M2 7.5h7M2 11h5" />
  </svg>
);

export const ClockIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="7.5" cy="7.5" r="6" />
    <path d="M7.5 4.5v3.5l2 2" />
  </svg>
);

export const UsersIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="7.5" cy="4.5" r="2.5" />
    <path d="M2 13c0-3.038 2.462-5.5 5.5-5.5S13 9.962 13 13" />
  </svg>
);

export const SettingsIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="7.5" cy="7.5" r="2" />
    <path d="M7.5 1v1.5M7.5 12V13.5M1 7.5h1.5M12 7.5H13.5M3.05 3.05l1.06 1.06M10.89 10.89l1.06 1.06M10.89 4.11L9.83 5.17M3.05 11.95l1.06-1.06" />
  </svg>
);

export const HomeIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7.5 1L2 5v9h4V9h3v5h4V5L7.5 1z" />
  </svg>
);

export const SearchIcon = ({ size = 15 }: IconProps) => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ width: size, height: size }}>
    <circle cx="6" cy="6" r="4.5" />
    <path d="M10 10l3 3" />
  </svg>
);

export const BellIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7.5 1.5A4.5 4.5 0 013 6c0 2.5-.5 4-1.5 5h12C12.5 10 12 8.5 12 6a4.5 4.5 0 00-4.5-4.5z" />
    <path d="M6 11c0 .828.672 1.5 1.5 1.5S9 11.828 9 11" />
  </svg>
);

export const DotsIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="3" cy="7.5" r="1" />
    <circle cx="7.5" cy="7.5" r="1" />
    <circle cx="12" cy="7.5" r="1" />
  </svg>
);

export const ChevronDownIcon = () => (
  <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 9l2 2 2-2" />
  </svg>
);

export const CanvasPlaceholderIcon = () => (
  <svg viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="1" width="13" height="13" rx="2" />
    <path d="M4 7.5h7M7.5 4v7" />
  </svg>
);

export const WorkspaceLogo = () => (
  <svg viewBox="0 0 14 14" fill="none" stroke="#09090b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="1" width="5" height="5" rx="1" />
    <rect x="8" y="1" width="5" height="5" rx="1" />
    <rect x="1" y="8" width="5" height="5" rx="1" />
    <rect x="8" y="8" width="5" height="5" rx="1" />
  </svg>
);
