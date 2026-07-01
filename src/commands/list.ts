import chalk from 'chalk';
import { loadConfig } from '../lib/config';
import { getRunningEntry } from '../lib/state';

export function cmdList(): void {
  const { dashboards } = loadConfig();
  if (dashboards.length === 0) {
    console.log(chalk.gray('No dashboards configured. Run `dash add` to add one.'));
    return;
  }

  const nameW = Math.max(4, ...dashboards.map(d => d.name.length));
  const portW = 6;

  const header = `${'NAME'.padEnd(nameW)}  ${'PORT'.padEnd(portW)}  STATUS    COMMAND`;
  console.log(chalk.bold(header));
  console.log('─'.repeat(header.length));

  for (const d of dashboards) {
    const running = getRunningEntry(d.name);
    const status = running
      ? chalk.green('running') + chalk.gray(` [${running.pid}]`)
      : chalk.gray('stopped');
    console.log(`${d.name.padEnd(nameW)}  ${String(d.port).padEnd(portW)}  ${status}`);
    console.log(chalk.gray(`${''.padEnd(nameW)}  ${''.padEnd(portW)}  ${d.path}  →  ${d.command}`));
  }
}
