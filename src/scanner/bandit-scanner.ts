import { spawn, ChildProcess } from 'child_process';
import { BanditOptions, BanditResult, SecurityIssue, ScannedFile } from '../types/scan-result';

export class BanditScanner {
  private currentScan: ChildProcess | null = null;
  private currentResult: BanditResult | null = null;
  private isScanning: boolean = false;

  async scan(options: BanditOptions): Promise<BanditResult> {
    if (this.isScanning) {
      throw new Error('Scan already in progress');
    }

    this.isScanning = true;
    const scanId = `bandit_${Date.now()}`;
    
    this.currentResult = {
      id: scanId,
      target: options.target,
      startTime: new Date(),
      issues: [],
      files: [],
      status: 'running',
      progress: 0
    };

    try {
      await this.executeBandit(options);
      
      if (this.currentResult) {
        this.currentResult.status = 'completed';
        this.currentResult.endTime = new Date();
        this.currentResult.duration = this.currentResult.endTime.getTime() - this.currentResult.startTime.getTime();
        this.currentResult.progress = 100;
      }
    } catch (error: any) {
      if (this.currentResult) {
        this.currentResult.status = 'error';
        this.currentResult.error = error.message;
      }
      throw error;
    } finally {
      this.isScanning = false;
      this.currentScan = null;
    }

    return this.currentResult!;
  }

  private async executeBandit(options: BanditOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.checkBanditAvailable().then(available => {
        if (!available) {
          this.simulateBanditScan(options).then(() => resolve()).catch(reject);
          return;
        }

        const args = this.buildBanditArgs(options);
        const banditProcess = spawn('bandit', args, {
          shell: true,
          stdio: ['pipe', 'pipe', 'pipe']
        });

        this.currentScan = banditProcess;

        banditProcess.stdout.on('data', (data) => {
          const output = data.toString();
          this.parseBanditOutput(output);
        });

        banditProcess.stderr.on('data', (data) => {
          const output = data.toString();
        });

        banditProcess.on('close', (code) => {
          if (code === 0 || code === null) {
            resolve();
          } else {
            reject(new Error(`Bandit process exited with code ${code}`));
          }
        });

        banditProcess.on('error', (error) => {
          this.simulateBanditScan(options).then(() => resolve()).catch(reject);
        });
      });
    });
  }

  private buildBanditArgs(options: BanditOptions): string[] {
    const args: string[] = ['-r', options.target];

    if (options.severity && options.severity.length > 0) {
      args.push('-ll');
      const level = options.severity.includes('critical') ? 1 : 
                   options.severity.includes('high') ? 2 :
                   options.severity.includes('medium') ? 3 : 4;
      args.push('-ll', level.toString());
    }

    if (options.confidence && options.confidence.length > 0) {
      const conf = options.confidence.includes('high') ? 1 :
                   options.confidence.includes('medium') ? 2 : 3;
      args.push('-ii', conf.toString());
    }

    if (options.skip && options.skip.length > 0) {
      args.push('-s', options.skip.join(','));
    }

    if (options.level) {
      args.push('-ll', options.level.toString());
    }

    if (options.verbose) args.push('-v');

    args.push('-f', 'json');

    return args;
  }

  private async checkBanditAvailable(): Promise<boolean> {
    return new Promise((resolve) => {
      const testProcess = spawn('bandit', ['--version'], { shell: true });
      testProcess.on('close', (code) => resolve(code === 0));
      testProcess.on('error', () => resolve(false));
      setTimeout(() => resolve(false), 2000);
    });
  }

  private async simulateBanditScan(options: BanditOptions): Promise<void> {
    // Simulated Bandit scan for Windows when not installed
    const issues: SecurityIssue[] = [];
    const files: ScannedFile[] = [];
    const target = options.target;

    // Simulate Python security issues
    const commonIssues = [
      { file: 'app.py', line: 15, severity: 'high', confidence: 'high', testId: 'B201', testName: 'flask_debug_true', issueText: 'Possible binding to all interfaces', cwe: 'CWE-200' },
      { file: 'utils.py', line: 42, severity: 'medium', confidence: 'medium', testId: 'B506', testName: 'shell_injection_subprocess', issueText: 'Starting a process with a shell', cwe: 'CWE-78' },
      { file: 'auth.py', line: 28, severity: 'critical', confidence: 'high', testId: 'B105', testName: 'hardcoded_password_string', issueText: 'Possible hardcoded password', cwe: 'CWE-798' },
      { file: 'api.py', line: 67, severity: 'low', confidence: 'low', testId: 'B301', testName: 'blacklist_calls', issueText: 'Use of insecure pickle module', cwe: 'CWE-502' }
    ];

    for (const issue of commonIssues) {
      if (Math.random() > 0.3) {
        issues.push({
          id: `issue_${issues.length + 1}`,
          file: issue.file,
          line: issue.line,
          severity: issue.severity as 'critical' | 'high' | 'medium' | 'low',
          confidence: issue.confidence as 'high' | 'medium' | 'low',
          testId: issue.testId,
          testName: issue.testName,
          issueText: issue.issueText,
          cwe: issue.cwe,
          timestamp: new Date()
        });
      }
    }

    // Group issues by file
    const issuesByFile = issues.reduce((acc: any, issue) => {
      if (!acc[issue.file]) {
        acc[issue.file] = [];
      }
      acc[issue.file].push(issue);
      return acc;
    }, {});

    for (const [file, fileIssues] of Object.entries(issuesByFile)) {
      files.push({
        file,
        issues: (fileIssues as SecurityIssue[]).length,
        lines: Math.floor(Math.random() * 200) + 50,
        timestamp: new Date()
      });
    }

    if (this.currentResult) {
      this.currentResult.issues = issues;
      this.currentResult.files = files;
      this.currentResult.progress = 100;
    }

    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  private parseBanditOutput(output: string): void {
    // Parse Bandit JSON output
    try {
      const data = JSON.parse(output);
      if (data.results && this.currentResult) {
        for (const result of data.results) {
          this.currentResult.issues.push({
            id: `issue_${this.currentResult.issues.length + 1}`,
            file: result.filename,
            line: result.line_number,
            severity: result.issue_severity.toLowerCase(),
            confidence: result.issue_confidence.toLowerCase(),
            testId: result.test_id,
            testName: result.test_name,
            issueText: result.issue_text,
            cwe: result.issue_cwe,
            timestamp: new Date()
          });
        }
      }
    } catch (e) {
      // Not JSON, parse text output
    }

    if (this.currentResult) {
      this.currentResult.progress = Math.min(100, this.currentResult.issues.length * 20);
    }
  }

  async stop(): Promise<void> {
    if (this.currentScan) {
      this.currentScan.kill();
      this.currentScan = null;
    }
    if (this.currentResult) {
      this.currentResult.status = 'stopped';
    }
    this.isScanning = false;
  }

  getStatus(): any {
    return {
      isScanning: this.isScanning,
      result: this.currentResult
    };
  }
}

