# 发布说明（PUBLISHING）

本文件说明如何把 `dsh-plugin-kk-free-data` 发布到 npm、GitHub 和自定义插件索引（GitHub Pages），以及可选的 dsh.so 社区市场提交。

> 当前工作区已经准备好：公开包名、`license`、README、Config、自动探测、`docs/index.json` 与校验脚本；本机已生成 SSH key、添加 `origin`，GitHub 空仓库 `chaos1230/dsh-plugin-kk-free-data` 已建好。  
> **仍需你完成**：把本机 SSH 公钥加到 GitHub 并推送；`npm login` 后 `npm publish`；开启 GitHub Pages。本机没有 npm 登录，无法代发 npm。

---

## 0. 发布前检查（仓库信息已按 chaos1230 填好）

`package.json` 的仓库信息当前为：

```json
"homepage": "https://github.com/chaos1230/dsh-plugin-kk-free-data#readme",
"repository": { "type": "git", "url": "https://github.com/chaos1230/dsh-plugin-kk-free-data.git" },
"bugs": { "url": "https://github.com/chaos1230/dsh-plugin-kk-free-data/issues" }
```

如果以后改用其他 GitHub 用户名或仓库名，请同步修改 `package.json`、`README.md`、`README.en.md` 和本文件中的地址，并重新运行 `npm run build:index`。同时按需要修改：

- `author`：目前是 `"Jiakai"`；
- `LICENSE` 的版权行：目前是 `Copyright (c) 2026 Jiakai`；
- 若 npm 包名 `dsh-plugin-kk-free-data` 已被占用（截至 2026-12-30 查询为可用），改 `package.json` 的 `name`，并同步：

  - `docs/index.json`（重新运行 `npm run build:index` 会更新）；
  - README 中的安装名；
  - `cordis.patch.yml` 中的行 `name`（必须与包名一致）；
  - `locale/*.json` 或其它引用包名的地方。

`npm publish` 前会运行 `scripts/prepublish.mjs`；仓库信息已填好，可先用 `node scripts/prepublish.mjs` 预检（应输出 publish checks passed）。如果占位符、`private`、许可证或作者有问题，发布会直接失败并列出需要修改的字段。

> 发布前请确认 `appDir` 没有出现在仓库里。本包默认 `appDir: ""`（自动探测）；本机的实际路径在 profile 的 `cordis.patch.yml` 覆盖里，不在这个包中。

---

## 1. 创建 GitHub 仓库并推送

1. 在 GitHub 新建公开仓库 `dsh-plugin-kk-free-data`（不要勾选 README / .gitignore / license，本目录已有）。
2. 建议添加仓库 topic：`dsh-plugin`、`deepseek-harness`（dsh.so 等社区目录会据此自动发现）。
3. 本地初始化并推送：

```bash
cd /path/to/dsh-plugin-kk-free-data
git init -b main
git add .
git commit -m "Initial release: KK Free Data DSH plugin 1.0.0"
git remote add origin git@github.com:<chaos1230>/dsh-plugin-kk-free-data.git
git push -u origin main
```

如果本机已经初始化过 git（工作区已有一个初始 commit），只需：

```bash
git remote add origin git@github.com:<chaos1230>/dsh-plugin-kk-free-data.git
git push -u origin main
```

> 仓库里不应提交 `node_modules/`、`.env`、原始数据或任何密钥（`.gitignore` 已排除 `node_modules/` 等）。

---

## 2. 发布到 npm

```bash
npm login
npm install          # 安装依赖（含开发和索引校验依赖）
npm run build:index  # 可选：发布后重新生成索引，见第 3 步
npm publish --access public
```

发布后核对：

```bash
npm view dsh-plugin-kk-free-data version
npm view dsh-plugin-kk-free-data dist.tarball
```

说明：

- `private` 已移除；`license` 为 MIT；运行依赖只有 `@deepseek-ai/schemastery`（DSH 插件的 Config schema 使用）。
- 包内 `files` 会包含 `index.js`、`client.js`、`cordis.patch.yml`、`locale/*.json`、`docs/`、`icon.svg`、`LICENSE`、`README*.md`；不包含 `test/`、`scripts/`、`node_modules/`。
- 如果不想发布到 npm，可只使用第 3 步的 Git 源（`--source git`）。

---

## 3. 生成并发布插件索引（GitHub Pages）

`docs/index.json` 使用 DSH 的 format 1，并已用官方解析器 `@deepseek-ai/dsh-plugin-market-index` 校验通过。发布 npm 后建议重新生成一次，让 `publishTimestamp` 接近真实发布时间：

```bash
npm install
npm run build:index
```

等价于：

```bash
node scripts/build-index.mjs
```

默认索引条目指向 npm：`"source": { "type": "npm" }`，安装时 DSH 会安装 `dsh-plugin-kk-free-data@1.0.0`。

如果只通过 Git 分发，用 Git 源：

```bash
node scripts/build-index.mjs \
  --source git \
  --git-url https://github.com/<chaos1230>/dsh-plugin-kk-free-data \
  --commit <40位小写commit SHA>
```

（包在子目录时加 `--git-path path/to/pkg`；也可用 `--timestamp <unix秒>` 指定时间。）

提交并推送索引文件：

```bash
git add docs/index.json docs/icons/kk-free-data.svg docs/.nojekyll
git commit -m "Update plugin index"
git push
```

然后开启 GitHub Pages：

