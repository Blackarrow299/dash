import { spawn } from 'child_process';
import net from 'net';
import path from 'path';
import fs from 'fs';
import { Dashboard, getLogsDir } from './config';
import { setRunning, clearRunning, getRunningEntry } from './state';

export async function isPortInUse(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(true));
    server.once('listening', () => { server.close(); resolve(false); });
    server.listen(port);
  });
}

export async function startDashboard(db: Dashboard): Promise<void> {
  if (!fs.existsSync(db.path)) {
    throw new Error(`Path does not exist: ${db.path}`);
  }
  if (getRunningEntry(db.name)) {
    throw new Error(`${db.name} is already running`);
  }
  if (await isPortInUse(db.port)) {
    throw new Error(`Port ${db.port} is already in use`);
  }

  const logFile = path.join(getLogsDir(), `${db.name}.log`);
  const out = fs.openSync(logFile, 'a');
  const err = fs.openSync(logFile, 'a');

  // Split command into parts; on Windows use shell:true
  const isWindows = process.platform === 'win32';
  const [cmd, ...args] = db.command.split(' ');

  const child = spawn(isWindows ? 'cmd' : cmd,
    isWindows ? ['/c', db.command] : args,
    {
      cwd: db.path,
      detached: true,
      stdio: ['ignore', out, err],
      shell: false,
    }
  );

  child.unref();

  if (child.pid == null) {
    throw new Error('Failed to spawn process');
  }

  setRunning(db.name, child.pid, db.port);
}

export function stopDashboard(name: string): void {
  const entry = getRunningEntry(name);
  if (!entry) {
    throw new Error(`${name} is not running`);
  }
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/PID', String(entry.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      process.kill(-entry.pid, 'SIGTERM');
    }
  } catch {
    // PID may have already died
  }
  clearRunning(name);
}

export async function waitForPortFree(port: number, timeoutMs = 5000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (!(await isPortInUse(port))) return;
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error(`Port ${port} still in use after ${timeoutMs}ms`);
}
