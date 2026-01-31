import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";      // <-- EKLENDİ: Depo izni
import { getAnalytics } from "firebase/analytics";  // <-- EKLENDİ: İstatistik

const firebaseConfig = {
  apiKey: "AIzaSyBsKzYbxd076p3Tq_N5SdG5qYfhgEzdtGA",
  authDomain: "entegreed.firebaseapp.com",
  projectId: "entegreed",
  storageBucket: "entegreed.firebasestorage.app",
  messagingSenderId: "50705648048",
  appId: "1:50705648048:web:e5e48ab9cac3f11b586e75",
  measurementId: "G-ZFT5NLZDDS"
};

// Uygulamayı Başlat
const app = initializeApp(firebaseConfig);

// Tüm yetkileri dışarı aç (Artık Storage de var!)
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);