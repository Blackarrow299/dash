import inquirer from 'inquirer';
import chalk from 'chalk';
import open from 'open';
import { loadConfig } from '../lib/config';
import { getRunningEntry } from '../lib/state';
import { startDashboard, stopDashboard, waitForPortFree } from '../lib/process-manager';

export async function cmdMenu(): Promise<void> {
  // Ctrl+C exits naturally via SIGINT; loop keeps the menu alive after each action
  // eslint-disable-next-line no-constant-condition
  let lastMessage = '';

  while (true) {
    console.clear();
    if (lastMessage) console.log(lastMessage + '\n');

    const { dashboards } = loadConfig();

    if (dashboards.length === 0) {
      console.log(chalk.gray('No dashboards configured. Run `dash add` to add one.'));
      return;
    }

    const choices = dashboards.map(d => {
      const running = getRunningEntry(d.name);
      const badge = running ? chalk.green('● running') : chalk.gray('○ stopped');
      return { name: `${d.name.padEnd(24)} ${badge}  :${d.port}`, value: d.name };
    });
    choices.push({ name: chalk.gray('[ exit ]'), value: '__exit__' });

    const { selected } = await inquirer.prompt([{
      type: 'list',
      name: 'selected',
      message: 'Select a dashboard (Ctrl+C or [ exit ] to quit):',
      choices,
    }]);

    if (selected === '__exit__') break;

    const db = dashboards.find(d => d.name === selected)!;
    const running = getRunningEntry(db.name);

    const actions = running
      ? ['stop', 'restart', 'open in browser', 'logs', '← back']
      : ['start', 'open in browser', 'logs', '← back'];

    const { action } = await inquirer.prompt([{
      type: 'list',
      name: 'action',
      message: `Action for "${db.name}":`,
      choices: actions,
    }]);

    try {
      switch (action) {
        case 'start':
          await startDashboard(db);
          lastMessage = chalk.green(`✓ Started "${db.name}" on port ${db.port}`);
          break;
        case 'stop':
          stopDashboard(db.name);
          lastMessage = chalk.yellow(`✓ Stopped "${db.name}"`);
          break;
        case 'restart':
          stopDashboard(db.name);
          lastMessage = chalk.gray(`Waiting for port ${db.port} to free up...`);
          console.clear();
          console.log(lastMessage);
          await waitForPortFree(db.port);
          await startDashboard(db);
          lastMessage = chalk.green(`✓ Restarted "${db.name}" on port ${db.port}`);
          break;
        case 'open in browser':
          await open(`http://localhost:${db.port}`);
          lastMessage = chalk.cyan(`↗ Opened http://localhost:${db.port}`);
          break;
        case 'logs': {
          const { cmdLogs } = await import('./logs');
          cmdLogs(db.name);
          return; // logs takes over stdin with tail -f; exit menu loop
        }
        case '← back':
          lastMessage = '';
          break;
      }
    } catch (err: unknown) {
      lastMessage = chalk.red(`✗ ${(err as Error).message}`);
    }
  }
}
