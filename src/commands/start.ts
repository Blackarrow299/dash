import chalk from 'chalk';
import { loadConfig } from '../lib/config';
import { startDashboard } from '../lib/process-manager';

export async function cmdStart(name: string): Promise<void> {
  const { dashboards } = loadConfig();
  const db = dashboards.find(d => d.name === name);
  if (!db) {
    console.error(chalk.red(`No dashboard named "${name}". Run \`dash list\` to see available.`));
    process.exit(1);
  }
  await startDashboard(db);
}
