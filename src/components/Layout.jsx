import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { TEMA } from '../config';

export default function Layout({ children }) {
  const { logout, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Çıkış Yapma
  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Çıkış hatası", error);
    }
  }

  // 🔥 SADELEŞTİRİLMİŞ MENÜ 🔥
  // Sadece istediğin 3 ana başlık
  const menuItems = [
    { title: "KASA (Sipariş)", path: "/pos", icon: "🖥️" },
    { title: "ÜRÜN YÖNETİMİ", path: "/products", icon: "🍔" },
    { title: "FİNANS & RAPOR", path: "/reports", icon: "📈" },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      
      {/* SOL MENÜ */}
      <div style={{ 
        width: '260px', 
        backgroundColor: '#1f2937', 
        color: 'white', 
        display: 'flex', 
        flexDirection: 'column',
        position: 'fixed',
        height: '100%',
        left: 0,
        top: 0,
        boxShadow: '4px 0 10px rgba(0,0,0,0.1)'
      }}>
        {/* LOGO */}
        <div style={{ padding: '25px', borderBottom: '1px solid #374151', textAlign: 'center', backgroundColor: '#111827' }}>
          <h2 style={{ margin: 0, color: TEMA.primary, fontSize: '22px', fontWeight: '900', letterSpacing: '1px' }}>DAS ALMAN'S</h2>
          <span style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '2px' }}>Panel</span>
        </div>

        {/* MENÜ LİNKLERİ */}
        <nav style={{ flex: 1, padding: '20px 15px' }}>
          {menuItems.map((item) => (
            <div 
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '15px',
                marginBottom: '8px',
                cursor: 'pointer',
                borderRadius: '8px',
                backgroundColor: location.pathname === item.path ? TEMA.primary : 'transparent',
                color: location.pathname === item.path ? 'white' : '#9ca3af',
                fontWeight: location.pathname === item.path ? 'bold' : '500',
                transition: 'all 0.2s',
                border: location.pathname === item.path ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent'
              }}
              onMouseEnter={(e) => {
                if(location.pathname !== item.path) {
                    e.currentTarget.style.backgroundColor = '#374151';
                    e.currentTarget.style.color = 'white';
                }
              }}
              onMouseLeave={(e) => {
                if(location.pathname !== item.path) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#9ca3af';
                }
              }}
            >
              <span style={{ marginRight: '15px', fontSize: '22px' }}>{item.icon}</span>
              <span style={{ fontSize: '15px' }}>{item.title}</span>
            </div>
          ))}
        </nav>

        {/* ALT BİLGİ & ÇIKIŞ */}
        <div style={{ padding: '20px', borderTop: '1px solid #374151', backgroundColor: '#111827' }}>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '15px', display:'flex', flexDirection:'column' }}>
            <span style={{fontWeight:'bold', color:'#9ca3af'}}>Giriş Yapan:</span>
            <span style={{ color: 'white', wordBreak: 'break-all' }}>{currentUser?.email}</span>
          </div>
          <button 
            onClick={handleLogout}
            style={{ 
              width: '100%', 
              padding: '12px', 
              backgroundColor: '#dc2626', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              cursor: 'pointer',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}>
            🚪 Çıkış Yap
          </button>
        </div>
      </div>

      {/* ANA İÇERİK ALANI */}
      <div style={{ 
        marginLeft: '260px', 
        flex: 1, 
        padding: '40px',
        width: 'calc(100% - 260px)'
      }}>
        {children}
      </div>
    </div>
  );
}