/* Adapter for the documented WPS Collaboration web-app host surface. */
window.WpsHostAdapter = (() => {
  const allowedSchemes = new Set(['http:', 'https:', 'ksoxz:', 'woa:', 'kim:']);
  const allowedWebAppModes = new Set(['main_webview', 'sidebar', 'window']);
  const allowedOpenUrlModes = new Set(['window', 'independentWindow', 'browser']);

  class HostAdapterError extends Error {
    constructor(code, message) {
      super(message);
      this.name = 'HostAdapterError';
      this.code = code;
    }
  }

  const getSdk = () => window.ksoxz_sdk;
  const isAvailable = () => Boolean(getSdk() && typeof getSdk().ready === 'function');

  function ready() {
    if (!isAvailable()) {
      return Promise.reject(new HostAdapterError('host_unavailable', '当前页面不在 WPS 协作网页应用宿主中'));
    }
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(
        () => reject(new HostAdapterError('host_ready_timeout', 'WPS 宿主初始化超时')),
        AppConfig.hostReadyTimeout
      );
      try {
        getSdk().ready(() => {
          window.clearTimeout(timer);
          resolve(getSdk());
        });
      } catch (error) {
        window.clearTimeout(timer);
        reject(new HostAdapterError('host_ready_failed', error.message || 'WPS 宿主初始化失败'));
      }
    });
  }

  async function invoke(method, params) {
    const sdk = await ready();
    if (typeof sdk[method] !== 'function') {
      throw new HostAdapterError('api_unavailable', `当前 WPS 客户端不支持 ${method}`);
    }
    return new Promise((resolve, reject) => {
      const options = {
        onSuccess: resolve,
        onError: (error) => reject(new HostAdapterError('api_failed', error?.msg || error?.message || `${method} 调用失败`))
      };
      if (params !== undefined) options.params = params;
      sdk[method](options);
    });
  }

  function validateUrl(value) {
    let parsed;
    try {
      parsed = new URL(value);
    } catch (_) {
      throw new HostAdapterError('invalid_url', 'URL 格式无效');
    }
    if (!allowedSchemes.has(parsed.protocol)) {
      throw new HostAdapterError('scheme_not_allowed', `不允许打开 ${parsed.protocol} 链接`);
    }
    return parsed;
  }

  function buildWebAppDeeplink(options) {
    const { appId, url, mode = 'main_webview', hideNavBar = true, hideTitle = true, showMenuItem = false } = options;
    if (!appId) throw new HostAdapterError('app_id_required', 'appId 不能为空');
    if (!allowedWebAppModes.has(mode)) throw new HostAdapterError('invalid_mode', `不支持 ${mode} 模式`);
    const target = validateUrl(url);
    if (!['http:', 'https:'].includes(target.protocol)) {
      throw new HostAdapterError('invalid_web_app_url', '网页应用地址必须使用 HTTP 或 HTTPS');
    }
    target.searchParams.set('ksoxzHideNavBar', String(hideNavBar));
    target.searchParams.set('ksoxzHideTitle', String(hideTitle));
    target.searchParams.set('ksoxzShowMenuItem', String(showMenuItem));
    const outer = new URLSearchParams({ app_id: appId, url: target.toString(), mode });
    return `ksoxz://xz.wps.cn/webapp?${outer.toString()}`;
  }

  function getUserInfo() {
    return invoke('getUserInfo');
  }

  function openUrl({ url, mode = 'window', newTab = false, toolbar }) {
    if (!allowedOpenUrlModes.has(mode)) {
      throw new HostAdapterError('invalid_open_url_mode', `不支持 ${mode} 打开模式`);
    }
    const safeUrl = validateUrl(url).toString();
    const params = { url: safeUrl, mode, newTab };
    if (Array.isArray(toolbar)) params.toolbar = toolbar;
    return invoke('openUrl', params);
  }

  return Object.freeze({
    HostAdapterError,
    buildWebAppDeeplink,
    getUserInfo,
    isAvailable,
    openUrl,
    ready
  });
})();
