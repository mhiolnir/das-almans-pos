import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { ROLLER, SUBELER } from "../config";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// --- 👑 GENEL MERKEZ (HER YERİ GÖRENLER) ---
const SUPER_PATRONLAR = [
  "admin@entegreed.com", 
  "beratkorkmaz@gmail.com", 
  "muhammedergun@gmail.com"
];

// --- 🏢 BAHÇELİEVLER SAHİPLERİ (SADECE ORAYI GÖRENLER) ---
const BAHCELI_PATRONLAR = [
  "batuhancoban@gmail.com"
];

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userSube, setUserSube] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        
        // 1. SÜPER PATRON KONTROLÜ (GENEL MERKEZ)
        if (SUPER_PATRONLAR.includes(user.email)) {
             console.log("👑 SÜPER PATRON GİRİŞİ: Tüm Şubeler Açık");
             setUserRole(ROLLER.ADMIN);     
             setUserSube(SUBELER.MERKEZ);   
        } 
        // 2. BAHÇELİEVLER PATRONU KONTROLÜ
        else if (BAHCELI_PATRONLAR.includes(user.email)) {
             console.log("🏢 BAHÇELİ MÜDÜRÜ GİRİŞİ");
             setUserRole(ROLLER.ADMIN);      // Yönetici yetkisi var
             setUserSube(SUBELER.BAHCELI);   // Ama sadece Bahçeli'yi görür
        }
        // 3. NORMAL PERSONEL KONTROLÜ (VERİTABANI)
        else {
             try {
                const docRef = doc(db, "users", user.uid);
                const docSnap = await getDoc(docRef);
                
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setUserRole(data.role);
                    setUserSube(data.sube);
                } else {
                    console.log("Yetki bulunamadı.");
                    setUserRole(null);
                    setUserSube(null);
                }
             } catch (error) {
                console.error("Yetki hatası:", error);
                setUserRole(null);
             }
        }
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    userSube,
    
    // Genel Merkez ise veya Süper Patron ise her yeri görür
    isGenelMerkez: userSube === SUBELER.MERKEZ, 
    
    // Rol Kontrolleri
    isAdmin: userRole === ROLLER.ADMIN,
    isKasa: userRole === ROLLER.KASA || userRole === ROLLER.ADMIN,
    isMutfak: userRole === ROLLER.MUTFAK || userRole === ROLLER.ADMIN,
    isKurye: userRole === ROLLER.KURYE || userRole === ROLLER.ADMIN
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};