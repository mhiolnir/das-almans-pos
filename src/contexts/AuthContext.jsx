import { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null); // admin, sube, depo vs.
  const [loading, setLoading] = useState(true);

  // 1. KAYIT OLMA (Register)
  function signup(email, password) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  // 2. GİRİŞ YAPMA (Login) - İŞTE EKSİK OLAN PARÇA BU!
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // 3. ÇIKIŞ YAPMA (Logout)
  function logout() {
    return signOut(auth);
  }

  // Kullanıcı durumunu takip et
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Kullanıcı giriş yaptıysa Rolünü ve Şubesini çekelim
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setUserRole(docSnap.data()); // { rol: 'admin', sube: 'demetevler' }
        }
      } else {
        setUserRole(null);
      }
      
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    signup,
    login, // <--- ARTIK BURADA, KAÇARI YOK!
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}