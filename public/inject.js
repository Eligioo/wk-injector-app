(function() {
  console.log('WK Injector: Script running in frame, origin: ' + window.location.origin);

  // Create a banner to show the script is running
  const banner = document.createElement('div');
  banner.id = 'wk-injector-banner';
  banner.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; background: #4CAF50; color: white; padding: 12px; text-align: center; z-index: 999999; font-size: 14px; font-weight: bold; box-shadow: 0 2px 8px rgba(0,0,0,0.3);';
  banner.textContent = '✓ WKUserScript Injected! Origin: ' + window.location.origin;

  setTimeout(() => {
    const h1 = document.querySelector('#root > span > div.sc-gsJsQu.ifYeiS > div.sc-ibashp.ljacTk > div._display-flex._flexBasis-auto._boxSizing-border-box._minHeight-0px._flexShrink-0._flexDirection-column._position-relative._alignItems-center._mt--72px._minWidth-100vw > div._display-flex._alignItems-stretch._flexBasis-auto._boxSizing-border-box._flexShrink-0._flexDirection-column._position-relative._justifyContent-center._opacity-1._minWidth-10037._minHeight-90vh._height-min-content._pt-72px._pointerEvents-none._transform-translateY01303033 > div._pt-_lg_24px._pt-_sm_8px._display-flex._alignItems-stretch._flexBasis-auto._boxSizing-border-box._position-relative._minHeight-0px._minWidth-0px._flexShrink-0._flexDirection-column._alignSelf-center._maxWidth-85vw._pointerEvents-none._pt-48px._gap-t-space-gap1598._transform-translate0p1409972661._opacity-1 > div > h1');
    if (h1) {
      h1.textContent = '✓ Header updated by Cap Plugin!';
      h1.style.color = '#4CAF50';
      console.log('WK Injector: h1 element updated successfully');
    } else {
      console.log('WK Injector: h1 element not found');
    }
  }, 500)

  // Remove existing banner if any
  const existing = document.getElementById('wk-injector-banner');
  if (existing) existing.remove();

  document.body.appendChild(banner);
  console.log('WK Injector: Banner added successfully');

  // Auto-remove after 5 seconds
  setTimeout(() => {
    banner.style.transition = 'opacity 0.5s';
    banner.style.opacity = '0';
    setTimeout(() => banner.remove(), 500);
  }, 5000);
})();
