(function () {
  console.log('[Nimiq Wallet] Initializing EIP-1193 & EIP-6963 provider');

  // EIP-1193: Ethereum Provider JavaScript API
  class EthereumProvider extends EventTarget {
    constructor() {
      super();
      this.isMetaMask = true; // Mimic MetaMask for compatibility
      this.isConnected = () => true;
      this._chainId = '0x1'; // Ethereum mainnet by default
      this._accounts = [];
      this._initialized = false;
    }

    // EIP-1193: Core method - send requests to the wallet
    async request({ method, params }) {
      console.log('[Nimiq Wallet] Request:', method, params);

      // Send request to parent frame for handling
      return new Promise((resolve, reject) => {
        const requestId = Math.random().toString(36).substring(7);

        // Listen for response from parent
        const handleResponse = (event) => {
          if (event.data.type === 'WALLET_RESPONSE' && event.data.requestId === requestId) {
            window.removeEventListener('message', handleResponse);
            if (event.data.error) {
              reject(new Error(event.data.error));
            } else {
              resolve(event.data.result);
            }
          }
        };

        window.addEventListener('message', handleResponse);

        // Send request to parent
        window.parent.postMessage({
          type: 'WALLET_REQUEST',
          requestId,
          method,
          params: params || []
        }, '*');

        // Timeout after 30 seconds
        setTimeout(() => {
          window.removeEventListener('message', handleResponse);
          reject(new Error('Request timeout'));
        }, 30000);
      });
    }

    // Legacy methods for backwards compatibility
    async send(methodOrPayload, paramsOrCallback) {
      if (typeof methodOrPayload === 'string') {
        return this.request({ method: methodOrPayload, params: paramsOrCallback });
      }
      return this.request(methodOrPayload);
    }

    async sendAsync(payload, callback) {
      try {
        const result = await this.request(payload);
        callback(null, { jsonrpc: '2.0', id: payload.id, result });
      } catch (error) {
        callback(error, null);
      }
    }

    // EIP-1193 events: connect, disconnect, chainChanged, accountsChanged
    _emitConnect() {
      this.emit('connect', { chainId: this._chainId });
    }

    _emitAccountsChanged(accounts) {
      this._accounts = accounts;
      this.emit('accountsChanged', accounts);
    }

    _emitChainChanged(chainId) {
      this._chainId = chainId;
      this.emit('chainChanged', chainId);
    }

    emit(eventName, ...args) {
      this.dispatchEvent(new CustomEvent(eventName, { detail: args[0] }));
    }

    on(eventName, callback) {
      this.addEventListener(eventName, (event) => callback(event.detail));
    }

    removeListener(eventName, callback) {
      this.removeEventListener(eventName, callback);
    }
  }

  // Create provider instance
  const provider = new EthereumProvider();

  // EIP-6963: Multi Injected Provider Discovery
  const providerInfo = {
    uuid: crypto.randomUUID(),
    name: 'Nimiq Wallet',
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 169 169" width="32" height="32"><path d="M84.5 0C37.9 0 0 37.9 0 84.5S37.9 169 84.5 169 169 131.1 169 84.5 131.1 0 84.5 0z" fill="%23ffc107"/><path d="M127.3 47.1L98.4 92.6c-2.9 4.6-9.6 4.6-12.5 0L57 47.1c-3.1-4.9.3-11.4 6.2-11.4h57.8c6 0 9.4 6.5 6.3 11.4zM41.7 121.9l28.9-45.5c2.9-4.6 9.6-4.6 12.5 0l28.9 45.5c3.1 4.9-.3 11.4-6.2 11.4H47.9c-5.9 0-9.3-6.5-6.2-11.4z" fill="%23fff"/></svg>',
    rdns: 'com.nimiq.wallet'
  };

  // Announce provider via EIP-6963
  const announceProvider = () => {
    const event = new CustomEvent('eip6963:announceProvider', {
      detail: Object.freeze({ info: providerInfo, provider })
    });
    window.dispatchEvent(event);
  };

  // Listen for provider requests (EIP-6963)
  window.addEventListener('eip6963:requestProvider', (event) => {
    console.log('[Nimiq Wallet] Provider requested via EIP-6963');
    announceProvider();
  });

  // Inject provider into window (legacy method)
  window.ethereum = provider;

  // Announce provider immediately
  announceProvider();

  console.log('[Nimiq Wallet] Provider injected:', {
    eip1193: true,
    eip6963: true,
    provider: window.ethereum
  });

  // Notify parent that wallet is ready
  window.parent.postMessage({
    type: 'WALLET_READY',
    origin: window.location.origin,
    timestamp: Date.now()
  }, '*');

  // Show visual confirmation banner
  const banner = document.createElement('div');
  banner.id = 'wk-injector-banner';
  banner.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; background: #ffc107; color: #1f2348; padding: 12px; text-align: center; z-index: 999999; font-size: 14px; font-weight: bold; box-shadow: 0 2px 8px rgba(0,0,0,0.3);';
  banner.textContent = '✓ Nimiq Wallet Injected (EIP-1193 + EIP-6963)';

  const existing = document.getElementById('wk-injector-banner');
  if (existing) existing.remove();

  document.body.appendChild(banner);

  setTimeout(() => {
    banner.style.transition = 'opacity 0.5s';
    banner.style.opacity = '0';
    setTimeout(() => banner.remove(), 500);
  }, 5000);
})();
