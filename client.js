window.__ModuleLoader__.load({
  id: 'dsh-plugin-kk-free-data',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'kkFreeData'
    // Document-relative so Web deployments behind a path prefix keep it;
    // Desktop resolves it against dsh-app://app/ and the Host forwards it.
    const ENSURE_PATH = 'kk-free-data/ensure'
    const PANEL_HINT_KEY = 'kk-free-data.panel-hint.v1'
    const IS_DESKTOP = typeof window !== 'undefined'
      && typeof window.location === 'object'
      && window.location.protocol === 'dsh-app:'

    const zh = {
      'button.label': 'KK Free Data',
      'button.pending': '正在启动…',
      'button.tooltip.system': '在系统浏览器打开 KK Free Data 0.1f 实验版（可正常下载）',
      'button.tooltip.panel': '在 DSH 右侧栏打开（DSH 会拦截下载）',
      'button.aria.system': '在系统浏览器打开 KK Free Data 0.1f 实验版',
      'button.aria.panel': '在 DSH 右侧栏打开 KK Free Data 0.1f 实验版（注意：DSH 会拦截下载）',
      'error.prefix': '无法打开 KK Free Data',
      'error.divider': '：',
      'error.detailPrefix': '技术详情：',
      'error.commandFailed': '本地服务启动失败。',
      'error.fetchFailed': '无法连接 DSH Host 来启动本地服务。',
      'error.responseInvalid': 'DSH Host 返回了无法识别的响应。',
      'error.appDirMissing': '找不到 KK Free Data 的项目目录。请在插件配置中检查 appDir。',
      'error.appDirUnset': '未找到 KK Free Data 项目目录。请把 KK Free Data 放到 ~/KK Free Data，在插件配置中设置 appDir，或设置环境变量 KK_FREE_DATA_DIR（也会检查 Desktop/Downloads/Documents 下的文件夹）。',
      'error.appFileMissing': '找不到 KK Free Data 的入口文件。请在插件配置中检查 appFile，或确认项目文件完整。',
      'error.pythonMissing': '找不到项目的 Python 运行环境（.venv）。请先创建虚拟环境并安装依赖，或在插件配置中设置 python。',
      'error.portInUse': '本地端口已被其他程序占用，无法启动 KK Free Data。请释放该端口，或在插件配置中修改 port。',
      'error.portForeign': '本地端口上运行的不是 KK Free Data（可能是其他 Streamlit 应用）。请关闭它，或在插件配置中修改 port。',
      'error.startFailed': 'KK Free Data 启动失败，进程提前退出。',
      'error.timeout': 'KK Free Data 启动超时，未能在限定时间内就绪。',
      'error.authRequired': 'DSH Host 需要重新验证身份才能启动本地服务。请刷新页面或重新登录 DSH 后再试。',
      'error.ownerOnly': '只有当前 DSH 的本机所有者可以启动 KK Free Data。',
      'error.unavailable': 'DSH Host 暂时不可用，无法启动本地服务。请稍后重试。',
      'error.identityUnverified': '无法确认端口上的服务是否属于 KK Free Data。请关闭该端口上的服务后重试，或在插件配置中修改 port。',
      'error.popupBlocked': '浏览器拦截了新窗口。请允许弹出窗口后重试，或手动打开：',
      'popup.pending': '正在启动 KK Free Data…',
      'toast.panelFallback': '当前无法在 DSH 右侧栏打开（没有打开的会话或浏览器未启用），已在系统浏览器打开。',
      'toast.panelHint': '已打开 DSH 右侧栏。注意：DSH 会拦截下载；需要保存 PDF / CSV / 原始数据时，请使用主按钮（系统浏览器）或浏览器工具栏的“用系统浏览器打开”。',
      'toast.dismiss': '关闭提示',
    }
    const en = {
      'button.label': 'KK Free Data',
      'button.pending': 'Starting…',
      'button.tooltip.system': 'Open KK Free Data 0.1f experimental in your system browser (downloads work)',
      'button.tooltip.panel': 'Open in the DSH right sidebar (DSH blocks downloads there)',
      'button.aria.system': 'Open KK Free Data 0.1f experimental in the system browser',
      'button.aria.panel': 'Open KK Free Data 0.1f experimental in the DSH right sidebar (note: DSH blocks downloads)',
      'error.prefix': 'Could not open KK Free Data',
      'error.divider': ': ',
      'error.detailPrefix': 'Details: ',
      'error.commandFailed': 'The local service failed to start.',
      'error.fetchFailed': 'Could not reach the DSH Host to start the local service.',
      'error.responseInvalid': 'The DSH Host returned an unexpected response.',
      'error.appDirMissing': 'The KK Free Data project directory was not found. Check appDir in the plugin configuration.',
      'error.appDirUnset': 'The KK Free Data project directory was not found. Put KK Free Data in ~/KK Free Data, set appDir in the plugin configuration, or set KK_FREE_DATA_DIR (Desktop, Downloads, and Documents subfolders are also scanned).',
      'error.appFileMissing': 'The KK Free Data entry file was not found. Check appFile in the plugin configuration.',
      'error.pythonMissing': 'The project Python environment (.venv) was not found. Create the environment and install dependencies, or set python in the plugin configuration.',
      'error.portInUse': 'The local port is already used by another program. Free the port or change port in the plugin configuration.',
      'error.portForeign': 'The server on the local port is not KK Free Data (it may be another Streamlit app). Close it or change port in the plugin configuration.',
      'error.startFailed': 'KK Free Data exited before it became ready.',
      'error.timeout': 'KK Free Data did not become ready in time.',
      'error.authRequired': 'The DSH Host needs you to sign in again before it can start the local service. Refresh the page or sign in to DSH again.',
      'error.ownerOnly': 'Only the local owner of this DSH Host can start KK Free Data.',
      'error.unavailable': 'The DSH Host is temporarily unavailable, so the local service could not be started. Try again shortly.',
      'error.identityUnverified': 'Could not confirm that the service on this port belongs to KK Free Data. Stop that service and try again, or change port in the plugin configuration.',
      'error.popupBlocked': 'The browser blocked the new window. Allow pop-ups and try again, or open: ',
      'popup.pending': 'Starting KK Free Data…',
      'toast.panelFallback': 'The DSH right sidebar is unavailable (no open Session or the Browser is disabled), so KK Free Data opened in the system browser.',
      'toast.panelHint': 'Opened in the DSH right sidebar. Note: DSH blocks downloads there; to save PDFs, CSV files, or raw data, use the main button (system browser) or the Browser toolbar\'s open-in-system-browser action.',
      'toast.dismiss': 'Dismiss notification',
    }

    const CODE_KEYS = {
      'app-dir-missing': 'error.appDirMissing',
      'app-dir-unset': 'error.appDirUnset',
      'app-file-missing': 'error.appFileMissing',
      'python-missing': 'error.pythonMissing',
      'port-in-use': 'error.portInUse',
      'port-foreign': 'error.portForeign',
      'start-failed': 'error.startFailed',
      'timeout': 'error.timeout',
      'identity-unverified': 'error.identityUnverified',
      'forbidden': 'error.ownerOnly',
    }

    const CSS = `
      .kkf-layer {
        position: relative;
        flex: none;
        display: flex;
        align-items: center;
        gap: 2px;
        width: calc(100% + 4px);
        min-width: 0;
        height: 42px;
        margin: 8px -2px 0;
      }
      .kkf-layer.kkf-rail {
        width: 36px;
        height: 36px;
        margin: 0;
      }
      .kkf-button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex: 1 1 auto;
        min-width: 0;
        height: 42px;
        margin: 0;
        padding: 0 8px;
        border: none;
        border-radius: 12px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        font-size: 14px;
        line-height: 20px;
        text-align: left;
        cursor: pointer;
        overflow: hidden;
      }
      .kkf-button:hover {
        background: var(--dsw-alias-bg-layer-2);
      }
      .kkf-button:focus-visible,
      .kkf-secondary:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: -2px;
      }
      .kkf-button:disabled,
      .kkf-secondary:disabled {
        cursor: default;
        opacity: 0.72;
      }
      .kkf-secondary {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        margin: 0 2px 0 0;
        padding: 0;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
      }
      .kkf-secondary:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .kkf-layer.kkf-rail .kkf-button {
        flex: none;
        justify-content: center;
        gap: 0;
        width: 36px;
        height: 36px;
        margin: 0;
        padding: 0;
        border-radius: 50%;
      }
      .kkf-layer.kkf-rail .kkf-secondary {
        display: none;
      }
      .kkf-icon {
        flex: none;
        display: block;
      }
      .kkf-label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .kkf-spinner {
        flex: none;
        width: 16px;
        height: 16px;
        box-sizing: border-box;
        border: 2px solid var(--dsw-alias-brand-primary);
        border-top-color: transparent;
        border-radius: 50%;
        animation: kkf-spin 0.8s linear infinite;
      }
      .kkf-spinner-small {
        width: 14px;
        height: 14px;
      }
      @keyframes kkf-spin {
        to { transform: rotate(360deg); }
      }
      .kkf-toast {
        position: fixed;
        left: 50%;
        bottom: 24px;
        transform: translateX(-50%);
        z-index: 2147483000;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        width: max-content;
        max-width: min(620px, calc(100vw - 32px));
        box-sizing: border-box;
        padding: 10px 10px 10px 14px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 12px;
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 20px;
        box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
      }
      .kkf-toast-text {
        min-width: 0;
        max-height: min(40vh, 220px);
        overflow-y: auto;
        overflow-wrap: anywhere;
        white-space: pre-wrap;
      }
      .kkf-toast-close {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        margin: -4px -4px 0 0;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
      }
      .kkf-toast-close:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .kkf-toast-close:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: -2px;
      }
      @media (prefers-reduced-motion: reduce) {
        .kkf-spinner { animation: none; }
      }
    `

    function Icon({ size }) {
      return h(
        'svg',
        {
          className: 'kkf-icon',
          width: size,
          height: size,
          viewBox: '0 0 36 36',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h(
          'defs',
          null,
          h(
            'linearGradient',
            { id: 'kkf-grad-bars', x1: '9', y1: '27', x2: '28', y2: '11', gradientUnits: 'userSpaceOnUse' },
            h('stop', { stopColor: '#67C7FE' }),
            h('stop', { offset: '1', stopColor: '#3F77D8' }),
          ),
          h(
            'linearGradient',
            { id: 'kkf-grad-pulse', x1: '6', y1: '11', x2: '30', y2: '9', gradientUnits: 'userSpaceOnUse' },
            h('stop', { stopColor: '#FFB07C' }),
            h('stop', { offset: '1', stopColor: '#F2688C' }),
          ),
        ),
        h('rect', { x: '8.6', y: '17.2', width: '4.6', height: '9.8', rx: '2.3', fill: 'url(#kkf-grad-bars)' }),
        h('rect', { x: '15.7', y: '14.6', width: '4.6', height: '12.4', rx: '2.3', fill: 'url(#kkf-grad-bars)' }),
        h('rect', { x: '22.8', y: '12', width: '4.6', height: '15', rx: '2.3', fill: 'url(#kkf-grad-bars)' }),
        h('path', {
          d: 'M6.6 10.4H10.4L12.6 7.4L15.6 13.5L17.7 9.5H29.4',
          stroke: 'url(#kkf-grad-pulse)',
          strokeWidth: '2.6',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )
    }

    /** Compact glyph for "open in the DSH right sidebar": a window with a side pane. */
    function PanelIcon({ size }) {
      return h(
        'svg',
        {
          className: 'kkf-icon',
          width: size,
          height: size,
          viewBox: '0 0 20 20',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('rect', { x: '2.5', y: '3.5', width: '15', height: '13', rx: '3', stroke: 'currentColor', strokeWidth: '1.6' }),
        h('path', { d: 'M12.2 3.5V16.5', stroke: 'currentColor', strokeWidth: '1.6' }),
        h('path', { d: 'M5.5 7.5H9.3M5.5 10.5H9.3', stroke: 'currentColor', strokeWidth: '1.6', strokeLinecap: 'round' }),
      )
    }

    function FooterAction({ wide, t, onOpen }) {
      const translate = typeof t === 'function' ? t : (key) => key
      const [pendingMode, setPendingMode] = React.useState(null)
      const [toast, setToast] = React.useState(null)
      const timer = React.useRef(null)
      const busyRef = React.useRef(false)

      React.useEffect(() => () => {
        if (timer.current !== null) clearTimeout(timer.current)
      }, [])

      const showToast = React.useCallback((message, tone) => {
        setToast({ text: message, tone })
        if (timer.current !== null) clearTimeout(timer.current)
        timer.current = tone === 'error'
          ? null
          : setTimeout(() => setToast(null), 9000)
      }, [])

      const dismissToast = React.useCallback(() => {
        if (timer.current !== null) clearTimeout(timer.current)
        timer.current = null
        setToast(null)
      }, [])

      const launch = React.useCallback(async (mode) => {
        if (busyRef.current) return
        busyRef.current = true
        setPendingMode(mode)
        setToast(null)
        // Web popup blockers only allow window.open during the click. Pre-open a
        // placeholder tab there, then navigate it once the Host is ready. Desktop
        // routes window.open through its own handler and needs no placeholder.
        let popup = null
        if (mode === 'system' && !IS_DESKTOP) {
          try {
            popup = window.open('', '_blank')
            if (popup !== null) {
              try {
                popup.document.title = 'KK Free Data 0.1f'
                popup.document.body.style.fontFamily = 'system-ui, -apple-system, sans-serif'
                popup.document.body.style.padding = '24px'
                popup.document.body.textContent = translate('popup.pending')
              } catch {
                // The placeholder page is best-effort.
              }
            }
          } catch {
            popup = null
          }
        }
        try {
          const outcome = await onOpen(mode, popup)
          if (outcome?.ok !== true) {
            if (popup !== null && popup.closed !== true) {
              try { popup.close() } catch { /* ignore */ }
            }
            const base = outcome?.message ?? translate('error.commandFailed')
            const text = outcome?.prefixed === true
              ? base
              : translate('error.prefix') + translate('error.divider') + base
            const detail = typeof outcome?.detail === 'string' ? outcome.detail.trim() : ''
            showToast(
              detail === '' ? text : text + '\n' + translate('error.detailPrefix') + detail,
              'error',
            )
          } else if (typeof outcome.note === 'string' && outcome.note !== '') {
            showToast(outcome.note, 'note')
          }
        } catch (error) {
          if (popup !== null && popup.closed !== true) {
            try { popup.close() } catch { /* ignore */ }
          }
          showToast(
            translate('error.prefix') + translate('error.divider')
              + (error instanceof Error ? error.message : String(error)),
            'error',
          )
        } finally {
          busyRef.current = false
          setPendingMode(null)
        }
      }, [onOpen, showToast, translate])

      const busy = pendingMode !== null
      const primaryPending = pendingMode === 'system'
      const panelPending = pendingMode === 'panel'
      const primaryTitle = primaryPending ? translate('button.pending') : translate('button.tooltip.system')

      return h(
        React.Fragment,
        null,
        h('style', null, CSS),
        h(
          'div',
          { className: wide ? 'kkf-layer' : 'kkf-layer kkf-rail' },
          h(
            'button',
            {
              type: 'button',
              className: 'kkf-button',
              onClick: () => { void launch('system') },
              disabled: busy,
              'aria-busy': primaryPending ? 'true' : undefined,
              'aria-label': primaryPending ? translate('button.pending') : translate('button.aria.system'),
              title: primaryTitle,
              'data-kk-free-data': 'launcher',
            },
            primaryPending
              ? h('span', { className: 'kkf-spinner', 'aria-hidden': 'true' })
              : h(Icon, { size: wide ? 18 : 20 }),
            wide
              ? h('span', { className: 'kkf-label' }, primaryPending ? translate('button.pending') : translate('button.label'))
              : null,
          ),
          wide
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'kkf-secondary',
                  onClick: () => { void launch('panel') },
                  disabled: busy,
                  'aria-busy': panelPending ? 'true' : undefined,
                  'aria-label': translate('button.aria.panel'),
                  title: translate('button.tooltip.panel'),
                  'data-kk-free-data': 'panel',
                },
                panelPending
                  ? h('span', { className: 'kkf-spinner kkf-spinner-small', 'aria-hidden': 'true' })
                  : h(PanelIcon, { size: 16 }),
              )
            : null,
        ),
        toast === null
          ? null
          : h(
              'div',
              {
                className: 'kkf-toast',
                role: toast.tone === 'error' ? 'alert' : 'status',
              },
              h('span', { className: 'kkf-toast-text' }, toast.text),
              h(
                'button',
                {
                  type: 'button',
                  className: 'kkf-toast-close',
                  onClick: dismissToast,
                  'aria-label': translate('toast.dismiss'),
                },
                '×',
              ),
            ),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'kk-free-data: dictionaries')
        const tr = typeof ctx.locale.bind === 'function' ? ctx.locale.bind(NS) : (key) => key
        let panelHintShown = false

        /** True once per browser (or once per page load when storage is unavailable). */
        const takePanelHint = () => {
          if (panelHintShown) return false
          panelHintShown = true
          try {
            if (window.localStorage.getItem(PANEL_HINT_KEY) === '1') return false
            window.localStorage.setItem(PANEL_HINT_KEY, '1')
          } catch {
            // Storage unavailable: keep the once-per-page-load behavior.
          }
          return true
        }

        /**
         * Start or reuse the local service through the Host's same-origin route.
         * Desktop forwards this request from dsh-app://app to the Host with its
         * private cookie, so it works with or without a Session on screen.
         */
        const ensureService = async () => {
          let response
          try {
            response = await fetch(ENSURE_PATH, {
              method: 'POST',
              headers: { accept: 'application/json' },
              credentials: 'same-origin',
            })
          } catch (error) {
            return {
              ok: false,
              message: tr('error.fetchFailed'),
              detail: error instanceof Error ? error.message : String(error),
              prefixed: true,
            }
          }
          let payload = null
          try {
            payload = await response.json()
          } catch {
            // Reported below as an unexpected response.
          }
          if (payload === null || typeof payload !== 'object' || typeof payload.ok !== 'boolean') {
            if (response.status === 401) {
              return { ok: false, message: tr('error.authRequired'), prefixed: true }
            }
            if (response.status === 403) {
              return { ok: false, message: tr('error.ownerOnly'), prefixed: true }
            }
            if (response.status === 503) {
              return { ok: false, message: tr('error.unavailable'), prefixed: true }
            }
            return {
              ok: false,
              message: tr('error.responseInvalid'),
              detail: `HTTP ${response.status}`,
              prefixed: true,
            }
          }
          if (payload.ok !== true) {
            const key = CODE_KEYS[payload.code]
            const message = typeof key === 'string'
              ? tr(key)
              : (typeof payload.message === 'string' && payload.message !== ''
                  ? payload.message
                  : tr('error.commandFailed'))
            return {
              ok: false,
              message,
              detail: typeof payload.detail === 'string' ? payload.detail : '',
              prefixed: true,
            }
          }
          const url = typeof payload.url === 'string' ? payload.url.trim() : ''
          if (!/^https?:\/\//i.test(url)) {
            return {
              ok: false,
              message: tr('error.responseInvalid'),
              detail: 'missing url',
              prefixed: true,
            }
          }
          return { ok: true, url }
        }

        const openInSystemBrowser = (url, popup) => {
          if (popup !== null && popup !== undefined && popup.closed !== true) {
            try {
              popup.opener = null
              popup.location.replace(url)
              return true
            } catch {
              try { popup.close() } catch { /* ignore */ }
            }
          }
          if (IS_DESKTOP) {
            // DSH's Electron main window routes http(s) window.open to the system browser.
            window.open(url, '_blank', 'noopener,noreferrer')
            return true
          }
          // Web: without `noopener`, the return value reports whether a popup blocker refused it.
          const opened = window.open(url, '_blank')
          if (opened === null) return false
          try { opened.opener = null } catch { /* ignore */ }
          return true
        }

        const openApp = async (mode, popup) => {
          const ensured = await ensureService()
          if (ensured.ok !== true) return ensured
          const url = ensured.url

          if (mode === 'panel') {
            const sidebarRight = ctx.get('sidebarRight')
            const tabs = ctx.get('sidebarRightTabs')
            const browserRegistered = tabs?.get?.('browser') !== undefined
            const onScreen = sidebarRight?.mounted?.getSnapshot?.()
            if (browserRegistered && onScreen !== undefined && typeof sidebarRight?.openTab === 'function') {
              try {
                sidebarRight.openTab('browser', { params: { url } })
                return { ok: true, note: takePanelHint() ? tr('toast.panelHint') : undefined }
              } catch {
                // Fall through to the system browser.
              }
            }
            try {
              if (!openInSystemBrowser(url, null)) {
                return { ok: false, message: tr('error.popupBlocked') + url }
              }
              return { ok: true, note: tr('toast.panelFallback') }
            } catch (error) {
              return { ok: false, message: error instanceof Error ? error.message : String(error) }
            }
          }

          // The system browser keeps downloads and external links working.
          try {
            if (!openInSystemBrowser(url, popup)) {
              return { ok: false, message: tr('error.popupBlocked') + url }
            }
            return { ok: true }
          } catch (error) {
            return { ok: false, message: error instanceof Error ? error.message : String(error) }
          }
        }

        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'kk-free-data',
          order: 0,
          locale: NS,
          inject: () => ({ onOpen: openApp }),
        }, FooterAction))
      },
    }
  },
})
