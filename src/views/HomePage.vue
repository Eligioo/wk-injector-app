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
        <strong>WK Injector Plugin Test</strong>
        <p>
          <ion-button @click="testEcho">Test Echo Method</ion-button>
        </p>
        <p v-if="echoResult">
          Result: {{ echoResult }}
        </p>
        <p>
          <ion-button @click="testInjectScript" color="secondary">Test Script Injection</ion-button>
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

const testEcho = async () => {
  try {
    const result = await Injector.echo({ value: 'Hello from WK Injector!' });
    echoResult.value = result.value;
  } catch (error) {
    echoResult.value = `Error: ${error}`;
  }
};

const testInjectScript = async () => {
  try {
    // Script to modify the h1 element in the iframe
    const scriptToInject = `
      (function() {
        console.log('WK Injector: Script running in frame');
        const h1 = document.querySelector('h1');
        if (h1) {
          h1.textContent = '✓ Script Injected by WKUserScript!';
          h1.style.color = '#4CAF50';
          console.log('WK Injector: h1 element updated successfully');
        } else {
          console.log('WK Injector: h1 element not found');
        }
      })();
    `;

    const result = await Injector.injectScript({
      script: scriptToInject,
      injectionTime: 'atDocumentEnd',
      forMainFrameOnly: false, // Inject into all frames including iframes
      executeImmediately: true
    });

    injectResult.value = result.success
      ? 'Script injected! Check iframe h1 text.'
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
