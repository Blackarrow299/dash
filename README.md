# dash — local dashboard manager

Manage your local `npm run dev` projects from a single CLI.

## Setup

```bash
npm install
npm run build
npm link        # makes `dash` available globally
```

## Commands

| Command | Description |
|---|---|
| `dash` | Interactive menu — pick a dashboard, then start/stop/restart/open |
| `dash add` | Interactively register a new dashboard |
| `dash list` | Table of all dashboards with status |
| `dash start <name>` | Start dashboard in background, log to `~/.dashboards/logs/<name>.log` |
| `dash stop <name>` | Stop a running dashboard |
| `dash open <name>` | Open `http://localhost:<port>` in default browser |
| `dash logs <name>` | Tail the log file (Ctrl+C to exit) |

## Config

Config lives at `~/.dashboards.json`. State (PIDs) at `~/.dashboards/state.json`.

## First dashboard

```bash
dash add
# follow the prompts: name, path, port, command
dash list       # confirm it's registered
dash start my-app
dash open my-app
```