1. 仓库 **Settings → Pages**；
2. **Build and deployment** 的 Source 选 **Deploy from a branch**；
3. Branch 选 `main`，Folder 选 **/docs**，保存；
4. 等部署完成后访问：

   ```text
   https://<chaos1230>.github.io/dsh-plugin-kk-free-data/index.json
   ```

要求：

- 必须是 HTTPS，返回 **200**，**不能有重定向**（DSH 对索引请求使用 `redirect: "error"`；不要加尾斜杠）；
- 图标用相对路径 `icons/kk-free-data.svg`，会相对于索引 URL 解析；
- 可用 `curl -i` 检查状态码和 `content-type: application/json`；
- 如果你的 GitHub Pages 使用了自定义域名，把 README 中的索引 URL 同步替换。

> DSH 不内置任何官方索引源；用户需要打开 **Plugins → 实验性插件 → 自定义插件索引**，再在 **Discover → 管理索引源** 里添加你的索引 URL。索引是第三方内容，DSH 只校验格式与兼容性，不验证声明；用户安装前会看到确认框。

---

## 4. 发布前/发布后自测清单

1. **索引格式**：`npm run build:index` 通过（官方 parser）；`docs/index.json` 中的 `name`、`version`、`engines.dsh` 与 `package.json` 一致。
2. **npm 安装**：在 DSH **Plugins → 添加插件** 输入 `dsh-plugin-kk-free-data`，或 `dsh plugin add`；确认能安装并启用。
3. **索引安装**：开启自定义插件索引 → 添加索引 URL → Discover 能看到 → 安装成功。
4. **首次设置**：
   - 把 KK Free Data 放到 `~/KK Free Data`（含 `.venv`）应能自动探测；
   - 用 `KK_FREE_DATA_DIR` 或 profile `cordis.patch.yml` 覆盖也应生效；
   - 未配置/找不到应用时，点击按钮应看到 `app-dir-unset` 的本地化错误提示，而不是崩溃。
5. **主按钮**：打开系统浏览器 → 原版界面；上传、下载（PDF 手册、CSV）正常。
6. **右侧小面板按钮**：有会话时打开 DSH 右侧栏 Browser；首次有下载限制提示；无会话时回退系统浏览器并提示。
7. **生命周期**：停用插件后 8501 服务停止；重新启用后由 DSH Host 启动；手动启动的 8501 服务不会被停用误杀。
8. **Host 测试**：

   ```bash
   ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" test/host-route.test.mjs
   ```

   （没有 DSH 环境时用 `node test/host-route.test.mjs`，需要 Node 20+。）

9. **干净机器**：建议在一个新的 DSH profile / 另一台机器上完整试一次，确认不依赖你本机的路径或环境变量。

---

## 5. 可选的 dsh.so 社区市场提交

dsh.so 是独立社区项目（不是 DeepSeek 官方），有独立的提交、扫描和验证流程；规则可能变化，以站点为准：

- 提交页：<https://www.dsh.so/submit/>
- 安装验证 L1–L5：<https://www.dsh.so/verification/>
- 安全审计：<https://www.dsh.so/security/>

按它当前列出的要求：

- DSH 兼容信号：`package.json` 的 `dsh` 字段（本包已有）；
- README 有安装步骤（本包已有）；
- 开源许可证 + SPDX 标识（MIT，已有）；
- 合法 slug 的包名 / 仓库名（`dsh-plugin-kk-free-data` 符合）；
- 可扫描的源码（`index.js`、`client.js` 等）；
- 安全扫描无阻断项；警告需要人工复核。

注意（以提交时实际结果为准）：

- 本插件会通过 `child_process` 启动本地 Python 并调用 `lsof` / `ps`，静态扫描可能把它归为“代码执行 / shell 调用”类风险，需要人工复核；dsh.so 主索引只收低风险且通过安装验证的条目。
- 它的 L4/L5 在 Clean 容器里验证。**没有 KK Free Data 应用和 Python 环境时，插件可能只能加载（L4），无法完成 L5 真实运行**。如果希望稳定通过验证，需要把应用（不含原始数据）一并发布/随插件分发，或至少提供清晰的安装方式和可复现的运行环境。目前的插件定位是“已安装 KK Free Data 的用户的启动器”，请在提交说明里写清楚这个前置条件。
- dsh.so 的提交检查针对已发布的 npm tarball 或 GitHub 仓库；先把第 1–3 步做完，再提交仓库 URL 或 npm 包名。

---

## 6. 关于 KK Free Data 应用与数据的分发

本插件**不包含** KK Free Data 应用、Python 环境或原始数据。要让其他人真正用起来，还需要你单独提供应用，例如：

- 在 GitHub Releases 附上 `KK_Free_Data_0.1f_实验版_Windows.zip`（仅当确认有权分发其中的内容）；
- 或发布应用源码和安装说明；
- **不要**把原始数据资料包、受使用协议约束的原始数据或未确认再分发权限的派生数据打进插件/仓库。

应用、数据和译名各有各的许可；发布前请核对。插件本身是独立社区作品，与 DeepSeek 及数据来源方无隶属关系，不构成医疗建议。

---

## 7. 后续升级

1. 修改代码，更新 `package.json` 的 `version`（SemVer），必要的话更新 `engines.dsh`；
2. npm 发布新版本；
3. 重新运行 `npm run build:index` 更新 `publishTimestamp`/版本（Git 源则更新 `--commit`）；
4. 提交并推送，确认 GitHub Pages 已更新；
5. 若已提交 dsh.so，按站点提示更新。
