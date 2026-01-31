import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { TEMA } from '../config';
import { 
  FaChartPie, FaCashRegister, FaUtensils, FaMotorcycle, 
  FaBoxOpen, FaSignOutAlt, FaBars, FaTimes, FaUserTie, FaCog 
} from 'react-icons/fa'; // FaCog (Ayarlar İkonu) eklendi

export default function Layout({ children }) {
  const { currentUser, logout, userSube } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobilMenuAcik, setMobilMenuAcik] = useState(false);

  const cikisYap = async () => {
    try {
      await logout();
      navigate('/login');
    } catch {
      console.error("Çıkış başarısız");
    }
  };

  // --- MENÜ LİSTESİ GÜNCELLENDİ ---
  const menuItems = [
    { path: '/dashboard', label: 'Panel', icon: <FaChartPie /> },
    { path: '/pos', label: 'Kasa', icon: <FaCashRegister /> },
    { path: '/kitchen', label: 'Mutfak', icon: <FaUtensils /> },
    { path: '/delivery', label: 'Paketçi', icon: <FaMotorcycle /> },
    { path: '/reports', label: 'Raporlar', icon: <FaChartPie /> },
    { path: '/products', label: 'Ürün Yönetimi', icon: <FaBoxOpen /> },
    { path: '/settings', label: 'Personel / Ayarlar', icon: <FaCog /> } // 👈 YENİ SAYFA BURADA
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: TEMA.bgMain, fontFamily: "'Segoe UI', sans-serif" }}>
      
      {/* MOBİL MENU BUTONU */}
      <div style={{ position: 'fixed', top: 15, left: 15, zIndex: 1001, display: window.innerWidth < 768 ? 'block' : 'none' }}>
        <button onClick={() => setMobilMenuAcik(!mobilMenuAcik)} style={{ background: TEMA.primary, color: 'white', border: 'none', padding: '10px', borderRadius: '5px' }}>
          {mobilMenuAcik ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* SOL MENÜ */}
      <div style={{
        width: '260px',
        backgroundColor: 'white',
        borderRight: `1px solid ${TEMA.bgHover}`,
        display: 'flex', flexDirection: 'column',
        position: window.innerWidth < 768 ? 'fixed' : 'relative',
        left: (window.innerWidth < 768 && !mobilMenuAcik) ? '-260px' : '0',
        height: '100vh', zIndex: 1000, transition: '0.3s'
      }}>
        
        <div style={{ padding: '30px', textAlign: 'center', borderBottom: `1px solid ${TEMA.bgHover}` }}>
          <h1 style={{ color: TEMA.primary, margin: 0, fontSize: '24px', fontWeight: '900', letterSpacing: '-1px' }}>ENTEGREED<span style={{color: TEMA.textMain}}>.</span></h1>
          <div style={{ fontSize: '12px', color: TEMA.textSoft, marginTop: '5px', fontWeight: 'bold' }}>{userSube} Şubesi</div>
        </div>

        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => { navigate(item.path); setMobilMenuAcik(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: '15px',
                width: '100%', padding: '15px', marginBottom: '10px',
                border: 'none', borderRadius: '12px',
                backgroundColor: location.pathname === item.path ? TEMA.primary : 'transparent',
                color: location.pathname === item.path ? 'white' : TEMA.textMain,
                fontWeight: 'bold', cursor: 'pointer', transition: '0.2s',
                textAlign: 'left', fontSize: '15px'
              }}
            >
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '20px', borderTop: `1px solid ${TEMA.bgHover}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
             <div style={{ padding:'10px', backgroundColor: TEMA.bgMain, borderRadius:'50%', color: TEMA.primary }}><FaUserTie /></div>
             <div style={{ overflow:'hidden' }}>
                 <div style={{ fontSize:'12px', fontWeight:'bold', color: TEMA.textMain }}>{currentUser?.email}</div>
                 <div style={{ fontSize:'10px', color: TEMA.textSoft }}>Aktif Personel</div>
             </div>
          </div>
          <button onClick={cikisYap} style={{ width: '100%', padding: '12px', backgroundColor: TEMA.danger, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px' }}>
            <FaSignOutAlt /> Çıkış Yap
          </button>
        </div>

      </div>

      <div style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
        {children}
      </div>
    </div>
  );
}