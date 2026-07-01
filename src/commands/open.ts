import chalk from 'chalk';
import open from 'open';
import { loadConfig } from '../lib/config';

export async function cmdOpen(name: string): Promise<void> {
  const { dashboards } = loadConfig();
  const db = dashboards.find(d => d.name === name);
  if (!db) {
    console.error(chalk.red(`No dashboard named "${name}".`));
    process.exit(1);
  }
  const url = `http://localhost:${db.port}`;
  console.log(chalk.cyan(`Opening ${url}`));
  await open(url);
}
