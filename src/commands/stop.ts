import chalk from 'chalk';
import { loadConfig } from '../lib/config';
import { stopDashboard } from '../lib/process-manager';

export function cmdStop(name: string): void {
  const { dashboards } = loadConfig();
  if (!dashboards.find(d => d.name === name)) {
    console.error(chalk.red(`No dashboard named "${name}".`));
    process.exit(1);
  }
  stopDashboard(name);
}
