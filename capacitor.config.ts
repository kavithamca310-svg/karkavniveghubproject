import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nimostartups.veghub',
  appName: 'veghub',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },

  plugins: {
    StatusBar: {
      overlay: false,
      style: 'DARK',
      backgroundColor: '#5ca344'
    }
  }
};

export default config;