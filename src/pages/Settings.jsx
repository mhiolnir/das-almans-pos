import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { db } from '../firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { TEMA, SUBELER } from '../config';
import { FaUserPlus, FaTrash, FaUserShield, FaUserTie, FaStore } from 'react-icons/fa';

export default function Settings() {
  const [personelListesi, setPersonelListesi] = useState([]);
  const [form, setForm] = useState({ email: '', rol: 'sube', subeAdi: SUBELER.DEMET });
  const [yukleniyor, setYukleniyor] = useState(false);

  // --- PERSONEL LİSTESİNİ ÇEK ---
  useEffect(() => {
    // 'users' koleksiyonunu dinliyoruz (AuthContext buraya bakarak yetki veriyor)
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      setPersonelListesi(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  // --- YENİ PERSONEL EKLE ---
  const personelEkle = async (e) => {
    e.preventDefault();
    if (!form.email) return alert("Email yazmalısın!");
    
    setYukleniyor(true);
    try {
      // Firestore'a kullanıcının yetkisini yazıyoruz
      // ÖNEMLİ: Burası sadece YETKİ tanımlar. Kullanıcı bu email ile sisteme "Kayıt Ol"malı veya giriş yapmalı.
      await setDoc(doc(db, "users", form.email), {
        email: form.email,
        role: form.rol, // 'admin' veya 'sube'
        sube: form.subeAdi
      });
      
      alert("Personel yetkilendirildi! ✅");
      setForm({ email: '', rol: 'sube', subeAdi: SUBELER.DEMET }); // Formu temizle
    } catch (error) {
      console.error(error);
      alert("Hata oluştu.");
    } finally {
      setYukleniyor(false);
    }
  };

  // --- PERSONEL SİL (YETKİSİNİ AL) ---
  const personelSil = async (email) => {
    if (window.confirm(`${email} kullanıcısının yetkisini silmek istiyor musun?`)) {
      try {
        await deleteDoc(doc(db, "users", email));
        alert("Yetki silindi. Artık sisteme giremez. 🗑️");
      } catch (error) {
        console.error(error);
        alert("Silinemedi.");
      }
    }
  };

  return (
    <Layout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: 0, color: TEMA.textMain }}>Personel & Yetki Ayarları</h2>
        <p style={{ color: TEMA.textSoft }}>Sisteme kimlerin girebileceğini buradan yönetirsin.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
        
        {/* --- SOL: PERSONEL EKLEME FORMU --- */}
        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: TEMA.radius, border: `1px solid ${TEMA.bgHover}`, boxShadow: TEMA.shadow, height: 'fit-content' }}>
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '10px' }}><FaUserPlus /> Yeni Personel Ekle</h3>
          
          <form onSubmit={personelEkle} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Personel Email</label>
              <input 
                type="email" 
                placeholder="ornek@entegreed.com" 
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: `1px solid ${TEMA.bgHover}` }}
              />
              <small style={{ color: TEMA.textSoft, fontSize: '11px' }}>Kullanıcı giriş yaparken bu maili kullanacak.</small>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Yetki Rolü</label>
              <select 
                value={form.rol}
                onChange={(e) => setForm({...form, rol: e.target.value})}
                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: `1px solid ${TEMA.bgHover}` }}
              >
                <option value="sube">Şube Personeli (Normal)</option>
                <option value="admin">Genel Merkez (Patron)</option>
              </select>
            </div>

            {/* Sadece Şube personeli seçiliyse şube sor */}
            {form.rol === 'sube' && (
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Hangi Şube?</label>
                <select 
                  value={form.subeAdi}
                  onChange={(e) => setForm({...form, subeAdi: e.target.value})}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: `1px solid ${TEMA.bgHover}` }}
                >
                  <option value={SUBELER.DEMET}>{SUBELER.DEMET}</option>
                  <option value={SUBELER.BAHCELI}>{SUBELER.BAHCELI}</option>
                </select>
              </div>
            )}

            <button 
              type="submit" 
              disabled={yukleniyor}
              style={{ padding: '15px', backgroundColor: TEMA.primary, color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}
            >
              {yukleniyor ? 'Ekleniyor...' : 'Yetkilendir ve Kaydet'}
            </button>
          </form>
        </div>

        {/* --- SAĞ: PERSONEL LİSTESİ --- */}
        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: TEMA.radius, border: `1px solid ${TEMA.bgHover}`, boxShadow: TEMA.shadow }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px' }}>Kayıtlı Personeller</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {personelListesi.length === 0 && <div style={{ color: TEMA.textSoft }}>Henüz kayıtlı personel yok.</div>}
            
            {personelListesi.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: TEMA.bgMain, borderRadius: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <div style={{ padding: '10px', backgroundColor: p.role === 'admin' ? '#fee2e2' : '#dbeafe', color: p.role === 'admin' ? '#b91c1c' : '#1e40af', borderRadius: '50%' }}>
                    {p.role === 'admin' ? <FaUserShield /> : <FaUserTie />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{p.email}</div>
                    <div style={{ fontSize: '12px', color: TEMA.textSoft, display: 'flex', alignItems: 'center', gap: '5px' }}>
                      {p.role === 'admin' ? <span style={{color:'#b91c1c', fontWeight:'bold'}}>GENEL MERKEZ</span> : 
                       <><FaStore /> {p.sube}</>
                      }
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => personelSil(p.id)}
                  style={{ padding: '8px', backgroundColor: 'transparent', border: 'none', color: TEMA.danger, cursor: 'pointer' }}
                  title="Yetkiyi Sil"
                >
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </Layout>
  );
}