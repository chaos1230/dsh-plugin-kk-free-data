# 发布说明（PUBLISHING）

本文件说明 `dsh-plugin-kk-free-data` 发布到 GitHub、GitHub Pages 自定义插件索引，以及可选的 npm 和 dsh.so 社区市场的步骤。

> **当前状态**
>
> - GitHub 仓库已创建并推送：<https://github.com/chaos1230/dsh-plugin-kk-free-data>，分支 `main`。
> - 已生成 SSH key（`~/.ssh/id_ed25519`）、添加 `origin`，并成功推送。
> - `docs/index.json` 使用 **Git 安装源**（直接安装仓库中指定 commit 的插件，**不需要 npm publish**）。
> - `.github/workflows/pages.yml` 会在推送到 `main` 时尝试自动启用并部署 GitHub Pages。
> - npm 发布是**可选的**，见第 2 节。
> - 本机没有 npm；如需 npm 发布，请先安装 Node.js（自带 npm）。

---

## 0. 发布前检查

`package.json` 已按 `chaos1230` 填好仓库信息：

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

`npm publish` 前会运行 `scripts/prepublish.mjs`；当前仓库信息已填好，可先用 `node scripts/prepublish.mjs` 预检（应输出 `publish checks passed`）。如果占位符、`private`、许可证或作者有问题，发布会失败并列出需要修改的字段。

> 发布前请确认 `appDir` 没有出现在仓库里。本包默认 `appDir: ""`（自动探测）；本机的实际路径在 profile 的 `cordis.patch.yml` 覆盖里，不在这个包中。

---

## 1. GitHub 仓库与推送（已完成）

GitHub 仓库已创建并推送。之后更新代码时，直接：

```bash
cd /Users/gongsunxiaocai/Desktop/neurovascular-tracker/dsh-plugin/kk-free-data
git add -A
git commit -m "Describe the change"
git push
```

如果在另一台机器上重新初始化：

```bash
git remote add origin git@github.com:chaos1230/dsh-plugin-kk-free-data.git
git push -u origin main
```

> 仓库里不应提交 `node_modules/`、`.env`、原始数据或任何密钥（`.gitignore` 已排除 `node_modules/` 等）。

---

## 2. 可选：发布到 npm

当前索引不需要 npm。只有当你希望用户也可以用 `npm install` / `npm publish` 方式安装时才需要：

```bash
npm login
npm install
npm run build:index -- --source npm   # 仅当想让索引改为 npm 源时
npm publish --access public
```

发布后核对：

```bash
npm view dsh-plugin-kk-free-data version
npm view dsh-plugin-kk-free-data dist.tarball
```

说明：

- `private` 已移除；`license` 为 MIT；运行依赖只有 `@deepseek-ai/schemastery`。
- 包内 `files` 包含 `index.js`、`client.js`、`cordis.patch.yml`、`locale/*.json`、`docs/`、`icon.svg`、`LICENSE`、`README*.md`；不包含 `test/`、`scripts/`、`node_modules/`。
- 发布 npm 后，如果想改用 npm 安装源：运行 `node scripts/build-index.mjs --source npm`，提交并推送 `docs/index.json`。

---

## 3. 生成并发布插件索引（GitHub Pages）

### 默认：Git 安装源

`docs/index.json` 使用 DSH 的 format 1，并已用官方解析器 `@deepseek-ai/dsh-plugin-market-index` 校验通过。默认索引条目为：

```json
"source": { "type": "git", "url": "https://github.com/chaos1230/dsh-plugin-kk-free-data", "commit": "<40位commit>" }
```

更新索引的推荐顺序（先提交代码，再让索引指向该提交）：

```bash
# 1. 提交代码/文档改动
git add -A
git commit -m "Describe the code change"

# 2. 重新生成索引：默认读取当前 HEAD 和 package.json 的 repository.url
npm install          # 首次需要安装开发依赖；已有 node_modules 可跳过
npm run build:index  # 等价于 node scripts/build-index.mjs

# 3. 提交并推送索引
git add docs/index.json docs/icons/kk-free-data.svg docs/.nojekyll
git commit -m "Update plugin index"
git push
```

说明：

- 索引会指向上一步的代码提交（运行 `build:index` 时的 `HEAD`）；之后再提交 `docs/index.json` 是正常的，不影响安装。
- 也可以显式指定：

  ```bash
  node scripts/build-index.mjs \
    --source git \
    --git-url https://github.com/chaos1230/dsh-plugin-kk-free-data \
    --commit <40位小写 commit SHA>
  ```

- 包在子目录时加 `--git-path path/to/pkg`；`--timestamp <unix秒>` 可指定发布时间。
- 当前工作区已经有 `node_modules`。如果机器上没有独立的 Node.js，可在 DSH 的 shell 环境里用自带的 Electron Node 运行：`ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" scripts/build-index.mjs`。

### GitHub Pages 部署

仓库包含 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)，推送到 `main` 后会：

1. 尝试通过 API 自动启用 Pages（`actions/configure-pages` 的 `enablement: true`）；
2. 上传 `docs/` 目录；
3. 部署到 GitHub Pages。

