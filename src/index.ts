#!/usr/bin/env node
import { Command } from 'commander';
import { cmdMenu } from './commands/menu';
import { cmdAdd } from './commands/add';
import { cmdList } from './commands/list';
import { cmdStart } from './commands/start';
import { cmdStop } from './commands/stop';
import { cmdOpen } from './commands/open';
import { cmdLogs } from './commands/logs';

const program = new Command();
program.name('dash').description('Local dashboard project manager').version('1.0.0');

// no subcommand → interactive menu
program.action(cmdMenu);

program.command('add').description('Add a new dashboard').action(cmdAdd);
program.command('list').description('List all dashboards with status').action(cmdList);
program.command('start <name>').description('Start a dashboard').action(cmdStart);
program.command('stop <name>').description('Stop a running dashboard').action(cmdStop);
program.command('open <name>').description('Open dashboard in browser').action(cmdOpen);
program.command('logs <name>').description('Tail logs for a dashboard').action(cmdLogs);

program.parseAsync(process.argv).catch((err) => {
  console.error(err.message);
  process.exit(1);
});
