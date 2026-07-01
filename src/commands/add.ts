import inquirer from 'inquirer';
import fs from 'fs';
import chalk from 'chalk';
import { loadConfig, saveConfig, Dashboard } from '../lib/config';

export async function cmdAdd(): Promise<void> {
  const config = loadConfig();

  const answers = await inquirer.prompt<Dashboard>([
    {
      name: 'name',
      message: 'Dashboard name (slug, no spaces):',
      validate: (v) => {
        if (!v.trim()) return 'Required';
        if (config.dashboards.find(d => d.name === v)) return 'Name already exists';
        return true;
      },
    },
    {
      name: 'path',
      message: 'Absolute path to project:',
      validate: (v) => fs.existsSync(v) ? true : 'Path does not exist',
    },
    {
      name: 'port',
      message: 'Dev server port:',
      default: 3000,
      filter: Number,
      validate: (v) => (v > 0 && v < 65536) ? true : 'Invalid port',
    },
    {
      name: 'command',
      message: 'Start command:',
      default: 'npm run dev',
    },
  ]);

  config.dashboards.push(answers);
  saveConfig(config);
  console.log(chalk.green(`✓ Added "${answers.name}"`));
}
