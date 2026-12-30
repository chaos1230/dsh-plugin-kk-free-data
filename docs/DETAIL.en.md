# KK Free Data for DSH (U.S. Inpatient Surgery Trends, 2016–2023)

**Open a local KK Free Data 0.1f experimental installation from DeepSeek Harness (DSH) with one click.**

Local visualization of U.S. inpatient surgery trends, 2016–2023. For personal research and study only.

![KK Free Data 0.1f experimental opened in DSH's right-sidebar Browser](preview.svg)

## Local visualization: U.S. inpatient surgery trends, 2016–2023

CCSR / ICD-10-PCS filters, weighted annual totals, and detail tables are computed locally; raw-data matching, queries, and charts stay inside the app on your machine. This plugin is only the launcher.

![Filter procedures by CCSR and PCS](images/query-ccsr-pcs.png)

![ICD-10-PCS codes with descriptions and Chinese translations](images/icd-pcs-table.png)

![Weighted annual total trend, 2016–2023](images/annual-trend.png)

![Choose the body part in PCS position 4](images/query-body-part.png)

## What it does

- Adds a **KK Free Data** entry at the foot of DSH's left sidebar, above Settings;
- **Main button**: starts or reuses the original interface at `http://127.0.0.1:8501/` and opens it in your **system browser** (recommended: uploads, downloads, and external links all work);
- **Small pane button at the end of the row**: opens the original interface in a **right-sidebar Browser tab** of the current Session, without leaving DSH;
- Registers the `/kk-free-data` and `/kk` slash commands to start or reuse the service and show its address;
- Warms up the local service when the plugin is enabled; when the plugin is disabled or removed, it stops only the process it started and leaves any service you launched yourself running;
- Before reusing an occupied port, verifies the process command line and working directory to confirm it belongs to this project;
- Auto-detects the app folder, or you can point to it explicitly in the plugin config or an environment variable.

## Requirements

1. **DSH 0.4.0-rc.1 or a compatible 0.4.x** (verified on `0.4.0-rc.1`).
2. **KK Free Data 0.1f experimental installed locally** (the folder containing `app21.py`), with a `.venv` and its dependencies (Streamlit, pandas, plotly, openpyxl, etc.).
3. The plugin **does not include** the KK Free Data app, a Python environment, or any raw data. The raw-data pack needed for queries must be downloaded from the app's home page and uploaded inside the app.
4. Port `8501` is free or already used by KK Free Data.

## Getting started

1. Install and enable the plugin from DSH's Plugins page;
2. Choose **KK Free Data** at the foot of the left sidebar:
   - the main button opens your system browser (recommended);
   - the small pane button opens the right-sidebar Browser of the current Session;
3. The first click waits for the local Streamlit service. If the app folder is not found, the plugin checks `KK_FREE_DATA_DIR`, `~/KK Free Data`, `~/Desktop/KK Free Data`, `~/Documents/KK Free Data`, and similar locations, then scans one level under `Desktop`, `Downloads`, and `Documents`. You can also set `appDir` in the plugin configuration.

## Downloads and privacy

- **DSH's right-sidebar Browser blocks all downloads** (PDF manual, CSV, raw-data links). Use the main sidebar button, or the Browser toolbar's open-in-system-browser action, when you need to download.
- Raw-data matching, queries, and trend charts all happen inside the original app on your machine; the plugin uploads no data.
- This is an independent community project, not affiliated with DeepSeek or the data providers, and it is not medical advice.

## More

- Source, installation notes, and release history: <https://github.com/chaos1230/dsh-plugin-kk-free-data>
- Plugin index: <https://chaos1230.github.io/dsh-plugin-kk-free-data/index.json>
- The plugin itself is MIT licensed; the app, data, and translations have their own terms — check them before use.
