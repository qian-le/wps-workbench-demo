(() => {
  const localHosts = new Set(['localhost', '127.0.0.1']);
  const isLocal = localHosts.has(window.location.hostname);
  const requestedMode = isLocal ? new URLSearchParams(window.location.search).get('mode') : null;

  window.AppConfig = Object.freeze({
    mode: requestedMode === 'live' ? 'live' : 'demo',
    apiBase: '',
    appId: '',
    timeout: 8000,
    hostReadyTimeout: 3000,
    demoDelay: 650
  });
})();
