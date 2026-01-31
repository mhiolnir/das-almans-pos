import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { TEMA, MAGAZA } from '../config';
import { FaUser, FaLock, FaArrowRight, FaFingerprint } from 'react-icons/fa';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hata, setHata] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setYukleniyor(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/dashboard');
    } catch (error) {
      setHata('Giriş başarısız. Bilgileri kontrol et.');
    } finally { setYukleniyor(false); }
  };

  return (
    <div style={{ height: '100vh', width: '100vw', backgroundColor: TEMA.bgMain, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Inter', sans-serif" }}>
      
      <div style={{ width: '400px', padding: '40px', backgroundColor: 'white', borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)', border: `1px solid ${TEMA.bgHover}` }}>
        
        <div style={{ textAlign: 'center', marginBottom: '35px' }}>
          <div style={{ width: '60px', height: '60px', margin: '0 auto 20px', backgroundColor: `${TEMA.primary}20`, borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: TEMA.primary, fontSize: '28px' }}>
            <FaFingerprint />
          </div>
          <h2 style={{ color: TEMA.textMain, margin: '0 0 5px 0', fontSize: '24px', fontWeight: '800' }}>{MAGAZA.adi}</h2>
          <p style={{ color: TEMA.textSoft, fontSize: '14px', margin: 0 }}>Yönetim Paneline Giriş</p>
        </div>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', color: TEMA.textSoft, fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>E-POSTA</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '14px', backgroundColor: 'white', border: `1px solid ${TEMA.bgHover}`, borderRadius: '12px', color: TEMA.textMain, outline: 'none' }}
              placeholder="admin@entegreed.com"
            />
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label style={{ display: 'block', color: TEMA.textSoft, fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>ŞİFRE</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '14px', backgroundColor: 'white', border: `1px solid ${TEMA.bgHover}`, borderRadius: '12px', color: TEMA.textMain, outline: 'none' }}
              placeholder="••••••••"
            />
          </div>

          {hata && <div style={{ color: TEMA.danger, textAlign:'center', marginBottom:'15px', fontSize:'14px' }}>{hata}</div>}

          <button type="submit" disabled={yukleniyor}
            style={{ width: '100%', padding: '16px', backgroundColor: TEMA.primary, color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            {yukleniyor ? 'Giriş...' : <>Giriş Yap <FaArrowRight /></>}
          </button>
        </form>
      </div>
    </div>
  );
}