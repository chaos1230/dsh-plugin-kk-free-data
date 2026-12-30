# KK Free Data for DSH

![在 DSH 右侧浏览器中打开 KK Free Data 0.1f 实验版](preview.svg)

在 DeepSeek Harness（DSH）里一键打开本机的 **KK Free Data 0.1f 实验版**。

这是一个轻量“启动器”插件：它不重写、也不包含 KK Free Data 应用本体或任何数据，只负责在 DSH 中启动或复用本机的 Streamlit 服务，并把原版界面打开给你。

## 它能做什么

- 在 DSH 左侧栏底部（Settings 上方）增加 **KK Free Data** 入口；
- **点击主按钮**：启动或复用 `http://127.0.0.1:8501/` 上的原版界面，并在**系统浏览器**中打开（推荐：上传、下载和外部链接都正常）；
- **点击该行右侧的小面板按钮**：在当前会话的**右侧 Browser 标签**中打开原版界面，不离开 DSH；
- 注册 `/kk-free-data` 和 `/kk` 两个命令，用于启动或复用服务并显示地址；
- 启用插件时预先启动本地服务；停用或卸载时只停止由插件启动的进程，不会关闭你原本手动开启的服务；
- 复用已有端口前会核对进程命令行与工作目录，确认是本项目后才复用；
- 自动查找应用目录，也可以在插件配置或环境变量中明确指定。

## 使用前提

1. **DSH 0.4.0-rc.1 或兼容的 0.4.x**（插件在 `0.4.0-rc.1` 上验证）。
2. **本机已安装 KK Free Data 0.1f 实验版**（`app21.py` 所在目录），并已创建 `.venv`、安装 Streamlit、pandas、plotly、openpyxl 等依赖。
3. 插件**不包含** KK Free Data 应用、Python 环境或原始数据；查询所需的原始数据资料包需要你自行在应用首页下载，并在应用内上传。
4. 端口 `8501` 空闲，或已被 KK Free Data 占用。

## 开始使用

1. 在 DSH 的 Plugins 页安装并启用本插件；
2. 点击左侧栏底部的 **KK Free Data**：
   - 主按钮打开系统浏览器（推荐）；
   - 行右侧的小面板按钮打开当前会话的右侧 Browser；
3. 首次点击会等待本地 Streamlit 服务启动。如果未找到应用目录，插件会依次查找 `KK_FREE_DATA_DIR`、`~/KK Free Data`、`~/Desktop/KK Free Data`、`~/Documents/KK Free Data` 等常见位置，并扫描 `Desktop` / `Downloads` / `Documents` 的一级子目录；也可以在插件配置中设置 `appDir` 直接指定。

## 下载与隐私

- **DSH 右侧栏 Browser 会拦截所有下载**（PDF 手册、CSV、原始数据链接）。需要下载时请使用侧栏主按钮，或使用 Browser 工具栏的“用系统浏览器打开”。
- 原始数据匹配、查询和趋势图都在本机的原版界面中完成；插件不上传数据。
- 本插件是独立的社区作品，与 DeepSeek 及数据来源方无隶属关系，不构成医疗建议。

## 更多信息

- 插件源码、安装说明与发布记录：<https://github.com/chaos1230/dsh-plugin-kk-free-data>
- 插件索引：<https://chaos1230.github.io/dsh-plugin-kk-free-data/index.json>
- 插件本身采用 MIT 许可；应用、数据和译名各有各的许可，使用前请核对。
