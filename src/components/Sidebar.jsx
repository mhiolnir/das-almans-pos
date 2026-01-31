import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaUtensils, FaReceipt, FaChartLine, FaSignOutAlt, FaStore } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { TEMA } from '../config';

export default function Sidebar() {
  const { logout } = useAuth();
  const location = useLocation();

  // Sadece gerekli menüler
  const menuItems = [
    { path: '/', icon: <FaHome />, label: 'Dükkan Özeti' },
    { path: '/pos', icon: <FaUtensils />, label: 'POS (Sipariş)' },
    { path: '/orders', icon: <FaReceipt />, label: 'Mutfak & Fişler' },
    { path: '/finance', icon: <FaChartLine />, label: 'Kasa Raporu' },
  ];

  return (
    <div style={{ 
        width: '260px', height: '100vh', backgroundColor: TEMA.bgDark, color: 'white', 
        display: 'flex', flexDirection: 'column', position: 'fixed', left: 0, top: 0, zIndex: 1000
    }}>
        {/* SABİT DEMETEVLER TABELASI */}
        <div style={{ padding: '30px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <h1 style={{ fontSize: '24px', fontWeight: '900', margin: 0, color: TEMA.primary, letterSpacing: '1px' }}>
                DAS ALMAN'S
            </h1>
            <div style={{ fontSize: '13px', color: 'white', marginTop: '8px', display:'flex', alignItems:'center', gap:'8px', opacity: 0.7 }}>
                <FaStore color={TEMA.primary}/> DEMETEVLER ŞUBESİ
            </div>
        </div>

        {/* LİNKLER */}
        <div style={{ flex: 1, padding: '20px 0' }}>
            {menuItems.map((item) => {
                const aktif = location.pathname === item.path;
                return (
                    <Link key={item.path} to={item.path} style={{ 
                        display: 'flex', alignItems: 'center', padding: '16px 25px', textDecoration: 'none', 
                        color: aktif ? 'white' : 'rgba(255,255,255,0.6)', 
                        backgroundColor: aktif ? TEMA.primary : 'transparent', transition: '0.2s',
                        fontWeight: aktif ? 'bold' : 'normal'
                    }}>
                        <span style={{ fontSize: '20px', marginRight: '15px' }}>{item.icon}</span>
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </div>

        {/* ÇIKIŞ */}
        <div style={{ padding: '20px' }}>
            <button onClick={logout} style={{ 
                width: '100%', padding: '15px', backgroundColor: 'rgba(255,255,255,0.05)', 
                color: '#ff6b6b', border: 'none', borderRadius: '8px', cursor: 'pointer', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontWeight: 'bold'
            }}>
                <FaSignOutAlt /> SİSTEMİ KAPAT
            </button>
        </div>
    </div>
  );
}