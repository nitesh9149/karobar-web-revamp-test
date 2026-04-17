import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getRemoteConfig,
  fetchAndActivate,
  getValue,
} from "firebase/remote-config";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let remoteConfig: ReturnType<typeof getRemoteConfig> | null = null;

export function getFirebaseRemoteConfig() {
  if (typeof window === "undefined") return null;
  if (!remoteConfig) {
    remoteConfig = getRemoteConfig(app);
    remoteConfig.settings.minimumFetchIntervalMillis = 300000; // 5 minutes
  }
  return remoteConfig;
}

export { fetchAndActivate, getValue };
export default app;
