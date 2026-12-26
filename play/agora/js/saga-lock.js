// Channel Woe only shows Saga playing itself. Nobody can play it here: opened any other way, a Saga page goes back to the channel.
(() => {
  let show = null; try { show = window.parent !== window && window.parent.agoraShow; } catch { /* another site's frame */ }
  const shown = !!(show && show.saga && document.documentElement.dataset.show !== undefined);
  window.sagaLock = { open: () => shown, enter: () => false };
  const page = location.pathname.split('/').pop(), mode = new URLSearchParams(location.search).get('mode') || '';
  if (/^agora(\.html)?$/.test(page) && /^(saga|boss-)/.test(mode) && !shown) location.replace('../../../../index.html');
})();
