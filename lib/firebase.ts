import { getApp, getApps, initializeApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB97ZjS16PoyLjHK-E0lbTSZU5syl_tBfk",
  authDomain: "webschmiede-d7711.firebaseapp.com",
  databaseURL:
    "https://webschmiede-d7711-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "webschmiede-d7711",
  storageBucket: "webschmiede-d7711.firebasestorage.app",
  messagingSenderId: "126211986008",
  appId: "1:126211986008:web:9f1948f1c58f9617e2b02d",
  measurementId: "G-93SKWTGTHS",
};

// Next.js'te hot reload sırasında ikinci kez başlatılmasın
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);

/** Admin paneli girişi: "admin" kullanıcı adı bu e-postaya eşlenir. */
export const ADMIN_EMAIL = "admin@nilsumat.web.app";

/** Bu sitenin verileri veritabanında yalnızca bu yolun altında tutulur. */
export const ROOT = "nilsumat";

// Analytics yalnızca tarayıcıda çalışır (sunucu tarafında window yok)
export const analyticsPromise: Promise<Analytics | null> =
  typeof window === "undefined"
    ? Promise.resolve(null)
    : isSupported().then((ok) => (ok ? getAnalytics(app) : null));
