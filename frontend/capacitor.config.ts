import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dreampix.app',
  appName: 'DreamPix',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
    allowNavigation: ['localhost'],
  },
  plugins: {
    StatusBar: {
      backgroundColor: '#0B0F19',
      overlaysWebView: true,
      style: 'DARK',
    },
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#0B0F19',
      showSpinner: false,
    },
  },
};

export default config;
