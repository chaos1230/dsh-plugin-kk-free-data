# KK Free Data for DSH（2016–2023，美国住院手术量趋势）

**在 DeepSeek Harness（DSH）里一键打开本机的 KK Free Data 0.1f 实验版。**

100%项目 = 95% AI 匠心巨作 + 1% 灵感 + 1% 逻辑链 + 1% 器械热爱 + 2% 燃烧 token

2016–2023 年，全美住院手术趋势表。仅供个人研究、学习使用。

![在 DSH 右侧浏览器中打开 KK Free Data 0.1f 实验版](preview.svg)

## 本地可视化：2016–2023 美国住院手术量趋势

在本地完成 CCSR / ICD-10-PCS 条件筛选、加权年度合计趋势和明细表格查看；原始数据匹配、查询与图表计算都在本机界面内完成。插件本身只作为启动器。

![按 CCSR 与 PCS 条件筛选手术](images/query-ccsr-pcs.png)

![ICD-10-PCS 代码与中文描述表格](images/icd-pcs-table.png)

![2016–2023 年年度合计趋势](images/annual-trend.png)

![在 PCS 第 4 位选择身体部位](images/query-body-part.png)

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
