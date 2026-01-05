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
    // Inject a script that will modify the page to show visual confirmation
    const scriptToInject = `
      (function() {
        window.injectedScriptRan = true;
        console.log('WK Injector: Script injection test successful');

        // Create a visible banner to confirm injection worked
        const banner = document.createElement('div');
        banner.id = 'injection-banner';
        banner.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; background: #4CAF50; color: white; padding: 16px; text-align: center; z-index: 10000; font-size: 16px; font-weight: bold;';
        banner.textContent = '✓ Script Injected Successfully via WKUserScript!';
        document.body.appendChild(banner);

        // Remove banner after 3 seconds
        setTimeout(() => {
          banner.style.transition = 'opacity 0.5s';
          banner.style.opacity = '0';
          setTimeout(() => banner.remove(), 500);
        }, 3000);
      })();
    `;

    const result = await Injector.injectScript({
      script: scriptToInject,
      injectionTime: 'atDocumentEnd',
      forMainFrameOnly: true,
      executeImmediately: true
    });

    injectResult.value = result.success
      ? 'Script injected! Watch for green banner.'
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
