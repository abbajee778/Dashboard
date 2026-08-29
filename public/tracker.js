(function() {
  'use strict';

  function getEndpoint() {
    const scripts = document.getElementsByTagName('script');
    for (let i = 0; i < scripts.length; i++) {
      const src = scripts[i].getAttribute('src');
      if (src && src.includes('tracker.js')) {
        const url = new URL(src, window.location.href);
        return url.origin + '/api/track';
      }
    }
    return 'http://localhost:5173/api/track'; // Local fallback
  }

  const endpoint = getEndpoint();

  function generateVisitorId() {
    return 'v_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
  }

  function getVisitorId() {
    let id = localStorage.getItem('founderstats_vid');
    if (!id) {
      id = generateVisitorId();
      localStorage.setItem('founderstats_vid', id);
    }
    return id;
  }

  function getSiteId() {
    // Look for the script tag that loaded this file
    const scripts = document.getElementsByTagName('script');
    for (let i = 0; i < scripts.length; i++) {
      if (scripts[i].getAttribute('data-site')) {
        return scripts[i].getAttribute('data-site');
      }
    }
    return null;
  }

  function trackPageView() {
    const siteId = getSiteId();
    if (!siteId) {
      console.warn('FounderStats: No data-site ID found on the script tag.');
      return;
    }

    const payload = {
      site_id: siteId,
      url: window.location.href,
      pathname: window.location.pathname,
      referrer: document.referrer || null,
      visitor_id: getVisitorId(),
    };

    // Use sendBeacon if available for better reliability when navigating away
    if (navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(endpoint, blob);
    } else {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch((e) => console.error('FounderStats track error:', e));
    }
  }

  // Trigger on load
  if (document.readyState === 'complete') {
    trackPageView();
  } else {
    window.addEventListener('load', trackPageView);
  }

  // Optional: Handle single page application (SPA) routing (History API)
  let lastUrl = location.href;
  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      trackPageView();
    }
  }).observe(document, {subtree: true, childList: true});

})();
