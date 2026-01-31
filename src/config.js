// src/config.js

export const MAGAZA = {
  adi: "DAS FRANCHISE",
  slogan: "Lezzetin Adresi",
  logo: "/img/logo.png" // 👈 LOGO DOSYASI BURADA OLMALI (public/img/logo.png)
};

export const TEMA = {
  bgMain: "#f1f5f9",
  bgPanel: "#ffffff",
  bgHover: "#e2e8f0",
  primary: "#2563eb",
  btnInactive: "#e2e8f0",
  btnInactiveText: "#334155",
  success: "#16a34a",
  danger: "#dc2626",
  warning: "#ca8a04",
  textMain: "#0f172a",
  textSoft: "#64748b",
  radius: "12px",
  shadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
};

export const ROLLER = {
  ADMIN: "admin",
  KASA: "kasa",
  MUTFAK: "mutfak",
  KURYE: "kurye"
};

export const ROL_ISIMLERI = {
  [ROLLER.ADMIN]: "Yönetici (Admin)",
  [ROLLER.KASA]: "Kasa & Garson",
  [ROLLER.MUTFAK]: "Mutfak Personeli",
  [ROLLER.KURYE]: "Paket Kurye"
};

export const SUBELER = {
  MERKEZ: "Genel Merkez",
  DEMET: "Demetevler",
  BAHCELI: "Bahçelievler"
};

export const SUBE_LISTESI = [
  { id: "Genel Merkez", ad: "👑 Genel Merkez (Full Yetki)" },
  { id: "Demetevler", ad: "🏢 Demetevler Şubesi" },
  { id: "Bahçelievler", ad: "🏢 Bahçelievler Şubesi" }
];