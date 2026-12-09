# dsh-workspace-enlarge

A DSH Web GUI plugin that enlarges the sidebar workspace list. It adds a toggle button next to **添加工作区 (Add workspace, Ctrl+Alt+O)**; when enabled, the sidebar's top blocks collapse so the workspace tree gets the vertical space instead.

![Before and after: enlarged mode collapses the sidebar's top blocks and gives the space to the workspace list](docs/assets/before-after.png)

<sub>Illustration uses placeholder workspaces, not a real user's sidebar.</sub>

## What it does

Clicking the toggle ("放大工作区列表") turns on **enlarged mode**, which hides these sidebar blocks by default:

1. Top navigation (Plugins / Market / Skills / Scheduled tasks / Experts / Terminal …)
2. The New session row (Ctrl+Alt+N)
3. The DeepSeek logo row
4. The bottom bar (back to current conversation / More)
5. The composer tool row (permission / expert / PUA)
6. The composer model/send row
7. The composer bottom status row

The composer collapses to a single line while enlarged — send with **Enter**, newline with **Shift+Enter**.

Clicking again restores everything. The toggle state persists across reloads.

## Settings

Open **Settings (Ctrl+Alt+,)** → **放大工作区** in the left nav. Seven checkboxes, all checked by default (= hidden while enlarged). Uncheck a block to keep it visible while enlarged. Changes apply immediately.

## Why

On a 1264×805 viewport the workspace list grew from 451px to 619px tall, and the composer card shrank from 140px to 66px — roughly 12 more workspaces visible at once.

## Install

```sh
dsh plugin add dsh-workspace-enlarge
```

Or link it into the `web` profile and add `dsh-workspace-enlarge` to `dsh.profile.bundles` in `~/.dsh/profiles/web/package.json`.

Hot-reload applies to the host half; refresh the page to pick up the client bundle.

## How it works

- `client.js` — browser half. Clones the host's Add-workspace button (located by its stable `aria-keyshortcuts="Control+Alt+O"`, not by hashed class names) and inserts the toggle beside it.
- Toggling sets `html[dcu-workspace-enlarge]`; the per-block hide config is written as `html[data-dcu-hide-<key>]`, and CSS hides each block from it.
- Composer anchoring uses stable `data-*` hooks: `[data-composer-card]`, `[data-dsh-glass-inputbar]`.
- The settings page registers through the `settings.section` slot and renders the checkboxes with React, persisting to localStorage and applying instantly.
- A MutationObserver keeps the button and state across sidebar re-renders.

## License

MIT