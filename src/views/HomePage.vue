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
import { ref } from 'vue';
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
