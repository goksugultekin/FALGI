// capacitor.config.ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sekerim.falgi',
  appName: 'Falgı',
  webDir: 'dist',                 // Vite için
  // server: {
  //   url: 'http://192.168.1.11:5173', // Your actual LAN IP
  //   cleartext: true,               // Android için http izinleri
  //   allowNavigation: ['*']         // Allow all navigation
  // }
};

export default config;
