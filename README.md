# KK Free Data for DSH（2016-2023，美国住院手术量趋势）

**在 DeepSeek Harness（DSH）里一键打开本机的 KK Free Data 0.1f 实验版。**

100%项目 = 95% AI 匠心巨作 + 1% 灵感 + 1% 逻辑链 + 1% 器械热爱 + 2% 燃烧 token

2016-2023年，全美住院手术趋势表，可视化呈现工具

仅供个人研究、学习使用

不内置数据、不代为分发、不商业使用、不导出原始记录（原始数据包的下载 NIS 2016-2023 需VPN）

U.S. Inpatient Surgery Trends, 2016–2023 

<img width="416" height="175" alt="image" src="https://github.com/user-attachments/assets/283ad187-9545-4af1-9f53-79398bee600f" />

<img width="416" height="179" alt="image" src="https://github.com/user-attachments/assets/5aef6fdf-c322-4f92-af5f-319f577fa6e0" />

<img width="416" height="168" alt="image" src="https://github.com/user-attachments/assets/8ecafdc0-7767-4f48-88af-5edefa800e21" />


<img width="416" height="168" alt="image" src="https://github.com/user-attachments/assets/9e594664-3f55-49f4-9c49-83517074f487" />


English: [README.en.md](README.en.md) · 发布到 npm / GitHub Pages：见 [PUBLISHING.md](PUBLISHING.md)

## 下载应用安装包（Windows / macOS）

插件只负责启动应用，**应用本体请从本仓库的 GitHub Release 下载**：

- 下载页：<https://github.com/chaos1230/dsh-plugin-kk-free-data/releases/tag/0.1f>
- Windows：下载 Release 里的 Windows zip，解压后运行 `install_deps.bat` → `start_app21.bat`；
- macOS：下载 Release 里的 macOS zip，先运行 `install_deps.command` → 再运行 `start_app21.command`（首次被拦截请右键 → 打开）。

下载解压后，进入“美国住院手术趋势”页上传首页给出的原始数据资料包（.xlsx），匹配成功后即可查询。

## 功能

- 在 DSH 左侧栏底部（Settings 上方）增加 **KK Free Data** 入口；
- 点击主按钮：启动或复用本机 `http://127.0.0.1:8501/` 上的 Streamlit 服务，并在**系统浏览器**中打开原版界面（上传、下载、外部链接都正常，推荐）；
- 点击该行右侧的小面板按钮：在当前会话的**右侧 Browser 标签**中打开原版界面；
- 也注册了 `/kk-free-data` 和 `/kk` 两个人工命令，用于启动或复用服务并显示地址；
- 插件启用时预先启动本地服务；停用或卸载时只停止由插件启动的进程，不关闭原本手动启动的服务；
- 服务端口上已有服务时，会先核对进程命令行与工作目录，确认是本项目才复用；
- 支持自动探测应用目录，也可以用配置或环境变量明确指定。

## 前置条件

1. **DSH 0.4.0-rc.1 或兼容的 0.4.x**（插件在 DSH `0.4.0-rc.1` 上验证）。
2. **已安装 KK Free Data 0.1f 实验版**（`app21.py` 所在的项目目录），并已为它创建 `.venv`、安装依赖（Streamlit、pandas、plotly、openpyxl 等）。
   - Windows 用户可使用 `KK_Free_Data_0.1f_实验版_Windows.zip`，解压后运行 `install_deps.bat`；
   - 插件**不包含** KK Free Data 应用、Python 环境或任何原始数据；
   - 查询所需的原始数据资料包需要用户自行在应用首页下载并在应用内上传。
3. 端口 `8501` 空闲，或已被 KK Free Data 占用。

> 应用本身请从作者提供的渠道获取。本插件只负责在 DSH 中启动它，不代为分发原始数据。

## 安装

### 方式 A：通过自定义插件索引（推荐）

本仓库的 GitHub Pages 索引使用 **Git 安装源**：用户直接从本仓库安装 `docs/index.json` 指定的 commit，**不需要先发布 npm**。

1. 在 DSH 中打开 **Plugins**，在“实验性插件”下开启 **自定义插件索引**（Custom plugin indexes）；
2. 打开 **Discover** → **管理索引源**，添加：

   ```text
   https://chaos1230.github.io/dsh-plugin-kk-free-data/index.json
   ```

   （这是本仓库的 GitHub Pages 索引地址；需先在仓库 Settings → Pages 选择 `Deploy from a branch` → `main` / `/docs` 后才能访问。）
3. 在 Discover 中找到 **KK Free Data**，确认来源后安装并启用。

### 方式 B：从 npm 安装（可选）

在 DSH 的 **Plugins → 添加插件** 中输入包名（或使用 `dsh plugin add`）：

```text
dsh-plugin-kk-free-data
```

> 仅当该包已发布到 npm 时可用；当前的 GitHub Pages 索引不依赖 npm。npm 包名、版本与索引条目必须一致。

### 方式 C：本地目录安装

把本目录交给 DSH 的插件管理器（**Plugins → 添加插件** 选择目录，或通过 `plugin_manager` / `dsh plugin` 的本地目录安装方式）。本地目录安装会以 `link:` 形式加入当前 profile。

## 首次设置（应用目录）

插件不内置你的个人路径。默认按以下顺序自动寻找 KK Free Data 项目（要求目录内存在 `appFile`，默认 `app21.py`）：