部署完成后索引地址为：

```text
https://chaos1230.github.io/dsh-plugin-kk-free-data/index.json
```

要求：

- 必须是 HTTPS、返回 **200**、**不能有重定向**（DSH 对索引请求使用 `redirect: "error"`；不要加尾斜杠）；
- 图标用相对路径 `icons/kk-free-data.svg`，会相对于索引 URL 解析；
- 可用 `curl -i` 检查状态码和 `content-type: application/json`；
- 如果使用自定义域名，把 README 中的索引 URL 同步替换。

**如果 Actions 失败**（例如仓库设置不允许 workflow 自动启用 Pages）：

1. 打开仓库 **Settings → Pages**；
2. 最简单：**Build and deployment → Source** 选 **Deploy from a branch**，Branch 选 `main`，Folder 选 **/docs**，保存；
3. 等部署完成后访问上面的索引 URL；
4. 此时可删除或停用 `.github/workflows/pages.yml`，避免后续推送再出现失败的 workflow 记录。

> DSH 不内置任何官方索引源；用户需要打开 **Plugins → 实验性插件 → 自定义插件索引**，再在 **Discover → 管理索引源** 里添加你的索引 URL。索引是第三方内容，DSH 只校验格式与兼容性，不验证声明；用户安装前会看到确认框。

---

## 4. 发布前/发布后自测清单

1. **索引格式**：`npm run build:index` 通过（官方 parser）；`docs/index.json` 中的 `name`、`version`、`engines.dsh` 与 `package.json` 一致，Git 源 `commit` 指向已推送的提交。
2. **Pages 可访问**：`https://chaos1230.github.io/dsh-plugin-kk-free-data/index.json` 返回 200（无重定向），`icons/kk-free-data.svg` 返回 200。
3. **索引安装**：在 DSH 开启自定义插件索引 → 添加索引 URL → Discover 能看到 **KK Free Data** → 安装成功。
4. **可选 npm 安装**：若已发布 npm，在 DSH **Plugins → 添加插件** 输入 `dsh-plugin-kk-free-data`，或 `dsh plugin add`；确认能安装并启用。
5. **首次设置**：
   - 把 KK Free Data 放到 `~/KK Free Data`（含 `.venv`）应能自动探测；
   - 用 `KK_FREE_DATA_DIR` 或 profile `cordis.patch.yml` 覆盖也应生效；
   - 未配置/找不到应用时，点击按钮应看到 `app-dir-unset` 的本地化错误提示，而不是崩溃。
6. **主按钮**：打开系统浏览器 → 原版界面；上传、下载（PDF 手册、CSV）正常。
7. **右侧小面板按钮**：有会话时打开 DSH 右侧栏 Browser；首次有下载限制提示；无会话时回退系统浏览器并提示。
8. **生命周期**：停用插件后 8501 服务停止；重新启用后由 DSH Host 启动；手动启动的 8501 服务不会被停用误杀。
9. **Host 测试**：

   ```bash
   ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" test/host-route.test.mjs
   ```

   （没有 DSH 环境时用 `node test/host-route.test.mjs`，需要 Node 20+。）

10. **干净机器**：建议在一个新的 DSH profile / 另一台机器上完整试一次，确认不依赖你本机的路径或环境变量。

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
- 它的 L4/L5 在干净容器里验证。**没有 KK Free Data 应用和 Python 环境时，插件可能只能加载（L4），无法完成 L5 真实运行**。如果希望稳定通过验证，需要把应用（不含原始数据）一并发布/随插件分发，或至少提供清晰的安装方式和可复现的运行环境。目前的插件定位是“已安装 KK Free Data 的用户的启动器”，请在提交说明里写清楚这个前置条件。
- 可以先用 GitHub 仓库地址（或发布 npm 后用 npm 包名）提交；先把第 1–3 步做完，并在提交页的 checker 里确认扫描结果。

---

## 6. 关于 KK Free Data 应用与数据的分发

本插件**不包含** KK Free Data 应用、Python 环境或原始数据。要让其他人真正用起来，还需要你单独提供应用，例如：

- 在 GitHub Releases 附上 `KK_Free_Data_0.1f_实验版_Windows.zip`（仅当确认有权分发其中的内容）；
- 或发布应用源码和安装说明；
- **不要**把原始数据资料包、受使用协议约束的原始数据或未确认再分发权限的派生数据打进插件/仓库。

应用、数据和译名各有各的许可；发布前请核对。插件本身是独立社区作品，与 DeepSeek 及数据来源方无隶属关系，不构成医疗建议。

---

## 7. 后续升级

1. 修改代码，更新 `package.json` 的 `version`（SemVer），必要的话更新 `engines.dsh`；提交并推送代码；
2. 运行 `npm run build:index`（默认 Git 源，指向当前 HEAD）并提交推送 `docs/index.json`；如果使用 npm 安装源，则先 `npm publish --access public`，再 `node scripts/build-index.mjs --source npm`；
3. 等 GitHub Pages 自动更新（或在 Actions 里手动运行 workflow），确认索引 URL 返回新版本；
4. 若已提交 dsh.so，按站点提示更新。
