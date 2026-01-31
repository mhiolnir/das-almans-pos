// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";       // Giriş işlemleri için
import { getFirestore } from "firebase/firestore"; // Veritabanı için
import { getStorage } from "firebase/storage"; // 1. YENİ EKLENDİ: Resim Deposu İçin

// Senin Proje Ayarların (Aynen koruyoruz)
const firebaseConfig = {
  apiKey: "AIzaSyBsKzYbxd076p3Tq_N5SdG5qYfhgEzdtGA",
  authDomain: "entegreed.firebaseapp.com",
  projectId: "entegreed",
  storageBucket: "entegreed.firebasestorage.app", // Burası zaten doğru, süper
  messagingSenderId: "50705648048",
  appId: "1:50705648048:web:e5e48ab9cac3f11b586e75",
  measurementId: "G-ZFT5NLZDDS"
};

// Uygulamayı Başlat
const app = initializeApp(firebaseConfig);

// Dışarı aktarıyoruz ki diğer sayfalarda kullanabilelim
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app); // 2. YENİ EKLENDİ: Depolamayı aktif ettik