1. 环境变量 `KK_FREE_DATA_DIR`
2. `~/KK Free Data`
3. `~/Desktop/KK Free Data`
4. `~/Documents/KK Free Data`
5. `~/Desktop/KK Free Data 0.1f 实验版`
6. `~/Desktop/KK_Free_Data_0.1f_实验版`
7. `~/Desktop/KK_Free_Data_0.1f_实验版_Windows`
8. 最后会扫描 `~/Desktop`、`~/Downloads`、`~/Documents` 的**一级子目录**，寻找同时含 `app21.py` 和 `app21_fast_bundle.pkl`（或 `app21_docs.json`）的文件夹；有 `.venv` 且名称含 `KK Free Data` 的优先。

最简单的做法：**把 KK Free Data 应用放到 `~/KK Free Data`**（Windows 为 `%USERPROFILE%\KK Free Data`），并在其中运行 `install_deps.bat` 或创建 `.venv`。

如果应用在别的位置，任选一种方式指定：

### 配置方式 1：环境变量

启动 DSH 前设置：

```bash
export KK_FREE_DATA_DIR="/absolute/path/to/KK Free Data"
```

### 配置方式 2：profile 配置（`cordis.patch.yml`）

在 profile 的 `cordis.patch.yml`（Desktop 默认 `~/.dsh/profiles/desktop/cordis.patch.yml`）中按行 id 覆盖。注意：匹配的覆盖会**替换整份 `config`**，建议字段写全：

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

插件的 `Config` schema 会校验以上字段；在 profile patch 中保存后 DSH 会重新加载插件。`appDir` 留空即使用自动探测。

## 使用

- **主按钮「KK Free Data」**：启动或复用服务，并在系统浏览器打开原版界面。上传、下载（PDF 手册、CSV、原始数据链接）都正常。
- **右侧小面板按钮**：在当前会话的右侧 Browser 标签中打开原版界面；没有打开的会话或 Browser 未启用时，自动回退到系统浏览器。
- **命令**：`/kk-free-data` 或 `/kk` 可启动或复用本地服务并显示地址；命令本身不会打开界面。
- 第一次点击右侧小面板按钮时，会弹出一次性提示：**DSH 右侧栏 Browser 会拦截所有下载**（这是 DSH 桌面版对侧栏 guest 的统一策略）。需要保存 PDF / CSV / 原始数据时，请使用主按钮（系统浏览器）或 Browser 工具栏的“用系统浏览器打开”。

## 配置项

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `appDir` | `""`（自动探测） | KK Free Data 项目目录，建议绝对路径；留空时按上面的顺序探测 |
| `appFile` | `app21.py` | 入口文件 |
| `port` | `8501` | 本地服务端口；按钮、右侧栏和命令都会使用 Host 返回的实际地址 |
| `autoStart` | `true` | 启用插件时是否预先启动服务 |
| `startTimeoutMs` | `30000` | 等待健康检查通过的时限 |
| `stopTimeoutMs` | `5000` | 停用插件时等待进程退出的时限 |
| `python` | `""`（自动） | 可选，显式指定 Python 解释器；留空则使用 `<appDir>/.venv/bin/python`（Windows 为 `Scripts\python.exe`） |

## 平台支持

- **macOS**：已在本机 DSH 0.4.0-rc.1 上验证（启动/停用/重新启用、槽位注册、Host 路由、端口身份校验）。
- **Linux / Windows**：代码中已处理 `.venv` 路径、进程与路径差异，并声明在 `dsh.bundle.platforms` 中，但尚未实机验证。Windows 上如果端口已有**外部**启动的服务，身份校验会失败关闭并提示先关闭该服务或修改 `port`（由插件自己启动的服务不受影响）。

## 已知限制

- 插件**不包含** KK Free Data 应用、Python 依赖和原始数据；其他用户必须自行安装应用。
- DSH 右侧栏 Browser 不支持下载；需要下载请用主按钮（系统浏览器）。
- 原始数据资料包的上传仍需在应用界面中点击“上传原始数据资料包”选择本地文件；如果 DSH 右侧栏内无法弹出文件选择框，也请改用系统浏览器。
- 本地服务只监听 `127.0.0.1`，不会把数据发送到外部网络；原始数据匹配和查询在应用内完成。
- 插件只复用命令行与工作目录都指向本项目的已有服务；端口上是别的 Streamlit 应用时会提示端口冲突或无法确认身份。
- 插件本身不是 DeepSeek 官方产品，与 DeepSeek 及数据来源方无隶属关系；不构成医疗建议。

## 验证

仓库附带 Host 集成测试：会在随机空闲端口启动真实的 `app21.py`，覆盖命令注册、`POST /kk-free-data/ensure` 的 403/405/启动/复用、停用清理、外来健康服务 `port-foreign`、目录缺失等。测试不会修改项目文件。

```bash
# 在仓库根目录（需要 Node 20+，或使用 DSH 自带的 Electron Node）
ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" test/host-route.test.mjs
```

索引可用 `npm run build:index` 重新生成（默认 Git 源，指向当前 commit；`node scripts/build-index.mjs --source npm` 可切换为 npm 源），两种方式都会调用官方 `@deepseek-ai/dsh-plugin-market-index` 解析器校验。

## 发布

见 [PUBLISHING.md](PUBLISHING.md)：包括可选的 `npm publish`、索引重建与 GitHub Pages、以及 dsh.so 提交说明。

## 许可证

[MIT](LICENSE)。KK Free Data 应用、数据集与译名各自遵循其原始许可；本插件不重新分发这些内容。
