import fs from 'fs';
import { getStatePath } from './config';

interface StateEntry {
  pid: number;
  port: number;
}

type State = Record<string, StateEntry>;

function loadState(): State {
  const p = getStatePath();
  if (!fs.existsSync(p)) return {};
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return {};
  }
}

function saveState(state: State): void {
  fs.writeFileSync(getStatePath(), JSON.stringify(state, null, 2));
}

export function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export function getRunningEntry(name: string): StateEntry | null {
  const state = loadState();
  const entry = state[name];
  if (!entry) return null;
  if (!isAlive(entry.pid)) {
    delete state[name];
    saveState(state);
    return null;
  }
  return entry;
}

export function setRunning(name: string, pid: number, port: number): void {
  const state = loadState();
  state[name] = { pid, port };
  saveState(state);
}

export function clearRunning(name: string): void {
  const state = loadState();
  delete state[name];
  saveState(state);
}

export function getAllRunning(): State {
  const state = loadState();
  // prune stale
  let changed = false;
  for (const name of Object.keys(state)) {
    if (!isAlive(state[name].pid)) {
      delete state[name];
      changed = true;
    }
  }
  if (changed) saveState(state);
  return state;
}
