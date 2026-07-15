import React from 'react';
import './ResultsPanel.css';

interface ResultsPanelProps {
  result: any;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="results-panel liquid-glass-panel">
        <h2 className="panel-title glitch-text">Scan Results</h2>
        <div className="empty-state">
          <div className="empty-icon">🛡️</div>
          <h3>No Results Yet</h3>
          <p>Start a Bandit scan to discover Python security issues.</p>
        </div>
      </div>
    );
  }

  const issuesBySeverity = result.issues?.reduce((acc: any, i: any) => {
    acc[i.severity] = (acc[i.severity] || 0) + 1;
    return acc;
  }, {}) || {};

  const formatDuration = (ms?: number) => {
    if (!ms) return 'N/A';
    const seconds = Math.floor(ms / 1000);
    return `${seconds}s`;
  };

  return (
    <div className="results-panel liquid-glass-panel">
      <h2 className="panel-title glitch-text">Scan Results</h2>
      <div className="results-summary">
        <div className="summary-item">
          <strong>Status:</strong> 
          <span className={`status-${result.status}`}>{result.status}</span>
        </div>
        {result.duration && (
          <div className="summary-item">
            <strong>Duration:</strong> {formatDuration(result.duration)}
          </div>
        )}
        {result.files && (
          <div className="summary-item">
            <strong>Files Scanned:</strong> {result.files.length}
          </div>
        )}
        {result.issues && (
          <div className="summary-item">
            <strong>Issues Found:</strong> {result.issues.length}
          </div>
        )}
        {Object.keys(issuesBySeverity).length > 0 && (
          <div className="summary-item">
            <strong>By Severity:</strong>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginLeft: '10px' }}>
              {Object.entries(issuesBySeverity).map(([sev, count]: [string, any]) => (
                <span key={sev} className={`severity-badge ${sev}`}>
                  {sev}: {count}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="results-content">
        {result.issues && result.issues.length > 0 ? (
          <div className="issues-section">
            <h3 className="section-title">Security Issues</h3>
            <div className="issues-list">
              {result.issues.map((issue: any, index: number) => (
                <div key={index} className={`issue-card severity-${issue.severity}`}>
                  <div className="issue-header">
                    <div className="issue-location">{issue.file}:{issue.line}</div>
                    <div className={`issue-severity ${issue.severity}`}>{issue.severity.toUpperCase()}</div>
                  </div>
                  <div className="issue-details">
                    <div className="detail-row">
                      <span className="detail-label">Test ID:</span>
                      <span className="detail-value">{issue.testId}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Test Name:</span>
                      <span className="detail-value">{issue.testName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Issue:</span>
                      <span className="detail-value">{issue.issueText}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Confidence:</span>
                      <span className="detail-value">{issue.confidence}</span>
                    </div>
                    {issue.cwe && (
                      <div className="detail-row">
                        <span className="detail-label">CWE:</span>
                        <span className="detail-value">{issue.cwe}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : result.status === 'completed' ? (
          <div className="empty-state">
            <div className="empty-icon">✓</div>
            <h3>No Issues Found</h3>
            <p>Your Python code appears to be secure!</p>
          </div>
        ) : null}

        {result.files && result.files.length > 0 ? (
          <div className="files-section">
            <h3 className="section-title">Scanned Files</h3>
            {result.files.map((file: any, index: number) => (
              <div key={index} className="file-card">
                <div className="file-header">
                  <div className="file-name">{file.file}</div>
                  {file.issues > 0 && (
                    <div className="issue-count">{file.issues} issues</div>
                  )}
                </div>
                <div className="file-details">
                  <div className="detail-row">
                    <span className="detail-label">Lines:</span>
                    <span className="detail-value">{file.lines}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};
