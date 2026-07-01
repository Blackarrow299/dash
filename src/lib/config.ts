import fs from 'fs';
import path from 'path';
import os from 'os';

export interface Dashboard {
  name: string;
  path: string;
  port: number;
  command: string;
}

export interface Config {
  dashboards: Dashboard[];
}

const CONFIG_PATH = path.join(os.homedir(), '.dashboards.json');

export function loadConfig(): Config {
  if (!fs.existsSync(CONFIG_PATH)) {
    return { dashboards: [] };
  }
  return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
}

export function saveConfig(config: Config): void {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

export function getLogsDir(): string {
  const dir = path.join(os.homedir(), '.dashboards', 'logs');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getStatePath(): string {
  const dir = path.join(os.homedir(), '.dashboards');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'state.json');
}
