<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>WK Injector Demo</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">WK Injector Demo</ion-title>
        </ion-toolbar>
      </ion-header>

      <div id="container">
        <iframe ref="testIframe" src="https://app.uniswap.org" frameborder="0" style="width: 100%; height: 400px; border: 1px solid #ccc;"></iframe>
        <br><br>
        <strong>WK Injector Plugin Test</strong>
        <p>
          <ion-button @click="testEcho">Test Echo Method</ion-button>
        </p>
        <p v-if="echoResult">
          Result: {{ echoResult }}
        </p>
        <p>
          <ion-button @click="testInjectScript" color="secondary">Inject Script</ion-button>
          <ion-button @click="reloadIframe" color="tertiary">Reload Iframe</ion-button>
        </p>
        <p v-if="injectResult">
          Injection Result: {{ injectResult }}
        </p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonButton, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { ref, onMounted, onUnmounted } from 'vue';
import { Injector } from 'wk-injector';

const echoResult = ref<string>('');
const injectResult = ref<string>('');
const testIframe = ref<HTMLIFrameElement | null>(null);

const testEcho = async () => {
  try {
    const result = await Injector.echo({ value: 'Hello from WK Injector!' });
    echoResult.value = result.value;
  } catch (error) {
    echoResult.value = `Error: ${error}`;
  }
};

const reloadIframe = () => {
  if (testIframe.value) {
    testIframe.value.src = testIframe.value.src;
  }
};

const testInjectScript = async () => {
  try {
    // Load the inject script from file
    const response = await fetch('/inject.js');
    const scriptToInject = await response.text();

    const result = await Injector.injectScript({
      script: scriptToInject,
      injectionTime: 'atDocumentEnd',
      forMainFrameOnly: false, // Inject into iframes only
      executeImmediately: false // Don't execute immediately to avoid cross-origin issues
    });

    injectResult.value = result.success
      ? 'Script injected! Reload iframe to see banner.'
      : 'Injection failed';
  } catch (error) {
    injectResult.value = `Error: ${error}`;
  }
};

const handleWalletRequest = async (data: any) => {
  const { requestId, method, params } = data;
  console.log('[WK Wallet] Handling request:', method, params);

  let result: any;
  let error: string | null = null;

  try {
    switch (method) {
      case 'eth_requestAccounts':
      case 'eth_accounts':
        result = ['0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'];
        console.log('→ Returned accounts');
        break;
      case 'eth_chainId':
        result = '0x1';
        break;
      case 'net_version':
        result = '1';
        break;
      case 'eth_sendTransaction':
        result = '0x' + Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join('');
        console.log('→ Transaction sent');
        break;
      case 'personal_sign':
      case 'eth_sign':
      case 'eth_signTypedData':
      case 'eth_signTypedData_v3':
      case 'eth_signTypedData_v4':
        result = '0x' + Array.from({ length: 130 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join('');
        console.log('→ Signed');
        break;
      case 'wallet_switchEthereumChain':
      case 'wallet_addEthereumChain':
        result = null;
        break;
      default:
        error = `Method ${method} not supported`;
        console.warn('Unsupported method:', method);
    }
  } catch (e: any) {
    error = e.message;
  }

  if (testIframe.value?.contentWindow) {
    testIframe.value.contentWindow.postMessage({
      type: 'WALLET_RESPONSE',
      requestId,
      result,
      error
    }, '*');
  }
};

const handleMessage = (event: MessageEvent) => {
  if (event.data.type === 'WALLET_READY') {
    console.log('Wallet ready in iframe:', event.data.origin);
  } else if (event.data.type === 'WALLET_REQUEST') {
    handleWalletRequest(event.data);
  }
};

onMounted(() => {
  window.addEventListener('message', handleMessage);
});

onUnmounted(() => {
  window.removeEventListener('message', handleMessage);
});
</script>

<style scoped>
#container {
  text-align: center;
  
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

#container strong {
  font-size: 20px;
  line-height: 26px;
}

#container p {
  font-size: 16px;
  line-height: 22px;
  
  color: #8c8c8c;
  
  margin: 0;
}

#container a {
  text-decoration: none;
}
</style>
