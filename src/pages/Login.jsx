import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { TEMA } from '../config';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  
  // 🔥 SENİN YETKİLİ MAİL ADRESİN
  const YETKILI_MAIL = "dasdemet@entegreed.com";

  async function handleSubmit(e) {
    e.preventDefault();
    
    // 1. Mail Güvenlik Kontrolü
    if (email !== YETKILI_MAIL) {
        setError("HATA: Bu panele sadece Demetevler Şube yetkilisi girebilir!");
        return;
    }

    try {
      setError('');
      setLoading(true);
      
      // 2. Firebase Girişi Yap
      await login(email, password);
      
      // 3. 🔥 BALYOZ YÖNTEMİ (Hard Reload) 🔥
      // navigate('/') kullanmıyoruz çünkü state yetişemiyor.
      // Tarayıcıyı zorla ana sayfaya yönlendiriyoruz.
      window.location.href = "/";
      
    } catch (err) {
      console.error("Giriş Hatası:", err);
      setError('Giriş Başarısız: ' + err.message);
      setLoading(false); // Hata olursa butonu tekrar aktif et
    }
  }

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: TEMA.bgMain }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: '40px', backgroundColor: 'white', borderRadius: '15px', boxShadow: TEMA.shadow }}>
        <h2 style={{ textAlign: 'center', color: TEMA.primary, fontWeight: '900', fontSize: '24px' }}>DAS ALMAN'S</h2>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>Demetevler Şube Girişi</p>
        
        {error && <div style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '15px', borderRadius: '5px', marginBottom: '20px', fontSize:'13px', fontWeight:'bold' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: 'bold' }}>Yetkili Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required 
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', boxSizing:'border-box' }} />
          </div>
          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: 'bold' }}>Şifre</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required 
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', boxSizing:'border-box' }} />
          </div>
          <button disabled={loading} type="submit" 
            style={{ width: '100%', padding: '15px', backgroundColor: TEMA.primary, color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
            {loading ? 'Giriş Yapılıyor...' : 'Panele Gir'}
          </button>
        </form>
      </div>
    </div>
  );
}