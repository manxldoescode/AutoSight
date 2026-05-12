export interface NavItemDef {
  label: string;
  icon: React.ReactNode;
  badge?: string;
  badgeType?: "default" | "new";
}

export type Severity = "low" | "medium" | "high";

export interface AiResult {
  description: string;
  severity: Severity;
  anomaly: string;
}

export interface LogEntry {
  id: string;
  imageUrl: string;
  cloudinaryPublicId: string;
  aiResult: AiResult;
  snipped: string;
  timestamp: string;
}

export interface HistoryLog {
  imageUrl: string;
  aiResponse: string;
  snipped: string;
  timestamp: string;
}

export interface HistorySession {
  _id: string;
  sessionStartTime: string;
  sessionEndTime: string;
  logs: HistoryLog[];
}
