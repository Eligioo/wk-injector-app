(function () {
  // Create a banner to show the script is running
  const banner = document.createElement('div');
  banner.id = 'wk-injector-banner';
  banner.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; background: #4CAF50; color: white; padding: 12px; text-align: center; z-index: 999999; font-size: 14px; font-weight: bold; box-shadow: 0 2px 8px rgba(0,0,0,0.3);';
  banner.textContent = '✓ WKUserScript Injected! Origin: ' + window.location.origin;

})();
