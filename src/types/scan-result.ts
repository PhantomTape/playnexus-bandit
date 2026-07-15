export interface BanditResult {
  id: string;
  target: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  issues: SecurityIssue[];
  files: ScannedFile[];
  status: 'running' | 'completed' | 'stopped' | 'error';
  progress: number;
  error?: string;
}

export interface SecurityIssue {
  id: string;
  file: string;
  line: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  confidence: 'high' | 'medium' | 'low';
  testId: string;
  testName: string;
  issueText: string;
  cwe?: string;
  timestamp: Date;
}

export interface ScannedFile {
  file: string;
  issues: number;
  lines: number;
  timestamp: Date;
}

export interface BanditOptions {
  target: string;
  severity?: string[];
  confidence?: string[];
  skip?: string[];
  level?: number;
  verbose?: boolean;
}

