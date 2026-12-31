# KK Free Data for DSH

**Open a local KK Free Data 0.1f experimental installation from DeepSeek Harness (DSH) with one click.**

Local Visualization of U.S. Inpatient Surgery Trends, 2016–2023






![KK Free Data opened in DSH's right-sidebar Browser](docs/preview.svg)

Chinese: [README.md](README.md) · Publishing to npm and GitHub Pages: [PUBLISHING.md](PUBLISHING.md)

## Download the app (Windows / macOS)

The plugin only launches the app; **download the app itself from this repository's GitHub Release**:

- Download page: <https://github.com/chaos1230/dsh-plugin-kk-free-data/releases/tag/0.1f>
- Windows: download the Windows zip from the Release, unzip it, then run `install_deps.bat` → `start_app21.bat`.
- macOS: download the macOS zip from the Release, run `install_deps.command` → `start_app21.command` (right-click → Open if macOS blocks it).

After unzipping, open the U.S. inpatient surgery trends page and upload the raw data package (.xlsx) shown on the home page. Once it matches, the queries are unlocked.

## Features

- Adds a **KK Free Data** entry at the foot of the left sidebar (above Settings);
- Main button: starts or reuses the local Streamlit service on `http://127.0.0.1:8501/` and opens the original interface in your **system browser** (uploads, downloads and external links work; recommended);
- Small pane button at the end of the row: opens the interface in a **right-sidebar Browser tab** of the current Session;
- Registers `/kk-free-data` and `/kk` human commands that start or reuse the service and show its address;
- Warms up the local service when enabled; disabling or removing the plugin stops only the process it started;
- Reuses an already-running server only after confirming the process command line and working directory belong to this project;
- Auto-detects the app folder, or accepts an explicit folder from configuration or an environment variable.

## Requirements

1. **DSH 0.4.0-rc.1 or a compatible 0.4.x** (verified on DSH `0.4.0-rc.1`).
2. **KK Free Data 0.1f experimental installed locally** (the project folder containing `app21.py`) with its `.venv` and Python dependencies (Streamlit, pandas, plotly, openpyxl, ...).
   - Windows users can use `KK_Free_Data_0.1f_实验版_Windows.zip`; unzip it and run `install_deps.bat`.
   - The plugin does **not** include the KK Free Data app, its Python environment, or any raw data.
   - The raw-data workbook needed for queries must be downloaded from the app's own home page and uploaded inside the app.
3. Port `8501` free, or already used by KK Free Data.

> Get the KK Free Data app from its author. This plugin only launches it from DSH and does not redistribute raw data.

## Install

### Option A: custom plugin index (recommended)

The GitHub Pages index in this repository uses a **Git install source**: users install the commit that `docs/index.json` names straight from this repository, so **no npm publish is required**.

1. In DSH, open **Plugins** and turn on **Custom plugin indexes** under Experimental plugins.
2. Open **Discover** → **Manage index sources** and add:

   ```text
   https://chaos1230.github.io/dsh-plugin-kk-free-data/index.json
   ```

   (This is this repository's GitHub Pages index; enable it first in Settings → Pages with `Deploy from a branch` → `main` / `/docs`.)
3. Find **KK Free Data** in Discover, confirm the source, install, and enable it.

### Option B: from npm (optional)

In **Plugins → Add plugin**, enter (or use `dsh plugin add`):

```text
dsh-plugin-kk-free-data
```

> Only works when the package has been published to npm; the current GitHub Pages index does not depend on npm. The npm name and version must match the index entry.

### Option C: local directory

Install this directory through DSH's plugin manager (**Plugins → Add plugin**, or a local-directory install through `plugin_manager` / `dsh plugin`). A local directory is linked into the profile as `link:`.

## First-run setup (app folder)

The plugin ships no personal path. By default it looks for the KK Free Data project (a folder containing `appFile`, default `app21.py`) in this order:

1. `KK_FREE_DATA_DIR` environment variable
2. `~/KK Free Data`
3. `~/Desktop/KK Free Data`
4. `~/Documents/KK Free Data`
5. `~/Desktop/KK Free Data 0.1f 实验版`
6. `~/Desktop/KK_Free_Data_0.1f_实验版`
7. `~/Desktop/KK_Free_Data_0.1f_实验版_Windows`
8. Finally, one level of subfolders under `~/Desktop`, `~/Downloads`, and `~/Documents` is scanned for a folder containing `app21.py` plus `app21_fast_bundle.pkl` (or `app21_docs.json`); folders with a `.venv` and a name mentioning KK Free Data rank first.

The easiest setup is to put the app in `~/KK Free Data` (Windows: `%USERPROFILE%\KK Free Data`) and create `.venv` there (`install_deps.bat` on Windows).

If the app lives elsewhere, either set the environment variable before starting DSH:

```bash
export KK_FREE_DATA_DIR="/absolute/path/to/KK Free Data"
```

or override the row in the profile's `cordis.patch.yml` (Desktop default: `~/.dsh/profiles/desktop/cordis.patch.yml`). A matching override **replaces the complete config**, so write all fields:

```yaml
- id: kk-free-data
  config:
    appDir: /absolute/path/to/KK Free Data
    appFile: app21.py
    port: 8501
    autoStart: true
    startTimeoutMs: 30000
    stopTimeoutMs: 5000
    python: ""
```

The plugin's `Config` schema validates these fields. Saving the profile patch reloads the plugin. An empty `appDir` uses auto-detection.

## Usage

- **Main button "KK Free Data"**: starts/reuses the service and opens the original interface in the system browser. Uploads, downloads (PDF manual, CSV, raw-data links) all work.
- **Small pane button**: opens the interface in the current Session's right-sidebar Browser; when no Session is on screen or the Browser is unavailable, it falls back to the system browser.
- **Commands**: `/kk-free-data` or `/kk` start/reuse the service and show its address; they do not open the interface.
- The first click on the pane button shows a one-time notice: **DSH's right-sidebar Browser blocks every download** (a DSH Desktop policy for sidebar guests). Use the main button (system browser) or the Browser toolbar's open-in-system-browser action to save PDFs, CSV files, or raw data.

## Configuration

| Field | Default | Meaning |
| --- | --- | --- |
| `appDir` | `""` (auto-detect) | KK Free Data project folder; absolute path recommended; empty uses the search order above |
| `appFile` | `app21.py` | Entry file |
| `port` | `8501` | Local service port; buttons, sidebar, and commands use the URL returned by the Host |
| `autoStart` | `true` | Warm up the service when the plugin is enabled |
| `startTimeoutMs` | `30000` | Deadline for the health check |
| `stopTimeoutMs` | `5000` | Grace period when the plugin stops its process |
| `python` | `""` (auto) | Optional Python executable; empty uses `<appDir>/.venv/bin/python` (`Scripts\python.exe` on Windows) |

## Platform support

- **macOS**: verified on DSH 0.4.0-rc.1 (start/stop/re-enable, slot registration, Host route, port identity check).
- **Linux / Windows**: `.venv` paths, processes, and paths are handled, and both are declared in `dsh.bundle.platforms`, but they are not tested on real machines. On Windows, an **externally started** server on the port makes the identity check fail closed and ask you to stop it or change `port`; a server started by the plugin itself is unaffected.

## Known limitations

- The plugin does **not** include the KK Free Data app, Python dependencies, or raw data; users must install the app themselves.
- Downloading inside DSH's right-sidebar Browser is blocked; use the main button (system browser).
- The raw-data workbook must still be uploaded through the app's own “上传原始数据资料包” control. If the file picker does not open inside the right sidebar, use the system browser.
- The local service binds `127.0.0.1` only and sends no data to external networks; matching and queries happen inside the app.
- An existing server is reused only when both its command line and working directory point at this project; a different Streamlit app on the port yields a port or identity error.
- This is an independent community plugin, not a DeepSeek product, and is not affiliated with DeepSeek or the data providers. It is not medical advice.

## Verification

The repository includes a Host integration test. It starts the real `app21.py` on a random free port and covers command registration, `POST /kk-free-data/ensure` (403/405/start/reuse), cleanup, a foreign healthy server (`port-foreign`), and a missing directory. It modifies no project files.

```bash
# from the repository root (Node 20+, or the Electron Node shipped with DSH)
ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" test/host-route.test.mjs
```

`npm run build:index` regenerates the index (Git source at the current commit by default; pass `--source npm` to switch to npm) and validates it with the official `@deepseek-ai/dsh-plugin-market-index` parser.

## Publishing

See [PUBLISHING.md](PUBLISHING.md) for optional `npm publish`, rebuilding the index and GitHub Pages, and optional dsh.so submission notes.

## License

[MIT](LICENSE). The KK Free Data app, datasets, and translations retain their own licenses; this plugin does not redistribute them.
