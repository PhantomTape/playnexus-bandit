import React, { useState } from 'react';
import './ScanPanel.css';

interface ScanPanelProps {
  onScanStart: (options: any) => void;
  onScanStop: () => void;
  isScanning: boolean;
  progress: number;
}

export const ScanPanel: React.FC<ScanPanelProps> = ({ onScanStart, onScanStop, isScanning, progress }) => {
  const [target, setTarget] = useState('');
  const [severity, setSeverity] = useState<string[]>([]);
  const [confidence, setConfidence] = useState<string[]>([]);
  const [skip, setSkip] = useState('');
  const [level, setLevel] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isScanning) {
      onScanStop();
    } else {
      onScanStart({
        target: target || '.',
        severity: severity.length > 0 ? severity : undefined,
        confidence: confidence.length > 0 ? confidence : undefined,
        skip: skip ? skip.split(',').map(s => s.trim()) : undefined,
        level: level > 0 ? level : undefined
      });
    }
  };

  const toggleSeverity = (sev: string) => {
    setSeverity(prev => 
      prev.includes(sev) 
        ? prev.filter(s => s !== sev)
        : [...prev, sev]
    );
  };

  const toggleConfidence = (conf: string) => {
    setConfidence(prev => 
      prev.includes(conf) 
        ? prev.filter(c => c !== conf)
        : [...prev, conf]
    );
  };

  return (
    <div className="scan-panel liquid-glass-panel">
      <h2 className="panel-title glitch-text">Bandit Configuration</h2>
      <form onSubmit={handleSubmit} className="scan-form">
        <div className="form-group">
          <label className="form-label">Target Path</label>
          <input 
            type="text" 
            value={target} 
            onChange={(e) => setTarget(e.target.value)} 
            placeholder="/path/to/project or . for current" 
            className="liquid-input" 
            disabled={isScanning} 
          />
        </div>
        <div className="form-group">
          <label className="form-label">Severity Level</label>
          <div className="checkbox-group">
            {['critical', 'high', 'medium', 'low'].map(sev => (
              <label key={sev} className="checkbox-label">
                <input 
                  type="checkbox" 
                  checked={severity.includes(sev)} 
                  onChange={() => toggleSeverity(sev)} 
                  disabled={isScanning} 
                  className="crystal-checkbox" 
                />
                <span>{sev}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Confidence Level</label>
          <div className="checkbox-group">
            {['high', 'medium', 'low'].map(conf => (
              <label key={conf} className="checkbox-label">
                <input 
                  type="checkbox" 
                  checked={confidence.includes(conf)} 
                  onChange={() => toggleConfidence(conf)} 
                  disabled={isScanning} 
                  className="crystal-checkbox" 
                />
                <span>{conf}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Skip Tests (comma-separated)</label>
          <input 
            type="text" 
            value={skip} 
            onChange={(e) => setSkip(e.target.value)} 
            placeholder="B201,B506" 
            className="liquid-input" 
            disabled={isScanning} 
          />
        </div>
        <div className="form-group">
          <label className="form-label">Level: {level}</label>
          <input 
            type="range" 
            min="1" 
            max="4" 
            value={level} 
            onChange={(e) => setLevel(parseInt(e.target.value))} 
            className="crystal-slider" 
            disabled={isScanning} 
          />
        </div>
        {isScanning && (
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">{progress}%</span>
          </div>
        )}
        <button 
          type="submit" 
          className={`scan-button ${isScanning ? 'pulsing' : ''}`}
        >
          {isScanning ? 'Stop Scan' : 'Start Bandit Scan'}
        </button>
      </form>
    </div>
  );
};
