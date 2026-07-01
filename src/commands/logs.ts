import path from 'path';
import fs from 'fs';
import { spawn } from 'child_process';
import chalk from 'chalk';
import { loadConfig, getLogsDir } from '../lib/config';

export function cmdLogs(name: string): void {
  const { dashboards } = loadConfig();
  if (!dashboards.find(d => d.name === name)) {
    console.error(chalk.red(`No dashboard named "${name}".`));
    process.exit(1);
  }

  const logFile = path.join(getLogsDir(), `${name}.log`);
  if (!fs.existsSync(logFile)) {
    console.log(chalk.gray(`No log file yet for "${name}". Start the dashboard first.`));
    return;
  }

  if (process.platform === 'win32') {
    // PowerShell tail equivalent
    const ps = spawn('powershell', ['-Command', `Get-Content -Wait -Tail 50 "${logFile}"`], { stdio: 'inherit' });
    ps.on('close', () => process.exit(0));
  } else {
    const tail = spawn('tail', ['-f', '-n', '50', logFile], { stdio: 'inherit' });
    tail.on('close', () => process.exit(0));
  }
}
